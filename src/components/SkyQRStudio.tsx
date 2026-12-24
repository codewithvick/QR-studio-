import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Link2,
  Mail,
  MessageSquare,
  Palette,
  Phone,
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
  EyeStyle,
  FrameStyle,
  LogoShape,
  QRContentData,
  QRDesignConfig,
  QRTypeId,
} from '../types/qr';
import { getReadableTextColor } from '../utils/qrPayload';
import { WhatsAppIcon } from './BrandIcons';
import { CountryCodeSelect } from './CountryCodeSelect';
import { LiveQRCode } from './LiveQRCode';
import { PhonePreview } from './PhonePreview';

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
  onRequestDownload: (format: 'png' | 'svg') => void;
}

const SIMPLE_TYPES: { id: QRTypeId; label: string }[] = [
  { id: 'website', label: 'Link' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' },
  { id: 'sms', label: 'Text' },
];

const COLOR_SWATCHES: { label: string; color: string }[] = [
  { label: 'Sky Blue', color: '#0284C7' },
  { label: 'Iris Violet', color: '#7C4DFF' },
  { label: 'Deep Ink', color: '#0F172A' },
  { label: 'Emerald', color: '#16A34A' },
  { label: 'Rose Pink', color: '#D63E6C' },
  { label: 'Sunset', color: '#EA580C' },
];

interface FreeStyleTheme {
  id: string;
  label: string;
  preview: string;
  patch: Partial<QRDesignConfig>;
}

const FREE_STYLE_THEMES: FreeStyleTheme[] = [
  {
    id: 'ocean',
    label: 'Ocean',
    preview: 'linear-gradient(135deg, #0284C7, #2563EB)',
    patch: {
      fgColor: '#0284C7',
      fgColorSecondary: '#2563EB',
      eyeColor: '#0284C7',
      frameColor: '#0284C7',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: false,
      dotStyle: 'rounded',
      eyeStyle: 'extra-rounded',
    },
  },
  {
    id: 'iris',
    label: 'Iris',
    preview: 'linear-gradient(135deg, #7C4DFF, #C084FC)',
    patch: {
      fgColor: '#7C4DFF',
      fgColorSecondary: '#C084FC',
      eyeColor: '#6D28D9',
      frameColor: '#7C4DFF',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: true,
      dotStyle: 'extra-rounded',
      eyeStyle: 'extra-rounded',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight',
    preview: '#0F172A',
    patch: {
      fgColor: '#0F172A',
      fgColorSecondary: '#334155',
      eyeColor: '#0F172A',
      frameColor: '#0F172A',
      bgColor: '#FFFFFF',
      useGradient: false,
      customEyeColor: false,
      dotStyle: 'square',
      eyeStyle: 'square',
    },
  },
  {
    id: 'emerald',
    label: 'Emerald',
    preview: 'linear-gradient(135deg, #059669, #14B8A6)',
    patch: {
      fgColor: '#059669',
      fgColorSecondary: '#14B8A6',
      eyeColor: '#047857',
      frameColor: '#059669',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: true,
      dotStyle: 'dots',
      eyeStyle: 'dot',
    },
  },
  {
    id: 'sunset',
    label: 'Sunset',
    preview: 'linear-gradient(135deg, #EA580C, #DB2777)',
    patch: {
      fgColor: '#EA580C',
      fgColorSecondary: '#DB2777',
      eyeColor: '#BE185D',
      frameColor: '#DB2777',
      bgColor: '#FFFFFF',
      useGradient: true,
      customEyeColor: true,
      dotStyle: 'classy-rounded',
      eyeStyle: 'extra-rounded',
    },
  },
  {
    id: 'royal-gold',
    label: 'Gold Ink',
    preview: 'linear-gradient(135deg, #1E293B 55%, #D97706 55%)',
    patch: {
      fgColor: '#1E293B',
      fgColorSecondary: '#1E293B',
      eyeColor: '#D97706',
      frameColor: '#1E293B',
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

const FRAME_OPTIONS: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'bottom-pill', label: 'Label Pill' },
  { id: 'top-badge', label: 'Top Bubble' },
  { id: 'minimal-border', label: 'Border' },
  { id: 'scan-card', label: 'Share Card' },
];

const LOGO_SHAPES: { id: LogoShape; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
];

const LOGO_PRESETS: { id: QRDesignConfig['logoPreset']; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'link', label: 'Link' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'globe', label: 'Globe' },
  { id: 'star', label: 'Star' },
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
        <span className="text-[11.5px] font-medium text-[#5B87A8] dark:text-[#A3A3B2]">
          {label}
        </span>
        {onReset && value.toUpperCase() !== '#FFFFFF' && (
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] font-medium text-[#0284C7] dark:text-[#8f66ff] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            White
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 h-9.5 px-2.5 rounded-xl bg-[#F0F9FF] dark:bg-white/[0.05] border border-[#BAE6FD]/80 dark:border-white/[0.08] focus-within:border-[#0284C7] dark:focus-within:border-[#8f66ff] transition-colors">
        <label className="relative w-6 h-6 rounded-lg border border-black/10 dark:border-white/15 shrink-0 cursor-pointer overflow-hidden shadow-2xs">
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
          placeholder="#0284C7"
          maxLength={7}
          spellCheck={false}
          aria-label={`${label} hex code`}
          className="flex-1 min-w-0 bg-transparent font-mono text-[12.5px] font-medium uppercase text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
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
  onRequestDownload,
}: SkyQRStudioProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [showPhonePreview, setShowPhonePreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [quickHex, setQuickHex] = useState(design.fgColor.toUpperCase());

  useEffect(() => {
    setQuickHex(design.fgColor.toUpperCase());
  }, [design.fgColor]);

  const hasGenerated = Boolean(generatedPayload);
  const isUpToDate = hasGenerated && generatedPayload === draftPayload;

  const accentColor = design.fgColor || '#0284C7';
  const accentTextColor = getReadableTextColor(accentColor);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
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

  const renderPrimaryInput = () => {
    switch (selectedType) {
      case 'whatsapp':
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
              placeholder="Phone number"
              aria-label="WhatsApp phone number"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
            />
          </div>
        );

      case 'wifi':
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Wifi className="w-4.5 h-4.5 text-[#0284C7] dark:text-[#8f66ff] shrink-0" />
            <input
              type="text"
              value={content.wifiSsid}
              onChange={(e) => onChangeContent({ wifiSsid: e.target.value })}
              placeholder="WiFi network name (exact SSID)"
              aria-label="WiFi network name"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
            />
          </div>
        );

      case 'email':
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Mail className="w-4.5 h-4.5 text-[#0284C7] dark:text-[#8f66ff] shrink-0" />
            <input
              type="email"
              value={content.emailTo}
              onChange={(e) => onChangeContent({ emailTo: e.target.value })}
              placeholder="hello@yoursite.com"
              aria-label="Email address"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
            />
          </div>
        );

      case 'phone':
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Phone className="w-4.5 h-4.5 text-[#0284C7] dark:text-[#8f66ff] shrink-0" />
            <input
              type="tel"
              value={content.phoneNumber}
              onChange={(e) => onChangeContent({ phoneNumber: e.target.value })}
              placeholder="+1 415 555 0194"
              aria-label="Phone number"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
            />
          </div>
        );

      case 'sms':
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <MessageSquare className="w-4.5 h-4.5 text-[#0284C7] dark:text-[#8f66ff] shrink-0" />
            <input
              type="text"
              value={content.smsMessage}
              onChange={(e) => onChangeContent({ smsMessage: e.target.value })}
              placeholder="Write your message..."
              aria-label="Message text"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
            />
          </div>
        );

      default:
        return (
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <Link2 className="w-4.5 h-4.5 text-[#0284C7] dark:text-[#8f66ff] shrink-0" />
            <input
              type="url"
              value={content.websiteUrl}
              onChange={(e) => onChangeContent({ websiteUrl: e.target.value })}
              placeholder="https://yoursite.com"
              aria-label="Paste your link"
              className="flex-1 min-w-0 bg-transparent text-[14.5px] sm:text-[15px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
            />
            {content.websiteUrl && (
              <button
                type="button"
                onClick={() => onChangeContent({ websiteUrl: '' })}
                aria-label="Clear link"
                className="w-6 h-6 rounded-full text-[#7AA3C2] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white hover:bg-[#E0F2FE] dark:hover:bg-white/[0.08] flex items-center justify-center transition-colors cursor-pointer shrink-0"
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
      {/* Centered Minimal QR Canvas */}
      <div className="w-full max-w-[600px] mx-auto flex flex-col items-center justify-center gap-4 sm:gap-5 px-1 sm:px-2">
        {/* 1. Centerpiece QR Stage (Only changes when Generate is pressed, never flickers while typing!) */}
        <div className="flex flex-col items-center justify-center min-h-[238px] sm:min-h-[268px] max-w-full">
          {showPhonePreview ? (
            <div className="scale-[0.82] sm:scale-[0.86] origin-center -my-8 sm:-my-6 amicro-modal-in">
              <PhonePreview type={selectedType} content={content} slug={slug} />
            </div>
          ) : hasGenerated && generatedPayload ? (
            <div
              key={generatedPayload}
              className="amicro-modal-in relative max-w-full scale-[0.94] sm:scale-100 origin-center"
            >
              <LiveQRCode data={generatedPayload} design={design} size={228} />
            </div>
          ) : (
            /* Serene Ready-to-Generate QR Frame */
            <div className="w-[238px] h-[238px] sm:w-[260px] sm:h-[260px] rounded-[28px] bg-white/75 dark:bg-[#12131a]/90 border border-white/90 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(2,132,199,0.10)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md flex flex-col items-center justify-center gap-3.5 p-6 text-center">
              <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-2xl bg-[#E0F2FE] dark:bg-[#7c4dff]/15 border border-[#BAE6FD] dark:border-[#8f66ff]/25 text-[#0284C7] dark:text-[#8f66ff] flex items-center justify-center">
                <QrCode className="w-7.5 h-7.5 sm:w-8 sm:h-8" strokeWidth={1.65} />
              </div>
              <div className="space-y-1">
                <p className="text-[14.5px] font-semibold text-[#0C2D48] dark:text-white">
                  Ready to generate
                </p>
                <p className="text-[12px] text-[#5B87A8] dark:text-[#A3A3B2] leading-relaxed">
                  Pick a type below, enter your info, then tap Generate QR.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 2. Subtle Centered Action Pills right below QR */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setEditorOpen((v) => !v)}
            className={`h-9 px-4 rounded-full text-[13px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer border backdrop-blur-md ${
              editorOpen
                ? 'bg-white dark:bg-[#1b1c26] border-[#7DD3FC] dark:border-[#8f66ff]/50 text-[#0369A1] dark:text-white shadow-xs'
                : 'bg-white/75 dark:bg-[#12131a]/85 border-white/90 dark:border-white/[0.08] text-[#0369A1] dark:text-[#c8c8d4] hover:bg-white dark:hover:bg-[#181924] dark:hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{editorOpen ? 'Close style sidebar' : 'Customize style & logo'}</span>
          </button>

          {selectedType === 'whatsapp' && (
            <button
              type="button"
              onClick={() => setShowPhonePreview((v) => !v)}
              className="h-9 px-3.5 rounded-full bg-white/75 dark:bg-[#12131a]/85 border border-white/90 dark:border-white/[0.08] text-[#15803D] dark:text-[#4ADE80] hover:bg-white dark:hover:bg-[#181924] text-[13px] font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer backdrop-blur-md"
            >
              {showPhonePreview ? (
                <>
                  <QrCode className="w-3.5 h-3.5" />
                  Show QR
                </>
              ) : (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  Preview chat
                </>
              )}
            </button>
          )}
        </div>

        {/* 3. Responsive Type Selector (Neat 3x2 grid on phones, single sleek pill on desktop) */}
        <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center justify-center gap-1 p-1.5 sm:p-1 rounded-2xl sm:rounded-full bg-white/70 dark:bg-[#12131a]/90 border border-white/90 dark:border-white/[0.07] backdrop-blur-md shadow-[0_4px_20px_rgba(2,132,199,0.06)] dark:shadow-none">
          {SIMPLE_TYPES.map((t) => {
            const active = selectedType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onSelectType(t.id);
                  setShowPhonePreview(false);
                }}
                className={`h-8.5 sm:h-8 px-2.5 sm:px-3.5 rounded-xl sm:rounded-full text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white shadow-xs'
                    : 'text-[#0C4A6E] dark:text-[#c8c8d4] hover:bg-white/80 dark:hover:bg-white/[0.06] dark:hover:text-white'
                }`}
              >
                {t.id === 'whatsapp' && (
                  <WhatsAppIcon
                    className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[#25D366]'}`}
                  />
                )}
                {t.label}
              </button>
            );
          })}
        </div>

        {/* 4. Form Input Bar + Explicit Generate / Download Flow */}
        <form onSubmit={handleSubmit} className="w-full space-y-2.5">
          <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Crisp Pill Input */}
            <div className="w-full sm:flex-1 h-12.5 sm:h-14 px-4 sm:px-4.5 rounded-full bg-white dark:bg-[#12131a] border border-[#BAE6FD]/90 dark:border-white/[0.08] shadow-[0_10px_32px_rgba(2,132,199,0.11)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex items-center gap-2 focus-within:border-[#0284C7] dark:focus-within:border-[#8f66ff] transition-colors min-w-0 shrink-0">
              {renderPrimaryInput()}
            </div>

            {/* Primary Button: Shows Generate when not generated or edited; shows Download + SVG once generated! */}
            {!isUpToDate ? (
              <button
                type="submit"
                style={{
                  backgroundColor: accentColor,
                  color: accentTextColor,
                }}
                className="iris-primary-btn h-12 sm:h-14 px-6.5 rounded-full text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(2,132,199,0.22)] hover:opacity-92 active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>{hasGenerated ? 'Update QR' : 'Generate QR'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0 amicro-dropdown-in">
                <button
                  type="button"
                  disabled={exportingFormat !== null}
                  onClick={() => onRequestDownload('png')}
                  style={{
                    backgroundColor: accentColor,
                    color: accentTextColor,
                  }}
                  className="iris-primary-btn flex-1 sm:flex-none h-12 sm:h-14 px-6 rounded-full text-[14px] sm:text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(2,132,199,0.24)] hover:opacity-92 active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" strokeWidth={2.2} />
                  <span>{exportingFormat === 'png' ? 'Saving...' : 'Download'}</span>
                </button>

                <button
                  type="button"
                  disabled={exportingFormat !== null}
                  onClick={() => onRequestDownload('svg')}
                  title="Download Vector SVG"
                  className="h-12 sm:h-14 px-4.5 rounded-full bg-white/90 dark:bg-[#12131a] border border-[#BAE6FD] dark:border-white/[0.1] text-[#0369A1] dark:text-[#c8c8d4] hover:bg-white dark:hover:bg-[#1b1c26] dark:hover:text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shadow-[0_6px_20px_rgba(2,132,199,0.08)] dark:shadow-none"
                >
                  <span>{exportingFormat === 'svg' ? '...' : 'SVG'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Secondary Inputs for WhatsApp or WiFi */}
          {selectedType === 'whatsapp' && (
            <div className="w-full h-11 px-4 rounded-full bg-white/80 dark:bg-[#12131a]/90 border border-[#BAE6FD]/80 dark:border-white/[0.08] flex items-center gap-2.5">
              <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
              <input
                type="text"
                value={content.whatsappMessage}
                onChange={(e) =>
                  onChangeContent({ whatsappMessage: e.target.value })
                }
                placeholder="Pre-filled WhatsApp message (optional)"
                aria-label="Pre-filled WhatsApp message"
                className="flex-1 min-w-0 bg-transparent text-[13.5px] text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
              />
            </div>
          )}

          {selectedType === 'wifi' && (
            <div className="space-y-2">
              {content.wifiEncryption !== 'nopass' && (
                <div className="w-full h-11 px-4 rounded-full bg-white/80 dark:bg-[#12131a]/90 border border-[#BAE6FD]/80 dark:border-white/[0.08] flex items-center gap-2.5">
                  <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2] shrink-0">
                    Password
                  </span>
                  <input
                    type="text"
                    value={content.wifiPassword}
                    onChange={(e) =>
                      onChangeContent({ wifiPassword: e.target.value })
                    }
                    placeholder="Exact WiFi password (case-sensitive)"
                    aria-label="WiFi password"
                    className="flex-1 min-w-0 bg-transparent text-[13.5px] text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none"
                  />
                </div>
              )}

              {/* WiFi Security + Hidden Network Selector */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[12px]">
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
                      onClick={() =>
                        onChangeContent({ wifiEncryption: sec.id })
                      }
                      className={`h-7.5 px-3 rounded-full font-medium transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#0284C7] dark:bg-[#7c4dff] border-transparent text-white'
                          : 'bg-white/65 dark:bg-[#12131a]/80 border-white/85 dark:border-white/[0.08] text-[#0369A1] dark:text-[#A3A3B2] hover:bg-white dark:hover:text-white'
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
                      ? 'bg-[#0284C7] dark:bg-[#7c4dff] border-transparent text-white'
                      : 'bg-white/65 dark:bg-[#12131a]/80 border-white/85 dark:border-white/[0.08] text-[#0369A1] dark:text-[#A3A3B2] hover:bg-white dark:hover:text-white'
                  }`}
                >
                  {content.wifiHidden ? 'Hidden: On' : 'Hidden Network'}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* 5. Quick Style Strip (Color Swatches + Direct Hex Code Input + Logo Upload + Copy) */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 max-w-full">
          {/* Color Swatches + Inline Hex Code Input */}
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#12131a]/90 border border-white/90 dark:border-white/[0.08] backdrop-blur-md">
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
                  className={`w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'scale-110 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#12131a] ring-[#0284C7] dark:ring-[#8f66ff]'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: swatch.color }}
                >
                  {isSelected && (
                    <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" strokeWidth={3} />
                  )}
                </button>
              );
            })}

            {/* Native Color Wheel */}
            <label
              title="Pick any color"
              className="relative w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full border border-[#BAE6FD] dark:border-white/20 cursor-pointer overflow-hidden hover:scale-110 transition-transform shrink-0"
              style={{
                background:
                  'conic-gradient(#0284C7, #7c4dff, #E11D48, #F59E0B, #16A34A, #0284C7)',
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

            {/* Divider + Direct Hex Code Input */}
            <span className="w-px h-4 bg-[#BAE6FD] dark:bg-white/12 mx-0.5" aria-hidden="true" />
            <input
              type="text"
              value={quickHex}
              onChange={(e) => handleQuickHexChange(e.target.value)}
              onBlur={() => setQuickHex(design.fgColor.toUpperCase())}
              maxLength={7}
              spellCheck={false}
              aria-label="Enter hex color code"
              title="Type any hex color code (e.g. #FF3366)"
              className="w-[68px] bg-transparent font-mono text-[11.5px] font-semibold uppercase text-[#0C2D48] dark:text-[#e4e4ec] focus:outline-none text-center"
            />
          </div>

          {/* 1-Click Logo Upload */}
          <div className="inline-flex items-center gap-1">
            <label className="h-8.5 px-3.5 rounded-full bg-white/80 dark:bg-[#12131a]/90 border border-white/90 dark:border-white/[0.08] hover:bg-white dark:hover:bg-[#1b1c26] text-[#0369A1] dark:text-[#c8c8d4] dark:hover:text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md">
              {design.customLogoDataUrl ? (
                <img
                  src={design.customLogoDataUrl}
                  alt="Uploaded logo"
                  className="w-4 h-4 rounded-sm object-contain bg-white"
                />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span>{design.customLogoDataUrl ? 'Change Logo' : 'Add Logo'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>

            {design.customLogoDataUrl && (
              <button
                type="button"
                onClick={() =>
                  onChangeDesign({
                    customLogoDataUrl: null,
                    logoPreset: 'none',
                    errorCorrection: 'M',
                  })
                }
                title="Remove logo"
                aria-label="Remove uploaded logo"
                className="w-8 h-8 rounded-full bg-white/80 dark:bg-[#12131a]/90 border border-white/90 dark:border-white/[0.08] text-[#DC2626] hover:bg-white dark:hover:bg-[#1b1c26] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Copy Content Pill */}
          {hasGenerated && (
            <button
              type="button"
              onClick={handleCopyPayload}
              className="h-8.5 px-3.5 rounded-full bg-white/80 dark:bg-[#12131a]/90 border border-white/90 dark:border-white/[0.08] hover:bg-white dark:hover:bg-[#1b1c26] text-[#0369A1] dark:text-[#c8c8d4] dark:hover:text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile backdrop when sidebar is open (z-40 sits cleanly above CreatorBadgeWidget at z-30) */}
      {editorOpen && (
        <div
          onClick={() => setEditorOpen(false)}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px] lg:hidden amicro-backdrop-in"
          aria-hidden="true"
        />
      )}

      {/* Responsive Style & Logo Sidebar: Bottom Sheet on Mobile, Floating Right Sidebar on Desktop */}
      {editorOpen && (
        <aside
          aria-label="Customize QR Code"
          className="fixed inset-x-0 bottom-0 max-h-[84vh] rounded-t-[28px] lg:inset-auto lg:top-20 lg:right-5 lg:bottom-20 lg:w-[348px] lg:max-h-none lg:rounded-[26px] z-50 bg-white/96 dark:bg-[#12131a]/97 backdrop-blur-xl border border-b-0 lg:border-b border-[#BAE6FD]/90 dark:border-white/[0.09] shadow-[0_-16px_48px_rgba(2,132,199,0.18)] lg:shadow-[0_24px_64px_rgba(2,132,199,0.18)] dark:shadow-[0_24px_68px_rgba(0,0,0,0.75)] flex flex-col overflow-hidden amicro-modal-in"
        >
          {/* Mobile Sheet Handle */}
          <div className="lg:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-[#BAE6FD] dark:bg-white/20" />
          </div>

          {/* Sidebar Header */}
          <div className="px-5 py-3.5 lg:py-4 border-b border-[#E0F2FE] dark:border-white/[0.06] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#0284C7] dark:text-[#8f66ff]" />
              <h2 className="text-[14.5px] font-bold text-[#0C2D48] dark:text-white tracking-[-0.01em]">
                Style &amp; Logo
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-[#7c4dff]/18 text-[#0369A1] dark:text-[#c4b5fd] text-[10.5px] font-semibold">
                All Free
              </span>
            </div>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label="Close customize sidebar"
              className="w-8 h-8 rounded-full bg-[#F0F9FF] dark:bg-white/[0.06] text-[#0369A1] dark:text-[#c8c8d4] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.12] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sidebar Scrollable Body */}
          <div className="flex-1 overflow-y-auto studio-scroll p-5 space-y-5">
            {/* 1. Free 1-Click Style Themes */}
            <div className="space-y-2">
              <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2] block">
                Free Themes
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {FREE_STYLE_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeDesign(theme.patch)}
                    className="h-9 px-2.5 rounded-xl bg-[#F0F9FF] dark:bg-white/[0.05] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.1] border border-transparent hover:border-[#7DD3FC] dark:hover:border-[#8f66ff]/40 text-[12px] font-medium text-[#0C2D48] dark:text-[#e4e4ec] inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
                      style={{ background: theme.preview }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Colors & Hex Code Inputs (Solid or Gradient + Background) */}
            <div className="space-y-3 pt-1 border-t border-[#E0F2FE] dark:border-white/[0.06]">
              <div className="flex items-center justify-between pt-2">
                <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2]">
                  Colors &amp; Hex Code
                </span>

                {/* Solid / Gradient Toggle */}
                <div className="inline-flex items-center p-0.5 rounded-full bg-[#F0F9FF] dark:bg-white/[0.05] border border-[#BAE6FD]/70 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => onChangeDesign({ useGradient: false })}
                    className={`h-6 px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      !design.useGradient
                        ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white'
                        : 'text-[#5B87A8] dark:text-[#A3A3B2]'
                    }`}
                  >
                    Solid
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeDesign({ useGradient: true })}
                    className={`h-6 px-2.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      design.useGradient
                        ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white'
                        : 'text-[#5B87A8] dark:text-[#A3A3B2]'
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
            </div>

            {/* 3. Pattern Style (6 Free Styles) */}
            <div className="space-y-2 pt-1 border-t border-[#E0F2FE] dark:border-white/[0.06]">
              <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2] block pt-2">
                Pattern Style
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {DOT_OPTIONS.map((dot) => {
                  const active = design.dotStyle === dot.id;
                  return (
                    <button
                      key={dot.id}
                      type="button"
                      onClick={() => onChangeDesign({ dotStyle: dot.id })}
                      className={`h-8.5 rounded-xl text-[12px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white shadow-xs'
                          : 'bg-[#F0F9FF] dark:bg-white/[0.05] text-[#0C4A6E] dark:text-[#c8c8d4] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.09] dark:hover:text-white'
                      }`}
                    >
                      {dot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Corner Eyes (3 Free Styles) */}
            <div className="space-y-2">
              <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2] block">
                Corner Eyes
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {EYE_OPTIONS.map((eye) => {
                  const active = design.eyeStyle === eye.id;
                  return (
                    <button
                      key={eye.id}
                      type="button"
                      onClick={() => onChangeDesign({ eyeStyle: eye.id })}
                      className={`h-8.5 rounded-xl text-[12px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white shadow-xs'
                          : 'bg-[#F0F9FF] dark:bg-white/[0.05] text-[#0C4A6E] dark:text-[#c8c8d4] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.09] dark:hover:text-white'
                      }`}
                    >
                      {eye.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Frame Style (5 Free Styles) */}
            <div className="space-y-2.5 pt-1 border-t border-[#E0F2FE] dark:border-white/[0.06]">
              <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2] block pt-2">
                Frame
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FRAME_OPTIONS.map((frame) => {
                  const active = design.frameStyle === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => onChangeDesign({ frameStyle: frame.id })}
                      className={`h-8.5 px-3 rounded-xl text-[12px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white shadow-xs'
                          : 'bg-[#F0F9FF] dark:bg-white/[0.05] text-[#0C4A6E] dark:text-[#c8c8d4] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.09] dark:hover:text-white'
                      }`}
                    >
                      {frame.label}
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
                  className="w-full h-9.5 px-3.5 rounded-xl bg-[#F0F9FF] dark:bg-white/[0.05] border border-[#BAE6FD] dark:border-white/[0.08] text-[13px] font-medium text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none focus:border-[#0284C7] dark:focus:border-[#8f66ff]"
                />
              )}
            </div>

            {/* 6. Center Logo Upload, Shape & Free Preset Icons */}
            <div className="space-y-2.5 pt-1 border-t border-[#E0F2FE] dark:border-white/[0.06]">
              <div className="flex items-center justify-between pt-2">
                <span className="text-[12px] font-semibold text-[#0369A1] dark:text-[#A3A3B2]">
                  Center Logo
                </span>
                {design.customLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDesign({
                        customLogoDataUrl: null,
                        logoPreset: 'none',
                        errorCorrection: 'M',
                      })
                    }
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#DC2626] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                )}
              </div>

              <label className="w-full h-10 px-3.5 rounded-xl border border-dashed border-[#0284C7] dark:border-[#8f66ff]/60 bg-[#F0F9FF] dark:bg-[#7c4dff]/10 hover:bg-[#E0F2FE] dark:hover:bg-[#7c4dff]/18 text-[#0369A1] dark:text-[#c8c8d4] text-[12.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>
                  {design.customLogoDataUrl
                    ? 'Replace uploaded logo'
                    : 'Upload PNG / SVG logo'}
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
                        className={`h-7.5 rounded-lg text-[11.5px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white'
                            : 'bg-[#F0F9FF] dark:bg-white/[0.05] text-[#0C4A6E] dark:text-[#c8c8d4]'
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {LOGO_PRESETS.map((preset) => {
                  const active =
                    design.logoPreset === preset.id &&
                    !(preset.id !== 'none' && design.logoPreset === 'custom');
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onChangeDesign({
                          logoPreset: preset.id,
                          errorCorrection: preset.id === 'none' ? 'M' : 'H',
                        })
                      }
                      className={`h-8 px-3 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0284C7] dark:bg-[#7c4dff] text-white'
                          : 'bg-[#F0F9FF] dark:bg-white/[0.05] text-[#0C4A6E] dark:text-[#c8c8d4] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.09] dark:hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="px-5 py-3 border-t border-[#E0F2FE] dark:border-white/[0.06] text-[11.5px] text-center text-[#5B87A8] dark:text-[#A3A3B2] shrink-0">
            {isSignedIn
              ? '100% Free · Saves to My QRs on download'
              : '100% Free · Sign in with Google to download'}
          </div>
        </aside>
      )}
    </div>
  );
}
