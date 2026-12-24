import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  Folder,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_CONTENT,
  DEFAULT_DESIGN,
  QR_TYPE_MAP,
  SEEDED_QR_ITEMS,
} from './data/qrCatalog';
import {
  QRContentData,
  QRDesignConfig,
  QRMode,
  QRTypeId,
  SavedQRItem,
} from './types/qr';
import {
  finalizeSlug,
  generateRandomSlug,
  getEncodedQRData,
  getMonogramInitials,
} from './utils/qrPayload';
import { downloadQRAsPng, downloadQRAsSvg } from './utils/qrRenderer';
import { auth } from './lib/firebase';
import {
  createCloudQRCode,
  deleteCloudQRCode,
  ensureUserProfile,
  incrementCloudQRCodeScan,
  subscribeUserQRCodes,
  toggleCloudQRCodeActive,
  updateCloudQRCode,
} from './lib/qrStore';
import { AuthModal } from './components/AuthModal';
import { BrandLogo } from './components/BrandLogo';
import { CreatorBadgeWidget } from './components/CreatorBadgeWidget';
import { MyQRCodesView } from './components/MyQRCodesView';
import { PromoStudioPage } from './components/PromoStudioPage';
import { RedirectSimulatorModal } from './components/RedirectSimulatorModal';
import { SkyQRStudio } from './components/SkyQRStudio';

const STORAGE_KEY = 'qr_studio_items_v2';
const THEME_KEY = 'qr_studio_theme';

const INITIAL_SKY_DESIGN: QRDesignConfig = {
  ...DEFAULT_DESIGN,
  fgColor: '#111113',
  fgColorSecondary: '#3F3F46',
  eyeColor: '#111113',
  frameColor: '#111113',
  bgColor: '#FFFFFF',
  dotStyle: 'rounded',
  eyeStyle: 'extra-rounded',
  frameStyle: 'none',
  frameLabel: 'SCAN ME',
  logoPreset: 'none',
  useGradient: false,
  errorCorrection: 'M',
};

const INITIAL_CLEAN_CONTENT: QRContentData = {
  ...DEFAULT_CONTENT,
  websiteUrl: '',
  websiteTitle: '',
  whatsappCountryCode: '+1',
  whatsappPhone: '',
  whatsappMessage: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  emailTo: '',
  emailSubject: '',
  emailBody: '',
  phoneCountryCode: '+1',
  phoneNumber: '',
  phoneLabel: '',
  smsCountryCode: '+1',
  smsPhone: '',
  smsMessage: '',
};

function loadLocalItems(): SavedQRItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEEDED_QR_ITEMS));
      return SEEDED_QR_ITEMS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return SEEDED_QR_ITEMS;
  } catch {
    return SEEDED_QR_ITEMS;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signup');
  const [authModalReason, setAuthModalReason] = useState<'download' | 'default'>('default');
  const [exportingFormat, setExportingFormat] = useState<'png' | 'svg' | null>(null);
  const [pendingDownload, setPendingDownload] = useState<{
    format: 'png' | 'svg';
    source: 'studio' | 'saved';
    item?: SavedQRItem;
  } | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const parsePathRoute = (path: string): '/' | '/kilolo' | '/promo' => {
    const clean = path.replace(/\/+$/, '');
    if (clean === '/kilolo') return '/kilolo';
    if (clean === '/promo') return '/promo';
    return '/';
  };
  const [activeRoute, setActiveRoute] = useState<'/' | '/kilolo' | '/promo'>(() =>
    parsePathRoute(window.location.pathname)
  );
  const isDashboardRoute = activeRoute === '/kilolo';
  const isPromoRoute = activeRoute === '/promo';
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const navigateToRoute = (target: '/' | '/kilolo' | '/promo') => {
    setActiveRoute(target);
    setFolderModalOpen(false);
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPopState = () => {
      setActiveRoute(parsePathRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        ensureUserProfile(nextUser).catch(() => {
          // handled via structured logger
        });
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [userMenuOpen]);

  // Sync SEO canonical URL & title
  useEffect(() => {
    const canonicalHref = window.location.origin + window.location.pathname;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalHref;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalHref;
    document.title = isPromoRoute
      ? 'Launch Promo Studio – QR Studio'
      : isDashboardRoute
        ? 'My QR Codes – QR Studio'
        : 'QR Studio – Free Instant QR Code Generator';
  }, [isDashboardRoute, isPromoRoute]);

  // Saved QR records (local for guests, Firestore cloud-synced when signed in)
  const [localItems, setLocalItems] = useState<SavedQRItem[]>(() => loadLocalItems());
  const [cloudItems, setCloudItems] = useState<SavedQRItem[]>([]);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localItems));
    } catch {
      // ignore quota errors
    }
  }, [localItems]);

  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) {
      setCloudItems([]);
      setIsLoadingCloud(false);
      return;
    }
    setIsLoadingCloud(true);
    const unsub = subscribeUserQRCodes(
      uid,
      (items) => {
        setCloudItems(items);
        setIsLoadingCloud(false);
      },
      () => {
        setIsLoadingCloud(false);
      }
    );
    return unsub;
  }, [authReady, uid]);

  const savedItems = user ? cloudItems : localItems;

  // Active single-canvas QR state (explicit Generate step so QR never flickers while typing)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<QRTypeId>('website');
  const [qrName, setQrName] = useState<string>('Website QR');
  const [mode, setMode] = useState<QRMode>('static');
  const [slug, setSlug] = useState<string>('site-qr');
  const [content, setContent] = useState<QRContentData>({
    ...INITIAL_CLEAN_CONTENT,
  });
  const [design, setDesign] = useState<QRDesignConfig>({ ...INITIAL_SKY_DESIGN });
  const [generatedPayload, setGeneratedPayload] = useState<string | null>(null);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [simulatorItemId, setSimulatorItemId] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const encodedData = useMemo(
    () => getEncodedQRData(selectedType, mode, slug, content),
    [selectedType, mode, slug, content]
  );

  const handleGenerate = () => {
    if (selectedType === 'website' && !content.websiteUrl.trim()) {
      flashStatus('Paste a link first');
      return;
    }
    if (selectedType === 'whatsapp' && !content.whatsappPhone.trim()) {
      flashStatus('Enter a WhatsApp phone number first');
      return;
    }
    if (selectedType === 'wifi' && !content.wifiSsid.trim()) {
      flashStatus('Enter your WiFi network name first');
      return;
    }
    if (selectedType === 'email' && !content.emailTo.trim()) {
      flashStatus('Enter an email address first');
      return;
    }
    if (selectedType === 'phone' && !content.phoneNumber.trim()) {
      flashStatus('Enter a phone number first');
      return;
    }
    if (selectedType === 'sms' && !content.smsPhone.trim()) {
      flashStatus('Enter a recipient phone number first');
      return;
    }

    setGeneratedPayload(encodedData);
  };

  const openAuthModal = (
    targetMode: 'signin' | 'signup',
    reason: 'download' | 'default' = 'default'
  ) => {
    setAuthModalMode(targetMode);
    setAuthModalReason(reason);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUserMenuOpen(false);
    setFolderModalOpen(false);
    setEditingId(null);
    flashStatus('Signed out');
  };

  const handleSelectType = (typeId: QRTypeId) => {
    const meta = QR_TYPE_MAP[typeId];
    setSelectedType(typeId);
    setMode('static');
    setQrName(`${meta.title} QR`);
    setSlug(generateRandomSlug(typeId));
    setGeneratedPayload(null);
    if (typeId === 'whatsapp') {
      setDesign((prev) => ({
        ...prev,
        frameLabel: 'CHAT WITH US',
        logoPreset: prev.customLogoDataUrl ? 'custom' : 'whatsapp',
        errorCorrection: 'H',
      }));
    } else {
      setDesign((prev) => ({
        ...prev,
        frameLabel: meta.defaultFrameLabel,
        logoPreset: prev.customLogoDataUrl ? 'custom' : 'none',
        errorCorrection: prev.customLogoDataUrl ? 'H' : 'M',
      }));
    }
  };

  const handleResetCanvas = () => {
    setEditingId(null);
    setSelectedType('website');
    setMode('static');
    setQrName('Website QR');
    setSlug(generateRandomSlug('website'));
    setContent({ ...INITIAL_CLEAN_CONTENT });
    setDesign({ ...INITIAL_SKY_DESIGN });
    setGeneratedPayload(null);
    navigateToRoute('/');
  };

  const handlePatchContent = (patch: Partial<QRContentData>) => {
    setContent((prev) => ({ ...prev, ...patch }));
  };

  const handlePatchDesign = (patch: Partial<QRDesignConfig>) => {
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const saveStudioDraftToCloud = async (targetUser: User) => {
    const derivedName =
      selectedType === 'website' && content.websiteUrl.trim()
        ? content.websiteUrl.replace(/^https?:\/\//i, '').slice(0, 42)
        : selectedType === 'wifi' && content.wifiSsid.trim()
          ? `WiFi · ${content.wifiSsid.trim().slice(0, 34)}`
          : qrName.trim() || `${QR_TYPE_MAP[selectedType]?.title || 'Custom'} QR`;
    const finalSlug = finalizeSlug(slug || generateRandomSlug(selectedType));

    if (editingId) {
      await updateCloudQRCode(editingId, {
        name: derivedName,
        type: selectedType,
        mode,
        slug: finalSlug,
        content: { ...content },
        design: { ...design },
      });
    } else {
      const newId = await createCloudQRCode(targetUser.uid, {
        name: derivedName,
        type: selectedType,
        mode,
        slug: finalSlug,
        content: { ...content },
        design: { ...design },
        active: true,
      });
      setEditingId(newId);
    }
  };

  const executeDownload = async (
    format: 'png' | 'svg',
    source: 'studio' | 'saved',
    targetUser: User,
    savedItem?: SavedQRItem
  ) => {
    setExportingFormat(format);
    try {
      if (source === 'saved' && savedItem) {
        const payload = getEncodedQRData(
          savedItem.type,
          savedItem.mode,
          savedItem.slug,
          savedItem.content
        );
        const filenameBase = savedItem.name.trim() || `qr-studio-${savedItem.type}`;
        if (format === 'svg') {
          await downloadQRAsSvg(payload, savedItem.design, filenameBase);
          flashStatus(`Downloaded ${savedItem.name} (SVG)`);
        } else {
          await downloadQRAsPng(payload, savedItem.design, filenameBase, 2048);
          flashStatus(`Downloaded ${savedItem.name} (PNG)`);
        }
        return;
      }

      const filenameBase =
        selectedType === 'website' && content.websiteUrl.trim()
          ? content.websiteUrl.replace(/^https?:\/\//i, '').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 32)
          : selectedType === 'wifi' && content.wifiSsid.trim()
            ? `wifi-${content.wifiSsid.trim().replace(/[^a-z0-9-_]+/gi, '-').slice(0, 28)}`
            : qrName.trim() || `qr-studio-${selectedType}`;
      const payload =
        generatedPayload || getEncodedQRData(selectedType, mode, slug, content);
      if (format === 'svg') {
        await downloadQRAsSvg(payload, design, filenameBase);
      } else {
        await downloadQRAsPng(payload, design, filenameBase, 2048);
      }

      try {
        await saveStudioDraftToCloud(targetUser);
        flashStatus(
          format === 'svg'
            ? 'Downloaded SVG & saved to My QRs'
            : 'Downloaded PNG & saved to My QRs'
        );
      } catch {
        flashStatus(
          format === 'svg'
            ? 'Downloaded SVG (cloud save will retry next time)'
            : 'Downloaded PNG (cloud save will retry next time)'
        );
      }
    } finally {
      setExportingFormat(null);
    }
  };

  const handleRequestDownload = (
    format: 'png' | 'svg',
    source: 'studio' | 'saved' = 'studio',
    savedItem?: SavedQRItem
  ) => {
    if (!user) {
      setPendingDownload({ format, source, item: savedItem });
      openAuthModal('signup', 'download');
      return;
    }
    executeDownload(format, source, user, savedItem).catch(() => {
      flashStatus('Could not download right now — please try again');
    });
  };

  const handleAuthSuccess = (signedInUser: User, isNewUser?: boolean) => {
    if (pendingDownload) {
      const { format, source, item } = pendingDownload;
      setPendingDownload(null);
      executeDownload(format, source, signedInUser, item)
        .then(() => {
          if (isNewUser) {
            flashStatus('Account created — downloaded & saved to My QRs');
          }
        })
        .catch(() => {
          flashStatus('Signed in — tap Download to save your QR');
        });
    } else {
      flashStatus(
        isNewUser ? 'Account created — welcome to QR Studio!' : 'Welcome back'
      );
    }
  };

  const handleSeedCloudSamples = async () => {
    if (!user) return;
    for (const sample of SEEDED_QR_ITEMS) {
      await createCloudQRCode(user.uid, {
        name: sample.name,
        type: sample.type,
        mode: sample.mode,
        slug: sample.slug,
        content: sample.content,
        design: sample.design,
        active: sample.active,
      });
    }
    flashStatus('Added 3 sample templates');
  };

  const handleEditSaved = (item: SavedQRItem) => {
    const loadedContent = { ...DEFAULT_CONTENT, ...item.content };
    setEditingId(item.id);
    setSelectedType(item.type);
    setQrName(item.name);
    setMode(item.mode);
    setSlug(item.slug);
    setContent(loadedContent);
    setDesign({ ...INITIAL_SKY_DESIGN, ...item.design });
    setGeneratedPayload(
      getEncodedQRData(item.type, item.mode, item.slug, loadedContent)
    );
    navigateToRoute('/');
    flashStatus(`Loaded "${item.name}"`);
  };

  const handleDuplicateSaved = async (item: SavedQRItem) => {
    const newSlug = generateRandomSlug(item.type);
    if (user) {
      await createCloudQRCode(user.uid, {
        name: `${item.name} (Copy)`,
        type: item.type,
        mode: item.mode,
        slug: newSlug,
        content: item.content,
        design: item.design,
        active: item.active,
      });
      flashStatus('Duplicated QR code');
      return;
    }
    const now = new Date().toISOString();
    const copy: SavedQRItem = {
      ...item,
      id: `qr-${Date.now()}`,
      name: `${item.name} (Copy)`,
      slug: newSlug,
      scans: 0,
      createdAt: now,
      updatedAt: now,
    };
    setLocalItems((prev) => [copy, ...prev]);
    flashStatus('Duplicated QR code');
  };

  const handleDeleteSaved = async (id: string) => {
    if (editingId === id) setEditingId(null);
    if (simulatorItemId === id) setSimulatorItemId(null);
    if (user) {
      await deleteCloudQRCode(id);
      flashStatus('Deleted QR code');
      return;
    }
    setLocalItems((prev) => prev.filter((item) => item.id !== id));
    flashStatus('Deleted QR code');
  };

  const handleToggleActive = async (id: string) => {
    const target = savedItems.find((i) => i.id === id);
    if (!target) return;
    if (user) {
      await toggleCloudQRCodeActive(id, !target.active);
      return;
    }
    setLocalItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleSimulateScan = async (id: string) => {
    if (user) {
      await incrementCloudQRCodeScan(id);
      flashStatus('Recorded scan (+1)');
      return;
    }
    setLocalItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, scans: item.scans + 1 } : item
      )
    );
    flashStatus('Recorded scan (+1)');
  };

  const handleOpenSimulator = (item: SavedQRItem) => {
    setSimulatorItemId(item.id);
    if (item.mode === 'static' || item.active) {
      if (user) {
        incrementCloudQRCodeScan(item.id).catch(() => {});
      } else {
        setLocalItems((prev) =>
          prev.map((entry) =>
            entry.id === item.id ? { ...entry, scans: entry.scans + 1 } : entry
          )
        );
      }
    }
  };

  const simulatorItem = useMemo(
    () => savedItems.find((i) => i.id === simulatorItemId) || null,
    [savedItems, simulatorItemId]
  );

  const userInitials = getMonogramInitials(
    user?.displayName || user?.email || 'QS'
  );

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip flex flex-col studio-canvas text-[#111113] dark:text-white transition-colors duration-200">
      {/* Floating Status Toast */}
      {statusMessage && (() => {
        const isErrorToast = /could not|failed|unable|error/i.test(statusMessage);
        return (
          <div
            role="status"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 dark:bg-[#141417]/95 border border-zinc-200 dark:border-white/[0.12] text-[12px] sm:text-[12.5px] font-medium text-zinc-900 dark:text-white shadow-[0_12px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md amicro-dropdown-in"
          >
            {isErrorToast ? (
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
            ) : (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            )}
            <span className="truncate">{statusMessage}</span>
          </div>
        );
      })()}

      {/* Clean Minimal Top Bar — fits cleanly down to 320px with zero clipping */}
      <header className="w-full px-3 sm:px-7 pt-3.5 sm:pt-5 flex items-center justify-between gap-2 z-30">
        <button
          type="button"
          onClick={handleResetCanvas}
          title="Reset to new link QR"
          className="flex items-center text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-white rounded-xl"
        >
          <BrandLogo size="sm" />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Folder Button — ONLY visible when signed in (or Back button on /kilolo or /promo) */}
          {isDashboardRoute || isPromoRoute ? (
            <button
              type="button"
              onClick={() => navigateToRoute('/')}
              aria-label="Back to Generator"
              title="Back to Generator"
              className="h-8.5 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-50 dark:hover:bg-[#1d1d22] text-zinc-800 dark:text-zinc-200 dark:hover:text-white text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Generator</span>
              <span className="sm:hidden">Back</span>
            </button>
          ) : user ? (
            <button
              type="button"
              onClick={() => setFolderModalOpen(true)}
              className="h-8.5 sm:h-9 px-2.5 sm:px-3.5 rounded-full bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-50 dark:hover:bg-[#1d1d22] text-zinc-800 dark:text-zinc-200 dark:hover:text-white text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <Folder className="w-3.5 h-3.5 fill-zinc-200 dark:fill-white/15 text-zinc-700 dark:text-zinc-200 shrink-0" />
              <span className="hidden sm:inline">My QRs</span>
              <span className="font-mono text-[11px] opacity-65 tabular-nums">
                {savedItems.length}
              </span>
            </button>
          ) : null}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-50 dark:hover:bg-[#1d1d22] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs shrink-0"
          >
            {darkMode ? (
              <Sun key="sun" className="w-4 h-4 amicro-icon-swap" strokeWidth={1.75} />
            ) : (
              <Moon key="moon" className="w-4 h-4 amicro-icon-swap" strokeWidth={1.75} />
            )}
          </button>

          {/* Account Pill */}
          {user ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-expanded={userMenuOpen}
                className="h-9 pl-1.5 pr-2.5 rounded-full bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-50 dark:hover:bg-[#1d1d22] inline-flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] text-[10.5px] font-semibold flex items-center justify-center">
                    {userInitials}
                  </span>
                )}
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 transition-transform duration-150 ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/[0.1] shadow-[0_16px_44px_rgba(0,0,0,0.12)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.7)] p-1.5 z-50 amicro-dropdown-in">
                  <div className="px-3 py-2 border-b border-zinc-100 dark:border-white/[0.07]">
                    <div className="text-[13px] font-semibold text-zinc-900 dark:text-white truncate">
                      {user.displayName || 'QR Studio Member'}
                    </div>
                    <div className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                      {user.email}
                    </div>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setFolderModalOpen(true);
                        setUserMenuOpen(false);
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-medium text-zinc-800 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06] dark:hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Folder className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-300" />
                        My QR Folder
                      </span>
                      <span className="font-mono text-[11px] opacity-70 tabular-nums">
                        {savedItems.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="h-8.5 sm:h-9 px-3 sm:px-4 rounded-full bg-[#111113] dark:bg-white hover:opacity-90 text-white dark:text-[#09090B] text-[12px] sm:text-[12.5px] font-semibold transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Content: Launch Promo Studio (/promo), Folder Dashboard (/kilolo), or Instant QR Generator (/) */}
      {isPromoRoute ? (
        <main className="flex-1 w-full">
          <PromoStudioPage
            onBackToGenerator={() => navigateToRoute('/')}
            onNotify={flashStatus}
          />
        </main>
      ) : isDashboardRoute ? (
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-24">
          <div className="amicro-modal-in">
            <MyQRCodesView
              items={savedItems}
              isSignedIn={Boolean(user)}
              isLoadingCloud={isLoadingCloud}
              onCreateNew={handleResetCanvas}
              onEdit={handleEditSaved}
              onDuplicate={handleDuplicateSaved}
              onDelete={handleDeleteSaved}
              onToggleActive={handleToggleActive}
              onOpenSimulator={handleOpenSimulator}
              onRequestDownload={(item, fmt) =>
                handleRequestDownload(fmt, 'saved', item)
              }
              onOpenAuth={(m) => openAuthModal(m, 'default')}
              onSeedCloudSamples={handleSeedCloudSamples}
            />
          </div>
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center px-2.5 sm:px-4 pb-28 sm:pb-20 pt-3 sm:pt-2">
          <SkyQRStudio
            selectedType={selectedType}
            content={content}
            design={design}
            slug={slug}
            draftPayload={encodedData}
            generatedPayload={generatedPayload}
            isSignedIn={Boolean(user)}
            exportingFormat={exportingFormat}
            onSelectType={handleSelectType}
            onChangeContent={handlePatchContent}
            onChangeDesign={handlePatchDesign}
            onGenerate={handleGenerate}
            onNotify={flashStatus}
            onRequestDownload={(fmt) => handleRequestDownload(fmt, 'studio')}
          />
        </main>
      )}

      {/* Folder-Style Modal Overlay when clicking the Folder icon while signed in */}
      {folderModalOpen && !isDashboardRoute && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/45 dark:bg-black/70 backdrop-blur-sm amicro-backdrop-in"
          onClick={() => setFolderModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[86vh] overflow-y-auto studio-scroll amicro-modal-in"
          >
            <MyQRCodesView
              items={savedItems}
              isSignedIn={Boolean(user)}
              isLoadingCloud={isLoadingCloud}
              onCreateNew={() => {
                setFolderModalOpen(false);
                handleResetCanvas();
              }}
              onEdit={handleEditSaved}
              onDuplicate={handleDuplicateSaved}
              onDelete={handleDeleteSaved}
              onToggleActive={handleToggleActive}
              onOpenSimulator={handleOpenSimulator}
              onRequestDownload={(item, fmt) =>
                handleRequestDownload(fmt, 'saved', item)
              }
              onOpenAuth={(m) => {
                setFolderModalOpen(false);
                openAuthModal(m, 'default');
              }}
              onSeedCloudSamples={handleSeedCloudSamples}
              onClose={() => setFolderModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Floating Creator Attribution Popover Widget */}
      <CreatorBadgeWidget />

      {/* Sign Up / Sign In Modal */}
      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        reason={authModalReason}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingDownload(null);
        }}
        onSuccess={handleAuthSuccess}
      />

      {/* Preview & Test Scan Modal */}
      <RedirectSimulatorModal
        item={simulatorItem}
        onClose={() => setSimulatorItemId(null)}
        onSimulateScan={handleSimulateScan}
        onToggleActive={handleToggleActive}
      />
    </div>
  );
}
