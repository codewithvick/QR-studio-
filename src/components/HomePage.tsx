import { ChangeEvent, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Globe,
  Heart,
  ImagePlus,
  Instagram,
  Layers,
  Lock,
  MapPin,
  Palette,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  UserSquare2,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react';
import { QR_TYPES } from '../data/qrCatalog';
import {
  FrameStyle,
  QRContentData,
  QRDesignConfig,
  QRTypeId,
} from '../types/qr';
import { WhatsAppIcon } from './BrandIcons';
import { CountryCodeSelect } from './CountryCodeSelect';
import { LiveQRCode } from './LiveQRCode';
import { PhonePreview } from './PhonePreview';
import { QRTypeIcon } from './QRTypeIcon';

interface HomePageProps {
  isSignedIn: boolean;
  selectedType: QRTypeId;
  content: QRContentData;
  design: QRDesignConfig;
  slug: string;
  encodedData: string;
  exportingFormat: 'png' | 'svg' | null;
  onSelectType: (type: QRTypeId, advance?: boolean) => void;
  onChangeContent: (patch: Partial<QRContentData>) => void;
  onChangeDesign: (patch: Partial<QRDesignConfig>) => void;
  onRequestDownload: (format: 'png' | 'svg') => void;
  onLaunchStudio: (initialType?: QRTypeId) => void;
  onOpenStudioAtStep: (step: 1 | 2 | 3) => void;
  onOpenDashboard: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

const QUICK_BUILDER_TYPES: {
  id: QRTypeId;
  label: string;
  prompt: string;
  circleClass: string;
  accentBarClass: string;
}[] = [
  {
    id: 'website',
    label: 'Website',
    prompt: 'Make a QR code from any website link',
    circleClass: 'bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white shadow-[0_6px_16px_rgba(99,102,241,0.32)]',
    accentBarClass: 'bg-[#6366F1]',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    prompt: 'Create a direct WhatsApp chat QR code',
    circleClass: 'bg-[#25D366] text-white shadow-[0_6px_16px_rgba(37,211,102,0.34)]',
    accentBarClass: 'bg-[#25D366]',
  },
  {
    id: 'wifi',
    label: 'WiFi',
    prompt: 'Let guests join your WiFi in one scan',
    circleClass: 'bg-gradient-to-br from-[#0EA5E9] to-[#2563EB] text-white shadow-[0_6px_16px_rgba(14,165,233,0.32)]',
    accentBarClass: 'bg-[#0EA5E9]',
  },
  {
    id: 'links',
    label: 'Link Page',
    prompt: 'Share all your links on one clean page',
    circleClass: 'bg-gradient-to-br from-[#F43F5E] to-[#E11D48] text-white shadow-[0_6px_16px_rgba(244,63,94,0.32)]',
    accentBarClass: 'bg-[#F43F5E]',
  },
  {
    id: 'menu',
    label: 'Menu',
    prompt: 'Create a digital restaurant or cafe menu QR',
    circleClass: 'bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white shadow-[0_6px_16px_rgba(245,158,11,0.32)]',
    accentBarClass: 'bg-[#F59E0B]',
  },
];

const QUICK_COLOR_PRESETS: {
  id: string;
  label: string;
  swatch: string;
  patch: Partial<QRDesignConfig>;
}[] = [
  {
    id: 'classic',
    label: 'Obsidian',
    swatch: '#111111',
    patch: {
      fgColor: '#111111',
      eyeColor: '#111111',
      useGradient: false,
      frameColor: '#111111',
    },
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    swatch: '#16A34A',
    patch: {
      fgColor: '#14532D',
      eyeColor: '#16A34A',
      useGradient: false,
      frameColor: '#16A34A',
    },
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    swatch: '#1D4ED8',
    patch: {
      fgColor: '#0F172A',
      fgColorSecondary: '#1D4ED8',
      eyeColor: '#1D4ED8',
      useGradient: true,
      frameColor: '#1D4ED8',
    },
  },
  {
    id: 'rose',
    label: 'Berry',
    swatch: '#BE123C',
    patch: {
      fgColor: '#4C0519',
      fgColorSecondary: '#E11D48',
      eyeColor: '#BE123C',
      useGradient: true,
      frameColor: '#BE123C',
    },
  },
  {
    id: 'yellow-card',
    label: 'Sun Card',
    swatch: '#FFE01B',
    patch: {
      fgColor: '#111111',
      eyeColor: '#111111',
      useGradient: false,
      frameStyle: 'scan-card',
      frameColor: '#FFE01B',
    },
  },
];

const QUICK_LOGO_PRESETS: { id: QRDesignConfig['logoPreset']; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'link', label: 'Link' },
  { id: 'star', label: 'Star' },
];

const QUICK_FRAMES: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'bottom-pill', label: 'Label Pill' },
  { id: 'minimal-border', label: 'Border' },
  { id: 'scan-card', label: 'Share Card' },
];

const FEATURED_TYPES: QRTypeId[] = [
  'whatsapp',
  'links',
  'website',
  'menu',
  'wifi',
  'vcard',
  'phone',
  'email',
];

export function HomePage({
  isSignedIn,
  selectedType,
  content,
  design,
  slug,
  encodedData,
  exportingFormat,
  onSelectType,
  onChangeContent,
  onChangeDesign,
  onRequestDownload,
  onLaunchStudio,
  onOpenStudioAtStep,
  onOpenDashboard,
  onOpenAuth,
}: HomePageProps) {
  const [builderTab, setBuilderTab] = useState<'create' | 'style'>('create');
  const [stagePreview, setStagePreview] = useState<'qr' | 'phone'>('qr');

  const activeQuickType =
    QUICK_BUILDER_TYPES.find((t) => t.id === selectedType) || QUICK_BUILDER_TYPES[0];

  const handleQuickLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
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
        setStagePreview('qr');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const renderQuickTypeIcon = (id: QRTypeId) => {
    switch (id) {
      case 'website':
        return <Globe className="w-5 h-5" strokeWidth={2} />;
      case 'whatsapp':
        return <WhatsAppIcon className="w-5 h-5" />;
      case 'wifi':
        return <Wifi className="w-5 h-5" strokeWidth={2} />;
      case 'links':
        return <Layers className="w-5 h-5" strokeWidth={2} />;
      case 'menu':
        return <UtensilsCrossed className="w-5 h-5" strokeWidth={2} />;
      default:
        return <QrCode className="w-5 h-5" strokeWidth={2} />;
    }
  };

  const renderInlineInput = () => {
    switch (selectedType) {
      case 'whatsapp':
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-[152px_minmax(0,1fr)] gap-2.5">
              <CountryCodeSelect
                value={content.whatsappCountryCode}
                onChange={(dialCode) =>
                  onChangeContent({ whatsappCountryCode: dialCode })
                }
              />
              <div className="relative">
                <input
                  type="tel"
                  value={content.whatsappPhone}
                  onChange={(e) =>
                    onChangeContent({ whatsappPhone: e.target.value })
                  }
                  placeholder="415 555 0194"
                  aria-label="WhatsApp phone number"
                  className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-white dark:bg-[#17171C] border border-[#D4D4D8] dark:border-[#2E2E36] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14.5px] font-medium text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
                />
                {content.whatsappPhone.trim().length > 4 && (
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg bg-[#DCFCE7] dark:bg-[#12291C] text-[#16A34A] dark:text-[#4ADE80] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </span>
                )}
              </div>
            </div>
            <input
              type="text"
              value={content.whatsappMessage}
              onChange={(e) =>
                onChangeContent({ whatsappMessage: e.target.value })
              }
              placeholder="Pre-filled chat message (optional)"
              aria-label="Pre-filled WhatsApp message"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#E5E7EB] dark:border-[#2A2A32] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[13.5px] text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
          </div>
        );

      case 'wifi':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={content.wifiSsid}
              onChange={(e) => onChangeContent({ wifiSsid: e.target.value })}
              placeholder="WiFi Network Name"
              aria-label="WiFi network name"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#D4D4D8] dark:border-[#2E2E36] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14px] font-medium text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
            <input
              type="text"
              value={content.wifiPassword}
              onChange={(e) => onChangeContent({ wifiPassword: e.target.value })}
              placeholder="WiFi Password"
              aria-label="WiFi password"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#E5E7EB] dark:border-[#2A2A32] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14px] text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
          </div>
        );

      case 'links':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={content.linksTitle}
              onChange={(e) => onChangeContent({ linksTitle: e.target.value })}
              placeholder="Your Name or Brand"
              aria-label="Page title"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#D4D4D8] dark:border-[#2E2E36] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14px] font-medium text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
            <input
              type="text"
              value={content.linksSubtitle}
              onChange={(e) =>
                onChangeContent({ linksSubtitle: e.target.value })
              }
              placeholder="Short bio or tagline"
              aria-label="Short bio"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#E5E7EB] dark:border-[#2A2A32] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14px] text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
          </div>
        );

      case 'menu':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={content.menuTitle}
              onChange={(e) => onChangeContent({ menuTitle: e.target.value })}
              placeholder="Restaurant or Cafe Name"
              aria-label="Restaurant name"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#D4D4D8] dark:border-[#2E2E36] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14px] font-medium text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
            <input
              type="text"
              value={content.menuSubtitle}
              onChange={(e) => onChangeContent({ menuSubtitle: e.target.value })}
              placeholder="Seasonal Menu · Tap to browse"
              aria-label="Menu subtitle"
              className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-[#17171C] border border-[#E5E7EB] dark:border-[#2A2A32] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[14px] text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors"
            />
          </div>
        );

      default:
        return (
          <div className="relative">
            <input
              type="url"
              value={content.websiteUrl}
              onChange={(e) => onChangeContent({ websiteUrl: e.target.value })}
              placeholder="https://yourdomain.com"
              aria-label="Website URL"
              className="w-full h-13 pl-4 pr-12 rounded-2xl bg-white dark:bg-[#17171C] border-2 border-[#D4D4D8] dark:border-[#2E2E36] focus:border-[#111111] dark:focus:border-white focus:outline-none text-[15px] font-medium text-[#111111] dark:text-white placeholder:text-[#A1A1AA] transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
            />
            {content.websiteUrl.trim().length > 4 && (
              <span
                aria-hidden="true"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[#DCFCE7] dark:bg-[#12291C] text-[#16A34A] dark:text-[#4ADE80] flex items-center justify-center"
              >
                <Check className="w-4 h-4" strokeWidth={2.5} />
              </span>
            )}
          </div>
        );
    }
  };

  return (
    <div className="space-y-20 sm:space-y-24 pb-10">
      {/* Editorial Centered Hero + Floating Notched Interactive Builder */}
      <section className="pt-2 sm:pt-5 space-y-8 sm:space-y-10">
        {/* Centered Editorial Heading */}
        <div className="max-w-3xl mx-auto text-center space-y-3.5 px-2">
          <p className="text-[12.5px] font-medium text-[#71717A] dark:text-[#A1A1AA] tracking-[0.01em]">
            100% Free Forever · Community-Supported · Built by CodeWithVick
          </p>

          <h1 className="font-display font-medium text-[clamp(2.25rem,4.5vw,3.6rem)] leading-[1.08] tracking-[-0.025em] text-[#111111] dark:text-white [text-wrap:balance]">
            Free QR Code Generator &amp; Design Studio
          </h1>

          <p className="text-[15px] sm:text-[16.5px] leading-[1.6] text-[#52525B] dark:text-[#A1A1AA] max-w-2xl mx-auto">
            Create QR codes for a link, WhatsApp chat, WiFi network, menu, contact
            card and more. Add your own logo and colors, preview it live, and sign in
            free to download.
          </p>
        </div>

        {/* Floating Elevated Builder Card over Pastel + WhatsApp-Style Doodle Ribbon */}
        <div className="relative rounded-[32px] p-2.5 sm:p-4 lg:p-5 wa-doodle-hero border border-[#E5E7EB]/90 dark:border-[#242429] shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
          {/* Top Notched Mode Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-5 pb-3 pt-0.5">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Free forever · Zero watermarks
            </span>

            {/* Center Tab Switcher (Create QR | Style & Logo | My QR Codes) */}
            <div
              role="tablist"
              aria-label="QR Studio quick views"
              className="mx-auto md:mx-0 inline-flex items-center gap-1 sm:gap-2 px-2 py-1 rounded-2xl bg-white/85 dark:bg-[#141418]/90 backdrop-blur-md border border-black/6 dark:border-white/10 shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={builderTab === 'create'}
                onClick={() => setBuilderTab('create')}
                className={`relative h-9 px-3.5 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  builderTab === 'create'
                    ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] shadow-xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                Create QR
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={builderTab === 'style'}
                onClick={() => {
                  setBuilderTab('style');
                  setStagePreview('qr');
                }}
                className={`relative h-9 px-3.5 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  builderTab === 'style'
                    ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111] shadow-xs'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Style &amp; Logo
              </button>

              <button
                type="button"
                onClick={onOpenDashboard}
                className="h-9 px-3.5 rounded-xl text-[13px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                My QR Codes
              </button>
            </div>

            <span className="hidden md:inline-flex items-center gap-1.5 text-[12px] font-medium text-[#16A34A] dark:text-[#4ADE80]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Live preview
            </span>
          </div>

          {/* Main Elevated White Studio Surface */}
          <div className="rounded-[24px] bg-white dark:bg-[#121215] border border-[#E5E7EB]/90 dark:border-[#242429] p-5 sm:p-7 lg:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
              {/* Left Interactive Builder Column */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                {builderTab === 'create' ? (
                  <div className="space-y-6">
                    {/* Numbered Step Prompt */}
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#F4F4F5] dark:bg-[#1E1E24] border border-[#E5E7EB] dark:border-[#2B2B33] text-[13px] font-bold text-[#111111] dark:text-white flex items-center justify-center shrink-0">
                        1
                      </span>
                      <h2 className="text-[15.5px] sm:text-[16.5px] font-semibold tracking-[-0.015em] text-[#111111] dark:text-white">
                        {activeQuickType.prompt}
                      </h2>
                    </div>

                    {/* Vibrant Circular Type Selector Row */}
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 pt-1">
                      {QUICK_BUILDER_TYPES.map((item) => {
                        const isSelected = selectedType === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onSelectType(item.id, false);
                              if (item.id === 'whatsapp') {
                                setStagePreview('phone');
                              }
                            }}
                            className="group flex flex-col items-center gap-2 pt-1 pb-2 rounded-2xl hover:bg-[#FAFAFA] dark:hover:bg-[#18181D] transition-colors cursor-pointer relative"
                          >
                            <span
                              className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform duration-200 ${
                                item.circleClass
                              } ${
                                isSelected
                                  ? 'scale-105 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#121215] ring-[#111111]/15 dark:ring-white/25'
                                  : 'group-hover:scale-105 opacity-90 group-hover:opacity-100'
                              }`}
                            >
                              {renderQuickTypeIcon(item.id)}
                            </span>
                            <span
                              className={`text-[11.5px] font-semibold tracking-[0.01em] whitespace-nowrap ${
                                isSelected
                                  ? 'text-[#111111] dark:text-white'
                                  : 'text-[#71717A] dark:text-[#A1A1AA] group-hover:text-[#111111] dark:group-hover:text-white'
                              }`}
                            >
                              {item.label}
                            </span>
                            {isSelected && (
                              <span
                                aria-hidden="true"
                                className={`absolute bottom-0 left-3 right-3 h-[3px] rounded-full ${item.accentBarClass}`}
                              />
                            )}
                          </button>
                        );
                      })}

                      {/* View More Cluster Button (Opens all 21 types in Studio) */}
                      <button
                        type="button"
                        onClick={() => onLaunchStudio()}
                        className="group flex flex-col items-center gap-2 pt-1 pb-2 rounded-2xl hover:bg-[#FAFAFA] dark:hover:bg-[#18181D] transition-colors cursor-pointer"
                      >
                        <div className="relative w-11 h-11 flex items-center justify-center">
                          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(139,92,246,0.28)] group-hover:scale-105 transition-transform">
                            <Sparkles className="w-4.5 h-4.5" />
                          </span>
                          {/* Floating mini app badges around View More */}
                          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-[#1C1C22] border border-[#E5E7EB] dark:border-[#2C2C34] flex items-center justify-center shadow-xs text-[#E1306C]">
                            <Instagram className="w-2.5 h-2.5" />
                          </span>
                          <span className="absolute -bottom-0.5 -left-1 w-5 h-5 rounded-full bg-white dark:bg-[#1C1C22] border border-[#E5E7EB] dark:border-[#2C2C34] flex items-center justify-center shadow-xs text-[#DC2626]">
                            <FileText className="w-2.5 h-2.5" />
                          </span>
                          <span className="absolute -bottom-0.5 -right-1 w-5 h-5 rounded-full bg-white dark:bg-[#1C1C22] border border-[#E5E7EB] dark:border-[#2C2C34] flex items-center justify-center shadow-xs text-[#0EA5E9]">
                            <MapPin className="w-2.5 h-2.5" />
                          </span>
                        </div>
                        <span className="text-[11.5px] font-semibold text-[#52525B] dark:text-[#D4D4D8] group-hover:text-[#111111] dark:group-hover:text-white whitespace-nowrap">
                          All 21
                        </span>
                      </button>
                    </div>

                    {/* Immediate Live Input Area */}
                    <div className="space-y-3.5">
                      {renderInlineInput()}

                      {/* Tactile Quick-Customize Chips (Zero dev jargon!) */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <label className="h-9 px-3.5 rounded-full bg-[#18181B] dark:bg-[#23232A] text-white text-[12px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap">
                          <ImagePlus className="w-3.5 h-3.5 text-[#FFE01B]" />
                          <span>
                            {design.customLogoDataUrl ? 'Change Logo' : 'Add Logo'}
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/svg+xml,image/webp"
                            onChange={handleQuickLogoUpload}
                            className="sr-only"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            onChangeDesign({
                              frameStyle:
                                design.frameStyle === 'scan-card'
                                  ? 'bottom-pill'
                                  : 'scan-card',
                            });
                            setStagePreview('qr');
                          }}
                          className={`h-9 px-3.5 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                            design.frameStyle === 'scan-card'
                              ? 'bg-[#FFE01B] text-[#111111] font-semibold'
                              : 'bg-[#18181B] dark:bg-[#23232A] text-white hover:opacity-90'
                          }`}
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          Share Card
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setBuilderTab('style');
                            setStagePreview('qr');
                          }}
                          className="h-9 px-3.5 rounded-full bg-[#18181B] dark:bg-[#23232A] text-white text-[12px] font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                        >
                          <Palette className="w-3.5 h-3.5 text-[#60A5FA]" />
                          Colors &amp; Frame
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenStudioAtStep(2)}
                          className="h-9 px-3.5 rounded-full border border-[#E5E7EB] dark:border-[#2B2B33] bg-white dark:bg-[#16161B] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#111111] dark:hover:border-white text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <UserSquare2 className="w-3.5 h-3.5" />
                          More Details
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Inline Tab 2: Quick Style & Logo Customizer */
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-[#F4F4F5] dark:bg-[#1E1E24] border border-[#E5E7EB] dark:border-[#2B2B33] text-[13px] font-bold text-[#111111] dark:text-white flex items-center justify-center shrink-0">
                          2
                        </span>
                        <h2 className="text-[15.5px] sm:text-[16.5px] font-semibold tracking-[-0.015em] text-[#111111] dark:text-white">
                          Add your logo, frame &amp; colors
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => setBuilderTab('create')}
                        className="text-[12px] font-medium text-[#71717A] hover:text-[#111111] dark:hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        ← Edit Content
                      </button>
                    </div>

                    {/* Center Logo Upload + Quick Presets */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[12.5px] font-semibold text-[#111111] dark:text-white">
                          Center Logo
                        </span>
                        {design.customLogoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeDesign({
                                customLogoDataUrl: null,
                                logoPreset: 'none',
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#DC2626] hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove upload
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="h-9 px-3.5 rounded-xl border border-dashed border-[#111111] dark:border-white bg-[#FAFAFA] dark:bg-[#18181D] text-[12px] font-semibold text-[#111111] dark:text-white inline-flex items-center gap-1.5 hover:bg-[#F4F4F5] dark:hover:bg-[#22222A] transition-colors cursor-pointer">
                          <ImagePlus className="w-3.5 h-3.5" />
                          Upload Logo
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/svg+xml,image/webp"
                            onChange={handleQuickLogoUpload}
                            className="sr-only"
                          />
                        </label>

                        {QUICK_LOGO_PRESETS.map((preset) => {
                          const isActive =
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
                              className={`h-9 px-3 rounded-xl border text-[12px] font-medium transition-all cursor-pointer ${
                                isActive
                                  ? 'border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                                  : 'border-[#E5E7EB] dark:border-[#27272E] bg-white dark:bg-[#16161B] text-[#52525B] dark:text-[#D4D4D8] hover:border-[#111111] dark:hover:border-white'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Frame & Color Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <span className="text-[12.5px] font-semibold text-[#111111] dark:text-white block">
                          Frame Style
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {QUICK_FRAMES.map((frame) => {
                            const active = design.frameStyle === frame.id;
                            return (
                              <button
                                key={frame.id}
                                type="button"
                                onClick={() =>
                                  onChangeDesign({ frameStyle: frame.id })
                                }
                                className={`h-9 px-2.5 rounded-xl border text-[12px] font-medium transition-all cursor-pointer ${
                                  active
                                    ? 'border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                                    : 'border-[#E5E7EB] dark:border-[#27272E] bg-white dark:bg-[#16161B] text-[#52525B] dark:text-[#D4D4D8] hover:border-[#111111] dark:hover:border-white'
                                }`}
                              >
                                {frame.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[12.5px] font-semibold text-[#111111] dark:text-white block">
                          Color Theme
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {QUICK_COLOR_PRESETS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => onChangeDesign(preset.patch)}
                              title={preset.label}
                              className="h-9 px-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#27272E] bg-white dark:bg-[#16161B] hover:border-[#111111] dark:hover:border-white inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#3F3F46] dark:text-[#E4E4E7] transition-colors cursor-pointer"
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: preset.swatch }}
                              />
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Action Strip inside Builder Card */}
                <div className="pt-5 border-t border-[#F0F0F2] dark:border-[#222228] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={exportingFormat !== null}
                      onClick={() => onRequestDownload('png')}
                      className="h-11 pl-4.5 pr-1.5 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13.5px] font-semibold inline-flex items-center gap-2.5 hover:opacity-92 active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap shadow-[0_6px_18px_rgba(0,0,0,0.12)]"
                    >
                      <span>
                        {exportingFormat === 'png' ? 'Preparing...' : 'Download PNG'}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#FFE01B] text-[#111111] flex items-center justify-center shrink-0">
                        <Download className="w-3.5 h-3.5" strokeWidth={2.2} />
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingFormat !== null}
                      onClick={() => onRequestDownload('svg')}
                      className="h-11 px-4 rounded-full border border-[#E5E7EB] dark:border-[#2A2A32] bg-white dark:bg-[#17171C] text-[#111111] dark:text-white text-[13px] font-semibold inline-flex items-center gap-1.5 hover:border-[#111111] dark:hover:border-white disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {exportingFormat === 'svg' ? 'Saving...' : 'SVG'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenStudioAtStep(3)}
                    className="text-[13px] font-semibold text-[#111111] dark:text-white hover:opacity-75 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    Full Design Studio
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!isSignedIn && (
                  <p className="-mt-3 text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] inline-flex items-center gap-1.5">
                    <Lock className="w-3 h-3 opacity-75 shrink-0" />
                    <span>
                      Free Google sign-in opens when you download so your QR codes stay saved.
                    </span>
                  </p>
                )}
              </div>

              {/* Right Live Preview Stage with Subtle WhatsApp-Style Doodle Backdrop */}
              <div className="lg:col-span-5 rounded-[22px] wa-doodle-surface border border-[#E5E7EB]/85 dark:border-[#242429] p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[370px]">
                {/* Stage Toggle */}
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-[#141418]/90 border border-black/6 dark:border-white/10 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setStagePreview('qr')}
                      className={`h-7 px-3 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        stagePreview === 'qr'
                          ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                          : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      QR Code
                    </button>
                    <button
                      type="button"
                      onClick={() => setStagePreview('phone')}
                      className={`h-7 px-3 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        stagePreview === 'phone'
                          ? 'bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                          : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      Phone
                    </button>
                  </div>

                  <span className="text-[11.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                    {activeQuickType.label}
                  </span>
                </div>

                {/* Live Render Area */}
                <div className="flex-1 flex flex-col items-center justify-center py-2">
                  {stagePreview === 'qr' ? (
                    <div className="flex flex-col items-center gap-3">
                      <LiveQRCode
                        data={encodedData}
                        design={design}
                        size={186}
                      />
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#16A34A] dark:text-[#4ADE80]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Scannable · Updates as you type
                      </span>
                    </div>
                  ) : (
                    <div className="scale-[0.86] origin-center -my-7">
                      <PhonePreview
                        type={selectedType}
                        content={content}
                        slug={slug}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tactile Bento Feature Grid */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-[30px] sm:text-[36px] font-medium tracking-[-0.025em] leading-[1.12] [text-wrap:balance]">
            <span className="text-[#111111] dark:text-white">Your QR world, </span>
            <span className="text-[#71717A] dark:text-[#A1A1AA]">simplified.</span>
          </h2>
          <p className="mt-2 text-[15px] text-[#52525B] dark:text-[#A1A1AA]">
            No confusing settings — just pick a type, add your logo and colors, and sign in free to download.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Signature Warm-Yellow Spotlight Card */}
          <div className="md:col-span-7 p-6 sm:p-7 rounded-[26px] bg-[#FFE01B] dark:bg-[#1A180D] border border-[#F5D300] dark:border-[#3D3511] flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <p className="text-[12px] font-semibold text-[#111111]/75 dark:text-[#FFE01B]">
                  3 Simple Steps
                </p>
                <h3 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.025em] text-[#111111] dark:text-white">
                  Create, design, and download in under a minute.
                </h3>
                <p className="text-[14px] leading-relaxed text-[#27272A] dark:text-[#D4D4D8] max-w-lg">
                  Whether it’s a WhatsApp chat, WiFi password, restaurant menu, or your
                  links page — build it visually with live phone previews and download
                  instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onLaunchStudio('whatsapp')}
                aria-label="Start creating your QR code"
                className="w-10 h-10 rounded-full bg-[#111111] dark:bg-[#FFE01B] text-white dark:text-[#111111] flex items-center justify-center shrink-0 hover:scale-105 transition-transform cursor-pointer"
              >
                <ArrowUpRight className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 px-3.5 py-3 rounded-2xl bg-white/95 dark:bg-[#121215] border border-black/5 dark:border-[#27272D] text-[12px] font-medium">
              <div className="text-[#111111] dark:text-white truncate">1. Pick a type</div>
              <div className="text-[#111111] dark:text-white truncate">2. Add logo &amp; color</div>
              <div className="text-[#16A34A] dark:text-[#4ADE80] font-semibold truncate">3. Sign in &amp; save</div>
            </div>
          </div>

          {/* Soft Mint Card — Custom Logo Upload */}
          <div className="md:col-span-5 p-6 sm:p-7 rounded-[26px] bg-[#DCFCE7] dark:bg-[#0E1E16] border border-[#BBF7D0] dark:border-[#1B3A2A] flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#173024] text-[#15803D] dark:text-[#4ADE80] flex items-center justify-center shadow-2xs">
                <ImagePlus className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#111111] dark:text-white">
                Upload Your Own Logo
              </h3>
              <p className="text-[14px] leading-relaxed text-[#166534] dark:text-[#A7F3D0]/85">
                Drop any PNG, SVG, or JPG right into the center of your QR code, or pick built-in WhatsApp, Instagram, and WiFi icons.
              </p>
            </div>
            <div className="text-[12px] font-semibold text-[#15803D] dark:text-[#4ADE80] pt-3 border-t border-[#166534]/12 dark:border-white/10">
              Rounded · Circle · Square · Always easy to scan
            </div>
          </div>

          {/* Soft Blush Card — Share as Card & Print Export */}
          <div className="md:col-span-5 p-6 sm:p-7 rounded-[26px] bg-[#FFE4E6] dark:bg-[#221116] border border-[#FECDD3] dark:border-[#3D1D26] flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#331820] text-[#BE123C] dark:text-[#FB7185] flex items-center justify-center shadow-2xs">
                <Download className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#111111] dark:text-white">
                Print-Ready PNG &amp; SVG
              </h3>
              <p className="text-[14px] leading-relaxed text-[#881337] dark:text-[#FECDD3]/85">
                Pick dark, yellow, or clean light share cards with custom dot styles and colors. Download crisp print-ready files completely free.
              </p>
            </div>
            <div className="text-[12px] font-semibold text-[#BE123C] dark:text-[#FB7185] pt-3 border-t border-[#881337]/12 dark:border-white/10">
              High-resolution files · Zero watermarks
            </div>
          </div>

          {/* Soft Sky Card — Live Mobile Preview & Free Library */}
          <div className="md:col-span-7 p-6 sm:p-7 rounded-[26px] bg-[#DBEAFE] dark:bg-[#101829] border border-[#BFDBFE] dark:border-[#1E2E4E] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-3 max-w-md">
              <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#192742] text-[#1D4ED8] dark:text-[#60A5FA] flex items-center justify-center shadow-2xs">
                <Smartphone className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#111111] dark:text-white">
                Live Phone Preview &amp; Free Library
              </h3>
              <p className="text-[14px] leading-relaxed text-[#1E3A8A] dark:text-[#BFDBFE]/85">
                See exactly how your WhatsApp chat, phone card, email, WiFi, or menu looks before you print. Sign in free with Google to download and keep all your QR codes saved.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => (isSignedIn ? onOpenDashboard() : onOpenAuth('signup'))}
                className="h-11 px-5 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13px] font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                {isSignedIn ? 'Open My QR Codes' : 'Sign In Free'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Formats Quick Launch */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[26px] sm:text-[32px] font-medium tracking-[-0.025em]">
              <span className="text-[#111111] dark:text-white">Quick tools, </span>
              <span className="text-[#71717A] dark:text-[#A1A1AA]">21 formats ready.</span>
            </h2>
            <p className="mt-1 text-[14px] text-[#52525B] dark:text-[#A1A1AA]">
              Click any format to jump straight into the live editor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onLaunchStudio()}
            className="text-[13.5px] font-semibold text-[#111111] dark:text-white hover:opacity-75 inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <Layers className="w-4 h-4" />
            Browse all 21 types
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURED_TYPES.map((typeId) => {
            const meta = QR_TYPES.find((t) => t.id === typeId);
            if (!meta) return null;
            const isWhatsApp = meta.id === 'whatsapp';
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => onLaunchStudio(meta.id)}
                className="group text-left p-4 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] hover:border-[#111111] dark:hover:border-white transition-all cursor-pointer flex items-start gap-3.5"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isWhatsApp
                      ? 'bg-[#DCFCE7] dark:bg-[#12291C] text-[#16A34A] dark:text-[#4ADE80] group-hover:bg-[#25D366] group-hover:text-white'
                      : 'bg-[#F4F4F5] dark:bg-[#1C1C22] text-[#111111] dark:text-white group-hover:bg-[#111111] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111111]'
                  }`}
                >
                  <QRTypeIcon type={meta.id} className="w-[18px] h-[18px]" strokeWidth={1.65} />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#111111] dark:text-white">
                    {meta.title}
                  </div>
                  <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 line-clamp-2">
                    {meta.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Free & Community-Supported Conversion Strip with WhatsApp-Style Doodle Backdrop */}
      <section className="rounded-[28px] wa-doodle-dark border border-[#242429] px-6 sm:px-10 py-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
        <div className="space-y-2.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#FFE01B]">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Free &amp; Community-Supported · Built by CodeWithVick</span>
          </div>
          <h2 className="font-display text-[28px] sm:text-[34px] font-medium tracking-[-0.025em] leading-[1.12] [text-wrap:balance]">
            No subscriptions. No locked SVGs. Just great QR codes.
          </h2>
          <p className="text-[14.5px] text-[#A1A1AA]">
            QR Studio is built openly for creators, small businesses, and developers. Start designing immediately or sync your library for free.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onLaunchStudio('whatsapp')}
            className="h-11 pl-5 pr-1.5 rounded-full bg-[#FFE01B] text-[#111111] text-[13.5px] font-bold inline-flex items-center gap-2.5 hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span>Open QR Studio</span>
            <span className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
          {!isSignedIn && (
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="h-11 px-5 rounded-full border border-white/25 bg-black/30 backdrop-blur-xs text-white text-[13.5px] font-medium hover:border-white/60 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-[#FFE01B]" />
              Sign Up Free
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
