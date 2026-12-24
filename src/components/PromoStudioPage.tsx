import { useEffect, useMemo, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import {
  Check,
  Copy,
  Download,
  Shuffle,
} from 'lucide-react';
import { PresetLogoId, QRDesignConfig } from '../types/qr';
import { DEFAULT_DESIGN } from '../data/qrCatalog';
import { buildQRCodeStylingOptions } from '../utils/qrRenderer';

interface PromoStudioPageProps {
  onBackToGenerator: () => void;
  onNotify?: (msg: string) => void;
}

type PromoFormatId = 'story' | 'portrait' | 'square' | 'landscape';
type PromoThemeId = 'studio-paper' | 'gallery-white' | 'obsidian' | 'warm-stone';
type PromoLookId = 'classic-black' | 'black-whatsapp' | 'minimal-swiss' | 'dark-launch';
type PromoFrameVariant = 'script' | 'pill' | 'minimal' | 'banner';

interface PromoFormat {
  id: PromoFormatId;
  label: string;
  ratioLabel: string;
  width: number;
  height: number;
}

interface PromoTheme {
  id: PromoThemeId;
  label: string;
  bg: string;
  grid: string;
  ink: string;
  muted: string;
  subcopy: string;
  cardBg: string;
  cardBorder: string;
  cardSurface: string;
  cardInk: string;
  cardMuted: string;
  ctaBg: string;
  ctaText: string;
  dotLeft: string;
  dotRight: string;
}

interface PromoLook {
  id: PromoLookId;
  label: string;
  subtitle: string;
  badgeText: string;
  frameVariant: PromoFrameVariant;
  defaultTheme: PromoThemeId;
  defaultQrColor: string;
  defaultLogo: PresetLogoId;
  dotStyle: QRDesignConfig['dotStyle'];
  eyeStyle: QRDesignConfig['eyeStyle'];
}

const PROMO_FORMATS: PromoFormat[] = [
  { id: 'story', label: 'Story / Status', ratioLabel: '9:16 · 1080×1920', width: 1080, height: 1920 },
  { id: 'portrait', label: 'Portrait Feed', ratioLabel: '4:5 · 1080×1350', width: 1080, height: 1350 },
  { id: 'square', label: 'Square Post', ratioLabel: '1:1 · 1200×1200', width: 1200, height: 1200 },
  { id: 'landscape', label: 'X / LinkedIn', ratioLabel: '16:9 · 1600×900', width: 1600, height: 900 },
];

const PROMO_THEMES: PromoTheme[] = [
  {
    id: 'studio-paper',
    label: 'Studio Paper',
    bg: '#F9F8F5',
    grid: '#EAE8E2',
    ink: '#111113',
    muted: '#71717A',
    subcopy: '#6B7280',
    cardBg: '#FFFFFF',
    cardBorder: '#E7E5E0',
    cardSurface: '#F5F4F0',
    cardInk: '#111113',
    cardMuted: '#71717A',
    ctaBg: '#111113',
    ctaText: '#FFFFFF',
    dotLeft: '#111113',
    dotRight: '#F5F4F0',
  },
  {
    id: 'gallery-white',
    label: 'Gallery White',
    bg: '#FFFFFF',
    grid: '#EFEFF3',
    ink: '#09090B',
    muted: '#71717A',
    subcopy: '#64748B',
    cardBg: '#FFFFFF',
    cardBorder: '#E4E4E7',
    cardSurface: '#F4F4F5',
    cardInk: '#09090B',
    cardMuted: '#71717A',
    ctaBg: '#09090B',
    ctaText: '#FFFFFF',
    dotLeft: '#09090B',
    dotRight: '#FFFFFF',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    bg: '#09090B',
    grid: '#18181D',
    ink: '#FFFFFF',
    muted: '#A1A1AA',
    subcopy: '#94A3B8',
    cardBg: '#131317',
    cardBorder: '#27272E',
    cardSurface: '#1C1C22',
    cardInk: '#FFFFFF',
    cardMuted: '#A1A1AA',
    ctaBg: '#FFFFFF',
    ctaText: '#09090B',
    dotLeft: '#FFFFFF',
    dotRight: '#18181B',
  },
  {
    id: 'warm-stone',
    label: 'Warm Stone',
    bg: '#EFECE6',
    grid: '#E2DDD4',
    ink: '#18181B',
    muted: '#6B6760',
    subcopy: '#57534E',
    cardBg: '#FAF9F6',
    cardBorder: '#DDD7CC',
    cardSurface: '#EFECE6',
    cardInk: '#18181B',
    cardMuted: '#78716C',
    ctaBg: '#18181B',
    ctaText: '#FAF9F6',
    dotLeft: '#292524',
    dotRight: '#E7E2D8',
  },
];

const PROMO_LOOKS: PromoLook[] = [
  {
    id: 'classic-black',
    label: 'Classic Black',
    subtitle: 'Pure black QR · Script arrow',
    badgeText: 'Free',
    frameVariant: 'script',
    defaultTheme: 'studio-paper',
    defaultQrColor: '#111113',
    defaultLogo: 'none',
    dotStyle: 'rounded',
    eyeStyle: 'extra-rounded',
  },
  {
    id: 'black-whatsapp',
    label: 'Black + Badge',
    subtitle: 'Pure black QR · Center logo',
    badgeText: 'Custom',
    frameVariant: 'pill',
    defaultTheme: 'gallery-white',
    defaultQrColor: '#111113',
    defaultLogo: 'whatsapp',
    dotStyle: 'rounded',
    eyeStyle: 'extra-rounded',
  },
  {
    id: 'minimal-swiss',
    label: 'Minimal Editorial',
    subtitle: 'Crisp black · Clean caption',
    badgeText: 'Vector',
    frameVariant: 'minimal',
    defaultTheme: 'gallery-white',
    defaultQrColor: '#111113',
    defaultLogo: 'none',
    dotStyle: 'square',
    eyeStyle: 'square',
  },
  {
    id: 'dark-launch',
    label: 'Obsidian Drop',
    subtitle: 'Dark studio · Ribbon frame',
    badgeText: '2048px',
    frameVariant: 'banner',
    defaultTheme: 'obsidian',
    defaultQrColor: '#111113',
    defaultLogo: 'none',
    dotStyle: 'classy-rounded',
    eyeStyle: 'extra-rounded',
  },
];

const QR_COLOR_SWATCHES: { id: string; label: string; hex: string }[] = [
  { id: 'black', label: 'Jet Black', hex: '#111113' },
  { id: 'slate', label: 'Charcoal', hex: '#334155' },
  { id: 'cobalt', label: 'Cobalt', hex: '#1D4ED8' },
  { id: 'emerald', label: 'Emerald', hex: '#059669' },
  { id: 'crimson', label: 'Crimson', hex: '#DC2626' },
];

const PROMO_LOGO_OPTIONS: { id: PresetLogoId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'link', label: 'Link' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'github', label: 'GitHub' },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fitHeadlineSize(text: string, baseSize: number, maxChars: number): number {
  const len = text.trim().length;
  if (len <= maxChars) return baseSize;
  const ratio = maxChars / len;
  return Math.max(Math.round(baseSize * 0.68), Math.round(baseSize * Math.pow(ratio, 0.72)));
}

function formatDisplayLink(customUrl: string): string {
  const trimmed = customUrl.trim();
  if (!trimmed) return 'qrstudio.app · Instant QR';
  const cleaned = trimmed.replace(/^https?:\/\//i, '').replace(/\/$/, '');
  const short = cleaned.length > 28 ? `${cleaned.slice(0, 26)}…` : cleaned;
  return `${short} · Scannable QR`;
}

function buildPromoPosterSvg(params: {
  format: PromoFormat;
  theme: PromoTheme;
  look: PromoLook;
  qrColor: string;
  headlineTop: string;
  headlineBottom: string;
  subcopy: string;
  handle: string;
  ctaText: string;
  displayLink: string;
  nestedQrSvg: string;
  qrRawSize: number;
}): string {
  const {
    format,
    theme,
    look,
    qrColor,
    headlineTop,
    headlineBottom,
    subcopy,
    handle,
    ctaText,
    displayLink,
    nestedQrSvg,
    qrRawSize,
  } = params;

  const W = format.width;
  const H = format.height;
  const isLandscape = format.id === 'landscape';
  const isStory = format.id === 'story';

  const rawTop = headlineTop.trim() || 'Turn your links,';
  const rawBottom = headlineBottom.trim() || 'into QR codes in seconds.';
  const rawSub =
    subcopy.trim() ||
    'Create custom QR codes with logos, frames, and live previews — 100% free.';

  const safeTop = escapeXml(rawTop);
  const safeBottom = escapeXml(rawBottom);
  const safeSub = escapeXml(rawSub);
  const safeHandle = escapeXml(handle.trim() || '@codewithvick');
  const safeCta = escapeXml(ctaText.trim() || 'Try QR Studio →');
  const safeDisplayLink = escapeXml(displayLink);
  const safeBadge = escapeXml(look.badgeText);

  const gridSize = isStory ? 68 : 60;

  // Center QR dimensions inside the inner showcase frame
  const qrDisplaySize = 276;
  const qrScale = qrDisplaySize / qrRawSize;

  // Frame footer inside the center card (switches cleanly by look.frameVariant)
  let frameFooterMarkup = '';
  if (look.frameVariant === 'script') {
    frameFooterMarkup = `
      <g transform="translate(64, 376)">
        <path d="M36 52 C 16 36, 18 14, 42 4" fill="none" stroke="${qrColor}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M27 8 L 43 3 L 39 19" fill="none" stroke="${qrColor}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="150" y="48" text-anchor="middle" transform="rotate(-8 150 48)" font-family="Sacramento, Bradley Hand, Segoe Script, cursive" font-size="45" fill="${qrColor}">Scan me!</text>
      </g>
    `;
  } else if (look.frameVariant === 'pill') {
    frameFooterMarkup = `
      <rect x="96" y="394" width="192" height="40" rx="20" fill="${qrColor}"/>
      <text x="192" y="420" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="800" letter-spacing="1.6" fill="#FFFFFF">SCAN ME</text>
    `;
  } else if (look.frameVariant === 'banner') {
    frameFooterMarkup = `
      <path d="M28 400 H356 V432 A28 28 0 0 1 328 460 H56 A28 28 0 0 1 28 432 Z" fill="${qrColor}"/>
      <text x="192" y="437" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="800" letter-spacing="1.8" fill="#FFFFFF">SCAN TO OPEN</text>
    `;
  } else {
    frameFooterMarkup = `
      <line x1="68" y1="396" x2="316" y2="396" stroke="#E4E4E7" stroke-width="1.2"/>
      <text x="192" y="428" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13.5" font-weight="700" letter-spacing="2.2" fill="${qrColor}">SCAN WITH CAMERA</text>
    `;
  }

  // Balanced 3-Card Hero Fan in a clean 1020x630 coordinate space:
  // Left card: x=20..320 | Center Hero: x=318..702 | Right card: x=700..1000
  // Virtually ZERO text overlap between cards while keeping the signature studio fan depth!
  const fanGroupMarkup = `
    <!-- LEFT TILTED CARD: Frame Styles Library -->
    <g transform="translate(20, 114) rotate(-6 150 214)" filter="url(#cardShadow)">
      <rect x="0" y="0" width="300" height="428" rx="30" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2"/>
      <text x="24" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="19" font-weight="700" fill="${theme.cardInk}">Frames</text>
      <text x="274" y="41" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600" fill="${theme.cardMuted}">12 free</text>

      <!-- Tile 1: Script Arrow -->
      <rect x="22" y="66" width="120" height="158" rx="18" fill="${theme.cardSurface}"/>
      <rect x="44" y="80" width="76" height="76" rx="11" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="1.5"/>
      <rect x="53" y="89" width="18" height="18" rx="4" fill="none" stroke="${theme.cardInk}" stroke-width="3.2"/>
      <rect x="93" y="89" width="18" height="18" rx="4" fill="none" stroke="${theme.cardInk}" stroke-width="3.2"/>
      <rect x="53" y="129" width="18" height="18" rx="4" fill="none" stroke="${theme.cardInk}" stroke-width="3.2"/>
      <rect x="81" y="116" width="10" height="10" rx="2.5" fill="${theme.cardInk}"/>
      <rect x="97" y="131" width="13" height="13" rx="3" fill="${theme.cardInk}"/>
      <path d="M56 177 C 49 169, 51 162, 59 159" fill="none" stroke="${theme.cardInk}" stroke-width="2.2" stroke-linecap="round"/>
      <text x="90" y="179" text-anchor="middle" font-family="Sacramento, cursive" font-size="19" fill="${theme.cardInk}">Scan me</text>
      <text x="82" y="207" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600" fill="${theme.cardMuted}">Script</text>

      <!-- Tile 2: Tote Bag -->
      <rect x="158" y="66" width="120" height="158" rx="18" fill="${theme.cardSurface}"/>
      <path d="M201 88 V81 C201 73 235 73 235 81 V88" fill="none" stroke="${theme.cardInk}" stroke-width="3.8" stroke-linecap="round"/>
      <rect x="180" y="88" width="76" height="86" rx="14" fill="${theme.cardInk}"/>
      <rect x="190" y="98" width="56" height="52" rx="8" fill="#FFFFFF"/>
      <rect x="198" y="106" width="13" height="13" rx="3" fill="none" stroke="#111113" stroke-width="2.6"/>
      <rect x="225" y="106" width="13" height="13" rx="3" fill="none" stroke="#111113" stroke-width="2.6"/>
      <rect x="198" y="129" width="13" height="13" rx="3" fill="none" stroke="#111113" stroke-width="2.6"/>
      <rect x="223" y="129" width="13" height="13" rx="3" fill="#111113"/>
      <text x="218" y="207" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600" fill="${theme.cardMuted}">Tote Bag</text>

      <!-- Tile 3: Ticket Pass -->
      <rect x="22" y="240" width="120" height="158" rx="18" fill="${theme.cardSurface}"/>
      <rect x="44" y="254" width="76" height="94" rx="14" fill="${theme.cardInk}"/>
      <rect x="54" y="264" width="56" height="54" rx="8" fill="#FFFFFF"/>
      <rect x="62" y="272" width="13" height="13" rx="3" fill="none" stroke="#111113" stroke-width="2.6"/>
      <rect x="89" y="272" width="13" height="13" rx="3" fill="none" stroke="#111113" stroke-width="2.6"/>
      <rect x="62" y="296" width="13" height="13" rx="3" fill="none" stroke="#111113" stroke-width="2.6"/>
      <rect x="87" y="296" width="13" height="13" rx="3" fill="#111113"/>
      <line x1="54" y1="328" x2="110" y2="328" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="4 4"/>
      <text x="82" y="381" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600" fill="${theme.cardMuted}">Ticket Pass</text>

      <!-- Tile 4: Label Pill -->
      <rect x="158" y="240" width="120" height="158" rx="18" fill="${theme.cardSurface}"/>
      <rect x="180" y="254" width="76" height="72" rx="12" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="1.5"/>
      <rect x="189" y="263" width="16" height="16" rx="3.5" fill="none" stroke="${theme.cardInk}" stroke-width="2.8"/>
      <rect x="231" y="263" width="16" height="16" rx="3.5" fill="none" stroke="${theme.cardInk}" stroke-width="2.8"/>
      <rect x="189" y="301" width="16" height="16" rx="3.5" fill="none" stroke="${theme.cardInk}" stroke-width="2.8"/>
      <rect x="225" y="296" width="16" height="16" rx="4" fill="${qrColor}"/>
      <rect x="185" y="334" width="66" height="18" rx="9" fill="${theme.cardInk}"/>
      <text x="218" y="381" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="600" fill="${theme.cardMuted}">Label Pill</text>
    </g>

    <!-- RIGHT TILTED CARD: Clean Studio Capabilities & Metrics (100% Unobstructed!) -->
    <g transform="translate(700, 114) rotate(6 150 214)" filter="url(#cardShadow)">
      <rect x="0" y="0" width="300" height="428" rx="30" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2"/>

      <!-- Header -->
      <rect x="24" y="26" width="38" height="38" rx="11" fill="${theme.ctaBg}"/>
      <g transform="translate(31, 33)" fill="none">
        <rect x="1.5" y="1.5" width="8.5" height="8.5" rx="2" stroke="${theme.ctaText}" stroke-width="2"/>
        <rect x="13.5" y="1.5" width="8.5" height="8.5" rx="2" stroke="${theme.ctaText}" stroke-width="2"/>
        <rect x="1.5" y="13.5" width="8.5" height="8.5" rx="2" stroke="${theme.ctaText}" stroke-width="2"/>
        <rect x="14" y="14" width="7.5" height="7.5" rx="2" fill="${theme.ctaText}"/>
      </g>
      <text x="74" y="42" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="${theme.cardInk}">Studio Export</text>
      <text x="74" y="60" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="500" fill="${theme.cardMuted}">Print &amp; social ready</text>

      <!-- Clean Feature Rows (Zero Clipping, Zero Slicing) -->
      <rect x="24" y="88" width="252" height="178" rx="20" fill="${theme.cardSurface}"/>

      <text x="42" y="122" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" font-weight="700" fill="${theme.cardMuted}">01</text>
      <text x="68" y="122" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="600" fill="${theme.cardInk}">Custom frames &amp; styles</text>
      <line x1="42" y1="144" x2="258" y2="144" stroke="${theme.cardBorder}" stroke-width="1.2"/>

      <text x="42" y="180" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" font-weight="700" fill="${theme.cardMuted}">02</text>
      <text x="68" y="180" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="600" fill="${theme.cardInk}">Add any brand logo</text>
      <line x1="42" y1="202" x2="258" y2="202" stroke="${theme.cardBorder}" stroke-width="1.2"/>

      <text x="42" y="238" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12" font-weight="700" fill="${theme.cardMuted}">03</text>
      <text x="68" y="238" font-family="Plus Jakarta Sans, sans-serif" font-size="13.5" font-weight="600" fill="${theme.cardInk}">2048px PNG &amp; vector SVG</text>

      <!-- Bottom 2 Perfectly Centered Metric Tiles -->
      <rect x="24" y="290" width="120" height="106" rx="20" fill="${theme.cardSurface}"/>
      <text x="84" y="324" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.9" fill="${theme.cardMuted}">FRAMES</text>
      <text x="84" y="368" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="31" font-weight="800" fill="${theme.cardInk}">12+</text>

      <rect x="156" y="290" width="120" height="106" rx="20" fill="${theme.cardSurface}"/>
      <text x="216" y="324" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.9" fill="${theme.cardMuted}">COST</text>
      <text x="216" y="368" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="31" font-weight="800" fill="${theme.cardInk}">$0</text>
    </g>

    <!-- CENTER HERO CARD: MacBook QR Studio Window with REAL Scannable Black QR -->
    <g transform="translate(318, 18)" filter="url(#heroShadow)">
      <rect x="0" y="0" width="384" height="588" rx="38" fill="${theme.cardBg}" stroke="${theme.cardBorder}" stroke-width="2.2"/>

      <!-- macOS Window Controls -->
      <circle cx="34" cy="36" r="6" fill="#FF5F56"/>
      <circle cx="54" cy="36" r="6" fill="#FFBD2E"/>
      <circle cx="74" cy="36" r="6" fill="#27C93F"/>

      <!-- Centered Monochrome Brand Mark -->
      <g transform="translate(132, 22)">
        <rect x="0" y="0" width="28" height="28" rx="7.5" fill="${theme.ctaBg}"/>
        <g transform="translate(4.5, 4.5) scale(0.79)" fill="none">
          <rect x="2.5" y="2.5" width="7.5" height="7.5" rx="2" stroke="${theme.ctaText}" stroke-width="2.1"/>
          <rect x="5" y="5" width="2.5" height="2.5" rx="0.8" fill="${theme.ctaText}"/>
          <rect x="14" y="2.5" width="7.5" height="7.5" rx="2" stroke="${theme.ctaText}" stroke-width="2.1"/>
          <rect x="16.5" y="5" width="2.5" height="2.5" rx="0.8" fill="${theme.ctaText}"/>
          <rect x="2.5" y="14" width="7.5" height="7.5" rx="2" stroke="${theme.ctaText}" stroke-width="2.1"/>
          <rect x="5" y="16.5" width="2.5" height="2.5" rx="0.8" fill="${theme.ctaText}"/>
          <rect x="13" y="13" width="2.4" height="2.4" rx="0.8" fill="${theme.ctaText}"/>
          <path d="M18.2 13.3L19.15 16.05L21.9 17L19.15 17.95L18.2 20.7L17.25 17.95L14.5 17L17.25 16.05L18.2 13.3Z" fill="${theme.ctaText}"/>
        </g>
        <text x="36" y="20" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="800" fill="${theme.cardInk}">QR</text>
        <text x="64" y="20" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="600" fill="${theme.cardMuted}">Studio</text>
      </g>

      <text x="352" y="41" text-anchor="end" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700" fill="${theme.cardMuted}">${safeBadge}</text>

      <!-- Crisp White Inner QR Frame -->
      <rect x="28" y="72" width="328" height="388" rx="28" fill="#FFFFFF" stroke="${theme.cardBorder}" stroke-width="1.5"/>

      <!-- Embedded REAL Scannable QR Code -->
      <g transform="translate(54, 94) scale(${qrScale.toFixed(4)})">
        ${nestedQrSvg}
      </g>

      ${frameFooterMarkup}

      <!-- Display Link Caption -->
      <text x="192" y="494" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="13" font-weight="500" fill="${theme.cardMuted}">${safeDisplayLink}</text>

      <!-- Bottom Export CTA -->
      <rect x="28" y="514" width="328" height="50" rx="25" fill="${theme.ctaBg}"/>
      <text x="192" y="545" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="16" font-weight="700" fill="${theme.ctaText}">Download 2048px PNG</text>
    </g>
  `;

  // Calibrated responsive font sizing so edited headlines always fit elegantly
  let bodyMarkup = '';

  if (isLandscape) {
    const hTopSize = fitHeadlineSize(rawTop, 70, 16);
    const hBotSize = fitHeadlineSize(rawBottom, 70, 18);
    const subBreak = rawSub.lastIndexOf(' ', 42);
    const subLine1 = subBreak > 20 ? rawSub.slice(0, subBreak) : rawSub.slice(0, 42);
    const subLine2 = subBreak > 20 ? rawSub.slice(subBreak + 1) : rawSub.slice(42);

    bodyMarkup = `
      <g transform="translate(88, 250)">
        <text x="0" y="0" font-family="Plus Jakarta Sans, sans-serif" font-size="${hTopSize}" font-weight="800" letter-spacing="-2.2" fill="${theme.ink}">${safeTop}</text>
        <text x="0" y="84" font-family="Plus Jakarta Sans, sans-serif" font-size="${hBotSize}" font-weight="800" letter-spacing="-2.2" fill="${theme.muted}">${safeBottom}</text>
        <text x="0" y="152" font-family="Plus Jakarta Sans, sans-serif" font-size="24" font-weight="500" fill="${theme.subcopy}">${escapeXml(subLine1)}</text>
        <text x="0" y="186" font-family="Plus Jakarta Sans, sans-serif" font-size="24" font-weight="500" fill="${theme.subcopy}">${escapeXml(subLine2)}</text>

        <rect x="0" y="246" width="264" height="64" rx="32" fill="${theme.ctaBg}"/>
        <text x="132" y="287" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="700" fill="${theme.ctaText}">${safeCta}</text>

        <text x="0" y="384" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="600" fill="${theme.muted}">QR Studio  ·  12 free frames  ·  PNG &amp; SVG  ·  ${safeHandle}</text>
      </g>

      <g transform="translate(656, 152) scale(0.86)">
        ${fanGroupMarkup}
      </g>
    `;
  } else if (isStory) {
    const hTopSize = fitHeadlineSize(rawTop, 90, 17);
    const hBotSize = fitHeadlineSize(rawBottom, 90, 19);

    bodyMarkup = `
      <text x="${W / 2}" y="286" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${hTopSize}" font-weight="800" letter-spacing="-2.8" fill="${theme.ink}">${safeTop}</text>
      <text x="${W / 2}" y="388" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${hBotSize}" font-weight="800" letter-spacing="-2.8" fill="${theme.muted}">${safeBottom}</text>
      <text x="${W / 2}" y="470" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="27" font-weight="500" fill="${theme.subcopy}">${safeSub}</text>

      <g transform="translate(46, 628) scale(0.968)">
        ${fanGroupMarkup}
      </g>

      <rect x="${W / 2 - 164}" y="1516" width="328" height="80" rx="40" fill="${theme.ctaBg}"/>
      <text x="${W / 2}" y="1567" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="27" font-weight="700" fill="${theme.ctaText}">${safeCta}</text>

      <text x="${W / 2}" y="1676" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="23" font-weight="600" fill="${theme.muted}">QR Studio  ·  12 free frames  ·  15+ logos  ·  ${safeHandle}</text>
    `;
  } else if (format.id === 'portrait') {
    const hTopSize = fitHeadlineSize(rawTop, 74, 18);
    const hBotSize = fitHeadlineSize(rawBottom, 74, 21);

    bodyMarkup = `
      <text x="${W / 2}" y="164" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${hTopSize}" font-weight="800" letter-spacing="-2.3" fill="${theme.ink}">${safeTop}</text>
      <text x="${W / 2}" y="246" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${hBotSize}" font-weight="800" letter-spacing="-2.3" fill="${theme.muted}">${safeBottom}</text>
      <text x="${W / 2}" y="306" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="23" font-weight="500" fill="${theme.subcopy}">${safeSub}</text>

      <g transform="translate(52, 386) scale(0.956)">
        ${fanGroupMarkup}
      </g>

      <rect x="${W / 2 - 144}" y="1130" width="288" height="70" rx="35" fill="${theme.ctaBg}"/>
      <text x="${W / 2}" y="1174" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="23" font-weight="700" fill="${theme.ctaText}">${safeCta}</text>

      <text x="${W / 2}" y="1264" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="20" font-weight="600" fill="${theme.muted}">QR Studio  ·  12 free frames  ·  15+ logos  ·  ${safeHandle}</text>
    `;
  } else {
    // 1200x1200 Square Post
    const hTopSize = fitHeadlineSize(rawTop, 74, 19);
    const hBotSize = fitHeadlineSize(rawBottom, 74, 22);

    bodyMarkup = `
      <text x="${W / 2}" y="144" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${hTopSize}" font-weight="800" letter-spacing="-2.3" fill="${theme.ink}">${safeTop}</text>
      <text x="${W / 2}" y="224" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${hBotSize}" font-weight="800" letter-spacing="-2.3" fill="${theme.muted}">${safeBottom}</text>
      <text x="${W / 2}" y="280" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22.5" font-weight="500" fill="${theme.subcopy}">${safeSub}</text>

      <g transform="translate(116, 336) scale(0.95)">
        ${fanGroupMarkup}
      </g>

      <rect x="${W / 2 - 138}" y="1024" width="276" height="64" rx="32" fill="${theme.ctaBg}"/>
      <text x="${W / 2}" y="1064" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="700" fill="${theme.ctaText}">${safeCta}</text>

      <text x="${W / 2}" y="1140" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="19.5" font-weight="600" fill="${theme.muted}">QR Studio  ·  12 free frames  ·  15+ logos  ·  ${safeHandle}</text>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <pattern id="promoGrid" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse">
      <path d="M ${gridSize} 0 L 0 0 0 ${gridSize}" fill="none" stroke="${theme.grid}" stroke-width="1.25"/>
    </pattern>
    <filter id="cardShadow" x="-16%" y="-12%" width="132%" height="132%">
      <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#000000" flood-opacity="${theme.id === 'obsidian' ? '0.52' : '0.09'}"/>
    </filter>
    <filter id="heroShadow" x="-18%" y="-12%" width="136%" height="134%">
      <feDropShadow dx="0" dy="26" stdDeviation="28" flood-color="#000000" flood-opacity="${theme.id === 'obsidian' ? '0.68' : '0.14'}"/>
    </filter>
  </defs>

  <rect width="${W}" height="${H}" fill="${theme.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#promoGrid)"/>

  ${bodyMarkup}
</svg>`;
}

export function PromoStudioPage({
  onNotify,
}: PromoStudioPageProps) {
  const [formatId, setFormatId] = useState<PromoFormatId>('square');
  const [themeId, setThemeId] = useState<PromoThemeId>('studio-paper');
  const [lookId, setLookId] = useState<PromoLookId>('classic-black');
  const [qrColor, setQrColor] = useState('#111113');
  const [logoPreset, setLogoPreset] = useState<PresetLogoId>('none');
  const [headlineTop, setHeadlineTop] = useState('Turn your links,');
  const [headlineBottom, setHeadlineBottom] = useState('into QR codes in seconds.');
  const [subcopy, setSubcopy] = useState(
    'Create custom QR codes with logos, frames, and live previews — 100% free.'
  );
  const [handle, setHandle] = useState('@codewithvick');
  const [customUrl, setCustomUrl] = useState('');
  const [nestedQrSvg, setNestedQrSvg] = useState('');
  const [exporting, setExporting] = useState<'png' | 'svg' | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const format = useMemo(
    () => PROMO_FORMATS.find((f) => f.id === formatId) || PROMO_FORMATS[2],
    [formatId]
  );
  const theme = useMemo(
    () => PROMO_THEMES.find((t) => t.id === themeId) || PROMO_THEMES[0],
    [themeId]
  );
  const look = useMemo(
    () => PROMO_LOOKS.find((l) => l.id === lookId) || PROMO_LOOKS[0],
    [lookId]
  );

  const qrRawSize = 480;
  const effectivePayload = customUrl.trim()
    ? /^https?:\/\//i.test(customUrl.trim())
      ? customUrl.trim()
      : `https://${customUrl.trim()}`
    : 'https://qrstudio.app';

  const displayLink = useMemo(() => formatDisplayLink(customUrl), [customUrl]);

  const handleSelectLook = (nextLook: PromoLook) => {
    setLookId(nextLook.id);
    setThemeId(nextLook.defaultTheme);
    setQrColor(nextLook.defaultQrColor);
    setLogoPreset(nextLook.defaultLogo);
  };

  const handleShuffleLook = () => {
    const idx = PROMO_LOOKS.findIndex((l) => l.id === lookId);
    const next = PROMO_LOOKS[(idx + 1) % PROMO_LOOKS.length];
    handleSelectLook(next);
  };

  // Generate the REAL scannable QR SVG embedded inside the poster centerpiece
  useEffect(() => {
    let cancelled = false;
    async function renderEmbeddedQr() {
      try {
        const mergedDesign: QRDesignConfig = {
          ...DEFAULT_DESIGN,
          fgColor: qrColor,
          eyeColor: qrColor,
          frameColor: qrColor,
          bgColor: '#FFFFFF',
          dotStyle: look.dotStyle,
          eyeStyle: look.eyeStyle,
          logoPreset,
          logoSize: 0.32,
          logoShape: 'rounded',
          useGradient: false,
          errorCorrection: logoPreset === 'none' ? 'M' : 'Q',
          margin: 10,
        };
        const qr = new QRCodeStyling(
          buildQRCodeStylingOptions(effectivePayload, mergedDesign, qrRawSize)
        );
        const raw = await qr.getRawData('svg');
        if (cancelled || !raw) return;
        const text =
          raw instanceof Blob
            ? await raw.text()
            : new TextDecoder().decode(raw);
        if (cancelled) return;
        const normalized = text
          .replace(/<\?xml[^>]*\?>/g, '')
          .replace(/<svg\b/, `<svg viewBox="0 0 ${qrRawSize} ${qrRawSize}"`)
          .trim();
        setNestedQrSvg(normalized);
      } catch {
        // Keep previous QR matrix on transient error
      }
    }
    renderEmbeddedQr();
    return () => {
      cancelled = true;
    };
  }, [effectivePayload, look, qrColor, logoPreset]);

  const posterSvg = useMemo(
    () =>
      buildPromoPosterSvg({
        format,
        theme,
        look,
        qrColor,
        headlineTop,
        headlineBottom,
        subcopy,
        handle,
        ctaText: 'Try QR Studio →',
        displayLink,
        nestedQrSvg,
        qrRawSize,
      }),
    [format, theme, look, qrColor, headlineTop, headlineBottom, subcopy, handle, displayLink, nestedQrSvg]
  );

  const handleDownloadSvg = () => {
    setExporting('svg');
    try {
      const blob = new Blob([posterSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-studio-promo-${format.id}-${format.width}x${format.height}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify?.(`Downloaded ${format.label} poster (SVG)`);
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPng = async () => {
    setExporting('png');
    try {
      const svgBlob = new Blob([posterSvg], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      await new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = format.width;
          canvas.height = format.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable'));
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, format.width, format.height);
          canvas.toBlob(
            (pngBlob) => {
              if (!pngBlob) {
                reject(new Error('PNG export failed'));
                return;
              }
              const pngUrl = URL.createObjectURL(pngBlob);
              const a = document.createElement('a');
              a.href = pngUrl;
              a.download = `qr-studio-promo-${format.id}-${format.width}x${format.height}.png`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
              resolve();
            },
            'image/png',
            1.0
          );
        };
        img.onerror = () => reject(new Error('Could not rasterize promo poster'));
        img.src = svgUrl;
      });
      URL.revokeObjectURL(svgUrl);
      onNotify?.(`Downloaded ${format.width}×${format.height} PNG poster`);
    } catch {
      onNotify?.('Could not export PNG — try SVG instead');
    } finally {
      setExporting(null);
    }
  };

  const handleCopyLaunchPost = async () => {
    const caption = `Just shipped QR Studio — turn your links into custom QR codes in seconds.\n\n• 12 free custom frames & labels\n• Add your own logo or pick from 15+ brand icons\n• Interactive live phone preview\n• Crisp 2048px PNG & vector SVG downloads, 100% free\n\nTry it free: ${window.location.origin}\nBuilt by ${handle || '@codewithvick'}`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      onNotify?.('Launch post caption copied');
      window.setTimeout(() => setCopiedCaption(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="w-full max-w-[1260px] mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-24 space-y-4 sm:space-y-5 amicro-modal-in">
      {/* Clean Single Title & Copy Caption Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0">
          <h1 className="text-[17px] sm:text-[19px] font-bold tracking-[-0.025em] text-zinc-900 dark:text-white leading-tight">
            Launch Promo Studio
          </h1>
          <p className="text-[12px] sm:text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            Export ready-to-post social graphics with a real scannable QR code
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyLaunchPost}
          className="self-start sm:self-auto h-9 px-3.5 rounded-full bg-white dark:bg-[#141417] border border-zinc-200 dark:border-white/[0.1] hover:bg-zinc-50 dark:hover:bg-[#1d1d22] text-zinc-800 dark:text-zinc-200 text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
        >
          {copiedCaption ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Caption copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy launch caption</span>
            </>
          )}
        </button>
      </div>

      {/* Main Split Promo Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_minmax(350px,0.88fr)] gap-4 sm:gap-6 items-start">
        {/* LEFT: Live Art-Directed Poster Preview Stage */}
        <div className="rounded-[24px] sm:rounded-[28px] bg-[#ECEAE4] dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.08] p-3 sm:p-8 flex flex-col items-center justify-center lg:min-h-[620px]">
          <div
            className="w-full flex items-center justify-center"
            style={{
              maxWidth:
                format.id === 'story'
                  ? 310
                  : format.id === 'portrait'
                    ? 420
                    : format.id === 'square'
                      ? 520
                      : 660,
            }}
          >
            <div
              className="w-full rounded-[18px] sm:rounded-[22px] overflow-hidden shadow-[0_18px_48px_rgba(0,0,0,0.13)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.7)] ring-1 ring-black/6 dark:ring-white/10 transition-all duration-300 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: posterSvg }}
            />
          </div>
        </div>

        {/* RIGHT: Clean Studio Controls Card */}
        <div className="rounded-[24px] sm:rounded-[28px] bg-white dark:bg-[#121215] border border-zinc-200/90 dark:border-white/[0.09] shadow-[0_12px_40px_rgba(0,0,0,0.04)] dark:shadow-[0_18px_52px_rgba(0,0,0,0.55)] p-4 sm:p-6 space-y-5">
          {/* 1. Format (2x2 Aspect Ratio Grid) */}
          <div className="space-y-2.5">
            <span className="text-[13.5px] font-bold text-zinc-900 dark:text-white block">
              Format
            </span>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {PROMO_FORMATS.map((f) => {
                const active = formatId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormatId(f.id)}
                    className={`p-3 sm:p-3.5 rounded-2xl text-left border transition-all cursor-pointer min-w-0 ${
                      active
                        ? 'bg-[#111113] dark:bg-white border-transparent text-white dark:text-[#09090B] shadow-xs'
                        : 'bg-zinc-50/70 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white hover:border-zinc-400 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="text-[13px] sm:text-[13.5px] font-bold leading-tight truncate">
                      {f.label}
                    </div>
                    <div
                      className={`mt-1 text-[10.5px] sm:text-[11.5px] font-mono tabular-nums truncate ${
                        active
                          ? 'text-white/70 dark:text-black/60'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {f.ratioLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Poster Theme */}
          <div className="space-y-2.5">
            <span className="text-[13.5px] font-bold text-zinc-900 dark:text-white block">
              Canvas Theme
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {PROMO_THEMES.map((t) => {
                const active = themeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`h-9.5 sm:h-10 px-3.5 sm:px-4 rounded-full border text-[12.5px] sm:text-[13px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#111113] dark:bg-white border-transparent text-white dark:text-[#09090B] shadow-xs'
                        : 'bg-white dark:bg-white/[0.03] border-zinc-200/90 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full ring-1 ring-black/20 dark:ring-white/25 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${t.dotLeft} 50%, ${t.dotRight} 50%)`,
                      }}
                    />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Frame Style Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-bold text-zinc-900 dark:text-white">
                Poster Style
              </span>
              <button
                type="button"
                onClick={handleShuffleLook}
                className="text-[12.5px] font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PROMO_LOOKS.map((item) => {
                const active = lookId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectLook(item)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer min-w-0 ${
                      active
                        ? 'bg-[#111113] dark:bg-white border-transparent text-white dark:text-[#09090B] shadow-xs'
                        : 'bg-zinc-50/70 dark:bg-white/[0.03] border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white hover:border-zinc-400 dark:hover:border-white/25'
                    }`}
                  >
                    <div className="text-[13px] font-bold truncate">
                      {item.label}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] truncate ${
                        active
                          ? 'text-white/70 dark:text-black/60'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {item.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Independent QR Ink Color & Center Logo */}
          <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-white/[0.07]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-zinc-700 dark:text-zinc-300">
                QR Ink Color
              </span>
              <div className="flex items-center gap-1.5">
                {QR_COLOR_SWATCHES.map((swatch) => {
                  const active = qrColor.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setQrColor(swatch.hex)}
                      title={swatch.label}
                      aria-label={swatch.label}
                      className={`w-6.5 h-6.5 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                        active
                          ? 'ring-2 ring-offset-2 ring-zinc-900 dark:ring-white dark:ring-offset-[#121215] scale-105'
                          : 'ring-1 ring-black/15 dark:ring-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {active && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[12.5px] font-bold text-zinc-700 dark:text-zinc-300 block">
                Center Logo
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PROMO_LOGO_OPTIONS.map((opt) => {
                  const active = logoPreset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLogoPreset(opt.id)}
                      className={`h-8 px-3 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#111113] dark:bg-white text-white dark:text-[#09090B]'
                          : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/[0.12]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Quick Text & Real QR URL Customization */}
          <div className="space-y-2.5 pt-2 border-t border-zinc-100 dark:border-white/[0.07]">
            <span className="text-[12.5px] font-bold text-zinc-700 dark:text-zinc-300 block">
              Copy &amp; Scannable Link
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={headlineTop}
                onChange={(e) => setHeadlineTop(e.target.value)}
                placeholder="Headline line 1"
                aria-label="Headline line 1"
                className="w-full h-9.5 px-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-[12.5px] font-medium text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
              />
              <input
                type="text"
                value={headlineBottom}
                onChange={(e) => setHeadlineBottom(e.target.value)}
                placeholder="Headline line 2"
                aria-label="Headline line 2"
                className="w-full h-9.5 px-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-[12.5px] font-medium text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
              />
            </div>
            <input
              type="text"
              value={subcopy}
              onChange={(e) => setSubcopy(e.target.value)}
              placeholder="Subheadline"
              aria-label="Subheadline"
              className="w-full h-9.5 px-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-[12.5px] font-medium text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
            />
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_132px] gap-2">
              <input
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="Custom QR link (optional)"
                aria-label="Custom QR link"
                className="w-full h-9.5 px-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-[12.5px] font-medium text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
              />
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@codewithvick"
                aria-label="Creator handle"
                className="w-full h-9.5 px-3 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.09] text-[12.5px] font-mono font-medium text-zinc-900 dark:text-white focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
              />
            </div>
          </div>

          {/* 6. High-Res Export Actions */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={handleDownloadPng}
              className="flex-1 h-11.5 sm:h-12 px-4 sm:px-5 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] hover:opacity-92 active:scale-[0.985] text-[13px] sm:text-[14px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              <span className="sm:hidden">
                {exporting === 'png' ? 'Rendering...' : 'Download PNG'}
              </span>
              <span className="hidden sm:inline">
                {exporting === 'png'
                  ? 'Rendering PNG...'
                  : `Download PNG (${format.width}×${format.height})`}
              </span>
            </button>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={handleDownloadSvg}
              className="h-11.5 sm:h-12 px-4 rounded-full bg-zinc-100 dark:bg-white/[0.08] hover:bg-zinc-200 dark:hover:bg-white/[0.14] text-zinc-900 dark:text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              SVG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
