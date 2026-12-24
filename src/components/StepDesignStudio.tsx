import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Download,
  Globe,
  ImagePlus,
  Link2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react';
import {
  COLOR_PRESETS,
  DEFAULT_DESIGN,
  PRESET_LOGOS,
} from '../data/qrCatalog';
import {
  DotStyle,
  EyeStyle,
  FrameStyle,
  LogoShape,
  PresetLogoId,
  QRDesignConfig,
} from '../types/qr';
import { evaluateScannability } from '../utils/qrPayload';
import {
  FacebookBrandIcon,
  InstagramBrandIcon,
  WhatsAppIcon,
} from './BrandIcons';

interface StepDesignStudioProps {
  design: QRDesignConfig;
  onChangeDesign: (patch: Partial<QRDesignConfig>) => void;
  onBack: () => void;
  onRequestDownload: (format: 'png' | 'svg') => void;
  isSignedIn: boolean;
}

const FRAME_OPTIONS: { id: FrameStyle; label: string; description: string }[] = [
  { id: 'none', label: 'None', description: 'Plain QR code' },
  { id: 'bottom-pill', label: 'Bottom Pill', description: 'Label underneath' },
  { id: 'top-badge', label: 'Top Badge', description: 'Label on top' },
  { id: 'minimal-border', label: 'Border', description: 'Clean frame' },
  { id: 'scan-card', label: 'Share Card', description: 'Ready-to-share card' },
];

const SHARE_CARD_THEMES: { id: string; label: string; color: string; dot: string }[] = [
  { id: 'dark', label: 'Dark', color: '#111111', dot: '#111111' },
  { id: 'yellow', label: 'Yellow', color: '#FFE01B', dot: '#FFE01B' },
  { id: 'light', label: 'Light', color: '#F4F4F5', dot: '#E4E4E7' },
];

const DOT_OPTIONS: { id: DotStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'dots', label: 'Dots' },
  { id: 'classy-rounded', label: 'Fluid' },
];

const EYE_OPTIONS: { id: EyeStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'extra-rounded', label: 'Rounded' },
  { id: 'dot', label: 'Circle' },
];

const LOGO_SHAPE_OPTIONS: { id: LogoShape; label: string }[] = [
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
];

const CTA_SUGGESTIONS = ['SCAN ME', 'VIEW MENU', 'JOIN WIFI', 'SAVE CONTACT', 'OPEN LINK'];

async function processLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read logo file'));
    reader.onload = () => {
      const result = String(reader.result || '');
      // Keep crisp vector SVGs intact if compact enough for cloud storage
      if (file.type === 'image/svg+xml' && result.length <= 95_000) {
        resolve(result);
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Preserve PNG transparency first; fallback to WebP if too large
        const pngUrl = canvas.toDataURL('image/png');
        if (pngUrl.length <= 95_000) {
          resolve(pngUrl);
        } else {
          resolve(canvas.toDataURL('image/webp', 0.86));
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function PresetLogoTileIcon({ id }: { id: PresetLogoId }) {
  switch (id) {
    case 'none':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#F4F4F5] dark:bg-[#23232A] text-[#71717A] flex items-center justify-center">
          <Ban className="w-3.5 h-3.5" />
        </span>
      );
    case 'whatsapp':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#25D366] text-white flex items-center justify-center shadow-xs">
          <WhatsAppIcon className="w-4 h-4" />
        </span>
      );
    case 'instagram':
      return (
        <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#F59E0B] via-[#EC4899] to-[#8B5CF6] text-white flex items-center justify-center shadow-xs">
          <InstagramBrandIcon className="w-4 h-4" />
        </span>
      );
    case 'facebook':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#1877F2] text-white flex items-center justify-center shadow-xs">
          <FacebookBrandIcon className="w-4 h-4" />
        </span>
      );
    case 'wifi':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#111111] dark:bg-[#27272E] text-white flex items-center justify-center">
          <Wifi className="w-3.5 h-3.5" />
        </span>
      );
    case 'link':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#111111] dark:bg-[#27272E] text-white flex items-center justify-center">
          <Link2 className="w-3.5 h-3.5" />
        </span>
      );
    case 'globe':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#111111] dark:bg-[#27272E] text-white flex items-center justify-center">
          <Globe className="w-3.5 h-3.5" />
        </span>
      );
    case 'menu':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#111111] dark:bg-[#27272E] text-white flex items-center justify-center">
          <UtensilsCrossed className="w-3.5 h-3.5" />
        </span>
      );
    case 'star':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#111111] dark:bg-[#27272E] text-[#FFE01B] flex items-center justify-center">
          <Star className="w-3.5 h-3.5 fill-current" />
        </span>
      );
    case 'phone':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#FFE01B] text-[#111111] flex items-center justify-center">
          <Phone className="w-3.5 h-3.5" />
        </span>
      );
    case 'mail':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center">
          <Mail className="w-3.5 h-3.5" />
        </span>
      );
    case 'location':
      return (
        <span className="w-7 h-7 rounded-lg bg-[#111111] dark:bg-[#27272E] text-white flex items-center justify-center">
          <MapPin className="w-3.5 h-3.5" />
        </span>
      );
    default:
      return null;
  }
}

export function StepDesignStudio({
  design,
  onChangeDesign,
  onBack,
  onRequestDownload,
  isSignedIn,
}: StepDesignStudioProps) {
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);

  const scannability = useMemo(
    () =>
      evaluateScannability(
        design.fgColor,
        design.fgColorSecondary,
        design.useGradient,
        design.bgColor
      ),
    [design.fgColor, design.fgColorSecondary, design.useGradient, design.bgColor]
  );

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    try {
      const processed = await processLogoFile(file);
      onChangeDesign({
        logoPreset: 'custom',
        customLogoDataUrl: processed,
        errorCorrection: 'H',
      });
    } catch {
      // ignore invalid file
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await handleFile(file);
    e.target.value = '';
  };

  const handleDropLogo = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingLogo(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await handleFile(file);
  };

  const hasActiveLogo =
    design.logoPreset !== 'none' &&
    (design.logoPreset !== 'custom' || Boolean(design.customLogoDataUrl));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.025em] text-[#111111] dark:text-[#FAFAFA]">
            Make it yours
          </h1>
          <p className="mt-1 text-[13.5px] text-[#71717A] dark:text-[#A1A1AA]">
            Add your logo, pick a frame and colors, then download for free.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeDesign({ ...DEFAULT_DESIGN })}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12.5px] font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#121215] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* 1. Center Logo Overlay (Prominent Upload + Visual Brand Icons) */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
              Brand Logo &amp; Center Icon
            </h2>
            <p className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
              Upload your own PNG, SVG, or JPG logo, or choose a crisp icon preset.
            </p>
          </div>
          {hasActiveLogo && (
            <button
              type="button"
              onClick={() => onChangeDesign({ logoPreset: 'none' })}
              className="text-[12px] font-medium text-[#71717A] hover:text-[#DC2626] transition-colors cursor-pointer whitespace-nowrap"
            >
              Clear logo
            </button>
          )}
        </div>

        {/* Drag-and-drop Custom Logo Upload Zone */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingLogo(true);
          }}
          onDragLeave={() => setIsDraggingLogo(false)}
          onDrop={handleDropLogo}
          className={`flex flex-col sm:flex-row items-center justify-between gap-3.5 p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
            isDraggingLogo
              ? 'border-[#111111] dark:border-[#FFE01B] bg-[#FEFCE8]/60 dark:bg-[#1D1B12]'
              : 'border-[#D4D4D8] dark:border-[#32323A] bg-[#FAFAFA] dark:bg-[#16161B] hover:border-[#111111] dark:hover:border-white'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {design.customLogoDataUrl ? (
              <div className="w-12 h-12 rounded-xl bg-white p-1.5 border border-[#E5E7EB] flex items-center justify-center shrink-0 shadow-xs">
                <img
                  src={design.customLogoDataUrl}
                  alt="Uploaded custom logo"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-[#111111] dark:bg-[#23232A] text-[#FFE01B] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-[#111111] dark:text-white">
                {design.customLogoDataUrl
                  ? 'Custom logo uploaded — click or drop to replace'
                  : 'Upload your brand logo'}
              </div>
              <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA]">
                Drag &amp; drop or browse · PNG, SVG, JPG, WebP · Auto-padded for safe scanning
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="h-9 px-3.5 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap">
              <ImagePlus className="w-3.5 h-3.5" />
              {design.customLogoDataUrl ? 'Change File' : 'Browse Logo'}
            </span>
            {design.customLogoDataUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onChangeDesign({ logoPreset: 'none', customLogoDataUrl: null });
                }}
                aria-label="Remove custom logo"
                className="w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-[#2C2C34] bg-white dark:bg-[#121215] text-[#71717A] hover:text-[#DC2626] flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <input
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            onChange={handleLogoUpload}
            className="hidden"
          />
        </label>

        {/* Visual Preset Icons Grid */}
        <div>
          <div className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-2">
            Or pick a built-in brand icon
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESET_LOGOS.map((logo) => {
              const active = design.logoPreset === logo.id;
              return (
                <button
                  key={logo.id}
                  type="button"
                  onClick={() =>
                    onChangeDesign({
                      logoPreset: logo.id,
                      ...(logo.id !== 'none' ? { errorCorrection: 'H' } : {}),
                    })
                  }
                  className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-[11.5px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'border-[#111111] dark:border-white bg-[#FAFAFA] dark:bg-[#1C1C22] text-[#111111] dark:text-white ring-1 ring-[#111111] dark:ring-white'
                      : 'border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#141418] text-[#52525B] dark:text-[#A1A1AA] hover:border-[#A1A1AA] dark:hover:border-[#52525B]'
                  }`}
                >
                  <PresetLogoTileIcon id={logo.id} />
                  <span className="truncate max-w-full">{logo.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Logo Shape & Size Controls when a logo is active */}
        {hasActiveLogo && (
          <div className="pt-3 border-t border-[#F4F4F5] dark:border-[#1E1E24] grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
                Logo Badge Shape
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#18181C]">
                {LOGO_SHAPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeDesign({ logoShape: opt.id })}
                    className={`h-7 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                      (design.logoShape || 'rounded') === opt.id
                        ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                        : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  Logo Scale
                </label>
                <span className="text-[12px] font-mono tabular-nums text-[#111111] dark:text-white">
                  {Math.round((design.logoSize || 0.34) * 100)}%
                </span>
              </div>
              <div className="h-9 flex items-center">
                <input
                  type="range"
                  min={22}
                  max={40}
                  step={2}
                  value={Math.round((design.logoSize || 0.34) * 100)}
                  onChange={(e) =>
                    onChangeDesign({
                      logoSize: Number(e.target.value) / 100,
                      errorCorrection: 'H',
                    })
                  }
                  className="w-full studio-range"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Frames & Share Card */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
            Frame &amp; Share Card
          </h2>
          <span className="text-[12px] text-[#71717A] dark:text-[#A1A1AA]">
            Included in SVG &amp; PNG exports
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {FRAME_OPTIONS.map((frame) => {
            const active = design.frameStyle === frame.id;
            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => onChangeDesign({ frameStyle: frame.id })}
                className={`flex flex-col items-center p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  active
                    ? 'border-[#111111] dark:border-white bg-[#FAFAFA] dark:bg-[#1A1A1F] ring-1 ring-[#111111] dark:ring-white'
                    : 'border-[#E5E7EB] dark:border-[#242429] hover:border-[#A1A1AA] dark:hover:border-[#52525B]'
                }`}
              >
                {/* Mini schematic frame preview */}
                <div className="w-12 h-14 mb-2 flex flex-col items-center justify-center">
                  {frame.id === 'none' && (
                    <div className="w-9 h-9 rounded border border-dashed border-[#A1A1AA] grid grid-cols-2 gap-1 p-1.5">
                      <div className="bg-[#18181B] dark:bg-[#E4E4E7] rounded-[1px]" />
                      <div className="bg-[#18181B] dark:bg-[#E4E4E7] rounded-[1px]" />
                      <div className="bg-[#18181B] dark:bg-[#E4E4E7] rounded-[1px]" />
                      <div className="bg-[#D4D4D8] dark:bg-[#52525B] rounded-[1px]" />
                    </div>
                  )}
                  {frame.id === 'bottom-pill' && (
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-9 h-9 rounded border border-[#D4D4D8] dark:border-[#3F3F46] p-1.5 grid grid-cols-2 gap-0.5">
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#A1A1AA]" />
                      </div>
                      <div className="w-9 h-2.5 rounded-full bg-[#111111] dark:bg-white" />
                    </div>
                  )}
                  {frame.id === 'top-badge' && (
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-9 h-2.5 rounded bg-[#111111] dark:bg-white" />
                      <div className="w-9 h-9 rounded border border-[#D4D4D8] dark:border-[#3F3F46] p-1.5 grid grid-cols-2 gap-0.5">
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#A1A1AA]" />
                      </div>
                    </div>
                  )}
                  {frame.id === 'minimal-border' && (
                    <div className="w-10 h-13 rounded-lg border-2 border-[#111111] dark:border-white p-1 flex flex-col items-center justify-between">
                      <div className="w-7 h-7 grid grid-cols-2 gap-0.5">
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#A1A1AA]" />
                      </div>
                      <div className="w-6 h-1 rounded bg-[#111111] dark:bg-white" />
                    </div>
                  )}
                  {frame.id === 'scan-card' && (
                    <div className="w-10 h-13 rounded-lg bg-[#111111] dark:bg-white p-1 flex flex-col items-center justify-between">
                      <div className="w-8 h-8 rounded bg-white dark:bg-[#111111] p-1 grid grid-cols-2 gap-0.5">
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#18181B] dark:bg-[#E4E4E7]" />
                        <div className="bg-[#A1A1AA]" />
                      </div>
                      <div className="w-6 h-1 rounded bg-[#FFE01B] mb-0.5" />
                    </div>
                  )}
                </div>
                <span className="text-[12px] font-medium text-[#111111] dark:text-[#FAFAFA] whitespace-nowrap">
                  {frame.label}
                </span>
              </button>
            );
          })}
        </div>

        {design.frameStyle !== 'none' && (
          <div className="pt-3 border-t border-[#F4F4F5] dark:border-[#1E1E24] space-y-3">
            {/* Share Card Quick Style & Badge Toggle */}
            {design.frameStyle === 'scan-card' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#16161B] border border-[#E5E7EB] dark:border-[#242429]">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    Card style:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {SHARE_CARD_THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onChangeDesign({ frameColor: theme.color })}
                        className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border text-[11.5px] font-medium transition-all cursor-pointer ${
                          design.frameColor.toLowerCase() === theme.color.toLowerCase()
                            ? 'border-[#111111] dark:border-white bg-white dark:bg-[#27272E] text-[#111111] dark:text-white'
                            : 'border-[#E5E7EB] dark:border-[#2A2A32] text-[#71717A] hover:text-[#111111] dark:hover:text-white'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: theme.dot }}
                        />
                        {theme.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-[12px] font-medium text-[#3F3F46] dark:text-[#D4D4D8] cursor-pointer select-none">
                  <span>Show QR Studio badge</span>
                  <input
                    type="checkbox"
                    checked={Boolean(design.showBadge)}
                    onChange={(e) => onChangeDesign({ showBadge: e.target.checked })}
                    className="w-4 h-4 accent-[#111111] dark:accent-[#FFE01B] cursor-pointer"
                  />
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
                  Frame Text
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={design.frameLabel}
                  onChange={(e) => onChangeDesign({ frameLabel: e.target.value })}
                  placeholder="SCAN ME"
                  className="w-full h-9 px-3 text-[13px] font-medium rounded-lg bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-white"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
                  Frame Color
                </label>
                <label className="flex items-center gap-2 h-9 px-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] cursor-pointer">
                  <input
                    type="color"
                    value={design.frameColor}
                    onChange={(e) => onChangeDesign({ frameColor: e.target.value })}
                    className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
                  />
                  <span className="text-[12px] font-mono text-[#3F3F46] dark:text-[#D4D4D8]">
                    {design.frameColor.toUpperCase()}
                  </span>
                </label>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-1.5">
              {CTA_SUGGESTIONS.map((cta) => (
                <button
                  key={cta}
                  type="button"
                  onClick={() => onChangeDesign({ frameLabel: cta })}
                  className={`px-2.5 py-1 text-[11.5px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    design.frameLabel.toUpperCase() === cta
                      ? 'border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                      : 'border-[#E5E7EB] dark:border-[#27272D] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  {cta}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. Dot & Corner Style */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] space-y-5">
        <div>
          <h2 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA] mb-3">
            Dot Style
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DOT_OPTIONS.map((opt) => {
              const active = design.dotStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDesign({ dotStyle: opt.id })}
                  className={`flex items-center gap-2.5 h-11 px-3 rounded-xl border text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                      : 'border-[#E5E7EB] dark:border-[#242429] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#A1A1AA] dark:hover:border-[#52525B]'
                  }`}
                >
                  <span className="grid grid-cols-2 gap-[2px] w-4 h-4 shrink-0">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={`block w-full h-full ${
                          active ? 'bg-white dark:bg-[#111111]' : 'bg-[#18181B] dark:bg-[#E4E4E7]'
                        } ${
                          opt.id === 'square'
                            ? 'rounded-[0.5px]'
                            : opt.id === 'rounded'
                              ? 'rounded-[2px]'
                              : opt.id === 'dots'
                                ? 'rounded-full'
                                : i === 0 || i === 3
                                  ? 'rounded-tl-[3px] rounded-br-[3px]'
                                  : 'rounded-tr-[3px] rounded-bl-[3px]'
                        }`}
                      />
                    ))}
                  </span>
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F4F4F5] dark:border-[#1E1E24]">
          <h2 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA] mb-3">
            Corner Style
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {EYE_OPTIONS.map((opt) => {
              const active = design.eyeStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDesign({ eyeStyle: opt.id })}
                  className={`flex items-center justify-center gap-2.5 h-11 px-3 rounded-xl border text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#111111] dark:border-white bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
                      : 'border-[#E5E7EB] dark:border-[#242429] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#A1A1AA] dark:hover:border-[#52525B]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 border-2 flex items-center justify-center shrink-0 ${
                      active
                        ? 'border-white dark:border-[#111111]'
                        : 'border-[#18181B] dark:border-[#E4E4E7]'
                    } ${
                      opt.id === 'square'
                        ? 'rounded-[1px]'
                        : opt.id === 'extra-rounded'
                          ? 'rounded-[5px]'
                          : 'rounded-full'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 ${
                        active
                          ? 'bg-white dark:bg-[#111111]'
                          : 'bg-[#18181B] dark:bg-[#E4E4E7]'
                      } ${opt.id === 'square' ? '' : 'rounded-full'}`}
                    />
                  </span>
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Colors & Presets */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
            Colors
          </h2>
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#F4F4F5] dark:bg-[#18181C]">
            <button
              type="button"
              onClick={() => onChangeDesign({ useGradient: false })}
              className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${
                !design.useGradient
                  ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA]'
              }`}
            >
              Solid
            </button>
            <button
              type="button"
              onClick={() => onChangeDesign({ useGradient: true })}
              className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${
                design.useGradient
                  ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA]'
              }`}
            >
              Gradient
            </button>
          </div>
        </div>

        {/* High-contrast presets */}
        <div className="flex items-center flex-wrap gap-2">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChangeDesign({
                  fgColor: preset.fgColor,
                  fgColorSecondary: preset.fgColorSecondary,
                  useGradient: preset.useGradient,
                  bgColor: preset.bgColor,
                  eyeColor: preset.eyeColor,
                  frameColor: preset.frameColor,
                  customEyeColor: false,
                })
              }
              className="inline-flex items-center gap-2 h-8 px-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA] dark:bg-[#18181C] hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer text-[12px] font-medium text-[#27272A] dark:text-[#E4E4E7] whitespace-nowrap"
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/15"
                style={{
                  background: preset.useGradient
                    ? `linear-gradient(135deg, ${preset.fgColor}, ${preset.fgColorSecondary})`
                    : preset.fgColor,
                }}
              />
              {preset.name}
            </button>
          ))}
        </div>

        {/* Color inputs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <label className="block text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
              {design.useGradient ? 'Gradient Start' : 'Foreground'}
            </label>
            <label className="flex items-center gap-2 h-9 px-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] cursor-pointer">
              <input
                type="color"
                value={design.fgColor}
                onChange={(e) =>
                  onChangeDesign({
                    fgColor: e.target.value,
                    ...(design.customEyeColor ? {} : { eyeColor: e.target.value }),
                  })
                }
                className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
              />
              <span className="text-[12px] font-mono text-[#3F3F46] dark:text-[#D4D4D8]">
                {design.fgColor.toUpperCase()}
              </span>
            </label>
          </div>

          {design.useGradient && (
            <div>
              <label className="block text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
                Gradient End
              </label>
              <label className="flex items-center gap-2 h-9 px-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] cursor-pointer">
                <input
                  type="color"
                  value={design.fgColorSecondary}
                  onChange={(e) => onChangeDesign({ fgColorSecondary: e.target.value })}
                  className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
                />
                <span className="text-[12px] font-mono text-[#3F3F46] dark:text-[#D4D4D8]">
                  {design.fgColorSecondary.toUpperCase()}
                </span>
              </label>
            </div>
          )}

          <div>
            <label className="block text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA] mb-1.5">
              Background
            </label>
            <label className="flex items-center gap-2 h-9 px-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] cursor-pointer">
              <input
                type="color"
                value={design.bgColor}
                onChange={(e) => onChangeDesign({ bgColor: e.target.value })}
                className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
              />
              <span className="text-[12px] font-mono text-[#3F3F46] dark:text-[#D4D4D8]">
                {design.bgColor.toUpperCase()}
              </span>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[12px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Corners
              </label>
              <label className="inline-flex items-center gap-1 text-[11px] text-[#71717A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={design.customEyeColor}
                  onChange={(e) =>
                    onChangeDesign({
                      customEyeColor: e.target.checked,
                      eyeColor: e.target.checked ? design.eyeColor : design.fgColor,
                    })
                  }
                  className="w-3 h-3 accent-[#111111] dark:accent-white"
                />
                Custom
              </label>
            </div>
            <label
              className={`flex items-center gap-2 h-9 px-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] ${
                design.customEyeColor ? 'cursor-pointer' : 'opacity-60'
              }`}
            >
              <input
                type="color"
                disabled={!design.customEyeColor}
                value={design.customEyeColor ? design.eyeColor : design.fgColor}
                onChange={(e) =>
                  onChangeDesign({ eyeColor: e.target.value, customEyeColor: true })
                }
                className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
              />
              <span className="text-[12px] font-mono text-[#3F3F46] dark:text-[#D4D4D8]">
                {(design.customEyeColor ? design.eyeColor : design.fgColor).toUpperCase()}
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* 5. Spacing & Scan Check */}
      <section className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
            Border Spacing &amp; Scan Check
          </h2>
          <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
            {design.margin}px
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={36}
          step={2}
          aria-label="Border spacing"
          value={design.margin}
          onChange={(e) => onChangeDesign({ margin: Number(e.target.value) })}
          className="w-full studio-range"
        />

        {/* Friendly scan readiness indicator */}
        <div
          className={`flex items-start gap-3 p-3.5 rounded-xl border text-[12.5px] ${
            scannability.status === 'optimal'
              ? 'border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA] dark:bg-[#18181C] text-[#3F3F46] dark:text-[#D4D4D8]'
              : scannability.status === 'caution'
                ? 'border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                : 'border-red-300 dark:border-red-500/40 bg-red-50/80 dark:bg-red-950/30 text-red-900 dark:text-red-200'
          }`}
        >
          {scannability.status === 'optimal' ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                scannability.status === 'warning' ? 'text-[#DC2626]' : 'text-[#D97706]'
              }`}
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="font-semibold">
              {scannability.status === 'optimal'
                ? 'Easy to scan'
                : scannability.status === 'caution'
                  ? 'Could be clearer'
                  : 'Hard to scan'}
            </div>
            <p className="mt-0.5 opacity-85">{scannability.message}</p>
          </div>
        </div>
      </section>

      {/* Footer Navigation — Simple Create -> Design -> Sign in & Download */}
      <div className="sticky bottom-0 z-20 pt-3 pb-3 -mx-1 px-1 bg-[#FAFAFA]/92 dark:bg-[#09090B]/92 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#242429]">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-[13px] font-medium text-[#52525B] dark:text-[#D4D4D8] border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#121215] hover:border-[#111111] dark:hover:border-white hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Edit Info
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRequestDownload('svg')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-[13px] font-medium border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#121215] text-[#111111] dark:text-white hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              SVG
            </button>
            <button
              type="button"
              onClick={() => onRequestDownload('png')}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-xl text-[13px] font-semibold text-white bg-[#111111] dark:bg-white dark:text-[#111111] hover:opacity-90 active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {isSignedIn ? 'Download PNG' : 'Sign In & Download'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
