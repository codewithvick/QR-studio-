import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEFAULT_CONTENT, DEFAULT_DESIGN } from '../data/qrCatalog';
import { QRContentData, QRDesignConfig, QRMode, QRTypeId, SavedQRItem } from '../types/qr';
import { finalizeSlug } from '../utils/qrPayload';
import { db, handleFirestoreError, OperationType } from './firebase';

const QR_COLLECTION = 'qrCodes';
const USERS_COLLECTION = 'users';

const inflightProfileSync = new Map<string, Promise<void>>();

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        clean[key] = stripUndefined(val);
      }
    }
    return clean as T;
  }
  return value;
}

/**
 * Ensures content and design maps adhere strictly to Firestore blueprint size boundaries
 * (preventing oversized base64 images or undefined values from breaking Firestore writes).
 */
function sanitizeContentForCloud(content: QRContentData): QRContentData {
  const safeAvatar =
    content.linksAvatarDataUrl && content.linksAvatarDataUrl.length > 120_000
      ? null
      : content.linksAvatarDataUrl ?? null;

  const safeBrandLogo =
    content.brandLogoDataUrl && content.brandLogoDataUrl.length > 120_000
      ? null
      : content.brandLogoDataUrl ?? null;

  const safeImages = (content.imagesItems || [])
    .slice(0, 6)
    .filter((img) => !img.dataUrl || img.dataUrl.length <= 120_000);

  return stripUndefined({
    ...content,
    linksAvatarDataUrl: safeAvatar,
    brandLogoDataUrl: safeBrandLogo,
    linksItems: (content.linksItems || []).slice(0, 25),
    menuItems: (content.menuItems || []).slice(0, 30),
    formFields: (content.formFields || []).slice(0, 15),
    imagesItems: safeImages,
  });
}

function sanitizeDesignForCloud(design: QRDesignConfig): QRDesignConfig {
  const safeLogo =
    design.customLogoDataUrl && design.customLogoDataUrl.length > 120_000
      ? null
      : design.customLogoDataUrl ?? null;
  return stripUndefined({
    ...design,
    customLogoDataUrl: safeLogo,
    logoPreset:
      design.logoPreset === 'custom' && !safeLogo ? 'none' : design.logoPreset,
  });
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100) || `qr-${Date.now()}`;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const existingSync = inflightProfileSync.get(user.uid);
  if (existingSync) {
    return existingSync;
  }

  const syncPromise = (async () => {
    const path = `${USERS_COLLECTION}/${user.uid}`;
    const ref = doc(db, USERS_COLLECTION, user.uid);
    const displayName = (user.displayName || 'QR Studio User').slice(0, 100);
    const email = (user.email || '').slice(0, 200);
    const photoURL = (user.photoURL || '').slice(0, 500);

    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        try {
          await setDoc(ref, {
            uid: user.uid,
            displayName,
            email,
            photoURL,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (createErr) {
          // Handle cross-tab create race gracefully: if another tab just created the doc,
          // re-check and proceed instead of throwing a false permission error.
          const retrySnap = await getDoc(ref).catch(() => null);
          if (!retrySnap || !retrySnap.exists()) {
            throw createErr;
          }
        }
      } else {
        const data = snap.data();
        if (data.displayName !== displayName || data.photoURL !== photoURL) {
          await updateDoc(ref, {
            displayName,
            photoURL,
            updatedAt: serverTimestamp(),
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  })();

  inflightProfileSync.set(user.uid, syncPromise);
  try {
    await syncPromise;
  } finally {
    if (inflightProfileSync.get(user.uid) === syncPromise) {
      inflightProfileSync.delete(user.uid);
    }
  }
}

export function subscribeUserQRCodes(
  uid: string,
  onData: (items: SavedQRItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, QR_COLLECTION),
    where('ownerId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavedQRItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: typeof d.name === 'string' ? d.name : 'Untitled QR',
          type: (d.type as QRTypeId) || 'website',
          mode: (d.mode as QRMode) || 'dynamic',
          slug: typeof d.slug === 'string' ? d.slug : docSnap.id,
          content: { ...DEFAULT_CONTENT, ...(d.content || {}) },
          design: { ...DEFAULT_DESIGN, ...(d.design || {}) },
          scans: typeof d.scans === 'number' ? d.scans : 0,
          active: typeof d.active === 'boolean' ? d.active : true,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });

      items.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, QR_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createCloudQRCode(
  uid: string,
  payload: {
    id?: string;
    name: string;
    type: QRTypeId;
    mode: QRMode;
    slug: string;
    content: QRContentData;
    design: QRDesignConfig;
    active?: boolean;
  }
): Promise<string> {
  const docId = sanitizeId(
    payload.id || `qr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  );
  const path = `${QR_COLLECTION}/${docId}`;
  const cleanName = (payload.name.trim() || 'Untitled QR').slice(0, 120);
  const cleanSlug = finalizeSlug(payload.slug || `qr-${Date.now().toString(36)}`).slice(
    0,
    64
  );

  try {
    await setDoc(doc(db, QR_COLLECTION, docId), {
      ownerId: uid,
      name: cleanName,
      type: payload.type,
      mode: payload.mode,
      slug: cleanSlug,
      content: sanitizeContentForCloud(payload.content),
      design: sanitizeDesignForCloud(payload.design),
      scans: 0,
      active: payload.active ?? true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudQRCode(
  qrId: string,
  payload: {
    name: string;
    type: QRTypeId;
    mode: QRMode;
    slug: string;
    content: QRContentData;
    design: QRDesignConfig;
  }
): Promise<void> {
  const path = `${QR_COLLECTION}/${qrId}`;
  const cleanName = (payload.name.trim() || 'Untitled QR').slice(0, 120);
  const cleanSlug = finalizeSlug(payload.slug || 'qr-link').slice(0, 64);

  try {
    await updateDoc(doc(db, QR_COLLECTION, qrId), {
      name: cleanName,
      type: payload.type,
      mode: payload.mode,
      slug: cleanSlug,
      content: sanitizeContentForCloud(payload.content),
      design: sanitizeDesignForCloud(payload.design),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleCloudQRCodeActive(
  qrId: string,
  nextActive: boolean
): Promise<void> {
  const path = `${QR_COLLECTION}/${qrId}`;
  try {
    await updateDoc(doc(db, QR_COLLECTION, qrId), {
      active: nextActive,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function incrementCloudQRCodeScan(qrId: string): Promise<void> {
  const path = `${QR_COLLECTION}/${qrId}`;
  try {
    await updateDoc(doc(db, QR_COLLECTION, qrId), {
      scans: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudQRCode(qrId: string): Promise<void> {
  const path = `${QR_COLLECTION}/${qrId}`;
  try {
    await deleteDoc(doc(db, QR_COLLECTION, qrId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
