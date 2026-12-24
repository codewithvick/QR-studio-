import { useMemo, useState } from 'react';
import {
  Cloud,
  Copy,
  Download,
  Eye,
  FolderOpen,
  LayoutGrid,
  List,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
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
  onClose?: () => void;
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
  onClose,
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
    <div className="w-full">
      {/* Physical Folder Top Tab Row */}
      <div className="flex items-end justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3.5 sm:px-5 h-10 sm:h-11 rounded-t-[18px] sm:rounded-t-[20px] bg-white dark:bg-[#121215] border border-b-0 border-zinc-200 dark:border-white/[0.1] relative z-10 -mb-px min-w-0">
          <FolderOpen className="w-4 h-4 text-zinc-900 dark:text-white shrink-0" />
          <span className="text-[13px] sm:text-[13.5px] font-bold text-zinc-900 dark:text-white whitespace-nowrap">
            My QR Folder
          </span>
          {isSignedIn && (
            <span className="font-mono text-[11.5px] font-semibold text-zinc-500 dark:text-zinc-400 tabular-nums">
              {stats.total}
            </span>
          )}
        </div>

        {/* Right top controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 pb-1.5 sm:pb-2 pr-0.5 sm:pr-1 shrink-0">
          {isSignedIn && (
            <button
              type="button"
              onClick={onCreateNew}
              className="h-8.5 sm:h-9 px-3 sm:px-3.5 rounded-full bg-[#111113] dark:bg-white hover:opacity-90 text-white dark:text-[#09090B] text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New QR
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close My QR Folder"
              className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-[#1c1c21] hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Folder Body Surface */}
      <div className="rounded-[22px] sm:rounded-[26px] rounded-tl-none bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] shadow-[0_24px_64px_rgba(0,0,0,0.12)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.75)] p-3.5 sm:p-6 space-y-4 sm:space-y-5">
        {!isSignedIn ? (
          <div className="py-14 px-6 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.09] text-zinc-900 dark:text-white flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[19px] font-bold text-zinc-900 dark:text-white tracking-[-0.02em]">
                Sign in to open your QR folder
              </h2>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
                Every QR code you download is automatically saved and synced to your free account.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="h-10 px-5 rounded-full bg-[#111113] dark:bg-white hover:opacity-90 text-white dark:text-[#09090B] text-[13.5px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
              >
                <Cloud className="w-4 h-4" />
                Sign In with Google
              </button>
              <button
                type="button"
                onClick={onCreateNew}
                className="h-10 px-4 rounded-full border border-zinc-200 dark:border-white/[0.12] text-zinc-700 dark:text-zinc-300 text-[13px] font-medium hover:bg-zinc-50 dark:hover:bg-white/[0.06] dark:hover:text-white transition-colors cursor-pointer"
              >
                Back to Generator
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Folder Interior Header + Search + Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-white/[0.07]">
              <div className="flex items-center gap-1 p-1 rounded-full bg-zinc-100 dark:bg-[#09090B] border border-zinc-200/70 dark:border-white/[0.07] self-start max-w-full overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'all', label: `All (${stats.total})` },
                    { id: 'active', label: `Active (${stats.activeCount})` },
                    { id: 'paused', label: 'Paused' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`h-8 px-3.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      filter === tab.id
                        ? 'bg-white dark:bg-[#1e1e24] text-zinc-900 dark:text-white shadow-2xs'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-56">
                  <Search className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search folder..."
                    aria-label="Search saved QR codes"
                    className="w-full h-9 pl-8.5 pr-3 text-[12.5px] rounded-full bg-zinc-100/80 dark:bg-[#09090B] border border-zinc-200/80 dark:border-white/[0.09] text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 dark:focus:border-white/40"
                  />
                </div>

                <div className="flex items-center p-0.5 rounded-full bg-zinc-100 dark:bg-[#09090B] border border-zinc-200/80 dark:border-white/[0.09]">
                  <button
                    type="button"
                    onClick={() => setLayout('grid')}
                    aria-label="Grid view"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      layout === 'grid'
                        ? 'bg-white dark:bg-[#1e1e24] text-zinc-900 dark:text-white shadow-2xs'
                        : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayout('list')}
                    aria-label="List view"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      layout === 'list'
                        ? 'bg-white dark:bg-[#1e1e24] text-zinc-900 dark:text-white shadow-2xs'
                        : 'text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Loading Skeleton */}
            {isLoadingCloud ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-zinc-50 dark:bg-[#17171B] border border-zinc-200/75 dark:border-white/[0.07] space-y-4 animate-pulse"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-[68px] h-[68px] rounded-xl bg-zinc-200/70 dark:bg-white/[0.06] shrink-0" />
                      <div className="flex-1 space-y-2 pt-1">
                        <div className="h-4 w-3/4 rounded bg-zinc-200/70 dark:bg-white/[0.06]" />
                        <div className="h-3 w-1/2 rounded bg-zinc-200/70 dark:bg-white/[0.06]" />
                      </div>
                    </div>
                    <div className="h-8 rounded-xl bg-zinc-200/70 dark:bg-white/[0.06]" />
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-12 px-6 text-center rounded-2xl bg-zinc-50 dark:bg-[#09090B]/60 border border-dashed border-zinc-200 dark:border-white/[0.1]">
                <h2 className="text-[15.5px] font-semibold text-zinc-900 dark:text-white">
                  {items.length === 0
                    ? 'Your QR folder is empty'
                    : 'No matching QR codes'}
                </h2>
                <p className="mt-1.5 text-[13px] text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                  {items.length === 0
                    ? 'Paste any link, generate your QR code, and hit Download — it saves straight into this folder.'
                    : 'Try another search word or switch back to All.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setFilter('all');
                      }}
                      className="h-9 px-4 rounded-full border border-zinc-200 dark:border-white/[0.12] text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      Show all
                    </button>
                  )}
                  {items.length === 0 && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedSamples}
                      className="h-9 px-4 rounded-full border border-zinc-200 dark:border-white/[0.12] bg-white dark:bg-[#17171B] text-[12.5px] font-medium text-zinc-700 dark:text-zinc-300 inline-flex items-center gap-1.5 hover:bg-zinc-50 dark:hover:bg-[#1f1f25] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {seeding ? 'Adding...' : 'Add 3 Examples'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="h-9 px-4 rounded-full bg-[#111113] dark:bg-white hover:opacity-90 text-white dark:text-[#09090B] text-[12.5px] font-semibold cursor-pointer"
                  >
                    Create QR Code
                  </button>
                </div>
              </div>
            ) : layout === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      className="overflow-hidden flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-zinc-50/75 dark:bg-[#17171B] border border-zinc-200/80 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/25 transition-colors space-y-3.5"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="shrink-0">
                          <LiveQRCode
                            data={payload}
                            design={item.design}
                            size={68}
                            compact
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
                          <h3 className="text-[14.5px] font-semibold text-zinc-900 dark:text-white truncate">
                            {item.name}
                          </h3>
                          <div className="text-[12px] font-medium text-zinc-600 dark:text-zinc-300">
                            {typeMeta?.title || item.type}
                          </div>
                          <div className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                            {payload}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-zinc-200/70 dark:border-white/[0.07]">
                        <span className="text-[12px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                          <strong className="font-mono font-semibold text-zinc-900 dark:text-white">
                            {item.scans.toLocaleString()}
                          </strong>{' '}
                          scans
                        </span>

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
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-zinc-400 dark:text-zinc-500'
                            }
                          >
                            {item.active ? 'Active' : 'Paused'}
                          </span>
                          <span
                            className={`w-8 h-[18px] rounded-full p-0.5 transition-colors flex items-center ${
                              item.active
                                ? 'bg-[#111113] dark:bg-white justify-end'
                                : 'bg-zinc-300 dark:bg-white/15 justify-start'
                            }`}
                          >
                            <span className="w-3.5 h-3.5 rounded-full bg-white dark:bg-[#09090B]" />
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenSimulator(item)}
                            className="h-8 px-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.09] hover:bg-[#111113] dark:hover:bg-white hover:text-white dark:hover:text-[#09090B] hover:border-transparent text-[12px] font-medium text-zinc-800 dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="h-8 px-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.09] hover:border-zinc-900 dark:hover:border-white/40 text-[12px] font-medium text-zinc-800 dark:text-white inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onDuplicate(item)}
                            title="Duplicate"
                            aria-label="Duplicate QR Code"
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDownload(item, 'svg')}
                            title="Download SVG"
                            aria-label="Download SVG"
                            className="h-8 px-2 rounded-xl text-[11px] font-mono font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            SVG
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDownload(item, 'png')}
                            title="Download PNG"
                            aria-label="Download PNG"
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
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
                              className="h-8 px-2.5 rounded-xl bg-red-600 text-white text-[11.5px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Delete QR Code"
                              aria-label="Delete QR Code"
                              className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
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
              <div className="rounded-2xl bg-zinc-50/75 dark:bg-[#17171B] border border-zinc-200/80 dark:border-white/[0.08] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200/70 dark:border-white/[0.07] text-[12px] font-semibold text-zinc-500 dark:text-zinc-400">
                        <th className="py-3 pl-4 pr-3">QR Code</th>
                        <th className="py-3 px-3">Type</th>
                        <th className="py-3 px-3 text-right">Scans</th>
                        <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70 dark:divide-white/[0.07]">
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
                            className="hover:bg-white/70 dark:hover:bg-white/[0.04] transition-colors"
                          >
                            <td className="py-2.5 pl-4 pr-3">
                              <div className="flex items-center gap-3">
                                <LiveQRCode
                                  data={payload}
                                  design={item.design}
                                  size={40}
                                  compact
                                />
                                <span className="text-[13px] font-semibold text-zinc-900 dark:text-white whitespace-nowrap max-w-[180px] truncate">
                                  {item.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-[12px] font-medium text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                              {typeMeta?.title || item.type}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[12.5px] font-semibold tabular-nums text-zinc-900 dark:text-white">
                              {item.scans.toLocaleString()}
                            </td>
                            <td className="py-2.5 pl-3 pr-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEdit(item)}
                                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                                  title="Edit"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRequestDownload(item, 'png')}
                                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                                  title="Download PNG"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDelete(item.id)}
                                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-zinc-400 dark:text-zinc-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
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
          </>
        )}
      </div>
    </div>
  );
}
