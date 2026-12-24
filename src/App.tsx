import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  Check,
  ChevronDown,
  Eye,
  LogOut,
  Menu,
  Moon,
  Plus,
  QrCode,
  Sun,
  X,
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
import { HomePage } from './components/HomePage';
import { MyQRCodesView } from './components/MyQRCodesView';
import { PreviewPane } from './components/PreviewPane';
import { RedirectSimulatorModal } from './components/RedirectSimulatorModal';
import { StepContentForm } from './components/StepContentForm';
import { StepDesignStudio } from './components/StepDesignStudio';
import { StepSelectType } from './components/StepSelectType';

const STORAGE_KEY = 'qr_studio_items_v2';
const THEME_KEY = 'qr_studio_theme';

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
  // Dual-theme state synced cleanly to <html class="dark">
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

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

  // Close user menu on outside click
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

  // Top-level navigation & stepper
  const [view, setView] = useState<'home' | 'studio' | 'dashboard'>('home');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [previewMode, setPreviewMode] = useState<'phone' | 'qr'>('phone');
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  // Sync canonical URL, og:url, and dynamic page titles for SEO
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

    if (view === 'home') {
      document.title = 'QR Studio – Free QR Code Generator & Design Studio';
    } else if (view === 'studio') {
      document.title = 'Create QR Code – Free Custom QR Designer | QR Studio';
    } else {
      document.title = 'My QR Codes – Saved Library | QR Studio';
    }
  }, [view]);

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

  // Active Studio draft state (defaulting cleanly to List of Links or Website with clean domain)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<QRTypeId>('links');
  const [hoveredType, setHoveredType] = useState<QRTypeId | null>(null);
  const [qrName, setQrName] = useState<string>('List of Links QR');
  const [mode, setMode] = useState<QRMode>('dynamic');
  const [slug, setSlug] = useState<string>('links-ythnxb');
  const [content, setContent] = useState<QRContentData>({ ...DEFAULT_CONTENT });
  const [design, setDesign] = useState<QRDesignConfig>({
    ...DEFAULT_DESIGN,
    frameLabel: 'VIEW LINKS',
    logoPreset: 'link',
  });

  // Quick ephemeral status feedback
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Simulator modal item ID
  const [simulatorItemId, setSimulatorItemId] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const activePreviewType = step === 1 && hoveredType ? hoveredType : selectedType;

  const encodedData = useMemo(
    () => getEncodedQRData(activePreviewType, mode, slug, content),
    [activePreviewType, mode, slug, content]
  );

  const openAuthModal = (
    targetMode: 'signin' | 'signup',
    reason: 'download' | 'default' = 'default'
  ) => {
    setAuthModalMode(targetMode);
    setAuthModalReason(reason);
    setAuthModalOpen(true);
    setMobileNavOpen(false);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUserMenuOpen(false);
    setEditingId(null);
    flashStatus('Signed out');
  };

  const handleSelectType = (typeId: QRTypeId, advance = false) => {
    const meta = QR_TYPE_MAP[typeId];
    setSelectedType(typeId);
    setHoveredType(null);
    if (!editingId) {
      setMode(meta.defaultMode);
      setQrName(`${meta.title} QR`);
      setSlug(typeId === 'links' ? 'links-ythnxb' : generateRandomSlug(typeId));
      setDesign((prev) => ({
        ...prev,
        frameLabel: meta.defaultFrameLabel,
        logoPreset: meta.defaultPresetLogo,
      }));
    }
    if (advance) {
      setStep(2);
    }
  };

  const handlePatchContent = (patch: Partial<QRContentData>) => {
    setContent((prev) => ({ ...prev, ...patch }));
  };

  const handlePatchDesign = (patch: Partial<QRDesignConfig>) => {
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const handleLaunchStudio = (initialType?: QRTypeId) => {
    setEditingId(null);
    setHoveredType(null);
    setContent({ ...DEFAULT_CONTENT });

    if (initialType) {
      const meta = QR_TYPE_MAP[initialType];
      setSelectedType(initialType);
      setQrName(`${meta.title} QR`);
      setMode(meta.defaultMode);
      setSlug(
        initialType === 'links' ? 'links-ythnxb' : generateRandomSlug(initialType)
      );
      setDesign({
        ...DEFAULT_DESIGN,
        frameLabel: meta.defaultFrameLabel,
        logoPreset: meta.defaultPresetLogo,
      });
      setStep(2);
      setPreviewMode('phone');
    } else {
      setSelectedType('links');
      setQrName('List of Links QR');
      setMode('dynamic');
      setSlug('links-ythnxb');
      setDesign({ ...DEFAULT_DESIGN, frameLabel: 'VIEW LINKS', logoPreset: 'link' });
      setStep(1);
      setPreviewMode('phone');
    }

    setView('studio');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveStudioDraftToCloud = async (targetUser: User) => {
    const finalName =
      qrName.trim() || `${QR_TYPE_MAP[selectedType]?.title || 'Custom'} QR`;
    const finalSlug = finalizeSlug(slug || generateRandomSlug(selectedType));

    if (editingId) {
      await updateCloudQRCode(editingId, {
        name: finalName,
        type: selectedType,
        mode,
        slug: finalSlug,
        content: { ...content },
        design: { ...design },
      });
    } else {
      const newId = await createCloudQRCode(targetUser.uid, {
        name: finalName,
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

      const filenameBase = qrName.trim() || `qr-studio-${selectedType}`;
      const payload = getEncodedQRData(selectedType, mode, slug, content);
      if (format === 'svg') {
        await downloadQRAsSvg(payload, design, filenameBase);
      } else {
        await downloadQRAsPng(payload, design, filenameBase, 2048);
      }

      // Automatically save/update to the user's free cloud library on download
      await saveStudioDraftToCloud(targetUser);
      flashStatus(
        format === 'svg'
          ? 'Downloaded SVG & saved to your library'
          : 'Downloaded PNG & saved to your library'
      );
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

  const handleAuthSuccess = (signedInUser: User) => {
    if (pendingDownload) {
      const { format, source, item } = pendingDownload;
      setPendingDownload(null);
      executeDownload(format, source, signedInUser, item).catch(() => {
        flashStatus('Signed in — click download to save your file');
      });
    } else {
      flashStatus('Signed in — ready to download & sync');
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
    setEditingId(item.id);
    setSelectedType(item.type);
    setHoveredType(null);
    setQrName(item.name);
    setMode(item.mode);
    setSlug(item.slug);
    setContent({ ...DEFAULT_CONTENT, ...item.content });
    setDesign({ ...DEFAULT_DESIGN, ...item.design });
    setStep(2);
    setPreviewMode('phone');
    setView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      flashStatus('Duplicated in cloud');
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
      flashStatus('Deleted from cloud');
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
        incrementCloudQRCodeScan(item.id).catch(() => {
          // logged
        });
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

  const handleStepClick = (targetStep: 1 | 2 | 3) => {
    setStep(targetStep);
    if (targetStep === 3) {
      setPreviewMode('qr');
    }
  };

  const userInitials = getMonogramInitials(
    user?.displayName || user?.email || 'QS'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#09090B] text-[#111111] dark:text-[#FAFAFA] transition-colors duration-150">
      {/* Sticky Minimalist Top Bar */}
      <header className="sticky top-0 z-40 h-15 bg-white/92 dark:bg-[#0C0C0F]/92 backdrop-blur-md border-b border-[#E5E7EB] dark:border-[#222228]">
        <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Zone 1: Clean QR Studio Brand Logo */}
          <button
            type="button"
            onClick={() => {
              setView('home');
              setMobileNavOpen(false);
            }}
            className="flex items-center text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-white rounded-lg"
          >
            <BrandLogo size="md" />
          </button>

          {/* Zone 2: Desktop Primary Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#16161B]"
          >
            <button
              type="button"
              onClick={() => setView('home')}
              className={`h-8 px-3.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                view === 'home'
                  ? 'bg-white dark:bg-[#27272E] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setView('studio')}
              className={`h-8 px-3.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                view === 'studio'
                  ? 'bg-white dark:bg-[#27272E] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              Studio
            </button>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className={`h-8 px-3.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                view === 'dashboard'
                  ? 'bg-white dark:bg-[#27272E] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              My QR Codes
              <span className="font-mono text-[11.5px] opacity-65 tabular-nums">
                {savedItems.length}
              </span>
            </button>
          </nav>

          {/* Zone 3: Status, Theme Toggle, Auth / User Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {statusMessage && (
              <div
                role="status"
                className="hidden xl:inline-flex items-center gap-1.5 text-[12px] font-medium text-[#16A34A] dark:text-[#4ADE80] whitespace-nowrap mr-1"
              >
                <Check className="w-3.5 h-3.5" />
                {statusMessage}
              </div>
            )}

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#141418] text-[#3F3F46] dark:text-[#E4E4E7] hover:border-[#111111] dark:hover:border-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              {darkMode ? (
                <Sun key="sun" className="w-4 h-4 amicro-icon-swap" strokeWidth={1.75} />
              ) : (
                <Moon key="moon" className="w-4 h-4 amicro-icon-swap" strokeWidth={1.75} />
              )}
            </button>

            {/* Auth Controls */}
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-expanded={userMenuOpen}
                  className="h-9 pl-1.5 pr-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#141418] hover:border-[#111111] dark:hover:border-white inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[10.5px] font-semibold flex items-center justify-center">
                      {userInitials}
                    </span>
                  )}
                  <span className="hidden sm:inline text-[12.5px] font-medium text-[#111111] dark:text-white max-w-[100px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#71717A] transition-transform duration-150 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#141418] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_16px_44px_rgba(0,0,0,0.14)] p-1.5 z-50 amicro-dropdown-in">
                    <div className="px-3 py-2 border-b border-[#F4F4F5] dark:border-[#222228]">
                      <div className="text-[13px] font-semibold text-[#111111] dark:text-white truncate">
                        {user.displayName || 'QR Studio Member'}
                      </div>
                      <div className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                        {user.email}
                      </div>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setView('dashboard');
                          setUserMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-medium text-[#18181B] dark:text-[#E4E4E7] hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <QrCode className="w-3.5 h-3.5" />
                          My QR Codes
                        </span>
                        <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                          {savedItems.length}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="h-9 px-3 rounded-xl text-[13px] font-medium text-[#52525B] dark:text-[#D4D4D8] hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="h-9 px-3.5 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13px] font-medium hover:opacity-90 active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#141418] text-[#111111] dark:text-white flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="w-4 h-4 amicro-icon-swap" />
              ) : (
                <Menu className="w-4 h-4 amicro-icon-swap" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileNavOpen && (
          <div className="md:hidden border-b border-[#E5E7EB] dark:border-[#222228] bg-white dark:bg-[#0E0E12] px-4 py-3 space-y-2 amicro-dropdown-in">
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'home' as const, label: 'Home' },
                  { id: 'studio' as const, label: 'Studio' },
                  { id: 'dashboard' as const, label: `My QRs (${savedItems.length})` },
                ]
              ).map((navItem) => (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => {
                    setView(navItem.id);
                    setMobileNavOpen(false);
                  }}
                  className={`h-9 rounded-xl text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    view === navItem.id
                      ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                      : 'bg-[#F4F4F5] dark:bg-[#18181C] text-[#3F3F46] dark:text-[#D4D4D8]'
                  }`}
                >
                  {navItem.label}
                </button>
              ))}
            </div>
            {!user && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="h-9 rounded-xl border border-[#E5E7EB] dark:border-[#27272D] text-[12.5px] font-medium text-[#111111] dark:text-white cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="h-9 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-medium cursor-pointer"
                >
                  Sign Up Free
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
        {view === 'home' && (
          <HomePage
            isSignedIn={Boolean(user)}
            onLaunchStudio={handleLaunchStudio}
            onOpenDashboard={() => setView('dashboard')}
            onOpenAuth={openAuthModal}
          />
        )}

        {view === 'studio' && (
          <div className="space-y-5">
            {/* 3-Step Horizontal Stepper */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB] dark:border-[#242429]">
              <ol className="flex items-center gap-2 sm:gap-3.5 overflow-x-auto pb-0.5 sm:pb-0">
                {(
                  [
                    { num: 1 as const, label: 'Pick Type' },
                    { num: 2 as const, label: 'Add Info' },
                    { num: 3 as const, label: 'Design & Download' },
                  ]
                ).map((item, idx) => {
                  const isCurrent = step === item.num;
                  const isCompleted = step > item.num;
                  return (
                    <li key={item.num} className="flex items-center gap-2 sm:gap-3.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStepClick(item.num)}
                        className={`inline-flex items-center gap-2 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isCurrent
                            ? 'text-[#111111] dark:text-white'
                            : isCompleted
                              ? 'text-[#52525B] dark:text-[#D4D4D8] hover:text-[#111111] dark:hover:text-white'
                              : 'text-[#A1A1AA] dark:text-[#71717A] hover:text-[#52525B] dark:hover:text-[#D4D4D8]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center transition-colors ${
                            isCurrent
                              ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                              : isCompleted
                                ? 'bg-[#E4E4E7] dark:bg-[#27272D] text-[#111111] dark:text-white'
                                : 'border border-[#D4D4D8] dark:border-[#3F3F46] text-[#71717A]'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.num}
                        </span>
                        <span>{item.label}</span>
                      </button>
                      {idx < 2 && (
                        <span
                          aria-hidden="true"
                          className="w-5 h-px bg-[#E5E7EB] dark:bg-[#27272D]"
                        />
                      )}
                    </li>
                  );
                })}
              </ol>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                {/* Mobile / Tablet Quick Preview Drawer Toggle */}
                <button
                  type="button"
                  onClick={() => setMobilePreviewOpen((v) => !v)}
                  className="lg:hidden inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#121215] text-[12px] font-medium text-[#111111] dark:text-white cursor-pointer whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {mobilePreviewOpen ? 'Hide Preview' : 'Live Preview'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={() => handleLaunchStudio()}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#121215] text-[12px] font-medium text-[#52525B] dark:text-[#D4D4D8] hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Start New QR
                  </button>
                )}
              </div>
            </div>

            {/* Collapsible Mobile Live Preview above form when toggled on < lg */}
            {mobilePreviewOpen && (
              <div className="lg:hidden amicro-dropdown-in">
                <PreviewPane
                  previewMode={previewMode}
                  onChangePreviewMode={setPreviewMode}
                  activeType={activePreviewType}
                  isHoverPreviewing={Boolean(step === 1 && hoveredType)}
                  slug={slug}
                  encodedData={encodedData}
                  content={content}
                  design={design}
                  isSignedIn={Boolean(user)}
                  exportingFormat={exportingFormat}
                  onRequestDownload={(fmt) => handleRequestDownload(fmt, 'studio')}
                />
              </div>
            )}

            {/* 2-Column Responsive Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_344px] xl:grid-cols-[minmax(0,1fr)_364px] gap-6 xl:gap-8 items-start">
              <div className="min-w-0">
                {step === 1 && (
                  <StepSelectType
                    selectedType={selectedType}
                    onSelectType={handleSelectType}
                    onHoverType={setHoveredType}
                  />
                )}

                {step === 2 && (
                  <StepContentForm
                    qrName={qrName}
                    onChangeQrName={setQrName}
                    type={selectedType}
                    content={content}
                    onChangeContent={handlePatchContent}
                    onApplyLogoToQR={(logoDataUrl) => {
                      handlePatchDesign({
                        logoPreset: 'custom',
                        customLogoDataUrl: logoDataUrl,
                        errorCorrection: 'H',
                      });
                      flashStatus('Logo added to your QR code');
                    }}
                    onBack={() => setStep(1)}
                    onNext={() => {
                      setStep(3);
                      setPreviewMode('qr');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                )}

                {step === 3 && (
                  <StepDesignStudio
                    design={design}
                    onChangeDesign={handlePatchDesign}
                    onBack={() => setStep(2)}
                    onRequestDownload={(fmt) => handleRequestDownload(fmt, 'studio')}
                    isSignedIn={Boolean(user)}
                  />
                )}
              </div>

              <div className={mobilePreviewOpen ? 'hidden lg:block' : 'block'}>
                <PreviewPane
                  previewMode={previewMode}
                  onChangePreviewMode={setPreviewMode}
                  activeType={activePreviewType}
                  isHoverPreviewing={Boolean(step === 1 && hoveredType)}
                  slug={slug}
                  encodedData={encodedData}
                  content={content}
                  design={design}
                  isSignedIn={Boolean(user)}
                  exportingFormat={exportingFormat}
                  onRequestDownload={(fmt) => handleRequestDownload(fmt, 'studio')}
                />
              </div>
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <MyQRCodesView
            items={savedItems}
            isSignedIn={Boolean(user)}
            isLoadingCloud={isLoadingCloud}
            onCreateNew={() => handleLaunchStudio()}
            onEdit={handleEditSaved}
            onDuplicate={handleDuplicateSaved}
            onDelete={handleDeleteSaved}
            onToggleActive={handleToggleActive}
            onOpenSimulator={handleOpenSimulator}
            onRequestDownload={(item, fmt) => handleRequestDownload(fmt, 'saved', item)}
            onOpenAuth={(m) => openAuthModal(m, 'default')}
            onSeedCloudSamples={handleSeedCloudSamples}
          />
        )}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-[#E5E7EB] dark:border-[#222228] mt-12 pb-16 sm:pb-6">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#71717A] dark:text-[#A1A1AA]">
          <div className="flex items-center gap-2">
            <BrandLogo size="sm" />
            <span aria-hidden="true">·</span>
            <span>100% Free &amp; Community-Supported</span>
          </div>
          <span>
            Built by{' '}
            <a
              href="https://github.com/codewithvick"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#111111] dark:text-white hover:underline"
            >
              CodeWithVick
            </a>{' '}
            · Create, design, and download custom QR codes free
          </span>
        </div>
      </footer>

      {/* Floating Creator Attribution Popover Widget */}
      <CreatorBadgeWidget onOpenDashboard={() => setView('dashboard')} />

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
