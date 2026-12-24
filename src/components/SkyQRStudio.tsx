import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ImagePlus,
  Link2,
  Lock,
  LockOpen,
  Mail,
  MessageSquare,
  Palette,
  QrCode,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Wifi,
  X,
} from 'lucide-react';
import {
  DotStyle,
  EyeDotStyle,
  EyeStyle,
  FrameStyle,
  LogoShape,
  PresetLogoId,
  QRContentData,
  QRDesignConfig,
  QRTypeId,
} from '../types/qr';
import { PRESET_LOGOS, getPresetLogoDataUrl } from '../data/qrCatalog';
import { evaluateQRScannability } from '../utils/qrContrast';
import { formatInternationalPhone } from '../utils/qrPayload';
import { WhatsAppIcon } from './BrandIcons';
import { CountryCodeSelect } from './CountryCodeSelect';
import { LiveQRCode } from './LiveQRCode';
import { PhonePreview } from './PhonePreview';
import {
  DotPatternThumbnail,
  EyeDotThumbnail,
  EyeFrameThumbnail,
  FrameThumbnail,
} from './QRStyleThumbnails';

interface SkyQRStudioProps {
  selectedType: QRTypeId;
  content: QRContentData;
  design: QRDesignConfig;
  slug: string;
  draftPayload: string;
  generatedPayload: string | null;
  isSignedIn: boolean;
  exportingFormat: 'png' | 'svg' | null;
  onSelectType: (type: QRTypeId) => void;
  onChangeContent: (patch: Partial<QRContentData>) => void;
  onChangeDesign: (patch: Partial<QRDesignConfig>) => void;
  onGenerate: () => void;
  onNotify?: (msg: string) => void;
  onRequestDownload: (format: 'png' | 'svg') => void;
}

type FlowStage = 'step1' | 'step2' | 'logo-ask' | 'logo-pick';

const SIMPLE_TYPES: { id: QRTypeId; label: string }[] = [
  { id: 'website', label: 'Link' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'sms', label: 'Text' },
];

const COLOR_SWATCHES: { label: string; color: string }[] = [
  { label: 'Obsidian Ink', color: '#111113' },
  { label: 'Cobalt', color: '#2563EB' },
  { label: 'Emerald', color: '#059669' },
  { label: 'Crimson', color: '#DC2626' },
  { label: 'Amber', color: '#D97706' },
  { label: 'Slate', color: '#334155' },
];

interface FreeStyleTheme {
  id: string;
  label: string;
  preview: string;
  patch: Partial<QRDesignConfig>;
}

const FREE_STYLE_THEMES: FreeStyleTheme[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    preview: '#111113',
    patch: {
      fgColor: '#111113',
      fgColorSecondary: '#3F3F46',
      eyeColor: '#111113',
      frameColor: '#111113',
      bgColor: '#FFFFFF',
      useGradient: false,
      customEyeColor: false,
      dotStyle: 'rounded',
      eyeStyle: 'extra-rounded',
    },
  },
  {
    id: 'graphite',
    label: 'Graphite',
    preview: 'linear-gradient(135deg, #18181B, #52525B)',
    patch: {
      fgColor: '#18181B',
      fgColorSecondary: '#52525B',
      eyeColor: '#18181B',
      frameColor: '#18181B',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: false,
      dotStyle: 'square',
      eyeStyle: 'square',
    },
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    preview: 'linear-gradient(135deg, #1D4ED8, #2563EB)',
    patch: {
      fgColor: '#1D4ED8',
      fgColorSecondary: '#2563EB',
      eyeColor: '#1E3A8A',
      frameColor: '#1D4ED8',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: true,
      dotStyle: 'extra-rounded',
      eyeStyle: 'extra-rounded',
    },
  },
  {
    id: 'emerald',
    label: 'Emerald',
    preview: 'linear-gradient(135deg, #065F46, #059669)',
    patch: {
      fgColor: '#065F46',
      fgColorSecondary: '#059669',
      eyeColor: '#064E3B',
      frameColor: '#065F46',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: true,
      dotStyle: 'dots',
      eyeStyle: 'dot',
    },
  },
  {
    id: 'ember',
    label: 'Ember',
    preview: 'linear-gradient(135deg, #B91C1C, #EA580C)',
    patch: {
      fgColor: '#B91C1C',
      fgColorSecondary: '#EA580C',
      eyeColor: '#991B1B',
      frameColor: '#B91C1C',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: true,
      dotStyle: 'classy-rounded',
      eyeStyle: 'extra-rounded',
    },
  },
  {
    id: 'gold-ink',
    label: 'Gold Ink',
    preview: 'linear-gradient(135deg, #18181B 55%, #D97706 55%)',
    patch: {
      fgColor: '#18181B',
      fgColorSecondary: '#18181B',
      eyeColor: '#D97706',
      frameColor: '#18181B',
      bgColor: '#FFFDF7',
      useGradient: false,
      customEyeColor: true,
      dotStyle: 'classy',
      eyeStyle: 'extra-rounded',
    },
  },
];

const DOT_OPTIONS: { id: DotStyle; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'extra-rounded', label: 'Soft Pill' },
  { id: 'square', label: 'Classic' },
  { id: 'dots', label: 'Dots' },
  { id: 'classy-rounded', label: 'Fluid' },
  { id: 'classy', label: 'Sharp' },
];

const EYE_OPTIONS: { id: EyeStyle; label: string }[] = [
  { id: 'extra-rounded', label: 'Rounded' },
  { id: 'dot', label: 'Circle' },
  { id: 'square', label: 'Square' },
];

const EYE_DOT_OPTIONS: { id: EyeDotStyle; label: string }[] = [
  { id: 'dot', label: 'Dot' },
  { id: 'square', label: 'Square' },
];

const FRAME_OPTIONS: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'bottom-pill', label: 'Pill' },
  { id: 'top-badge', label: 'Bubble' },
  { id: 'minimal-border', label: 'Border' },
  { id: 'scan-card', label: 'Card' },
  { id: 'polaroid', label: 'Script' },
  { id: 'browser', label: 'Browser' },
  { id: 'ticket', label: 'Ticket' },
  { id: 'clipboard', label: 'Clip' },
  { id: 'envelope', label: 'Mail' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'bag', label: 'Bag' },
];

const LOGO_SHAPES: { id: LogoShape; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
];

function normalizeHexInput(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return null;
}

function detectSmartLogoFromInput(
  type: QRTypeId,
  content: QRContentData
): PresetLogoId {
  if (type === 'whatsapp') return 'whatsapp';
  if (type === 'wifi') return 'wifi';
  if (type === 'email') return 'mail';
  if (type === 'website') {
    const u = content.websiteUrl.toLowerCase();
    if (u.includes('instagram.com') || u.includes('instagr.am')) return 'instagram';
    if (u.includes('github.com')) return 'github';
    if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
    if (u.includes('x.com') || u.includes('twitter.com')) return 'x';
    if (u.includes('tiktok.com')) return 'tiktok';
    if (u.includes('linkedin.com')) return 'linkedin';
    if (u.includes('facebook.com') || u.includes('fb.com')) return 'facebook';
    if (u.includes('t.me') || u.includes('telegram')) return 'telegram';
    if (u.includes('spotify.com')) return 'spotify';
    if (u.includes('wa.me') || u.includes('whatsapp.com')) return 'whatsapp';
    if (u.includes('google.com')) return 'google';
    return 'link';
  }
  return 'star';
}

function HexColorField({
  label,
  value,
  onChange,
  onReset,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  onReset?: () => void;
}) {
  const [draft, setDraft] = useState(value.toUpperCase());

  useEffect(() => {
    setDraft(value.toUpperCase());
  }, [value]);

  const handleTextChange = (raw: string) => {
    const formatted = raw.startsWith('#') ? raw : raw ? `#${raw}` : '';
    setDraft(formatted.slice(0, 7).toUpperCase());
    const valid = normalizeHexInput(raw);
    if (valid) {
      onChange(valid);
    }
  };

  const handleBlur = () => {
    const valid = normalizeHexInput(draft);
    if (valid) {
      setDraft(valid);
      onChange(valid);
    } else {
      setDraft(value.toUpperCase());
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
        {onReset && value.toUpperCase() !== '#FFFFFF' && (
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] font-medium text-zinc-900 dark:text-zinc-200 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            White
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 h-9.5 px-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] focus-within:border-zinc-900 dark:focus-within:border-white/40 transition-colors">
        <label className="relative w-6 h-6 rounded-lg border border-black/15 dark:border-white/20 shrink-0 cursor-pointer overflow-hidden shadow-2xs">
          <span
            className="block w-full h-full"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`Pick ${label}`}
            className="sr-only"
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder="#111113"
          maxLength={7}
          spellCheck={false}
          aria-label={`${label} hex code`}
          className="flex-1 min-w-0 bg-transparent font-mono text-[12.5px] font-medium uppercase text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
        />
      </div>
    </div>
  );
}

export function SkyQRStudio({
  selectedType,
  content,
  design,
  slug,
  draftPayload,
  generatedPayload,
  isSignedIn,
  exportingFormat,
  onSelectType,
  onChangeContent,
  onChangeDesign,
  onGenerate,
  onNotify,
  onRequestDownload,
}: SkyQRStudioProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [showPhonePreview, setShowPhonePreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [quickHex, setQuickHex] = useState(design.fgColor.toUpperCase());

  // Interactive step-by-step guided flow (Input -> Optional Step 2 -> Boolean Logo Question -> Logo Picker -> Generated!)
  const [stage, setStage] = useState<FlowStage>('step1');
  const stepTwoInputRef = useRef<HTMLInputElement | null>(null);
  const tabsScrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const isMultiStepType =
    selectedType === 'wifi' ||
    selectedType === 'whatsapp' ||
    selectedType === 'sms' ||
    selectedType === 'email';

  const updateTabScrollArrows = () => {
    const el = tabsScrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateTabScrollArrows();
    const el = tabsScrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateTabScrollArrows);
    ro.observe(el);
    window.addEventListener('resize', updateTabScrollArrows);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateTabScrollArrows);
    };
  }, [editorOpen]);

  const scrollTabsBy = (delta: number) => {
    tabsScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  useEffect(() => {
    setQuickHex(design.fgColor.toUpperCase());
  }, [design.fgColor]);

  // Reset stage cleanly when switching QR type (stay ready if loading a saved QR)
  useEffect(() => {
    setStage('step1');
  }, [selectedType]);

  // Focus Step 2 input smoothly when advancing on WiFi / WhatsApp
  useEffect(() => {
    if (stage === 'step2') {
      window.setTimeout(() => {
        stepTwoInputRef.current?.focus();
      }, 40);
    }
  }, [stage]);

  const hasGenerated = Boolean(generatedPayload);
  const isUpToDate = hasGenerated && generatedPayload === draftPayload;

  // Check if primary input has real content typed
  const hasTypedPrimary = (() => {
    switch (selectedType) {
      case 'website':
        return Boolean(content.websiteUrl.replace(/^https?:\/\//i, '').trim());
      case 'wifi':
        return Boolean(content.wifiSsid.trim());
      case 'whatsapp':
        return Boolean(content.whatsappPhone.trim());
      case 'email':
        return Boolean(content.emailTo.trim());
      case 'phone':
        return Boolean(content.phoneNumber.trim());
      case 'sms':
        return Boolean(content.smsPhone.trim());
      default:
        return false;
    }
  })();

  // Clean summary string displayed in the macOS window address bar & breadcrumb
  const addressSummary = (() => {
    switch (selectedType) {
      case 'website': {
        const clean = content.websiteUrl.replace(/^https?:\/\//i, '').trim();
        return clean || 'qr-studio.app';
      }
      case 'wifi':
        return content.wifiSsid.trim()
          ? `Wi-Fi · ${content.wifiSsid.trim()}`
          : 'wifi://network';
      case 'whatsapp': {
        const fmt = formatInternationalPhone(
          content.whatsappCountryCode,
          content.whatsappPhone
        );
        return fmt.e164
          ? `wa.me/${fmt.e164.replace(/\D/g, '')}`
          : 'wa.me/whatsapp';
      }
      case 'email':
        return content.emailTo.trim() || 'mailto:hello@yoursite.com';
      case 'phone': {
        const fmt = formatInternationalPhone(
          content.phoneCountryCode,
          content.phoneNumber
        );
        return fmt.display ? `tel:${fmt.display}` : 'tel:+1 415 555 0194';
      }
      case 'sms': {
        const fmt = formatInternationalPhone(
          content.smsCountryCode || '+1',
          content.smsPhone
        );
        return fmt.display ? `sms:${fmt.display}` : 'sms:+1 415 555 0194';
      }
      default:
        return 'qr-studio.app';
    }
  })();

  const handleAdvanceFromStep1 = () => {
    if (!hasTypedPrimary) {
      if (selectedType === 'website') onNotify?.('Type or paste your link first');
      else if (selectedType === 'wifi') onNotify?.('Enter your WiFi network name first');
      else if (selectedType === 'whatsapp') onNotify?.('Enter a WhatsApp phone number first');
      else if (selectedType === 'email') onNotify?.('Enter an email address first');
      else if (selectedType === 'phone') onNotify?.('Enter a phone number first');
      else onNotify?.('Enter a recipient phone number first');
      return;
    }

    if (isMultiStepType) {
      setStage('step2');
    } else {
      setStage('logo-ask');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isUpToDate) return;

    if (stage === 'step1') {
      handleAdvanceFromStep1();
      return;
    }
    if (stage === 'step2') {
      setStage('logo-ask');
      return;
    }
    if (stage === 'logo-pick') {
      setStage('step1');
      onGenerate();
      return;
    }
  };

  // Boolean Answer 1: "Yes, add logo" -> smart-select matching logo & open quick picker
  const handleChooseYesLogo = () => {
    if (design.logoPreset === 'none' && !design.customLogoDataUrl) {
      const smartLogo = detectSmartLogoFromInput(selectedType, content);
      onChangeDesign({
        logoPreset: smartLogo,
        errorCorrection: 'H',
      });
    }
    setStage('logo-pick');
  };

  // Boolean Answer 2: "No, generate now" -> clear logo & generate immediately
  const handleChooseNoLogo = () => {
    onChangeDesign({
      logoPreset: 'none',
      customLogoDataUrl: null,
      errorCorrection: 'M',
    });
    setStage('step1');
    onGenerate();
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeDesign({
          logoPreset: 'custom',
          customLogoDataUrl: reader.result,
          errorCorrection: 'H',
        });
        setShowPhonePreview(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleApplyColor = (hex: string) => {
    const clean = hex.toUpperCase();
    onChangeDesign({
      fgColor: clean,
      eyeColor: clean,
      frameColor: clean,
      useGradient: false,
      customEyeColor: false,
    });
  };

  const scannability = evaluateQRScannability(design);

  const handleFixContrast = () => {
    if (scannability.canSwap) {
      const nextFg = design.bgColor.toUpperCase();
      const nextBg = design.fgColor.toUpperCase();
      onChangeDesign({
        fgColor: nextFg,
        eyeColor: nextFg,
        frameColor: nextFg,
        bgColor: nextBg,
        customEyeColor: false,
      });
      onNotify?.('Swapped to high-contrast scannable colors');
      return;
    }

    onChangeDesign({
      fgColor: '#111113',
      fgColorSecondary: '#3F3F46',
      eyeColor: '#111113',
      frameColor: '#111113',
      bgColor: '#FFFFFF',
      useGradient: false,
      customEyeColor: false,
    });
    onNotify?.('Reset to high-contrast scannable colors');
  };

  const handleQuickHexChange = (raw: string) => {
    const formatted = raw.startsWith('#') ? raw : raw ? `#${raw}` : '';
    setQuickHex(formatted.slice(0, 7).toUpperCase());
    const valid = normalizeHexInput(raw);
    if (valid) {
      handleApplyColor(valid);
    }
  };

  const handleCopyPayload = async () => {
    const valueToCopy = generatedPayload || draftPayload;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Keep https:// default seamless for website links without duplicate https://https://
  const rawWebsite = content.websiteUrl;
  const usesExplicitHttp = /^http:\/\//i.test(rawWebsite.trim());
  const displayWebsiteHost = rawWebsite.replace(/^https:\/\//i, '');

  const handleWebsiteInputChange = (val: string) => {
    const trimmed = val.trimStart();
    if (/^http:\/\//i.test(trimmed)) {
      onChangeContent({ websiteUrl: trimmed });
      return;
    }
    const withoutHttps = trimmed.replace(/^https:\/\//i, '');
    onChangeContent({
      websiteUrl: withoutHttps ? `https://${withoutHttps}` : '',
    });
  };

  // Total step count for the subtle progress dots
  const totalSteps = isMultiStepType ? 3 : 2;
  const activeStepNumber =
    stage === 'step1'
      ? 1
      : stage === 'step2'
        ? 2
        : isMultiStepType
          ? 3
          : 2;

  const renderInputControl = () => {
    switch (selectedType) {
      case 'whatsapp':
        if (stage === 'step1') {
          return (
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <div className="w-[100px] sm:w-[106px] shrink-0">
                <CountryCodeSelect
                  value={content.whatsappCountryCode}
                  onChange={(dialCode) =>
                    onChangeContent({ whatsappCountryCode: dialCode })
                  }
                />
              </div>
              <input
                type="tel"
                value={content.whatsappPhone}
                onChange={(e) =>
                  onChangeContent({ whatsappPhone: e.target.value })
                }
                placeholder="WhatsApp number"
                aria-label="WhatsApp phone number"
                className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          );
        }
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <WhatsAppIcon className="w-4.5 h-4.5 text-[#25D366] shrink-0" />
            <input
              ref={stepTwoInputRef}
              type="text"
              value={content.whatsappMessage}
              onChange={(e) =>
                onChangeContent({ whatsappMessage: e.target.value })
              }
              placeholder="Welcome message (optional)"
              aria-label="Pre-filled WhatsApp message"
              className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        );

      case 'wifi':
        if (stage === 'step1') {
          return (
            <div className="flex-1 flex items-center gap-2.5 min-w-0">
              <Wifi className="w-4.5 h-4.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
              <input
                type="text"
                value={content.wifiSsid}
                onChange={(e) => onChangeContent({ wifiSsid: e.target.value })}
                placeholder="Enter WiFi network name..."
                aria-label="WiFi network name"
                className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          );
        }
        if (content.wifiEncryption === 'nopass') {
          return (
            <div className="flex-1 flex items-center gap-2.5 min-w-0">
              <LockOpen className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-[14.5px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
                Open WiFi — no password required
              </span>
            </div>
          );
        }
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Lock className="w-4.5 h-4.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
            <input
              ref={stepTwoInputRef}
              type="text"
              value={content.wifiPassword}
              onChange={(e) =>
                onChangeContent({ wifiPassword: e.target.value })
              }
              placeholder="Enter WiFi password..."
              aria-label="WiFi password"
              className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        );

      case 'email':
        if (stage === 'step1') {
          return (
            <div className="flex-1 flex items-center gap-2.5 min-w-0">
              <Mail className="w-4.5 h-4.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
              <input
                type="email"
                value={content.emailTo}
                onChange={(e) => onChangeContent({ emailTo: e.target.value })}
                placeholder="hello@yoursite.com"
                aria-label="Email address"
                className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          );
        }
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Mail className="w-4.5 h-4.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
            <input
              ref={stepTwoInputRef}
              type="text"
              value={content.emailSubject}
              onChange={(e) =>
                onChangeContent({ emailSubject: e.target.value })
              }
              placeholder="Email subject (optional)"
              aria-label="Email subject"
              className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        );

      case 'phone':
        return (
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <div className="w-[100px] sm:w-[106px] shrink-0">
              <CountryCodeSelect
                value={content.phoneCountryCode || '+1'}
                onChange={(dialCode) =>
                  onChangeContent({ phoneCountryCode: dialCode })
                }
              />
            </div>
            <input
              type="tel"
              value={content.phoneNumber}
              onChange={(e) =>
                onChangeContent({ phoneNumber: e.target.value })
              }
              placeholder="Phone number"
              aria-label="Phone number"
              className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        );

      case 'sms':
        if (stage === 'step1') {
          return (
            <div className="flex-1 flex items-center gap-2 min-w-0">
              <div className="w-[100px] sm:w-[106px] shrink-0">
                <CountryCodeSelect
                  value={content.smsCountryCode || '+1'}
                  onChange={(dialCode) =>
                    onChangeContent({ smsCountryCode: dialCode })
                  }
                />
              </div>
              <input
                type="tel"
                value={content.smsPhone}
                onChange={(e) =>
                  onChangeContent({ smsPhone: e.target.value })
                }
                placeholder="Recipient phone number"
                aria-label="Recipient phone number"
                className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
            </div>
          );
        }
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <MessageSquare className="w-4.5 h-4.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
            <input
              ref={stepTwoInputRef}
              type="text"
              value={content.smsMessage}
              onChange={(e) => onChangeContent({ smsMessage: e.target.value })}
              placeholder="Text message (optional)"
              aria-label="Pre-filled text message"
              className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        );

      default:
        return (
          <div className="flex-1 flex items-center gap-2 min-w-0">
            {!usesExplicitHttp ? (
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-1.5 h-8 px-2.5 -ml-1.5 rounded-full bg-zinc-100 dark:bg-white/[0.08] border border-zinc-200/80 dark:border-white/[0.09] font-mono text-[12.5px] font-semibold text-zinc-600 dark:text-zinc-300 select-none pointer-events-none shrink-0"
              >
                <Link2 className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
                <span>https://</span>
              </span>
            ) : (
              <Link2 className="w-4.5 h-4.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
            )}
            <input
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={usesExplicitHttp ? rawWebsite : displayWebsiteHost}
              onChange={(e) => handleWebsiteInputChange(e.target.value)}
              placeholder="yoursite.com"
              aria-label="Paste your link"
              className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
            {content.websiteUrl && (
              <button
                type="button"
                onClick={() => onChangeContent({ websiteUrl: '' })}
                aria-label="Clear link"
                className="w-6.5 h-6.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.08] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
    }
  };

  return (
    <div
      className={`w-full flex items-center justify-center transition-[padding] duration-300 ease-out ${
        editorOpen ? 'lg:pr-[372px]' : ''
      }`}
    >
      {/* Centered MacBook-Style QR Studio Window + Interactive Guided Flow */}
      <div className="w-full max-w-[616px] mx-auto flex flex-col items-center justify-center gap-5 px-1 sm:px-2">
        {/* 1. MacBook Window Card Frame (Traffic Lights + Safari Address Bar + QR / Scan Preview Stage) */}
        <div className="w-full max-w-[436px] rounded-[24px] bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.09] shadow-[0_20px_56px_rgba(0,0,0,0.06)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.65)] overflow-hidden transition-all">
          {/* Authentic macOS Window Titlebar */}
          <div className="h-11 px-3 sm:px-4 border-b border-zinc-100 dark:border-white/[0.07] bg-zinc-50/75 dark:bg-white/[0.02] flex items-center justify-between gap-2">
            {/* macOS Traffic Lights */}
            <div className="hidden min-[360px]:flex items-center gap-1 sm:gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] ring-1 ring-black/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] ring-1 ring-black/10" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] ring-1 ring-black/10" />
            </div>

            {/* Center: Either Universal QR / Phone Preview Switcher (when generated) OR Frosted Safari Address Pill */}
            {hasGenerated && generatedPayload ? (
              <div className="inline-flex items-center p-0.5 rounded-full bg-zinc-200/70 dark:bg-white/[0.07] border border-zinc-200/80 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setShowPhonePreview(false)}
                  className={`h-6 px-2 sm:px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                    !showPhonePreview
                      ? 'bg-white dark:bg-[#1e1e24] text-zinc-950 dark:text-white shadow-2xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <QrCode className="w-3 h-3 shrink-0" />
                  <span>QR Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPhonePreview(true)}
                  className={`h-6 px-2 sm:px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                    showPhonePreview
                      ? 'bg-white dark:bg-[#1e1e24] text-zinc-950 dark:text-white shadow-2xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3 h-3 shrink-0" />
                  <span>Preview</span>
                </button>
              </div>
            ) : (
              <div className="flex-1 min-w-0 max-w-[232px] h-6.5 px-2.5 rounded-md bg-white dark:bg-white/[0.05] border border-zinc-200/80 dark:border-white/[0.07] flex items-center justify-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                <Lock className="w-2.5 h-2.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
                <span className="truncate font-mono text-[10.5px]">
                  {addressSummary}
                </span>
              </div>
            )}

            {/* Right Quick Window Action (Customize Style Toggle) */}
            <button
              type="button"
              onClick={() => setEditorOpen((v) => !v)}
              title={editorOpen ? 'Close Style Sidebar' : 'Customize Style & Frames'}
              aria-label={editorOpen ? 'Close style sidebar' : 'Open style sidebar'}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                editorOpen
                  ? 'bg-[#111113] dark:bg-white text-white dark:text-[#09090B]'
                  : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Centerpiece Preview Canvas */}
          <div className="px-3.5 py-6 sm:px-8 sm:py-8 flex flex-col items-center justify-center min-h-[256px] sm:min-h-[296px] bg-[radial-gradient(circle_at_50%_0%,rgba(0,0,0,0.015),transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.025),transparent_70%)] overflow-x-hidden">
            {showPhonePreview && hasGenerated && generatedPayload ? (
              <div className="w-full flex flex-col items-center gap-2.5 amicro-modal-in">
                <PhonePreview type={selectedType} content={content} slug={slug} />
                <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  Live scan preview · interactive
                </span>
              </div>
            ) : hasGenerated && generatedPayload ? (
              <div
                key={generatedPayload}
                className="amicro-modal-in w-full flex flex-col items-center justify-center gap-3"
              >
                <div className="flex items-center justify-center max-w-full scale-[0.9] min-[375px]:scale-100 origin-center transition-transform">
                  <LiveQRCode data={generatedPayload} design={design} size={212} />
                </div>
                <div className="inline-flex items-center gap-1.5 max-w-full px-3 py-1 rounded-full bg-zinc-100/90 dark:bg-white/[0.06] text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  <Lock className="w-2.5 h-2.5 shrink-0 opacity-70" />
                  <span className="truncate max-w-[220px] sm:max-w-[260px]">{addressSummary}</span>
                </div>

                {/* Live Scannability Warning when colors have low contrast or are inverted */}
                {scannability.severity !== 'ok' && (
                  <div
                    role="alert"
                    className={`w-full mt-0.5 px-3 py-2 rounded-2xl border flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2 text-left amicro-dropdown-in ${
                      scannability.severity === 'danger'
                        ? 'bg-rose-50/90 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-900 dark:text-rose-200'
                        : 'bg-amber-50/90 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 text-amber-950 dark:text-amber-200'
                    }`}
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <AlertTriangle
                        className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                          scannability.severity === 'danger'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-semibold leading-tight">
                          {scannability.title}
                        </div>
                        <p className="text-[10.5px] opacity-85 leading-snug mt-0.5">
                          {scannability.message}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleFixContrast}
                      className={`self-end min-[380px]:self-auto h-7 px-2.5 rounded-full text-[11px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                        scannability.severity === 'danger'
                          ? 'bg-rose-600 hover:bg-rose-700 text-white'
                          : 'bg-amber-600 hover:bg-amber-700 text-white'
                      }`}
                    >
                      {scannability.canSwap ? 'Swap' : 'Auto-fix'}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Clean Architectural Idle / Guided Stage */
              <div className="flex flex-col items-center justify-center gap-3.5 text-center py-2">
                <div className="w-15 h-15 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white flex items-center justify-center">
                  {stage === 'logo-ask' || stage === 'logo-pick' ? (
                    <ImagePlus className="w-7 h-7" strokeWidth={1.65} />
                  ) : (
                    <QrCode className="w-7 h-7" strokeWidth={1.65} />
                  )}
                </div>
                <div className="space-y-1 max-w-[270px]">
                  <p className="text-[14.5px] font-semibold text-zinc-900 dark:text-white tracking-[-0.01em]">
                    {stage === 'logo-ask'
                      ? 'Want a logo in the center?'
                      : stage === 'logo-pick'
                        ? 'Pick or upload your logo'
                        : 'Ready to generate'}
                  </p>
                  <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {stage === 'logo-ask'
                      ? 'Choose Yes to add a brand icon or custom image, or No to generate clean.'
                      : stage === 'logo-pick'
                        ? 'Select an icon below or upload your own PNG/SVG, then tap Generate.'
                        : selectedType === 'wifi'
                          ? stage === 'step1'
                            ? 'Step 1 — Type your WiFi network name.'
                            : 'Step 2 — Add your WiFi password.'
                          : selectedType === 'whatsapp'
                            ? stage === 'step1'
                              ? 'Step 1 — Enter your WhatsApp number.'
                              : 'Step 2 — Add an optional greeting.'
                            : selectedType === 'sms'
                              ? stage === 'step1'
                                ? 'Step 1 — Pick a country code & recipient number.'
                                : 'Step 2 — Add an optional pre-filled text message.'
                              : selectedType === 'email'
                                ? stage === 'step1'
                                  ? 'Step 1 — Enter the recipient email address.'
                                  : 'Step 2 — Add an optional subject & message, or leave blank so scanners write their own.'
                                : selectedType === 'phone'
                                  ? 'Pick a country code and enter your phone number below.'
                                  : 'Enter your link below — we’ll ask if you want a center logo next.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 2. Single-Row Horizontally Scrollable QR Type Tabs with Auto-Hiding End Arrows */}
        <div className="relative w-full max-w-[436px] flex items-center justify-center">
          <div className="relative max-w-full rounded-full bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.08] shadow-[0_2px_12px_rgba(0,0,0,0.03)] dark:shadow-none overflow-hidden">
            {/* Left Scroll Arrow + Edge Fade (Disappears cleanly at start) */}
            <div
              className={`absolute left-0 inset-y-0 z-10 flex items-center pl-1 pr-4 bg-gradient-to-r from-white via-white/95 to-transparent dark:from-[#121215] dark:via-[#121215]/95 transition-opacity duration-200 ${
                canScrollLeft
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <button
                type="button"
                tabIndex={canScrollLeft ? 0 : -1}
                onClick={() => scrollTabsBy(-150)}
                aria-label="Scroll QR types left"
                className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-white/[0.1] hover:bg-zinc-200 dark:hover:bg-white/[0.18] text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2.25} />
              </button>
            </div>

            {/* Single-Row Scrollable Tab Strip */}
            <div
              ref={tabsScrollRef}
              onScroll={updateTabScrollArrows}
              role="tablist"
              aria-label="QR Code Types"
              className="flex flex-nowrap items-center gap-1 p-1 overflow-x-auto no-scrollbar scroll-smooth"
            >
              {SIMPLE_TYPES.map((t) => {
                const active = selectedType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={(e) => {
                      onSelectType(t.id);
                      setShowPhonePreview(false);
                      e.currentTarget.scrollIntoView({
                        behavior: 'smooth',
                        inline: 'center',
                        block: 'nearest',
                      });
                    }}
                    className={`h-8.5 sm:h-8 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#111113] dark:bg-white text-white dark:text-[#09090B] shadow-2xs'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {t.id === 'whatsapp' && (
                      <WhatsAppIcon className="w-3.5 h-3.5 shrink-0 text-[#25D366]" />
                    )}
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Right Scroll Arrow + Edge Fade (Disappears cleanly at end) */}
            <div
              className={`absolute right-0 inset-y-0 z-10 flex items-center pr-1 pl-4 bg-gradient-to-l from-white via-white/95 to-transparent dark:from-[#121215] dark:via-[#121215]/95 transition-opacity duration-200 ${
                canScrollRight
                  ? 'opacity-100 pointer-events-auto'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <button
                type="button"
                tabIndex={canScrollRight ? 0 : -1}
                onClick={() => scrollTabsBy(150)}
                aria-label="Scroll QR types right"
                className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-white/[0.1] hover:bg-zinc-200 dark:hover:bg-white/[0.18] text-zinc-700 dark:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Interactive Guided Stadium-Pill Command Bar */}
        <form onSubmit={handleSubmit} noValidate className="w-full space-y-3">
          {/* Guided Step Breadcrumb + Progress Dots (Hidden once generated & up to date) */}
          {!isUpToDate && (() => {
            const stepSecondaryLabel =
              stage === 'step2'
                ? selectedType === 'wifi'
                  ? '2. Password'
                  : selectedType === 'whatsapp'
                    ? '2. Greeting (optional)'
                    : selectedType === 'sms'
                      ? '2. Text message (optional)'
                      : '2. Subject & message (optional)'
                : stage === 'logo-ask'
                  ? 'Center logo?'
                  : stage === 'logo-pick'
                    ? 'Choose logo'
                    : null;

            return (
              <div className="w-full space-y-1.5 px-1">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0 flex-1 text-[12px]">
                    {stage !== 'step1' ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (stage === 'logo-pick') setStage('logo-ask');
                          else if (stage === 'logo-ask')
                            setStage(isMultiStepType ? 'step2' : 'step1');
                          else setStage('step1');
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white font-semibold transition-colors cursor-pointer max-w-[220px] sm:max-w-[235px] min-w-0"
                      >
                        <ArrowLeft className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {stage === 'logo-pick'
                            ? 'Back'
                            : stage === 'logo-ask'
                              ? addressSummary
                              : selectedType === 'wifi'
                                ? content.wifiSsid || 'WiFi Name'
                                : selectedType === 'whatsapp'
                                  ? formatInternationalPhone(
                                      content.whatsappCountryCode,
                                      content.whatsappPhone
                                    ).display || 'WhatsApp'
                                  : selectedType === 'sms'
                                    ? formatInternationalPhone(
                                        content.smsCountryCode || '+1',
                                        content.smsPhone
                                      ).display || 'Recipient'
                                    : content.emailTo || 'Email'}
                        </span>
                      </button>
                    ) : (
                      <span className="font-semibold text-zinc-600 dark:text-zinc-400 truncate">
                        {selectedType === 'wifi'
                          ? '1. WiFi network name'
                          : selectedType === 'whatsapp'
                            ? '1. WhatsApp number'
                            : selectedType === 'sms'
                              ? '1. Recipient phone number'
                              : selectedType === 'email'
                                ? '1. Recipient email'
                                : selectedType === 'phone'
                                  ? '1. Phone number'
                                  : '1. Enter your link'}
                      </span>
                    )}

                    {stepSecondaryLabel && (
                      <span className="hidden sm:inline text-zinc-400 dark:text-zinc-500 font-medium truncate">
                        {stepSecondaryLabel}
                      </span>
                    )}
                  </div>

                  {/* Clean Progress Dots — always aligned neatly on the right */}
                  <div
                    className="inline-flex items-center gap-1.5 shrink-0"
                    aria-label={`Step ${activeStepNumber} of ${totalSteps}`}
                  >
                    {Array.from({ length: totalSteps }).map((_, idx) => {
                      const stepNum = idx + 1;
                      const isCurrent = stepNum === activeStepNumber;
                      const isPast = stepNum < activeStepNumber;
                      return (
                        <span
                          key={stepNum}
                          className={`h-1.5 rounded-full transition-all ${
                            isCurrent
                              ? 'w-5 bg-[#111113] dark:bg-white'
                              : isPast
                                ? 'w-1.5 bg-zinc-400 dark:bg-zinc-500'
                                : 'w-1.5 bg-zinc-200 dark:bg-white/15'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Mobile step label on its own clean single line */}
                {stepSecondaryLabel && (
                  <div className="sm:hidden px-1 text-[12px] font-medium text-zinc-500 dark:text-zinc-400">
                    {stepSecondaryLabel}
                  </div>
                )}
              </div>
            );
          })()}

          {/* STAGE A: Interactive Boolean Question ("Wanna add a logo?") */}
          {!isUpToDate && stage === 'logo-ask' ? (
            <div className="w-full p-2.5 sm:pl-5 sm:pr-2.5 rounded-[28px] sm:rounded-full bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.11] shadow-[0_8px_28px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 amicro-modal-in">
              <div className="flex items-center gap-2.5 px-2.5 sm:px-0 py-1 sm:py-0 min-w-0">
                <span className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/[0.08] text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
                  <ImagePlus className="w-4 h-4" />
                </span>
                <span className="text-[14.5px] font-semibold text-zinc-900 dark:text-white truncate">
                  Wanna add a logo inside your QR?
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleChooseYesLogo}
                  className="flex-1 sm:flex-none h-11 px-5 rounded-full bg-zinc-100 dark:bg-white/[0.08] hover:bg-zinc-200/80 dark:hover:bg-white/[0.14] text-zinc-900 dark:text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-4 h-4" strokeWidth={2.4} />
                  Yes, add logo
                </button>
                <button
                  type="button"
                  onClick={handleChooseNoLogo}
                  className="flex-1 sm:flex-none h-11 px-5 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] hover:opacity-90 active:scale-[0.985] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  No, generate
                </button>
              </div>
            </div>
          ) : !isUpToDate && stage === 'logo-pick' ? (
            /* STAGE B: Interactive Inline Logo Picker Tray (Only shown AFTER user answers "Yes"!) */
            <div className="w-full rounded-[26px] bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.11] shadow-[0_12px_36px_rgba(0,0,0,0.06)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.55)] p-4 space-y-3.5 amicro-modal-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-zinc-900 dark:text-white">
                  Pick a brand icon or upload your own
                </span>
                <label className="h-8.5 px-3.5 rounded-full bg-zinc-100 dark:bg-white/[0.08] hover:bg-zinc-200/80 dark:hover:bg-white/[0.14] text-zinc-900 dark:text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer">
                  {design.customLogoDataUrl ? (
                    <img
                      src={design.customLogoDataUrl}
                      alt="Uploaded logo"
                      className="w-4 h-4 rounded-sm object-contain bg-white"
                    />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {design.customLogoDataUrl ? 'Change file' : 'Upload PNG / SVG'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Clean Visual Logo Grid */}
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                {PRESET_LOGOS.filter((p) => p.id !== 'none').map((preset) => {
                  const active =
                    design.logoPreset === preset.id &&
                    design.logoPreset !== 'custom';
                  const logoSrc = getPresetLogoDataUrl(
                    preset.id,
                    design.fgColor,
                    design.logoShape || 'rounded'
                  );
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.label}
                      aria-label={`Select ${preset.label} logo`}
                      onClick={() =>
                        onChangeDesign({
                          logoPreset: preset.id,
                          customLogoDataUrl: null,
                          errorCorrection: 'H',
                        })
                      }
                      className={`h-12 rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
                        active
                          ? 'bg-zinc-100 dark:bg-white/[0.12] border-zinc-900 dark:border-white ring-2 ring-zinc-900/15 dark:ring-white/25'
                          : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/25'
                      }`}
                    >
                      {logoSrc && (
                        <img
                          src={logoSrc}
                          alt={preset.label}
                          className="w-7 h-7 object-contain"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Generate Action Row */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleChooseNoLogo}
                  className="h-10 px-4 rounded-full text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  Skip logo
                </button>
                <button
                  type="submit"
                  className="h-11 px-6 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] hover:opacity-90 active:scale-[0.985] text-[14px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate QR
                </button>
              </div>
            </div>
          ) : (
            /* STAGE C: Lush Full-Capsule Input + Primary CTA / Download Row */
            <div className="w-full flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <div className="order-1 w-full sm:flex-1 h-13 sm:h-14 px-4 sm:px-5.5 rounded-full bg-white dark:bg-[#121215] border border-zinc-200/95 dark:border-white/[0.11] shadow-[0_6px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.45)] flex items-center gap-2 sm:gap-2.5 focus-within:border-zinc-900 dark:focus-within:border-white/40 transition-all min-w-0 shrink-0">
                {renderInputControl()}
              </div>

              {/* Optional Email Body Composer — sits directly under Subject on mobile (above Next), and full-width row below on desktop */}
              {selectedType === 'email' && stage === 'step2' && (
                <div className="order-2 sm:order-3 w-full sm:basis-full rounded-[22px] bg-white dark:bg-[#121215] border border-zinc-200/95 dark:border-white/[0.11] shadow-[0_6px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)] px-4 py-3 focus-within:border-zinc-900 dark:focus-within:border-white/40 transition-colors amicro-dropdown-in">
                  <textarea
                    rows={2}
                    value={content.emailBody}
                    onChange={(e) =>
                      onChangeContent({ emailBody: e.target.value })
                    }
                    placeholder="Write a pre-filled message (optional — leave blank so people compose their own)"
                    aria-label="Email message body"
                    className="w-full bg-transparent resize-none text-[14px] font-medium leading-relaxed text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
              )}

              {!isUpToDate ? (
                <button
                  type="submit"
                  className="order-3 sm:order-2 h-13 sm:h-14 px-8 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] hover:opacity-92 active:scale-[0.985] text-[15px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.14)] dark:shadow-[0_8px_24px_rgba(255,255,255,0.08)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{hasGenerated ? 'Update' : 'Next'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.3} />
                </button>
              ) : (
                <div className="order-3 sm:order-2 flex items-center gap-2 sm:gap-2.5 shrink-0 amicro-dropdown-in">
                  <button
                    type="button"
                    disabled={exportingFormat !== null}
                    onClick={() => onRequestDownload('png')}
                    className="flex-1 sm:flex-none h-13 sm:h-14 px-5 sm:px-7 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] hover:opacity-92 active:scale-[0.985] text-[14px] sm:text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.16)] dark:shadow-[0_8px_24px_rgba(255,255,255,0.08)] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                    <span>{exportingFormat === 'png' ? 'Saving...' : 'Download'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={exportingFormat !== null}
                    onClick={() => onRequestDownload('svg')}
                    title="Download Vector SVG"
                    className="h-13 sm:h-14 px-4 sm:px-5 rounded-full bg-white dark:bg-[#121215] border border-zinc-200/95 dark:border-white/[0.11] text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-white/[0.08] dark:hover:text-white text-[13px] sm:text-[13.5px] font-semibold inline-flex items-center justify-center disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shadow-[0_4px_16px_rgba(0,0,0,0.04)] dark:shadow-none"
                  >
                    <span>{exportingFormat === 'svg' ? '...' : 'SVG'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* WiFi Security & Hidden Pills — shown on Step 2 of WiFi */}
          {selectedType === 'wifi' && stage === 'step2' && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[12px] pt-0.5 amicro-dropdown-in">
              {(
                [
                  { id: 'WPA', label: 'WPA / WPA2' },
                  { id: 'WEP', label: 'WEP' },
                  { id: 'nopass', label: 'Open (No Password)' },
                ] as const
              ).map((sec) => {
                const active = content.wifiEncryption === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onChangeContent({ wifiEncryption: sec.id })}
                    className={`h-7.5 px-3 rounded-full font-medium transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[#111113] dark:bg-white border-transparent text-white dark:text-[#09090B]'
                        : 'bg-white dark:bg-[#121215] border-zinc-200 dark:border-white/[0.09] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  onChangeContent({ wifiHidden: !content.wifiHidden })
                }
                className={`h-7.5 px-3 rounded-full font-medium transition-colors cursor-pointer border ${
                  content.wifiHidden
                    ? 'bg-[#111113] dark:bg-white border-transparent text-white dark:text-[#09090B]'
                    : 'bg-white dark:bg-[#121215] border-zinc-200 dark:border-white/[0.09] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {content.wifiHidden ? 'Hidden: On' : 'Hidden Network'}
              </button>
            </div>
          )}

          {/* Quick toggle between Step 1 and Step 2 after generating multi-step types */}
          {isMultiStepType && hasGenerated && isUpToDate && (
            <div className="flex items-center justify-center pt-0.5">
              <button
                type="button"
                onClick={() =>
                  setStage((prev) => (prev === 'step2' ? 'step1' : 'step2'))
                }
                className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-700 transition-colors cursor-pointer"
              >
                {stage === 'step2'
                  ? selectedType === 'wifi'
                    ? 'Edit WiFi network name'
                    : selectedType === 'email'
                      ? 'Edit recipient email'
                      : 'Edit recipient phone number'
                  : selectedType === 'wifi'
                    ? 'Edit WiFi password & security'
                    : selectedType === 'whatsapp'
                      ? 'Edit pre-filled WhatsApp message'
                      : selectedType === 'sms'
                        ? 'Edit pre-filled text message'
                        : 'Edit email subject & message'}
              </button>
            </div>
          )}
        </form>

        {/* 4. Post-Generation Quick Controls (Color Swatches + Hex + Style + Logo + Copy)
              Hidden until user has actually generated their QR so Step 1 stays ultra-clean! */}
        {hasGenerated && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 max-w-full amicro-modal-in">
            {/* Color Swatches + Direct Hex Code Input */}
            <div className="inline-flex flex-wrap items-center justify-center gap-1.5 max-w-full px-2.5 sm:px-3 py-1.5 rounded-full bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.09] shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
              {COLOR_SWATCHES.map((swatch) => {
                const isSelected =
                  !design.useGradient &&
                  design.fgColor.toLowerCase() === swatch.color.toLowerCase();
                return (
                  <button
                    key={swatch.color}
                    type="button"
                    title={swatch.label}
                    aria-label={`Set QR color to ${swatch.label}`}
                    onClick={() => handleApplyColor(swatch.color)}
                    className={`w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0 ring-1 ring-black/10 dark:ring-white/15 ${
                      isSelected
                        ? 'scale-110 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#121215] ring-zinc-900 dark:ring-white'
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: swatch.color }}
                  >
                    {isSelected && (
                      <Check
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white"
                        strokeWidth={3}
                      />
                    )}
                  </button>
                );
              })}

              {/* Native Color Wheel */}
              <label
                title="Pick any color"
                className="relative w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full border border-zinc-300 dark:border-white/20 cursor-pointer overflow-hidden hover:scale-110 transition-transform shrink-0"
                style={{
                  background:
                    'conic-gradient(#111113, #2563EB, #059669, #F59E0B, #DC2626, #111113)',
                }}
              >
                <input
                  type="color"
                  value={design.fgColor}
                  onChange={(e) => handleApplyColor(e.target.value)}
                  aria-label="Pick custom QR color"
                  className="sr-only"
                />
              </label>

              <span
                className="w-px h-4 bg-zinc-200 dark:bg-white/12 mx-0.5"
                aria-hidden="true"
              />
              <input
                type="text"
                value={quickHex}
                onChange={(e) => handleQuickHexChange(e.target.value)}
                onBlur={() => setQuickHex(design.fgColor.toUpperCase())}
                maxLength={7}
                spellCheck={false}
                aria-label="Enter hex color code"
                title="Type any hex color code (e.g. #111113)"
                className="w-[68px] bg-transparent font-mono text-[11.5px] font-semibold uppercase text-zinc-900 dark:text-zinc-200 focus:outline-none text-center"
              />
            </div>

            {/* Customize Style & Frames Button */}
            <button
              type="button"
              onClick={() => setEditorOpen((v) => !v)}
              className={`h-8.5 px-3.5 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer border ${
                editorOpen
                  ? 'bg-[#111113] dark:bg-white border-transparent text-white dark:text-[#09090B]'
                  : 'bg-white dark:bg-[#121215] border-zinc-200/90 dark:border-white/[0.09] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{editorOpen ? 'Close style' : 'Style & logo'}</span>
            </button>

            {/* Copy Content Pill */}
            <button
              type="button"
              onClick={handleCopyPayload}
              className="h-8.5 px-3.5 rounded-full bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.09] hover:bg-zinc-50 dark:hover:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Mobile backdrop when sidebar is open */}
      {editorOpen && (
        <div
          onClick={() => setEditorOpen(false)}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] lg:hidden amicro-backdrop-in"
          aria-hidden="true"
        />
      )}

      {/* Responsive Style & Logo Sidebar: Bottom Sheet on Mobile, Floating macOS Inspector on Desktop */}
      {editorOpen && (
        <aside
          aria-label="Customize QR Code"
          className="fixed inset-x-0 bottom-0 max-h-[84dvh] rounded-t-[26px] lg:inset-auto lg:top-20 lg:right-5 lg:bottom-20 lg:w-[348px] lg:max-h-none lg:rounded-[24px] z-50 bg-white/98 dark:bg-[#121215]/98 backdrop-blur-xl border border-b-0 lg:border-b border-zinc-200/95 dark:border-white/[0.09] shadow-[0_-16px_48px_rgba(0,0,0,0.12)] lg:shadow-[0_24px_64px_rgba(0,0,0,0.1)] dark:shadow-[0_24px_68px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden amicro-modal-in"
        >
          {/* Mobile Sheet Handle */}
          <div className="lg:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-white/20" />
          </div>

          {/* Sidebar Header */}
          <div className="px-4 sm:px-5 py-3.5 lg:py-4 border-b border-zinc-100 dark:border-white/[0.07] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-zinc-900 dark:text-white" />
              <h2 className="text-[14.5px] font-bold text-zinc-900 dark:text-white tracking-[-0.015em]">
                Style &amp; Logo
              </h2>
              <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                · Free
              </span>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label="Close customize sidebar"
              className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/[0.12] hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sidebar Scrollable Body */}
          <div className="flex-1 overflow-y-auto studio-scroll p-4 sm:p-5 space-y-5">
            {/* 1. Free 1-Click Style Themes */}
            <div className="space-y-2">
              <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400 block">
                Presets
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {FREE_STYLE_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeDesign(theme.patch)}
                    className="h-9 px-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.04] hover:bg-zinc-100 dark:hover:bg-white/[0.09] border border-zinc-200/75 dark:border-white/[0.07] hover:border-zinc-300 dark:hover:border-white/20 text-[12px] font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/15 dark:ring-white/20"
                      style={{ background: theme.preview }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Colors & Hex Code Inputs */}
            <div className="space-y-3 pt-1 border-t border-zinc-100 dark:border-white/[0.07]">
              <div className="flex items-center justify-between pt-2">
                <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400">
                  Colors &amp; Hex
                </span>

                <div className="inline-flex items-center p-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200/70 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => onChangeDesign({ useGradient: false })}
                    className={`h-6 px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      !design.useGradient
                        ? 'bg-[#111113] dark:bg-white text-white dark:text-[#09090B]'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    Solid
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeDesign({ useGradient: true })}
                    className={`h-6 px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      design.useGradient
                        ? 'bg-[#111113] dark:bg-white text-white dark:text-[#09090B]'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    Gradient
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <HexColorField
                  label={design.useGradient ? 'Start Color' : 'QR Color'}
                  value={design.fgColor}
                  onChange={(hex) =>
                    onChangeDesign({
                      fgColor: hex,
                      frameColor: hex,
                      ...(design.customEyeColor ? {} : { eyeColor: hex }),
                    })
                  }
                />

                {design.useGradient ? (
                  <HexColorField
                    label="End Color"
                    value={design.fgColorSecondary}
                    onChange={(hex) =>
                      onChangeDesign({ fgColorSecondary: hex })
                    }
                  />
                ) : (
                  <HexColorField
                    label="Background"
                    value={design.bgColor}
                    onChange={(hex) => onChangeDesign({ bgColor: hex })}
                    onReset={() => onChangeDesign({ bgColor: '#FFFFFF' })}
                  />
                )}
              </div>

              {design.useGradient && (
                <HexColorField
                  label="Background"
                  value={design.bgColor}
                  onChange={(hex) => onChangeDesign({ bgColor: hex })}
                  onReset={() => onChangeDesign({ bgColor: '#FFFFFF' })}
                />
              )}

              {scannability.severity !== 'ok' && (
                <div
                  role="alert"
                  className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                    scannability.severity === 'danger'
                      ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-900 dark:text-rose-200'
                      : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 text-amber-950 dark:text-amber-200'
                  }`}
                >
                  <AlertTriangle
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      scannability.severity === 'danger'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-semibold leading-tight">
                      {scannability.title}
                    </div>
                    <p className="text-[11px] opacity-85 leading-snug mt-0.5">
                      {scannability.message}
                    </p>
                    <button
                      type="button"
                      onClick={handleFixContrast}
                      className="mt-1.5 text-[11px] font-semibold underline underline-offset-2 cursor-pointer"
                    >
                      {scannability.canSwap
                        ? 'Swap foreground & background'
                        : 'Reset to high-contrast ink'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Visual Frame Style Picker (12 Free Vector Frames) */}
            <div className="space-y-2.5 pt-1 border-t border-zinc-100 dark:border-white/[0.07]">
              <div className="flex items-center justify-between pt-2">
                <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400">
                  Frame Style
                </span>
                <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  12 Free
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {FRAME_OPTIONS.map((frame) => {
                  const active = design.frameStyle === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      title={frame.label}
                      aria-label={`Frame style: ${frame.label}`}
                      onClick={() => onChangeDesign({ frameStyle: frame.id })}
                      className={`group flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-zinc-900/5 dark:bg-white/[0.11] border-zinc-900 dark:border-white text-zinc-950 dark:text-white ring-2 ring-zinc-900/12 dark:ring-white/20'
                          : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200/75 dark:border-white/[0.07] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/20 hover:bg-zinc-100/70 dark:hover:bg-white/[0.07]'
                      }`}
                    >
                      <FrameThumbnail frame={frame.id} />
                      <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">
                        {frame.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {design.frameStyle !== 'none' && (
                <input
                  type="text"
                  maxLength={24}
                  value={design.frameLabel}
                  onChange={(e) =>
                    onChangeDesign({ frameLabel: e.target.value })
                  }
                  placeholder="Frame text (e.g. SCAN ME)"
                  aria-label="Frame text"
                  className="w-full h-9.5 px-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-[13px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
                />
              )}
            </div>

            {/* 4. Visual Pattern Style Picker */}
            <div className="space-y-2.5 pt-1 border-t border-zinc-100 dark:border-white/[0.07]">
              <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400 block pt-2">
                Pattern Style
              </span>
              <div className="grid grid-cols-3 gap-2">
                {DOT_OPTIONS.map((dot) => {
                  const active = design.dotStyle === dot.id;
                  return (
                    <button
                      key={dot.id}
                      type="button"
                      title={dot.label}
                      onClick={() => onChangeDesign({ dotStyle: dot.id })}
                      className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-zinc-900/5 dark:bg-white/[0.11] border-zinc-900 dark:border-white text-zinc-950 dark:text-white ring-2 ring-zinc-900/12 dark:ring-white/20'
                          : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200/75 dark:border-white/[0.07] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/20 hover:bg-zinc-100/70 dark:hover:bg-white/[0.07]'
                      }`}
                    >
                      <DotPatternThumbnail style={dot.id} />
                      <span className="text-[10.5px] font-semibold leading-none">
                        {dot.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Visual Corner Frame & Corner Dot Pickers */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-2">
                <span className="text-[11.5px] font-semibold text-zinc-600 dark:text-zinc-400 block">
                  Corner Frame
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {EYE_OPTIONS.map((eye) => {
                    const active = design.eyeStyle === eye.id;
                    return (
                      <button
                        key={eye.id}
                        type="button"
                        title={eye.label}
                        aria-label={`Corner frame: ${eye.label}`}
                        onClick={() => onChangeDesign({ eyeStyle: eye.id })}
                        className={`h-11 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          active
                            ? 'bg-zinc-900/5 dark:bg-white/[0.11] border-zinc-900 dark:border-white text-zinc-950 dark:text-white ring-2 ring-zinc-900/12 dark:ring-white/20'
                            : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200/75 dark:border-white/[0.07] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/20'
                        }`}
                      >
                        <EyeFrameThumbnail style={eye.id} />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[11.5px] font-semibold text-zinc-600 dark:text-zinc-400 block">
                  Corner Dot
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {EYE_DOT_OPTIONS.map((dotOpt) => {
                    const currentEyeDot: EyeDotStyle =
                      design.eyeDotStyle ??
                      (design.eyeStyle === 'square' ? 'square' : 'dot');
                    const active = currentEyeDot === dotOpt.id;
                    return (
                      <button
                        key={dotOpt.id}
                        type="button"
                        title={dotOpt.label}
                        aria-label={`Corner dot: ${dotOpt.label}`}
                        onClick={() =>
                          onChangeDesign({ eyeDotStyle: dotOpt.id })
                        }
                        className={`h-11 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                          active
                            ? 'bg-zinc-900/5 dark:bg-white/[0.11] border-zinc-900 dark:border-white text-zinc-950 dark:text-white ring-2 ring-zinc-900/12 dark:ring-white/20'
                            : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200/75 dark:border-white/[0.07] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/20'
                        }`}
                      >
                        <EyeDotThumbnail style={dotOpt.id} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6. Visual Center Logo Picker */}
            <div className="space-y-2.5 pt-1 border-t border-zinc-100 dark:border-white/[0.07]">
              <div className="flex items-center justify-between pt-2">
                <span className="text-[12px] font-semibold text-zinc-600 dark:text-zinc-400">
                  Center Logo
                </span>
                {design.logoPreset !== 'none' && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDesign({
                        customLogoDataUrl: null,
                        logoPreset: 'none',
                        errorCorrection: 'M',
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              <label className="w-full h-11 px-3.5 rounded-2xl border border-dashed border-zinc-300 dark:border-white/20 bg-zinc-50 dark:bg-white/[0.03] hover:bg-zinc-100 dark:hover:bg-white/[0.07] text-zinc-700 dark:text-zinc-300 text-[12.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer">
                {design.customLogoDataUrl ? (
                  <img
                    src={design.customLogoDataUrl}
                    alt="Uploaded logo"
                    className="w-6 h-6 rounded-md object-contain bg-white p-0.5 shadow-2xs"
                  />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                <span>
                  {design.customLogoDataUrl
                    ? 'Replace custom logo'
                    : 'Upload custom PNG / SVG'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleLogoUpload}
                  className="sr-only"
                />
              </label>

              {design.logoPreset !== 'none' && (
                <div className="grid grid-cols-3 gap-1.5">
                  {LOGO_SHAPES.map((shape) => {
                    const active = (design.logoShape || 'rounded') === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => onChangeDesign({ logoShape: shape.id })}
                        className={`h-7.5 rounded-xl text-[11.5px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#111113] dark:bg-white text-white dark:text-[#09090B]'
                            : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-white/[0.09]'
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-4 gap-2">
                {PRESET_LOGOS.map((preset) => {
                  const active =
                    design.logoPreset === preset.id &&
                    !(preset.id !== 'none' && design.logoPreset === 'custom');
                  const logoSrc =
                    preset.id !== 'none'
                      ? getPresetLogoDataUrl(
                          preset.id,
                          design.fgColor,
                          design.logoShape || 'rounded'
                        )
                      : undefined;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.label}
                      aria-label={`Center logo: ${preset.label}`}
                      onClick={() =>
                        onChangeDesign({
                          logoPreset: preset.id,
                          errorCorrection: preset.id === 'none' ? 'M' : 'H',
                        })
                      }
                      className={`h-13 rounded-2xl border flex items-center justify-center transition-all cursor-pointer ${
                        active
                          ? 'bg-zinc-900/5 dark:bg-white/[0.11] border-zinc-900 dark:border-white ring-2 ring-zinc-900/12 dark:ring-white/20'
                          : 'bg-zinc-50 dark:bg-white/[0.03] border-zinc-200/75 dark:border-white/[0.07] hover:border-zinc-400 dark:hover:border-white/20 hover:bg-zinc-100/70 dark:hover:bg-white/[0.07]'
                      }`}
                    >
                      {preset.id === 'none' ? (
                        <Ban className="w-5 h-5 text-zinc-400 dark:text-zinc-500" />
                      ) : logoSrc ? (
                        <img
                          src={logoSrc}
                          alt={preset.label}
                          className="w-8 h-8 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="px-5 py-3 border-t border-zinc-100 dark:border-white/[0.07] text-[11.5px] text-center text-zinc-500 dark:text-zinc-400 shrink-0">
            {isSignedIn
              ? '100% Free · Saves to My QRs on download'
              : '100% Free · Sign in with Google to download'}
          </div>
        </aside>
      )}
    </div>
  );
}
