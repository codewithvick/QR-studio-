import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Heart,
  ImagePlus,
  Layers,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { DEFAULT_CONTENT, DEFAULT_DESIGN, QR_TYPES } from '../data/qrCatalog';
import { QRDesignConfig, QRTypeId } from '../types/qr';
import { DYNAMIC_BASE_URL } from '../utils/qrPayload';
import { LiveQRCode } from './LiveQRCode';
import { PhonePreview } from './PhonePreview';
import { QRTypeIcon } from './QRTypeIcon';

interface HomePageProps {
  isSignedIn: boolean;
  onLaunchStudio: (initialType?: QRTypeId) => void;
  onOpenDashboard: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
}

const SHOWCASE_DEMOS: {
  id: QRTypeId;
  label: string;
  slug: string;
  design: QRDesignConfig;
}[] = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    slug: 'chat-direct',
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'scan-card',
      frameLabel: 'CHAT WITH US',
      frameColor: '#111111',
      dotStyle: 'rounded',
      eyeStyle: 'extra-rounded',
      logoPreset: 'whatsapp',
      showBadge: true,
    },
  },
  {
    id: 'phone',
    label: 'Phone Card',
    slug: 'call-studio',
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'scan-card',
      frameLabel: 'CALL NOW',
      frameColor: '#FFE01B',
      fgColor: '#111111',
      eyeColor: '#111111',
      dotStyle: 'rounded',
      eyeStyle: 'extra-rounded',
      logoPreset: 'phone',
      showBadge: false,
    },
  },
  {
    id: 'links',
    label: 'Link-in-Bio',
    slug: 'links-ythnxb',
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'bottom-pill',
      frameLabel: 'VIEW LINKS',
      logoPreset: 'link',
    },
  },
  {
    id: 'email',
    label: 'Email',
    slug: 'hello-mail',
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'minimal-border',
      frameLabel: 'EMAIL US',
      frameColor: '#1D4ED8',
      fgColor: '#0F172A',
      fgColorSecondary: '#1D4ED8',
      useGradient: true,
      dotStyle: 'classy-rounded',
      logoPreset: 'mail',
    },
  },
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
  onLaunchStudio,
  onOpenDashboard,
  onOpenAuth,
}: HomePageProps) {
  const [activeDemoIndex, setActiveDemoIndex] = useState(0);
  const demo = SHOWCASE_DEMOS[activeDemoIndex];

  return (
    <div className="space-y-20 sm:space-y-24 pb-10">
      {/* Hero Section */}
      <section className="pt-4 sm:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            <span>100% Free Forever · Community-Supported · Built by CodeWithVick</span>
          </div>

          <h1 className="text-[38px] sm:text-[50px] lg:text-[58px] font-bold tracking-[-0.04em] leading-[1.04] [text-wrap:balance]">
            <span className="text-[#111111] dark:text-white block">
              Everything QR,
            </span>
            <span className="text-[#A1A1AA] dark:text-[#71717A] block">
              in one place.
            </span>
          </h1>

          <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[#52525B] dark:text-[#A1A1AA] max-w-xl">
            Pick what you want to share, customize it with your own logo and colors,
            and sign in free to download. Zero watermarks, zero paywalls — built for
            everyone.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onLaunchStudio('whatsapp')}
              className="h-12 pl-5 pr-1.5 rounded-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[14px] font-semibold inline-flex items-center gap-3 hover:opacity-92 active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
            >
              <span>Create Free QR Code</span>
              <span className="w-9 h-9 rounded-full bg-[#FFE01B] text-[#111111] flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>

            {isSignedIn ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="h-12 px-5 rounded-full border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#121215] text-[#111111] dark:text-white text-[14px] font-medium inline-flex items-center gap-2 hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer whitespace-nowrap"
              >
                My QR Codes
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="h-12 px-5 rounded-full border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#121215] text-[#111111] dark:text-white text-[14px] font-medium inline-flex items-center gap-2 hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Free Cloud Sync
              </button>
            )}
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[#71717A] dark:text-[#A1A1AA] border-t border-[#E5E7EB] dark:border-[#242429]">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#16A34A]" />
              Free custom logo upload
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#16A34A]" />
              2048px PNG &amp; Vector SVG
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#16A34A]" />
              No credit card required
            </span>
          </div>
        </div>

        {/* Interactive Hero Showcase */}
        <div className="lg:col-span-6">
          <div className="rounded-[30px] bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] p-5 sm:p-6 shadow-[0_16px_48px_rgba(0,0,0,0.05)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#18181C] overflow-x-auto max-w-full">
                {SHOWCASE_DEMOS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveDemoIndex(idx)}
                    className={`h-8 px-3 rounded-lg text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      activeDemoIndex === idx
                        ? 'bg-white dark:bg-[#27272E] text-[#111111] dark:text-white shadow-xs'
                        : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onLaunchStudio(demo.id)}
                className="text-[12.5px] font-semibold text-[#111111] dark:text-white hover:opacity-75 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                Customize
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center rounded-[22px] bg-[#F5F5F7] dark:bg-[#0C0C0F] border border-[#E5E7EB]/70 dark:border-[#1E1E24] p-5">
              <div className="flex flex-col items-center gap-3">
                <LiveQRCode
                  data={`${DYNAMIC_BASE_URL}${demo.slug}`}
                  design={demo.design}
                  size={154}
                />
                <span className="text-[11.5px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  Live {demo.label} preview
                </span>
              </div>

              <div className="flex justify-center">
                <div className="scale-[0.84] origin-center -my-8">
                  <PhonePreview
                    type={demo.id}
                    content={DEFAULT_CONTENT}
                    slug={demo.slug}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tactile Bento Feature Grid (Inspired by tactile Yellow / Mint / Blush / Sky cards) */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <h2 className="text-[28px] sm:text-[34px] font-bold tracking-[-0.03em] leading-[1.12] [text-wrap:balance]">
            <span className="text-[#111111] dark:text-white">Your QR world, </span>
            <span className="text-[#A1A1AA] dark:text-[#71717A]">simplified.</span>
          </h2>
          <p className="mt-2 text-[15px] text-[#71717A] dark:text-[#A1A1AA]">
            No confusing settings — just pick a type, style it your way, and sign in free to download.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Signature Warm-Yellow Spotlight Card */}
          <div className="md:col-span-7 p-6 sm:p-7 rounded-[26px] bg-[#FFE01B] dark:bg-[#1A180D] border border-[#F5D300] dark:border-[#3D3511] flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 dark:bg-[#2A2510] text-[#111111] dark:text-[#FFE01B] text-[11.5px] font-semibold">
                  <QrCode className="w-3.5 h-3.5" />
                  3 Simple Steps
                </div>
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
            <h2 className="text-[24px] sm:text-[28px] font-bold tracking-[-0.025em]">
              <span className="text-[#111111] dark:text-white">Quick tools, </span>
              <span className="text-[#A1A1AA] dark:text-[#71717A]">21 formats ready.</span>
            </h2>
            <p className="mt-1 text-[14px] text-[#71717A] dark:text-[#A1A1AA]">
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

      {/* Free & Community-Supported Conversion Strip */}
      <section className="rounded-[28px] bg-[#111111] dark:bg-[#16161A] border border-[#242429] px-6 sm:px-10 py-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
        <div className="space-y-2.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#FFE01B]">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Free &amp; Community-Supported · Built by CodeWithVick</span>
          </div>
          <h2 className="text-[26px] sm:text-[32px] font-bold tracking-[-0.03em] leading-[1.12] [text-wrap:balance]">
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
              className="h-11 px-5 rounded-full border border-white/20 text-white text-[13.5px] font-medium hover:border-white/50 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5"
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
