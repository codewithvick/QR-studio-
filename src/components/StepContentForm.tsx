import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { QR_TYPE_MAP } from '../data/qrCatalog';
import { QRContentData, QRTypeId } from '../types/qr';
import { getMonogramInitials } from '../utils/qrPayload';
import { QRTypeIcon } from './QRTypeIcon';
import { CountryCodeSelect } from './CountryCodeSelect';

interface StepContentFormProps {
  qrName: string;
  onChangeQrName: (name: string) => void;
  type: QRTypeId;
  content: QRContentData;
  onChangeContent: (patch: Partial<QRContentData>) => void;
  onApplyLogoToQR?: (logoDataUrl: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const ACCENT_SWATCHES = [
  '#111111',
  '#1E3A8A',
  '#065F46',
  '#9A3412',
  '#5B21B6',
  '#BE123C',
  '#0F766E',
];

const inputClass =
  'w-full h-9 px-3 text-[13px] rounded-xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] text-[#111111] dark:text-[#FAFAFA] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors';

const textareaClass =
  'w-full px-3 py-2 text-[13px] rounded-xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] text-[#111111] dark:text-[#FAFAFA] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors resize-y min-h-[72px]';

const labelClass =
  'block text-[12px] font-medium text-[#3F3F46] dark:text-[#D4D4D8] mb-1.5';

function compressImageToDataUrl(file: File, maxDim = 180): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function getDisplayHost(url: string): string {
  try {
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const u = new URL(normalized);
    return `${u.hostname.replace(/^www\./, '')}${u.pathname === '/' ? '' : u.pathname}`;
  } catch {
    return url || 'No URL set';
  }
}

export function StepContentForm({
  qrName,
  onChangeQrName,
  type,
  content,
  onChangeContent,
  onApplyLogoToQR,
  onBack,
  onNext,
}: StepContentFormProps) {
  const [showWifiPass, setShowWifiPass] = useState(false);
  const [appliedBrandLogo, setAppliedBrandLogo] = useState(false);

  // Links manager expand/collapse & drag-and-drop state
  const [expandedLinkIds, setExpandedLinkIds] = useState<Record<string, boolean>>(() => {
    const firstId = content.linksItems[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const typeMeta = QR_TYPE_MAP[type];

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 180);
      onChangeContent({
        linksAvatarMode: 'image',
        linksAvatarDataUrl: dataUrl,
      });
    } catch {
      // ignore invalid image
    }
    e.target.value = '';
  };

  const handleBrandLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('read failed'));
        reader.onload = () => {
          const raw = String(reader.result || '');
          if (file.type === 'image/svg+xml' && raw.length <= 95_000) {
            resolve(raw);
            return;
          }
          const img = new Image();
          img.onerror = () => resolve(raw);
          img.onload = () => {
            const maxDim = 220;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(raw);
              return;
            }
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const png = canvas.toDataURL('image/png');
            resolve(png.length <= 95_000 ? png : canvas.toDataURL('image/webp', 0.85));
          };
          img.src = raw;
        };
        reader.readAsDataURL(file);
      });
      onChangeContent({ brandLogoDataUrl: dataUrl });
      setAppliedBrandLogo(false);
    } catch {
      // ignore
    }
    e.target.value = '';
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'pdf' | 'mp3' | 'images'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (target === 'pdf') {
      const f = files[0];
      const sizeMb = (f.size / (1024 * 1024)).toFixed(2);
      onChangeContent({
        pdfFileName: f.name,
        pdfFileSize: `${sizeMb} MB · Local upload`,
        pdfTitle: content.pdfTitle || f.name.replace(/\.pdf$/i, ''),
      });
    } else if (target === 'mp3') {
      const f = files[0];
      onChangeContent({
        mp3FileName: f.name,
        mp3Title: content.mp3Title || f.name.replace(/\.(mp3|wav|m4a)$/i, ''),
      });
    } else if (target === 'images') {
      Array.from(files)
        .slice(0, 6)
        .forEach(async (file) => {
          try {
            const compressed = await compressImageToDataUrl(file, 480);
            onChangeContent({
              imagesItems: [
                ...content.imagesItems,
                {
                  id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  caption: file.name.replace(/\.[^.]+$/, ''),
                  dataUrl: compressed,
                },
              ],
            });
          } catch {
            // ignore
          }
        });
    }
    e.target.value = '';
  };

  const toggleLinkExpanded = (id: string) => {
    setExpandedLinkIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const moveLinkItem = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      toIndex < 0 ||
      toIndex >= content.linksItems.length
    ) {
      return;
    }
    const next = [...content.linksItems];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChangeContent({ linksItems: next });
  };

  const handleAddLink = () => {
    const newId = `lnk-${Date.now()}`;
    onChangeContent({
      linksItems: [
        ...content.linksItems,
        {
          id: newId,
          label: 'New Link',
          url: 'https://yourdomain.com',
          subtitle: '',
        },
      ],
    });
    setExpandedLinkIds((prev) => ({ ...prev, [newId]: true }));
  };

  const renderAccentPicker = () => (
    <div>
      <label className={labelClass}>Mobile Card Accent Color</label>
      <div className="flex items-center flex-wrap gap-2">
        {ACCENT_SWATCHES.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChangeContent({ accentColor: hex })}
            aria-label={`Select accent color ${hex}`}
            className={`w-6 h-6 rounded-full border transition-transform duration-150 cursor-pointer ${
              content.accentColor.toLowerCase() === hex.toLowerCase()
                ? 'scale-110 ring-2 ring-offset-2 ring-[#111111] dark:ring-white dark:ring-offset-[#121215] border-transparent'
                : 'border-black/15 dark:border-white/20 hover:scale-105'
            }`}
            style={{ backgroundColor: hex }}
          />
        ))}
        <label className="inline-flex items-center gap-1.5 h-7 px-2 rounded-lg border border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA] dark:bg-[#18181C] cursor-pointer text-[11.5px] font-mono text-[#52525B] dark:text-[#A1A1AA]">
          <input
            type="color"
            value={content.accentColor}
            onChange={(e) => onChangeContent({ accentColor: e.target.value })}
            className="w-3.5 h-3.5 rounded cursor-pointer border-0 bg-transparent p-0"
          />
          {content.accentColor.toUpperCase()}
        </label>
      </div>
    </div>
  );

  const renderLinksEditor = () => {
    const initials = getMonogramInitials(content.linksTitle);
    const hasUploadedAvatar = Boolean(content.linksAvatarDataUrl);

    return (
      <div className="space-y-4">
        {/* Profile & Avatar Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[13.5px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
              Profile
            </h2>
            <span className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA]">
              Displayed at top of your Link-in-Bio page
            </span>
          </div>

          {/* Avatar Control Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#16161A] border border-[#E5E7EB] dark:border-[#242429]">
            <div className="flex items-center gap-3 min-w-0">
              {content.linksAvatarMode === 'image' && content.linksAvatarDataUrl ? (
                <img
                  src={content.linksAvatarDataUrl}
                  alt="Profile avatar"
                  className="w-11 h-11 rounded-2xl object-cover border border-[#E5E7EB] dark:border-[#27272D] shrink-0"
                />
              ) : (
                <div
                  className="w-11 h-11 rounded-2xl text-white flex items-center justify-center text-[14px] font-semibold tracking-tight shrink-0 transition-colors"
                  style={{ backgroundColor: content.accentColor || '#111111' }}
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium text-[#111111] dark:text-[#FAFAFA]">
                  Profile Avatar
                </div>
                <div className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                  {content.linksAvatarMode === 'image' && hasUploadedAvatar
                    ? 'Custom photo active'
                    : `Monochrome monogram (${initials})`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#EFEFF2] dark:bg-[#1F1F26]">
                <button
                  type="button"
                  onClick={() => onChangeContent({ linksAvatarMode: 'monogram' })}
                  className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                    content.linksAvatarMode === 'monogram'
                      ? 'bg-white dark:bg-[#2C2C35] text-[#111111] dark:text-white shadow-xs'
                      : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  Monogram
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (hasUploadedAvatar) {
                      onChangeContent({ linksAvatarMode: 'image' });
                    }
                  }}
                  disabled={!hasUploadedAvatar}
                  className={`h-7 px-2.5 rounded-md text-[11.5px] font-medium transition-all whitespace-nowrap ${
                    content.linksAvatarMode === 'image' && hasUploadedAvatar
                      ? 'bg-white dark:bg-[#2C2C35] text-[#111111] dark:text-white shadow-xs cursor-pointer'
                      : hasUploadedAvatar
                        ? 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-pointer'
                        : 'text-[#A1A1AA] dark:text-[#52525B] cursor-not-allowed'
                  }`}
                >
                  Photo
                </button>
              </div>

              <label className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#27272D] bg-white dark:bg-[#121215] hover:border-[#111111] dark:hover:border-white text-[12px] font-medium text-[#111111] dark:text-white transition-colors cursor-pointer whitespace-nowrap">
                <ImagePlus className="w-3.5 h-3.5" />
                {hasUploadedAvatar ? 'Replace' : 'Upload'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>

              {hasUploadedAvatar && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeContent({
                      linksAvatarMode: 'monogram',
                      linksAvatarDataUrl: null,
                    })
                  }
                  aria-label="Remove uploaded avatar"
                  title="Remove uploaded photo"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Compact Profile Title + Handle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Profile Title</label>
              <input
                type="text"
                value={content.linksTitle}
                onChange={(e) => onChangeContent({ linksTitle: e.target.value })}
                placeholder="Northline Studio"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Handle</label>
              <input
                type="text"
                value={content.linksHandle}
                onChange={(e) => onChangeContent({ linksHandle: e.target.value })}
                placeholder="@northlinestudio"
                className={inputClass}
              />
            </div>
          </div>

          {/* Subtitle / Bio */}
          <div>
            <label className={labelClass}>Subtitle / Bio</label>
            <textarea
              rows={2}
              value={content.linksSubtitle}
              onChange={(e) => onChangeContent({ linksSubtitle: e.target.value })}
              placeholder="Short bio shown under your title..."
              className="w-full px-3 py-2 text-[13px] rounded-xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] text-[#111111] dark:text-[#FAFAFA] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors resize-none"
            />
          </div>

          {renderAccentPicker()}
        </div>

        {/* Interactive Reorderable Links Manager */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[13.5px] font-semibold text-[#111111] dark:text-[#FAFAFA]">
                Links
              </h2>
              <span className="text-[12px] font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                {content.linksItems.length}
              </span>
            </div>
            <span className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA]">
              Drag handle or arrows to reorder
            </span>
          </div>

          <div className="space-y-2">
            {content.linksItems.map((item, idx) => {
              const isExpanded = Boolean(expandedLinkIds[item.id]);
              const isDragging = draggedIndex === idx;
              const isDropTarget = dragOverIndex === idx && draggedIndex !== idx;

              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDraggedIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverIndex !== idx) setDragOverIndex(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) setDragOverIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedIndex !== null) {
                      moveLinkItem(draggedIndex, idx);
                    }
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`rounded-xl border transition-all duration-150 ${
                    isDropTarget
                      ? 'border-[#111111] dark:border-white ring-1 ring-[#111111] dark:ring-white bg-[#FAFAFA] dark:bg-[#18181E]'
                      : 'border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA]/60 dark:bg-[#16161A]'
                  } ${isDragging ? 'opacity-50 scale-[0.99]' : 'opacity-100'}`}
                >
                  {/* Compact Card Header */}
                  <div className="flex items-center gap-2 px-2.5 py-2">
                    <button
                      type="button"
                      aria-label="Drag to reorder link"
                      title="Drag to reorder"
                      className="p-1 text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white cursor-grab active:cursor-grabbing shrink-0"
                    >
                      <GripVertical className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLinkExpanded(item.id)}
                      className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer py-0.5"
                    >
                      <span className="text-[11px] font-mono tabular-nums text-[#A1A1AA] w-4 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-medium text-[#111111] dark:text-[#FAFAFA] truncate">
                          {item.label || 'Untitled link'}
                        </div>
                        {!isExpanded && (
                          <div className="text-[11px] font-mono text-[#71717A] dark:text-[#A1A1AA] truncate">
                            {getDisplayHost(item.url)}
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveLinkItem(idx, idx - 1)}
                        aria-label="Move link up"
                        title="Move up"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-[#22222A] disabled:opacity-30 transition-colors cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === content.linksItems.length - 1}
                        onClick={() => moveLinkItem(idx, idx + 1)}
                        aria-label="Move link down"
                        title="Move down"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-[#22222A] disabled:opacity-30 transition-colors cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLinkExpanded(item.id)}
                        aria-label={isExpanded ? 'Collapse link' : 'Expand link'}
                        aria-expanded={isExpanded}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-[#22222A] transition-colors cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180' : 'rotate-0'
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeContent({
                            linksItems: content.linksItems.filter(
                              (l) => l.id !== item.id
                            ),
                          })
                        }
                        aria-label="Delete link"
                        title="Delete link"
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Collapsible Form Body */}
                  {isExpanded && (
                    <div className="px-3.5 pb-3.5 pt-2 border-t border-[#E5E7EB]/80 dark:border-[#242429] space-y-2.5 amicro-dropdown-in">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                            Title
                          </label>
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => {
                              const next = content.linksItems.map((l) =>
                                l.id === item.id ? { ...l, label: e.target.value } : l
                              );
                              onChangeContent({ linksItems: next });
                            }}
                            placeholder="Explore Selected Works"
                            className="w-full h-8 px-2.5 text-[12.5px] rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                            Subtitle <span className="font-normal opacity-70">(optional)</span>
                          </label>
                          <input
                            type="text"
                            value={item.subtitle || ''}
                            onChange={(e) => {
                              const next = content.linksItems.map((l) =>
                                l.id === item.id
                                  ? { ...l, subtitle: e.target.value }
                                  : l
                              );
                              onChangeContent({ linksItems: next });
                            }}
                            placeholder="Short description"
                            className="w-full h-8 px-2.5 text-[12.5px] rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA] mb-1">
                          Destination URL
                        </label>
                        <input
                          type="url"
                          value={item.url}
                          onChange={(e) => {
                            const next = content.linksItems.map((l) =>
                              l.id === item.id ? { ...l, url: e.target.value } : l
                            );
                            onChangeContent({ linksItems: next });
                          }}
                          placeholder="https://yourdomain.com/work"
                          className="w-full h-8 px-2.5 text-[12px] font-mono rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#3F3F46] dark:text-[#D4D4D8] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Full-width dashed + Add Link button */}
          <button
            type="button"
            onClick={handleAddLink}
            className="w-full h-10 rounded-xl border border-dashed border-[#D4D4D8] dark:border-[#3F3F46] bg-[#FAFAFA]/50 dark:bg-[#16161A]/50 hover:border-[#111111] dark:hover:border-white hover:bg-white dark:hover:bg-[#18181E] text-[13px] font-medium text-[#3F3F46] dark:text-[#D4D4D8] hover:text-[#111111] dark:hover:text-white inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.995] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Link
          </button>
        </div>
      </div>
    );
  };

  const renderOtherTypeFields = () => {
    switch (type) {
      case 'website':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Destination URL</label>
              <input
                type="url"
                value={content.websiteUrl}
                onChange={(e) => onChangeContent({ websiteUrl: e.target.value })}
                placeholder="https://yourdomain.com"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Page Title (for preview)</label>
              <input
                type="text"
                value={content.websiteTitle}
                onChange={(e) => onChangeContent({ websiteTitle: e.target.value })}
                placeholder="Northline — Digital Product Studio"
                className={inputClass}
              />
            </div>
          </div>
        );

      case 'wifi':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>WiFi Network Name</label>
              <input
                type="text"
                value={content.wifiSsid}
                onChange={(e) => onChangeContent({ wifiSsid: e.target.value })}
                placeholder="Cafe-Guest-WiFi"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Security Type</label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#18181C]">
                  {(['WPA', 'WEP', 'nopass'] as const).map((enc) => (
                    <button
                      key={enc}
                      type="button"
                      onClick={() => onChangeContent({ wifiEncryption: enc })}
                      className={`h-7 text-[12px] font-medium rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        content.wifiEncryption === enc
                          ? 'bg-white dark:bg-[#27272D] text-[#111111] dark:text-white shadow-xs'
                          : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
                      }`}
                    >
                      {enc === 'WPA' ? 'WPA/WPA2' : enc === 'WEP' ? 'WEP' : 'None'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelClass}>WiFi Password</label>
                <div className="relative">
                  <input
                    type={showWifiPass ? 'text' : 'password'}
                    disabled={content.wifiEncryption === 'nopass'}
                    value={content.wifiEncryption === 'nopass' ? '' : content.wifiPassword}
                    onChange={(e) => onChangeContent({ wifiPassword: e.target.value })}
                    placeholder={
                      content.wifiEncryption === 'nopass'
                        ? 'Open network (no password)'
                        : 'Enter WiFi password'
                    }
                    className={`${inputClass} pr-10 disabled:opacity-50`}
                  />
                  {content.wifiEncryption !== 'nopass' && (
                    <button
                      type="button"
                      onClick={() => setShowWifiPass((s) => !s)}
                      aria-label={showWifiPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-[#111111] dark:hover:text-white cursor-pointer"
                    >
                      {showWifiPass ? (
                        <EyeOff className="w-4 h-4 amicro-icon-swap" />
                      ) : (
                        <Eye className="w-4 h-4 amicro-icon-swap" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA] dark:bg-[#16161A] cursor-pointer">
              <div>
                <div className="text-[13px] font-medium text-[#111111] dark:text-[#FAFAFA]">
                  Hidden Network
                </div>
                <div className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA]">
                  Turn on if your WiFi name is hidden from public lists
                </div>
              </div>
              <input
                type="checkbox"
                checked={content.wifiHidden}
                onChange={(e) => onChangeContent({ wifiHidden: e.target.checked })}
                className="w-4 h-4 accent-[#111111] dark:accent-white cursor-pointer"
              />
            </label>
          </div>
        );

      case 'whatsapp':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Country Code</label>
                <CountryCodeSelect
                  value={content.whatsappCountryCode}
                  onChange={(code) => onChangeContent({ whatsappCountryCode: code })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>WhatsApp Phone Number</label>
                <input
                  type="tel"
                  value={content.whatsappPhone}
                  onChange={(e) => onChangeContent({ whatsappPhone: e.target.value })}
                  placeholder="415 555 0194"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Pre-filled Message</label>
              <textarea
                value={content.whatsappMessage}
                onChange={(e) => onChangeContent({ whatsappMessage: e.target.value })}
                placeholder="Hi! I scanned your QR code..."
                className={textareaClass}
              />
            </div>
          </div>
        );

      case 'vcard':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Full Name</label>
                <input
                  type="text"
                  value={content.vcardFullName}
                  onChange={(e) => onChangeContent({ vcardFullName: e.target.value })}
                  placeholder="Alex Mercer"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Role / Title</label>
                <input
                  type="text"
                  value={content.vcardRole}
                  onChange={(e) => onChangeContent({ vcardRole: e.target.value })}
                  placeholder="Principal Product Designer"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Company</label>
                <input
                  type="text"
                  value={content.vcardCompany}
                  onChange={(e) => onChangeContent({ vcardCompany: e.target.value })}
                  placeholder="Northline Studio"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <input
                  type="tel"
                  value={content.vcardPhone}
                  onChange={(e) => onChangeContent({ vcardPhone: e.target.value })}
                  placeholder="+1 (415) 555-0194"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  value={content.vcardEmail}
                  onChange={(e) => onChangeContent({ vcardEmail: e.target.value })}
                  placeholder="alex@yourdomain.com"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Website</label>
                <input
                  type="url"
                  value={content.vcardWebsite}
                  onChange={(e) => onChangeContent({ vcardWebsite: e.target.value })}
                  placeholder="https://yourdomain.com"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Short Bio</label>
              <textarea
                value={content.vcardBio}
                onChange={(e) => onChangeContent({ vcardBio: e.target.value })}
                placeholder="Tell contacts what you build or focus on..."
                className={textareaClass}
              />
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'menu':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className={labelClass}>Restaurant / Cafe Name</label>
                <input
                  type="text"
                  value={content.menuTitle}
                  onChange={(e) => onChangeContent({ menuTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Currency</label>
                <input
                  type="text"
                  value={content.menuCurrency}
                  onChange={(e) => onChangeContent({ menuCurrency: e.target.value })}
                  className={inputClass}
                  maxLength={4}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Subtitle & Hours</label>
              <input
                type="text"
                value={content.menuSubtitle}
                onChange={(e) => onChangeContent({ menuSubtitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>External Menu URL (optional)</label>
              <input
                type="url"
                value={content.menuExternalUrl}
                onChange={(e) => onChangeContent({ menuExternalUrl: e.target.value })}
                placeholder="https://yourcafe.com/menu"
                className={inputClass}
              />
            </div>
            {renderAccentPicker()}

            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[12.5px] font-medium text-[#3F3F46] dark:text-[#D4D4D8]">
                  Menu Items ({content.menuItems.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChangeContent({
                      menuItems: [
                        ...content.menuItems,
                        {
                          id: `mn-${Date.now()}`,
                          name: 'Seasonal Special',
                          description: 'Chef selection prepared fresh daily',
                          price: '9.50',
                          category: 'Kitchen',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#111111] dark:text-white hover:opacity-75 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add dish
                </button>
              </div>
              <div className="space-y-2">
                {content.menuItems.map((dish) => (
                  <div
                    key={dish.id}
                    className="p-3 rounded-xl border border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA]/60 dark:bg-[#16161A] space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={dish.name}
                        onChange={(e) =>
                          onChangeContent({
                            menuItems: content.menuItems.map((m) =>
                              m.id === dish.id ? { ...m, name: e.target.value } : m
                            ),
                          })
                        }
                        placeholder="Item name"
                        className="flex-1 h-8 px-2.5 text-[12.5px] font-medium rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#111111] dark:text-white focus:outline-none"
                      />
                      <input
                        type="text"
                        value={dish.price}
                        onChange={(e) =>
                          onChangeContent({
                            menuItems: content.menuItems.map((m) =>
                              m.id === dish.id ? { ...m, price: e.target.value } : m
                            ),
                          })
                        }
                        placeholder="6.50"
                        className="w-20 h-8 px-2.5 text-[12.5px] font-mono tabular-nums rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#111111] dark:text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChangeContent({
                            menuItems: content.menuItems.filter((m) => m.id !== dish.id),
                          })
                        }
                        aria-label="Remove dish"
                        className="p-1.5 text-[#A1A1AA] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={dish.category}
                        onChange={(e) =>
                          onChangeContent({
                            menuItems: content.menuItems.map((m) =>
                              m.id === dish.id ? { ...m, category: e.target.value } : m
                            ),
                          })
                        }
                        placeholder="Section"
                        className="h-8 px-2.5 text-[12px] rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#52525B] dark:text-[#D4D4D8] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={dish.description}
                        onChange={(e) =>
                          onChangeContent({
                            menuItems: content.menuItems.map((m) =>
                              m.id === dish.id
                                ? { ...m, description: e.target.value }
                                : m
                            ),
                          })
                        }
                        placeholder="Ingredients or tasting note"
                        className="sm:col-span-2 h-8 px-2.5 text-[12px] rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#52525B] dark:text-[#D4D4D8] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'pdf':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Document Title</label>
              <input
                type="text"
                value={content.pdfTitle}
                onChange={(e) => onChangeContent({ pdfTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Subtitle</label>
                <input
                  type="text"
                  value={content.pdfSubtitle}
                  onChange={(e) => onChangeContent({ pdfSubtitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Publisher / Author</label>
                <input
                  type="text"
                  value={content.pdfAuthor}
                  onChange={(e) => onChangeContent({ pdfAuthor: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Hosted PDF URL</label>
              <input
                type="url"
                value={content.pdfUrl}
                onChange={(e) => onChangeContent({ pdfUrl: e.target.value })}
                placeholder="https://yourdomain.com/lookbook.pdf"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Or Attach PDF File</label>
              <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-[#D4D4D8] dark:border-[#3F3F46] bg-[#FAFAFA] dark:bg-[#16161A] hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer">
                <div className="flex items-center gap-3 min-w-0">
                  <Upload className="w-4 h-4 text-[#71717A] shrink-0" />
                  <div className="truncate">
                    <div className="text-[12.5px] font-medium text-[#111111] dark:text-white truncate">
                      {content.pdfFileName || 'Choose a PDF file'}
                    </div>
                    <div className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                      {content.pdfFileSize || 'PDF up to 25 MB'}
                    </div>
                  </div>
                </div>
                <span className="text-[12px] font-medium text-[#111111] dark:text-white shrink-0">
                  Browse
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleFileUpload(e, 'pdf')}
                  className="hidden"
                />
              </label>
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'business':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Business Name</label>
                <input
                  type="text"
                  value={content.businessName}
                  onChange={(e) => onChangeContent({ businessName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <input
                  type="text"
                  value={content.businessCategory}
                  onChange={(e) => onChangeContent({ businessCategory: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Tagline</label>
              <input
                type="text"
                value={content.businessTagline}
                onChange={(e) => onChangeContent({ businessTagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Opening Hours</label>
                <input
                  type="text"
                  value={content.businessHours}
                  onChange={(e) => onChangeContent({ businessHours: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <input
                  type="tel"
                  value={content.businessPhone}
                  onChange={(e) => onChangeContent({ businessPhone: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input
                  type="email"
                  value={content.businessEmail}
                  onChange={(e) => onChangeContent({ businessEmail: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Website</label>
                <input
                  type="url"
                  value={content.businessWebsite}
                  onChange={(e) => onChangeContent({ businessWebsite: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Address</label>
              <input
                type="text"
                value={content.businessAddress}
                onChange={(e) => onChangeContent({ businessAddress: e.target.value })}
                className={inputClass}
              />
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'event':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Event Title</label>
                <input
                  type="text"
                  value={content.eventTitle}
                  onChange={(e) => onChangeContent({ eventTitle: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Organizer</label>
                <input
                  type="text"
                  value={content.eventOrganizer}
                  onChange={(e) => onChangeContent({ eventOrganizer: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input
                  type="text"
                  value={content.eventDate}
                  onChange={(e) => onChangeContent({ eventDate: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Time</label>
                <input
                  type="text"
                  value={content.eventTime}
                  onChange={(e) => onChangeContent({ eventTime: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Venue / Location</label>
              <input
                type="text"
                value={content.eventVenue}
                onChange={(e) => onChangeContent({ eventVenue: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                value={content.eventDescription}
                onChange={(e) => onChangeContent({ eventDescription: e.target.value })}
                className={textareaClass}
              />
            </div>
            <div>
              <label className={labelClass}>Ticket / RSVP URL</label>
              <input
                type="url"
                value={content.eventRsvpUrl}
                onChange={(e) => onChangeContent({ eventRsvpUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'coupon':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Offer Headline</label>
                <input
                  type="text"
                  value={content.couponOffer}
                  onChange={(e) => onChangeContent({ couponOffer: e.target.value })}
                  placeholder="25% OFF"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Brand / Store</label>
                <input
                  type="text"
                  value={content.couponBrand}
                  onChange={(e) => onChangeContent({ couponBrand: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Promo Code</label>
                <input
                  type="text"
                  value={content.couponCode}
                  onChange={(e) =>
                    onChangeContent({ couponCode: e.target.value.toUpperCase() })
                  }
                  className={`${inputClass} font-mono uppercase`}
                />
              </div>
              <div>
                <label className={labelClass}>Expiry Label</label>
                <input
                  type="text"
                  value={content.couponExpiry}
                  onChange={(e) => onChangeContent({ couponExpiry: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Terms & Description</label>
              <textarea
                value={content.couponDescription}
                onChange={(e) => onChangeContent({ couponDescription: e.target.value })}
                className={textareaClass}
              />
            </div>
            <div>
              <label className={labelClass}>Redemption URL</label>
              <input
                type="url"
                value={content.couponUrl}
                onChange={(e) => onChangeContent({ couponUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'review':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Business Name</label>
                <input
                  type="text"
                  value={content.reviewBusiness}
                  onChange={(e) => onChangeContent({ reviewBusiness: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Review Platform</label>
                <select
                  value={content.reviewPlatform}
                  onChange={(e) =>
                    onChangeContent({
                      reviewPlatform: e.target.value as QRContentData['reviewPlatform'],
                    })
                  }
                  className={inputClass}
                >
                  <option value="Google">Google Reviews</option>
                  <option value="Trustpilot">Trustpilot</option>
                  <option value="TripAdvisor">TripAdvisor</option>
                  <option value="Custom">Custom Portal</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Prompt Message</label>
              <textarea
                value={content.reviewPrompt}
                onChange={(e) => onChangeContent({ reviewPrompt: e.target.value })}
                className={textareaClass}
              />
            </div>
            <div>
              <label className={labelClass}>Review Link URL</label>
              <input
                type="url"
                value={content.reviewUrl}
                onChange={(e) => onChangeContent({ reviewUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'forms':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Form Title</label>
              <input
                type="text"
                value={content.formTitle}
                onChange={(e) => onChangeContent({ formTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Description</label>
              <textarea
                value={content.formDescription}
                onChange={(e) => onChangeContent({ formDescription: e.target.value })}
                className={textareaClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Submit Button Label</label>
                <input
                  type="text"
                  value={content.formButtonLabel}
                  onChange={(e) => onChangeContent({ formButtonLabel: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Hosted Form URL</label>
                <input
                  type="url"
                  value={content.formDestinationUrl}
                  onChange={(e) =>
                    onChangeContent({ formDestinationUrl: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12.5px] font-medium text-[#3F3F46] dark:text-[#D4D4D8]">
                  Form Fields ({content.formFields.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChangeContent({
                      formFields: [
                        ...content.formFields,
                        {
                          id: `ff-${Date.now()}`,
                          label: 'Additional Notes',
                          type: 'text',
                          required: false,
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#111111] dark:text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add field
                </button>
              </div>
              {content.formFields.map((field) => (
                <div
                  key={field.id}
                  className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#242429] bg-[#FAFAFA] dark:bg-[#16161A]"
                >
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) =>
                      onChangeContent({
                        formFields: content.formFields.map((f) =>
                          f.id === field.id ? { ...f, label: e.target.value } : f
                        ),
                      })
                    }
                    className="flex-1 h-8 px-2.5 text-[12.5px] rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#111111] dark:text-white focus:outline-none"
                  />
                  <select
                    value={field.type}
                    onChange={(e) =>
                      onChangeContent({
                        formFields: content.formFields.map((f) =>
                          f.id === field.id
                            ? {
                                ...f,
                                type: e.target.value as
                                  | 'text'
                                  | 'email'
                                  | 'textarea'
                                  | 'rating',
                              }
                            : f
                        ),
                      })
                    }
                    className="h-8 px-2 text-[12px] rounded-lg bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#27272D] text-[#52525B] dark:text-[#D4D4D8]"
                  >
                    <option value="text">Text</option>
                    <option value="email">Email</option>
                    <option value="textarea">Long text</option>
                    <option value="rating">Rating</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeContent({
                        formFields: content.formFields.filter((f) => f.id !== field.id),
                      })
                    }
                    className="p-1.5 text-[#A1A1AA] hover:text-[#DC2626] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'video':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Video Title</label>
              <input
                type="text"
                value={content.videoTitle}
                onChange={(e) => onChangeContent({ videoTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Creator / Channel</label>
                <input
                  type="text"
                  value={content.videoCreator}
                  onChange={(e) => onChangeContent({ videoCreator: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Duration</label>
                <input
                  type="text"
                  value={content.videoDuration}
                  onChange={(e) => onChangeContent({ videoDuration: e.target.value })}
                  placeholder="02:18"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Video URL (YouTube, Vimeo, or MP4)</label>
              <input
                type="url"
                value={content.videoUrl}
                onChange={(e) => onChangeContent({ videoUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Summary</label>
              <textarea
                value={content.videoDescription}
                onChange={(e) => onChangeContent({ videoDescription: e.target.value })}
                className={textareaClass}
              />
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'mp3':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Track Title</label>
                <input
                  type="text"
                  value={content.mp3Title}
                  onChange={(e) => onChangeContent({ mp3Title: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Artist / Host</label>
                <input
                  type="text"
                  value={content.mp3Artist}
                  onChange={(e) => onChangeContent({ mp3Artist: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Album / Series</label>
                <input
                  type="text"
                  value={content.mp3Album}
                  onChange={(e) => onChangeContent({ mp3Album: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Duration</label>
                <input
                  type="text"
                  value={content.mp3Duration}
                  onChange={(e) => onChangeContent({ mp3Duration: e.target.value })}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Audio File URL</label>
              <input
                type="url"
                value={content.mp3Url}
                onChange={(e) => onChangeContent({ mp3Url: e.target.value })}
                className={inputClass}
              />
            </div>
            <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-[#D4D4D8] dark:border-[#3F3F46] bg-[#FAFAFA] dark:bg-[#16161A] cursor-pointer">
              <div className="flex items-center gap-3 min-w-0">
                <Upload className="w-4 h-4 text-[#71717A] shrink-0" />
                <span className="text-[12.5px] font-medium text-[#111111] dark:text-white truncate">
                  {content.mp3FileName || 'Upload MP3 / Audio file'}
                </span>
              </div>
              <span className="text-[12px] font-medium text-[#111111] dark:text-white">
                Browse
              </span>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => handleFileUpload(e, 'mp3')}
                className="hidden"
              />
            </label>
            {renderAccentPicker()}
          </div>
        );

      case 'images':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Gallery Title</label>
              <input
                type="text"
                value={content.imagesTitle}
                onChange={(e) => onChangeContent({ imagesTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Subtitle</label>
              <input
                type="text"
                value={content.imagesSubtitle}
                onChange={(e) => onChangeContent({ imagesSubtitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Gallery URL</label>
              <input
                type="url"
                value={content.imagesUrl}
                onChange={(e) => onChangeContent({ imagesUrl: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Upload Gallery Photos (for live preview)</label>
              <label className="flex items-center justify-center gap-2.5 px-4 py-5 rounded-xl border border-dashed border-[#D4D4D8] dark:border-[#3F3F46] bg-[#FAFAFA] dark:bg-[#16161A] hover:border-[#111111] dark:hover:border-white transition-colors cursor-pointer text-[13px] font-medium text-[#3F3F46] dark:text-[#D4D4D8]">
                <Upload className="w-4 h-4" />
                Select images (PNG, JPG, WebP)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileUpload(e, 'images')}
                  className="hidden"
                />
              </label>
              {content.imagesItems.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5 mt-3">
                  {content.imagesItems.map((img) => (
                    <div
                      key={img.id}
                      className="relative group aspect-square rounded-lg overflow-hidden border border-[#E5E7EB] dark:border-[#242429]"
                    >
                      <img
                        src={img.dataUrl}
                        alt={img.caption}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onChangeContent({
                            imagesItems: content.imagesItems.filter(
                              (i) => i.id !== img.id
                            ),
                          })
                        }
                        aria-label="Remove image"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {renderAccentPicker()}
          </div>
        );

      case 'instagram':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-[#71717A]">
                    @
                  </span>
                  <input
                    type="text"
                    value={content.instagramUsername.replace(/^@/, '')}
                    onChange={(e) =>
                      onChangeContent({
                        instagramUsername: e.target.value.replace(/^@/, ''),
                      })
                    }
                    className={`${inputClass} pl-7`}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Display Name</label>
                <input
                  type="text"
                  value={content.instagramDisplayName}
                  onChange={(e) =>
                    onChangeContent({ instagramDisplayName: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Bio Preview</label>
              <textarea
                value={content.instagramBio}
                onChange={(e) => onChangeContent({ instagramBio: e.target.value })}
                className={textareaClass}
              />
            </div>
          </div>
        );

      case 'facebook':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Page Username or URL</label>
                <input
                  type="text"
                  value={content.facebookPage}
                  onChange={(e) => onChangeContent({ facebookPage: e.target.value })}
                  placeholder="northlinestudio"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Display Name</label>
                <input
                  type="text"
                  value={content.facebookDisplayName}
                  onChange={(e) =>
                    onChangeContent({ facebookDisplayName: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Page Description</label>
              <textarea
                value={content.facebookDescription}
                onChange={(e) =>
                  onChangeContent({ facebookDescription: e.target.value })
                }
                className={textareaClass}
              />
            </div>
          </div>
        );

      case 'email':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Recipient Email</label>
              <input
                type="email"
                value={content.emailTo}
                onChange={(e) => onChangeContent({ emailTo: e.target.value })}
                placeholder="hello@yourdomain.com"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Subject Line</label>
              <input
                type="text"
                value={content.emailSubject}
                onChange={(e) => onChangeContent({ emailSubject: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Message Body</label>
              <textarea
                value={content.emailBody}
                onChange={(e) => onChangeContent({ emailBody: e.target.value })}
                className={textareaClass}
              />
            </div>
          </div>
        );

      case 'sms':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Recipient Phone Number</label>
              <input
                type="tel"
                value={content.smsPhone}
                onChange={(e) => onChangeContent({ smsPhone: e.target.value })}
                placeholder="+14155550194"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Pre-filled Text Message</label>
              <textarea
                value={content.smsMessage}
                onChange={(e) => onChangeContent({ smsMessage: e.target.value })}
                className={textareaClass}
              />
            </div>
          </div>
        );

      case 'phone':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Country Code</label>
                <CountryCodeSelect
                  value={content.phoneCountryCode}
                  onChange={(code) => onChangeContent({ phoneCountryCode: code })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Phone Number</label>
                <input
                  type="tel"
                  value={content.phoneNumber}
                  onChange={(e) => onChangeContent({ phoneNumber: e.target.value })}
                  placeholder="415 555 0194"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Contact / Line Label</label>
              <input
                type="text"
                value={content.phoneLabel}
                onChange={(e) => onChangeContent({ phoneLabel: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        );

      case 'location':
        return (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Place Name</label>
              <input
                type="text"
                value={content.locationName}
                onChange={(e) => onChangeContent({ locationName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Street Address</label>
              <input
                type="text"
                value={content.locationAddress}
                onChange={(e) => onChangeContent({ locationAddress: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Latitude</label>
                <input
                  type="text"
                  value={content.locationLat}
                  onChange={(e) => onChangeContent({ locationLat: e.target.value })}
                  placeholder="37.7897"
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className={labelClass}>Longitude</label>
                <input
                  type="text"
                  value={content.locationLng}
                  onChange={(e) => onChangeContent({ locationLng: e.target.value })}
                  placeholder="-122.4014"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            type === 'whatsapp'
              ? 'bg-[#25D366] text-white'
              : 'bg-[#111111] dark:bg-white text-white dark:text-[#111111]'
          }`}
        >
          <QRTypeIcon type={type} className="w-[18px] h-[18px]" strokeWidth={1.65} />
        </div>
        <div className="min-w-0">
          <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] text-[#111111] dark:text-[#FAFAFA] truncate">
            {typeMeta.title} details
          </h1>
          <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] truncate">
            {typeMeta.subtitle}
          </p>
        </div>
      </div>

      {/* Simple QR Name Card (no technical slug/mode clutter) */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <label className={labelClass}>
          Name your QR code{' '}
          <span className="font-normal text-[#71717A] dark:text-[#A1A1AA]">(optional)</span>
        </label>
        <input
          type="text"
          value={qrName}
          onChange={(e) => onChangeQrName(e.target.value)}
          placeholder={`e.g. My ${typeMeta.title}`}
          className={inputClass}
        />
      </div>

      {/* Type-specific content editor */}
      {type === 'links' ? (
        renderLinksEditor()
      ) : (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
          {/* Optional Brand Logo Upload for branded landing pages */}
          {(['website', 'business', 'menu', 'vcard', 'event', 'coupon', 'pdf'] as QRTypeId[]).includes(
            type
          ) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAFAFA] dark:bg-[#16161B] border border-[#E5E7EB] dark:border-[#242429]">
              <div className="flex items-center gap-3 min-w-0">
                {content.brandLogoDataUrl ? (
                  <img
                    src={content.brandLogoDataUrl}
                    alt="Brand logo"
                    className="w-10 h-10 rounded-xl object-contain bg-white p-1 border border-[#E5E7EB] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#EFEFF2] dark:bg-[#23232A] text-[#52525B] dark:text-[#A1A1AA] flex items-center justify-center shrink-0">
                    <ImagePlus className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-[#111111] dark:text-white">
                    Brand Logo <span className="font-normal text-[#71717A]">(optional)</span>
                  </div>
                  <div className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                    {content.brandLogoDataUrl
                      ? 'Displayed on your mobile card'
                      : 'Upload PNG, SVG, or JPG for your card & QR center'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#2C2C34] bg-white dark:bg-[#121215] hover:border-[#111111] dark:hover:border-white text-[12px] font-medium text-[#111111] dark:text-white transition-colors cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  {content.brandLogoDataUrl ? 'Replace' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/png,image/svg+xml,image/jpeg,image/webp"
                    onChange={handleBrandLogoUpload}
                    className="hidden"
                  />
                </label>

                {content.brandLogoDataUrl && onApplyLogoToQR && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplyLogoToQR(content.brandLogoDataUrl!);
                      setAppliedBrandLogo(true);
                      setTimeout(() => setAppliedBrandLogo(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[11.5px] font-medium hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                  >
                    {appliedBrandLogo ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#4ADE80] dark:text-[#16A34A]" />
                        Applied to QR
                      </>
                    ) : (
                      'Use in QR Center'
                    )}
                  </button>
                )}

                {content.brandLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeContent({ brandLogoDataUrl: null })}
                    aria-label="Remove brand logo"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {renderOtherTypeFields()}
        </div>
      )}

      {/* Sticky Bottom Navigation Bar (Left Column) */}
      <div className="sticky bottom-0 z-20 pt-3 pb-3 -mx-1 px-1 bg-[#FAFAFA]/92 dark:bg-[#09090B]/92 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#242429]">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 sm:px-4 rounded-xl text-[13px] font-medium text-[#52525B] dark:text-[#D4D4D8] border border-[#E5E7EB] dark:border-[#242429] bg-white dark:bg-[#121215] hover:border-[#111111] dark:hover:border-white hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Change Type
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-xl text-[13px] font-medium text-white bg-[#111111] dark:bg-white dark:text-[#111111] hover:opacity-90 active:scale-[0.985] transition-all cursor-pointer whitespace-nowrap"
          >
            Customize Design
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
