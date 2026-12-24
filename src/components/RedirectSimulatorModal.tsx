import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  Pencil,
  QrCode,
  Smartphone,
  X,
} from 'lucide-react';
import { QR_TYPE_MAP } from '../data/qrCatalog';
import { SavedQRItem } from '../types/qr';
import { getEncodedQRData } from '../utils/qrPayload';
import { LiveQRCode } from './LiveQRCode';
import { PhonePreview } from './PhonePreview';

interface RedirectSimulatorModalProps {
  item: SavedQRItem | null;
  onClose: () => void;
  onEdit: (item: SavedQRItem) => void;
  onRequestDownload: (item: SavedQRItem, format: 'png' | 'svg') => void;
  onNotify?: (msg: string) => void;
}

export function RedirectSimulatorModal({
  item,
  onClose,
  onEdit,
  onRequestDownload,
  onNotify,
}: RedirectSimulatorModalProps) {
  const [view, setView] = useState<'qr' | 'preview'>('qr');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (item) {
      setView('qr');
      setCopied(false);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const typeMeta = QR_TYPE_MAP[item.type];
  const payload = getEncodedQRData(item.type, item.mode, item.slug, item.content);

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      onNotify?.('Copied QR content');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify?.('Could not copy right now');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 dark:bg-black/75 backdrop-blur-sm amicro-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${item.name}`}
    >
      <div
        className="w-full max-w-[440px] max-h-[92dvh] flex flex-col rounded-[24px] sm:rounded-[26px] bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] shadow-[0_28px_72px_rgba(0,0,0,0.16)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.8)] overflow-hidden amicro-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-zinc-100 dark:border-white/[0.07] shrink-0">
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-bold tracking-[-0.015em] text-zinc-900 dark:text-white truncate">
              {item.name}
            </h2>
            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 truncate">
              {typeMeta?.title || item.type}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Code / Live Preview Segmented Toggle */}
        <div className="px-4 sm:px-5 pt-3.5 pb-1 flex justify-center shrink-0">
          <div
            role="tablist"
            aria-label="Preview view"
            className="inline-flex items-center p-1 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.07]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === 'qr'}
              onClick={() => setView('qr')}
              className={`h-8 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                view === 'qr'
                  ? 'bg-white dark:bg-[#1e1e24] text-zinc-950 dark:text-white shadow-2xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span>QR Code</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'preview'}
              onClick={() => setView('preview')}
              className={`h-8 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                view === 'preview'
                  ? 'bg-white dark:bg-[#1e1e24] text-zinc-950 dark:text-white shadow-2xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        {/* Scrollable Stage */}
        <div className="flex-1 overflow-y-auto studio-scroll px-4 sm:px-5 pt-4 pb-5">
          {view === 'qr' ? (
            <div className="flex flex-col items-center gap-4 amicro-modal-in">
              <div className="w-full py-5 px-3 rounded-2xl bg-zinc-50/80 dark:bg-[#0B0B0E] border border-zinc-200/70 dark:border-white/[0.06] flex flex-col items-center gap-3">
                <div className="scale-[0.92] min-[375px]:scale-100 origin-center">
                  <LiveQRCode data={payload} design={item.design} size={216} />
                </div>

                <button
                  type="button"
                  onClick={handleCopyPayload}
                  title="Copy encoded content"
                  className="inline-flex items-center gap-1.5 max-w-full px-3 py-1.5 rounded-full bg-white dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] text-[11px] font-mono text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/25 transition-colors cursor-pointer"
                >
                  <Lock className="w-2.5 h-2.5 shrink-0 opacity-65" />
                  <span className="truncate max-w-[210px] sm:max-w-[260px]">
                    {payload}
                  </span>
                  {copied ? (
                    <Check className="w-3 h-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3 shrink-0 opacity-60" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setView('preview')}
                className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Tap to see live phone preview</span>
              </button>

              <p className="text-[11.5px] text-zinc-400 dark:text-zinc-500 text-center">
                Static QR · Always works when scanned
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 amicro-modal-in">
              <PhonePreview
                type={item.type}
                content={item.content}
                slug={item.slug}
              />
              <button
                type="button"
                onClick={() => setView('qr')}
                className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Back to QR Code</span>
              </button>
            </div>
          )}
        </div>

        {/* Clean Action Footer */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-zinc-100 dark:border-white/[0.07] bg-zinc-50/60 dark:bg-white/[0.02] flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onRequestDownload(item, 'png')}
            className="flex-1 h-10 px-4 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#09090B] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={() => onRequestDownload(item, 'svg')}
            className="h-10 px-3.5 rounded-full bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-[12.5px] font-semibold hover:border-zinc-400 dark:hover:border-white/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            SVG
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(item);
            }}
            aria-label="Edit QR Code"
            title="Edit QR Code"
            className="w-10 h-10 rounded-full bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.1] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
