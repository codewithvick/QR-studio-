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
      {/* Physical Folder Top Tab Row (Notched Folder Ear + Integrated Tabs) */}
      <div className="flex items-end justify-between gap-2">
        <div className="inline-flex items-center gap-2.5 px-5 h-11 rounded-t-[20px] bg-white dark:bg-[#12131a] border border-b-0 border-[#BAE6FD] dark:border-white/[0.08] relative z-10 -mb-px shadow-[0_-4px_16px_rgba(2,132,199,0.06)] dark:shadow-none">
          <FolderOpen className="w-4 h-4 text-[#0284C7] dark:text-[#8f66ff] shrink-0" />
          <span className="text-[13.5px] font-bold text-[#0C2D48] dark:text-white whitespace-nowrap">
            My QR Folder
          </span>
          {isSignedIn && (
            <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] dark:bg-[#7c4dff]/18 text-[#0369A1] dark:text-[#c4b5fd] font-mono text-[11px] font-semibold tabular-nums">
              {stats.total}
            </span>
          )}
        </div>

        {/* Right top controls tucked cleanly above the folder body */}
        <div className="flex items-center gap-2 pb-2 pr-1">
          {isSignedIn && (
            <button
              type="button"
              onClick={onCreateNew}
              className="iris-primary-btn h-9 px-3.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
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
              className="w-9 h-9 rounded-full bg-white/90 dark:bg-[#12131a] border border-[#BAE6FD] dark:border-white/[0.08] text-[#0369A1] dark:text-[#c8c8d4] hover:bg-white dark:hover:bg-[#1b1c26] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Folder Body Surface */}
      <div className="rounded-[26px] rounded-tl-none bg-white dark:bg-[#12131a] border border-[#BAE6FD] dark:border-white/[0.08] shadow-[0_24px_64px_rgba(2,132,199,0.16)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.65)] p-5 sm:p-6 space-y-5">
        {!isSignedIn ? (
          /* Signed-Out Gate (never exposes guest/fake items when signed out) */
          <div className="py-14 px-6 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#E0F2FE] dark:bg-[#7c4dff]/15 border border-transparent dark:border-[#8f66ff]/25 text-[#0284C7] dark:text-[#8f66ff] flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[19px] font-bold text-[#0C2D48] dark:text-white tracking-[-0.02em]">
                Sign in to open your QR folder
              </h2>
              <p className="text-[13.5px] text-[#5B87A8] dark:text-[#A3A3B2] max-w-sm mx-auto leading-relaxed">
                Every QR code you download is automatically saved and synced to your free account.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="iris-primary-btn h-10 px-5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 transition-all cursor-pointer"
              >
                <Cloud className="w-4 h-4" />
                Sign In with Google
              </button>
              <button
                type="button"
                onClick={onCreateNew}
                className="h-10 px-4 rounded-full border border-[#BAE6FD] dark:border-white/[0.1] text-[#0369A1] dark:text-[#c8c8d4] text-[13px] font-medium hover:bg-[#F0F9FF] dark:hover:bg-white/[0.06] dark:hover:text-white transition-colors cursor-pointer"
              >
                Back to Generator
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Folder Interior Header + Search + Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E0F2FE] dark:border-white/[0.06]">
              <div className="flex items-center gap-1 p-1 rounded-full bg-[#F0F9FF] dark:bg-[#0b0b11] border border-transparent dark:border-white/[0.06] self-start">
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
                        ? 'bg-white dark:bg-[#1e1f2c] text-[#0C2D48] dark:text-white shadow-2xs'
                        : 'text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#7AA3C2] dark:text-[#A3A3B2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search folder..."
                    aria-label="Search saved QR codes"
                    className="w-full h-9 pl-8.5 pr-3 text-[12.5px] rounded-full bg-[#F0F9FF] dark:bg-[#0b0b11] border border-[#BAE6FD]/80 dark:border-white/[0.08] text-[#0C2D48] dark:text-white placeholder:text-[#7AA3C2] dark:placeholder:text-[#A3A3B2] focus:outline-none focus:border-[#0284C7] dark:focus:border-[#8f66ff]"
                  />
                </div>

                <div className="flex items-center p-0.5 rounded-full bg-[#F0F9FF] dark:bg-[#0b0b11] border border-[#BAE6FD]/80 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setLayout('grid')}
                    aria-label="Grid view"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      layout === 'grid'
                        ? 'bg-white dark:bg-[#1e1f2c] text-[#0284C7] dark:text-white shadow-2xs'
                        : 'text-[#7AA3C2] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white'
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
                        ? 'bg-white dark:bg-[#1e1f2c] text-[#0284C7] dark:text-white shadow-2xs'
                        : 'text-[#7AA3C2] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white'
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
                    className="p-4 rounded-2xl bg-[#F8FDFF] dark:bg-[#171822] border border-[#E0F2FE] dark:border-white/[0.07] space-y-4 animate-pulse"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-[68px] h-[68px] rounded-xl bg-[#E0F2FE] dark:bg-white/[0.06] shrink-0" />
                      <div className="flex-1 space-y-2 pt-1">
                        <div className="h-4 w-3/4 rounded bg-[#E0F2FE] dark:bg-white/[0.06]" />
                        <div className="h-3 w-1/2 rounded bg-[#E0F2FE] dark:bg-white/[0.06]" />
                      </div>
                    </div>
                    <div className="h-8 rounded-xl bg-[#E0F2FE] dark:bg-white/[0.06]" />
                  </div>
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-12 px-6 text-center rounded-2xl bg-[#F8FDFF] dark:bg-[#0b0b11]/60 border border-dashed border-[#BAE6FD] dark:border-white/[0.1]">
                <h2 className="text-[15.5px] font-semibold text-[#0C2D48] dark:text-white">
                  {items.length === 0
                    ? 'Your QR folder is empty'
                    : 'No matching QR codes'}
                </h2>
                <p className="mt-1.5 text-[13px] text-[#5B87A8] dark:text-[#A3A3B2] max-w-md mx-auto">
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
                      className="h-9 px-4 rounded-full border border-[#BAE6FD] dark:border-white/[0.1] text-[12.5px] font-medium text-[#0369A1] dark:text-[#c8c8d4] cursor-pointer"
                    >
                      Show all
                    </button>
                  )}
                  {items.length === 0 && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedSamples}
                      className="h-9 px-4 rounded-full border border-[#BAE6FD] dark:border-white/[0.1] bg-white dark:bg-[#171822] text-[12.5px] font-medium text-[#0369A1] dark:text-[#c8c8d4] inline-flex items-center gap-1.5 hover:bg-[#F0F9FF] dark:hover:bg-[#1e1f2c] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {seeding ? 'Adding...' : 'Add 3 Examples'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="iris-primary-btn h-9 px-4 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[12.5px] font-semibold cursor-pointer"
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
                      className="overflow-hidden flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-[#F8FDFF] dark:bg-[#171822] border border-[#E0F2FE] dark:border-white/[0.07] hover:border-[#7DD3FC] dark:hover:border-[#8f66ff]/50 transition-colors space-y-3.5"
                    >
                      {/* Top row: Thumbnail + Title/Meta */}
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
                          <h3 className="text-[14.5px] font-semibold text-[#0C2D48] dark:text-white truncate">
                            {item.name}
                          </h3>
                          <div className="text-[12px] font-medium text-[#0284C7] dark:text-[#8f66ff]">
                            {typeMeta?.title || item.type}
                          </div>
                          <div className="text-[11.5px] text-[#5B87A8] dark:text-[#A3A3B2] truncate">
                            {payload}
                          </div>
                        </div>
                      </div>

                      {/* Middle status bar */}
                      <div className="flex items-center justify-between pt-2.5 border-t border-[#E0F2FE] dark:border-white/[0.06]">
                        <span className="text-[12px] text-[#5B87A8] dark:text-[#A3A3B2] tabular-nums">
                          <strong className="font-mono font-semibold text-[#0C2D48] dark:text-white">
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
                                ? 'text-[#16A34A] dark:text-[#4ADE80]'
                                : 'text-[#7AA3C2] dark:text-[#A3A3B2]'
                            }
                          >
                            {item.active ? 'Active' : 'Paused'}
                          </span>
                          <span
                            className={`w-8 h-[18px] rounded-full p-0.5 transition-colors flex items-center ${
                              item.active
                                ? 'bg-[#0284C7] dark:bg-[#7c4dff] justify-end'
                                : 'bg-[#CBD5E1] dark:bg-white/15 justify-start'
                            }`}
                          >
                            <span className="w-3.5 h-3.5 rounded-full bg-white" />
                          </span>
                        </button>
                      </div>

                      {/* Clean Action Bar (Zero overflow!) */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenSimulator(item)}
                            className="h-8 px-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-[#BAE6FD] dark:border-white/[0.08] hover:bg-[#0284C7] dark:hover:bg-[#7c4dff] hover:text-white hover:border-[#0284C7] dark:hover:border-transparent text-[12px] font-medium text-[#0C2D48] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="h-8 px-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-[#BAE6FD] dark:border-white/[0.08] hover:border-[#0284C7] dark:hover:border-[#8f66ff] text-[12px] font-medium text-[#0C2D48] dark:text-white inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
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
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDownload(item, 'svg')}
                            title="Download SVG"
                            aria-label="Download SVG"
                            className="h-8 px-2 rounded-xl text-[11px] font-mono font-semibold text-[#0369A1] dark:text-[#c8c8d4] hover:bg-white dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            SVG
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDownload(item, 'png')}
                            title="Download PNG"
                            aria-label="Download PNG"
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-[#0369A1] dark:text-[#c8c8d4] hover:bg-white dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors cursor-pointer"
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
                              className="h-8 px-2.5 rounded-xl bg-[#DC2626] text-white text-[11.5px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Delete
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Delete QR Code"
                              aria-label="Delete QR Code"
                              className="w-8 h-8 rounded-xl flex items-center justify-center text-[#7AA3C2] dark:text-[#A3A3B2] hover:text-[#DC2626] dark:hover:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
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
              <div className="rounded-2xl bg-[#F8FDFF] dark:bg-[#171822] border border-[#E0F2FE] dark:border-white/[0.07] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E0F2FE] dark:border-white/[0.06] text-[12px] font-semibold text-[#5B87A8] dark:text-[#A3A3B2]">
                        <th className="py-3 pl-4 pr-3">QR Code</th>
                        <th className="py-3 px-3">Type</th>
                        <th className="py-3 px-3 text-right">Scans</th>
                        <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E0F2FE] dark:divide-white/[0.06]">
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
                                <span className="text-[13px] font-semibold text-[#0C2D48] dark:text-white whitespace-nowrap max-w-[180px] truncate">
                                  {item.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-[12px] font-medium text-[#0369A1] dark:text-[#8f66ff] whitespace-nowrap">
                              {typeMeta?.title || item.type}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-[12.5px] font-semibold tabular-nums text-[#0C2D48] dark:text-white">
                              {item.scans.toLocaleString()}
                            </td>
                            <td className="py-2.5 pl-3 pr-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEdit(item)}
                                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white cursor-pointer"
                                  title="Edit"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRequestDownload(item, 'png')}
                                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-[#0369A1] dark:text-[#c8c8d4] dark:hover:text-white cursor-pointer"
                                  title="Download PNG"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDelete(item.id)}
                                  className="w-7.5 h-7.5 rounded-lg flex items-center justify-center text-[#7AA3C2] dark:text-[#A3A3B2] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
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
