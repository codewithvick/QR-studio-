import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  QrCode,
  Smartphone,
} from 'lucide-react';
import { QR_TYPE_MAP } from '../data/qrCatalog';
import { QRContentData, QRDesignConfig, QRTypeId } from '../types/qr';
import { evaluateScannability } from '../utils/qrPayload';
import { LiveQRCode } from './LiveQRCode';
import { PhonePreview } from './PhonePreview';

interface PreviewPaneProps {
  previewMode: 'phone' | 'qr';
  onChangePreviewMode: (mode: 'phone' | 'qr') => void;
  activeType: QRTypeId;
  isHoverPreviewing: boolean;
  slug: string;
  encodedData: string;
  content: QRContentData;
  design: QRDesignConfig;
  isSignedIn: boolean;
  exportingFormat: 'png' | 'svg' | null;
  onRequestDownload: (format: 'png' | 'svg') => void;
}

export function PreviewPane({
  previewMode,
  onChangePreviewMode,
  activeType,
  isHoverPreviewing,
  slug,
  encodedData,
  content,
  design,
  isSignedIn,
  exportingFormat,
  onRequestDownload,
}: PreviewPaneProps) {
  const typeMeta = QR_TYPE_MAP[activeType];
  const scannability = evaluateScannability(
    design.fgColor,
    design.fgColorSecondary,
    design.useGradient,
    design.bgColor
  );

  return (
    <aside className="lg:sticky lg:top-[76px] flex flex-col rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-4 space-y-3.5">
      {/* Top Preview Switcher */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#18181C] w-full">
        <button
          type="button"
          onClick={() => onChangePreviewMode('phone')}
          className={`h-8 px-2.5 rounded-lg text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
            previewMode === 'phone'
              ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
              : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          Phone Preview
        </button>
        <button
          type="button"
          onClick={() => onChangePreviewMode('qr')}
          className={`h-8 px-2.5 rounded-lg text-[12px] font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
            previewMode === 'qr'
              ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
              : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          QR Code
        </button>
      </div>

      {/* Clean Preview Context Line */}
      <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] px-0.5">
        <span className="truncate font-medium text-[#18181B] dark:text-[#E4E4E7]">
          {typeMeta.title}
        </span>
        <span className="text-[11px] shrink-0">
          {isHoverPreviewing ? 'Previewing' : 'Live preview'}
        </span>
      </div>

      {/* Preview Stage */}
      <div className="relative rounded-2xl bg-[#F4F4F5]/80 dark:bg-[#0D0D10] border border-[#E5E7EB]/70 dark:border-[#1E1E24] py-4 px-3 flex flex-col items-center justify-center min-h-[340px]">
        {previewMode === 'phone' ? (
          <PhonePreview type={activeType} content={content} slug={slug} />
        ) : (
          <div className="flex flex-col items-center gap-3.5 py-4">
            <LiveQRCode data={encodedData} design={design} size={204} />

            {scannability.status !== 'optimal' ? (
              <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-amber-700 dark:text-amber-300 text-center">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Try darker colors for easier scanning</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#16A34A] dark:text-[#4ADE80]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Ready to scan</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Simple Download Actions (Sign in free to download) */}
      <div className="space-y-2 pt-0.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => onRequestDownload('png')}
            className="h-10 px-3 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {exportingFormat === 'png' ? 'Saving...' : 'Download PNG'}
          </button>
          <button
            type="button"
            disabled={exportingFormat !== null}
            onClick={() => onRequestDownload('svg')}
            className="h-10 px-3 rounded-xl border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#18181C] text-[#111111] dark:text-white text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:border-[#111111] dark:hover:border-white active:scale-[0.985] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {exportingFormat === 'svg' ? 'Saving...' : 'Download SVG'}
          </button>
        </div>

        <p className="text-center text-[11px] text-[#71717A] dark:text-[#A1A1AA] flex items-center justify-center gap-1">
          {isSignedIn ? (
            <span>Free download · Saves automatically to My QR Codes</span>
          ) : (
            <>
              <Lock className="w-3 h-3 shrink-0 opacity-75" />
              <span>Free Google sign-in required to download</span>
            </>
          )}
        </p>
      </div>
    </aside>
  );
}
