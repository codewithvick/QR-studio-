import { useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import { QR_TYPES } from '../data/qrCatalog';
import { QRTypeId, QRTypeMeta } from '../types/qr';
import { QRTypeIcon } from './QRTypeIcon';

interface StepSelectTypeProps {
  selectedType: QRTypeId;
  onSelectType: (type: QRTypeId, advance?: boolean) => void;
  onHoverType: (type: QRTypeId | null) => void;
}

export function StepSelectType({
  selectedType,
  onSelectType,
  onHoverType,
}: StepSelectTypeProps) {
  const [query, setQuery] = useState('');

  const { coreTypes, utilityTypes } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? QR_TYPES.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.id.toLowerCase().includes(q)
        )
      : QR_TYPES;

    return {
      coreTypes: filtered.filter((t) => t.category === 'core'),
      utilityTypes: filtered.filter((t) => t.category === 'utility'),
    };
  }, [query]);

  const renderCard = (item: QRTypeMeta) => {
    const isSelected = selectedType === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onMouseEnter={() => onHoverType(item.id)}
        onMouseLeave={() => onHoverType(null)}
        onFocus={() => onHoverType(item.id)}
        onBlur={() => onHoverType(null)}
        onClick={() => onSelectType(item.id, true)}
        className={`group relative flex flex-col items-start text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] dark:focus-visible:ring-white ${
          isSelected
            ? 'bg-white dark:bg-[#161619] border-[#111111] dark:border-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
            : 'bg-white dark:bg-[#121215] border-[#E5E7EB] dark:border-[#242429] hover:border-[#A1A1AA] dark:hover:border-[#52525B] hover:bg-[#FCFCFD] dark:hover:bg-[#16161A]'
        }`}
      >
        <div className="flex items-center justify-between w-full mb-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-150 ${
              item.id === 'whatsapp'
                ? isSelected
                  ? 'bg-[#25D366] text-white'
                  : 'bg-[#DCFCE7] dark:bg-[#12291C] text-[#16A34A] dark:text-[#4ADE80] group-hover:bg-[#25D366] group-hover:text-white'
                : isSelected
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]'
                  : 'bg-[#F4F4F5] dark:bg-[#1E1E24] text-[#18181B] dark:text-[#E4E4E7] group-hover:bg-[#111111] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111111]'
            }`}
          >
            <QRTypeIcon type={item.id} className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </div>
          {isSelected ? (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#111111] text-white dark:bg-white dark:text-[#111111]">
              <Check className="w-3 h-3" strokeWidth={2.5} />
            </span>
          ) : (
            <ArrowRight
              className="w-4 h-4 text-[#A1A1AA] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150"
              strokeWidth={1.75}
            />
          )}
        </div>

        <h3 className="text-[14px] font-semibold text-[#111111] dark:text-[#FAFAFA] tracking-[-0.01em] mb-1">
          {item.title}
        </h3>
        <p className="text-[12.5px] leading-[1.45] text-[#71717A] dark:text-[#A1A1AA] line-clamp-2">
          {item.subtitle}
        </p>
      </button>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[#111111] dark:text-[#FAFAFA]">
            What do you want to share?
          </h1>
          <p className="mt-1 text-[14px] text-[#71717A] dark:text-[#A1A1AA]">
            Pick any option below to start — hover to preview how it looks on a phone.
          </p>
        </div>

        <div className="relative w-full sm:w-64 shrink-0">
          <Search
            className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search (WhatsApp, WiFi, Menu...)"
            aria-label="Search QR types"
            className="w-full h-10 pl-9 pr-3.5 text-[13.5px] rounded-xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] text-[#111111] dark:text-[#FAFAFA] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors"
          />
        </div>
      </div>

      {/* Pages & Links */}
      {coreTypes.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#242429] pb-2.5">
            <h2 className="text-[13px] font-semibold text-[#18181B] dark:text-[#E4E4E7] tracking-[-0.01em]">
              Pages &amp; Links
            </h2>
            <span className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] tabular-nums">
              {coreTypes.length} options
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {coreTypes.map(renderCard)}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      {utilityTypes.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-[#242429] pb-2.5">
            <h2 className="text-[13px] font-semibold text-[#18181B] dark:text-[#E4E4E7] tracking-[-0.01em]">
              Quick Actions
            </h2>
            <span className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] tabular-nums">
              {utilityTypes.length} options
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {utilityTypes.map(renderCard)}
          </div>
        </section>
      )}

      {coreTypes.length === 0 && utilityTypes.length === 0 && (
        <div className="py-16 text-center border border-dashed border-[#E5E7EB] dark:border-[#242429] rounded-xl">
          <p className="text-[14px] font-medium text-[#111111] dark:text-[#FAFAFA]">
            Nothing matched “{query}”
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 px-4 py-2 text-[13px] font-medium text-white bg-[#111111] dark:bg-white dark:text-[#111111] rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
          >
            Show all
          </button>
        </div>
      )}
    </div>
  );
}
