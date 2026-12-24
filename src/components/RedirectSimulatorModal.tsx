import { useEffect } from 'react';
import { PauseCircle, PlayCircle, ScanLine, X } from 'lucide-react';
import { QR_TYPE_MAP } from '../data/qrCatalog';
import { SavedQRItem } from '../types/qr';
import { PhonePreview } from './PhonePreview';

interface RedirectSimulatorModalProps {
  item: SavedQRItem | null;
  onClose: () => void;
  onSimulateScan: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export function RedirectSimulatorModal({
  item,
  onClose,
  onSimulateScan,
  onToggleActive,
}: RedirectSimulatorModalProps) {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[3px] amicro-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Preview QR Code"
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-2xl amicro-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242429]">
          <div>
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#111111] dark:text-[#FAFAFA]">
              {item.name}
            </h2>
            <p className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
              {typeMeta?.title} · Mobile scan preview
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#111111] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Left: Phone Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F4F4F5]/80 dark:bg-[#0B0B0E] border border-[#E5E7EB]/80 dark:border-[#1E1E24] py-6 px-4">
            <PhonePreview
              type={item.type}
              content={item.content}
              isPaused={!item.active}
              slug={item.slug}
            />
          </div>

          {/* Right: Simple status & actions */}
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#FAFAFA] dark:bg-[#18181C] border border-[#E5E7EB] dark:border-[#27272D] space-y-2.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[#71717A] dark:text-[#A1A1AA]">Status</span>
                <span
                  className={`font-semibold ${
                    item.active ? 'text-[#16A34A]' : 'text-[#D97706]'
                  }`}
                >
                  {item.active ? 'Active' : 'Paused'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[#71717A] dark:text-[#A1A1AA]">Total Scans</span>
                <span className="font-mono font-semibold tabular-nums text-[#111111] dark:text-white">
                  {item.scans.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="text-[#71717A] dark:text-[#A1A1AA]">Type</span>
                <span className="font-medium text-[#111111] dark:text-white">
                  {typeMeta?.title || item.type}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!item.active}
                onClick={() => onSimulateScan(item.id)}
                className="w-full h-10 px-4 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-45 transition-opacity cursor-pointer"
              >
                <ScanLine className="w-4 h-4" />
                Test Scan (+1)
              </button>

              <button
                type="button"
                onClick={() => onToggleActive(item.id)}
                className="w-full h-10 px-4 rounded-xl border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#16161A] text-[#111111] dark:text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer"
              >
                {item.active ? (
                  <>
                    <PauseCircle className="w-4 h-4 text-[#D97706]" />
                    Pause QR Code
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-4 h-4 text-[#16A34A]" />
                    Resume QR Code
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
