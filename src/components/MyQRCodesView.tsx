import { useMemo, useState } from 'react';
import {
  Cloud,
  Copy,
  Download,
  Eye,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { QR_TYPE_MAP } from '../data/qrCatalog';
import { SavedQRItem } from '../types/qr';
import { getEncodedQRData } from '../utils/qrPayload';
import { LiveQRCode } from './LiveQRCode';

interface MyQRCodesViewProps {
  items: SavedQRItem[];
  isSignedIn: boolean;
  isLoadingCloud: boolean;
  onCreateNew: () => void;
  onEdit: (item: SavedQRItem) => void;
  onDuplicate: (item: SavedQRItem) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onOpenSimulator: (item: SavedQRItem) => void;
  onRequestDownload: (item: SavedQRItem, format: 'png' | 'svg') => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSeedCloudSamples: () => Promise<void>;
}

type FilterTab = 'all' | 'active' | 'paused';

export function MyQRCodesView({
  items,
  isSignedIn,
  isLoadingCloud,
  onCreateNew,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  onOpenSimulator,
  onRequestDownload,
  onOpenAuth,
  onSeedCloudSamples,
}: MyQRCodesViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const stats = useMemo(() => {
    const totalScans = items.reduce((acc, item) => acc + item.scans, 0);
    const activeCount = items.filter((i) => i.active).length;
    return {
      total: items.length,
      totalScans,
      activeCount,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'active' && !item.active) return false;
      if (filter === 'paused' && item.active) return false;

      if (!q) return true;
      const typeTitle = QR_TYPE_MAP[item.type]?.title.toLowerCase() || '';
      return item.name.toLowerCase().includes(q) || typeTitle.includes(q);
    });
  }, [items, search, filter]);

  const handleSeedSamples = async () => {
    setSeeding(true);
    try {
      await onSeedCloudSamples();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Summary Metrics */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-[#242429]">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[#111111] dark:text-[#FAFAFA]">
            My QR Codes
          </h1>
          <div className="mt-1.5 flex items-center flex-wrap gap-x-3 gap-y-1 text-[13px] text-[#71717A] dark:text-[#A1A1AA]">
            <span className="tabular-nums">
              <strong className="font-semibold text-[#111111] dark:text-white">
                {stats.total}
              </strong>{' '}
              saved
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-semibold text-[#111111] dark:text-white">
                {stats.activeCount}
              </strong>{' '}
              active
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-semibold text-[#111111] dark:text-white">
                {stats.totalScans.toLocaleString()}
              </strong>{' '}
              scans
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[12px]">
              <Cloud className="w-3.5 h-3.5" />
              {isSignedIn ? 'Synced to your account' : 'Sign in to save & sync'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isSignedIn && (
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#121215] text-[#111111] dark:text-white text-[13px] font-medium hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Cloud className="w-3.5 h-3.5" />
              Sign In Free
            </button>
          )}

          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13px] font-medium hover:opacity-90 active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New QR Code
          </button>
        </div>
      </div>

      {/* Controls Bar: Search, Filters, Layout Switch */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#16161A] overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'paused', label: 'Paused' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`h-8 px-3.5 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or type..."
              aria-label="Search saved QR codes"
              className="w-full h-9 pl-9 pr-3 text-[13px] rounded-xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] text-[#111111] dark:text-[#FAFAFA] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111111] dark:focus:border-white"
            />
          </div>

          <div className="flex items-center p-0.5 rounded-xl bg-[#F4F4F5] dark:bg-[#16161A] border border-[#E5E7EB] dark:border-[#242429]">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label="Grid view"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                layout === 'grid'
                  ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-label="List view"
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                layout === 'list'
                  ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {isLoadingCloud ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] space-y-4 animate-pulse"
            >
              <div className="flex items-start gap-4">
                <div className="w-[74px] h-[74px] rounded-xl bg-[#F4F4F5] dark:bg-[#1E1E24] shrink-0" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 w-3/4 rounded bg-[#F4F4F5] dark:bg-[#1E1E24]" />
                  <div className="h-3 w-1/2 rounded bg-[#F4F4F5] dark:bg-[#1E1E24]" />
                  <div className="h-3 w-2/3 rounded bg-[#F4F4F5] dark:bg-[#1E1E24]" />
                </div>
              </div>
              <div className="h-8 rounded-lg bg-[#F4F4F5] dark:bg-[#1E1E24]" />
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-2xl bg-white dark:bg-[#121215] border border-dashed border-[#D4D4D8] dark:border-[#27272D]">
          <h2 className="text-[16px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
            {items.length === 0 ? 'No saved QR codes yet' : 'No matching QR codes'}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#71717A] dark:text-[#A1A1AA] max-w-md mx-auto">
            {items.length === 0
              ? 'Create your first QR code, customize it with your logo and colors, and download it — it saves right here automatically.'
              : 'Try a different search word or switch back to All.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('all');
                }}
                className="h-9 px-4 rounded-xl border border-[#E5E7EB] dark:border-[#27272D] text-[13px] font-medium text-[#111111] dark:text-white cursor-pointer"
              >
                Show all
              </button>
            )}
            {items.length === 0 && isSignedIn && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedSamples}
                className="h-9 px-4 rounded-xl border border-[#E5E7EB] dark:border-[#27272D] bg-[#FAFAFA] dark:bg-[#18181C] text-[13px] font-medium text-[#111111] dark:text-white inline-flex items-center gap-1.5 hover:border-[#111111] dark:hover:border-white disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {seeding ? 'Adding examples...' : 'Add 3 Example QR Codes'}
              </button>
            )}
            <button
              type="button"
              onClick={onCreateNew}
              className="h-9 px-4 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13px] font-medium cursor-pointer"
            >
              Create QR Code
            </button>
          </div>
        </div>
      ) : layout === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const typeMeta = QR_TYPE_MAP[item.type];
            const payload = getEncodedQRData(
              item.type,
              item.mode,
              item.slug,
              item.content
            );

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] hover:border-[#A1A1AA] dark:hover:border-[#52525B] transition-colors space-y-4"
              >
                {/* Top row: Thumbnail + Title/Meta */}
                <div className="flex items-start gap-4">
                  <div className="shrink-0">
                    <LiveQRCode
                      data={payload}
                      design={item.design}
                      size={74}
                      compact
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-[15px] font-semibold text-[#111111] dark:text-[#FAFAFA] truncate">
                      {item.name}
                    </h3>
                    <div className="text-[12.5px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      {typeMeta?.title || item.type}
                    </div>
                    <div className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                      {typeMeta?.subtitle || 'Custom QR code'}
                    </div>
                  </div>
                </div>

                {/* Middle metrics & Active/Paused toggle */}
                <div className="flex items-center justify-between pt-3 border-t border-[#F4F4F5] dark:border-[#1E1E24]">
                  <div className="text-[12.5px] text-[#52525B] dark:text-[#A1A1AA] tabular-nums">
                    <span className="font-mono font-semibold text-[#111111] dark:text-white">
                      {item.scans.toLocaleString()}
                    </span>{' '}
                    scans
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleActive(item.id)}
                    role="switch"
                    aria-checked={item.active}
                    className="inline-flex items-center gap-2 text-[12px] font-medium cursor-pointer"
                  >
                    <span
                      className={
                        item.active
                          ? 'text-[#16A34A]'
                          : 'text-[#71717A] dark:text-[#A1A1AA]'
                      }
                    >
                      {item.active ? 'Active' : 'Paused'}
                    </span>
                    <span
                      className={`w-8 h-[18px] rounded-full p-0.5 transition-colors flex items-center ${
                        item.active
                          ? 'bg-[#111111] dark:bg-white justify-end'
                          : 'bg-[#D4D4D8] dark:bg-[#3F3F46] justify-start'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full ${
                          item.active
                            ? 'bg-white dark:bg-[#111111]'
                            : 'bg-white dark:bg-[#A1A1AA]'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenSimulator(item)}
                    className="h-8 px-3 rounded-lg bg-[#F4F4F5] dark:bg-[#1C1C22] hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-[#111111] text-[12px] font-medium text-[#111111] dark:text-[#FAFAFA] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title="Edit QR Code"
                      aria-label="Edit QR Code"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicate(item)}
                      title="Duplicate QR Code"
                      aria-label="Duplicate QR Code"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDownload(item, 'svg')}
                      title="Download SVG"
                      aria-label="Download SVG"
                      className="h-8 px-2 rounded-lg text-[11px] font-mono font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer"
                    >
                      SVG
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDownload(item, 'png')}
                      title="Download PNG"
                      aria-label="Download PNG"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(item.id);
                          setConfirmDeleteId(null);
                        }}
                        onMouseLeave={() => setConfirmDeleteId(null)}
                        className="h-8 px-2.5 rounded-lg bg-[#DC2626] text-white text-[11.5px] font-medium cursor-pointer whitespace-nowrap"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        title="Delete QR Code"
                        aria-label="Delete QR Code"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E7EB] dark:border-[#242429] text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  <th className="py-3 pl-5 pr-3">QR Code</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3 text-right">Scans</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5] dark:divide-[#1E1E24]">
                {filteredItems.map((item) => {
                  const typeMeta = QR_TYPE_MAP[item.type];
                  const payload = getEncodedQRData(
                    item.type,
                    item.mode,
                    item.slug,
                    item.content
                  );
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAFAFA] dark:hover:bg-[#16161A] transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <LiveQRCode
                            data={payload}
                            design={item.design}
                            size={44}
                            compact
                          />
                          <span className="text-[13.5px] font-semibold text-[#111111] dark:text-white whitespace-nowrap">
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-[12.5px] font-medium text-[#18181B] dark:text-[#E4E4E7]">
                          {typeMeta?.title || item.type}
                        </div>
                        <div className="text-[11.5px] text-[#71717A] truncate max-w-[220px]">
                          {typeMeta?.subtitle}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[13px] font-semibold tabular-nums text-[#111111] dark:text-white">
                        {item.scans.toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => onToggleActive(item.id)}
                          className={`text-[12.5px] font-medium cursor-pointer ${
                            item.active
                              ? 'text-[#16A34A]'
                              : 'text-[#71717A] dark:text-[#A1A1AA]'
                          }`}
                        >
                          {item.active ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="py-3 pl-3 pr-5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onOpenSimulator(item)}
                            className="h-7 px-2.5 rounded-lg bg-[#F4F4F5] dark:bg-[#1E1E24] text-[12px] font-medium text-[#111111] dark:text-white hover:bg-[#111111] hover:text-white dark:hover:bg-white dark:hover:text-[#111111] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicate(item)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDownload(item, 'png')}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                            title="Download PNG"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item.id)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#DC2626] cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
