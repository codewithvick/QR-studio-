import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Globe,
  Heart,
  Share2,
  Sparkles,
  Star,
  X,
} from 'lucide-react';

interface ShippedProject {
  name: string;
  tagline: string;
  href: string;
  logoSrc: string;
}

const ALSO_SHIPPED: ShippedProject[] = [
  {
    name: 'MonieWrapped',
    tagline: 'Privacy-first Spotify Wrapped for finances',
    href: 'https://github.com/codewithvick',
    logoSrc: '/assets/logos/moniewrapped.png',
  },
  {
    name: 'Cutout Studio',
    tagline: '100% free in-browser AI background remover',
    href: 'https://github.com/codewithvick',
    logoSrc: '/assets/logos/cutout-studio.png',
  },
  {
    name: 'AirVault',
    tagline: 'Encrypted vault & private file storage',
    href: 'https://github.com/codewithvick',
    logoSrc: '/assets/logos/airvault.png',
  },
];

function CreatorAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm' ? 'w-5 h-5 sm:w-5.5 sm:h-5.5' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <img
      src="/assets/logos/codewithvick.png"
      alt="Victor Kingsley (@codewithvick)"
      className={`${dims} rounded-full object-cover ring-2 ring-[#243BFF]/20 dark:ring-[#8f66ff]/35 shrink-0 select-none bg-[#243BFF]`}
    />
  );
}

function ProjectIcon({ src, name }: { src: string; name: string }) {
  return (
    <img
      src={src}
      alt={`${name} logo`}
      className="w-9 h-9 rounded-[10px] object-contain shrink-0 select-none"
    />
  );
}

export function CreatorBadgeWidget() {
  const [open, setOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportView, setSupportView] = useState<'main' | 'opay'>('main');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedOpay, setCopiedOpay] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open && !supportModalOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (open && rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSupportModalOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, supportModalOpen]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyOpayAccount = async () => {
    try {
      await navigator.clipboard.writeText('7064115772');
      setCopiedOpay(true);
      window.setTimeout(() => setCopiedOpay(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      <div
        ref={rootRef}
        className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 flex flex-col items-end"
      >
        {/* Interactive Creator Card Popover — uses inset-x-3 on mobile so scrollbar never causes left-edge clipping */}
        {open && (
          <div
            role="dialog"
            aria-label="Created by Victor Kingsley (@codewithvick)"
            className="fixed inset-x-3 bottom-14 sm:static sm:inset-auto sm:mb-2.5 sm:w-[344px] max-w-[344px] ml-auto max-h-[calc(100dvh-5.5rem)] overflow-y-auto studio-scroll rounded-[22px] sm:rounded-[24px] bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] shadow-[0_24px_64px_rgba(0,0,0,0.14)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.75)] amicro-dropdown-in"
          >
            {/* Top Bio Section */}
            <div className="p-4 sm:p-5 space-y-3 sm:space-y-3.5">
              <div className="flex items-center gap-3">
                <CreatorAvatar size="md" />
                <div className="min-w-0">
                  <div className="text-[15.5px] font-bold tracking-[-0.02em] text-zinc-900 dark:text-white leading-tight">
                    Victor Kingsley
                  </div>
                  <div className="text-[12.5px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                    @codewithvick
                  </div>
                </div>
              </div>

              <p className="text-[13px] leading-[1.5] text-zinc-600 dark:text-zinc-300">
                Software, Web3 &amp; creative engineer crafting interactive web apps,
                animations, and free open-access tools.
              </p>

              {/* Social icon chips */}
              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/codewithvick"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub @codewithvick"
                  className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200/80 dark:hover:bg-white/[0.12] text-zinc-900 dark:text-white flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.35 9.35 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
                  </svg>
                </a>
                <a
                  href="https://x.com/codewithvick"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X @codewithvick"
                  className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200/80 dark:hover:bg-white/[0.12] text-zinc-900 dark:text-white flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                  </svg>
                </a>
                <a
                  href="https://codewithvick.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="codewithvick website"
                  className="w-9 h-9 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200/80 dark:hover:bg-white/[0.12] text-zinc-900 dark:text-white flex items-center justify-center transition-colors"
                >
                  <Globe className="w-4 h-4" strokeWidth={1.75} />
                </a>

                <div className="ml-auto inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-zinc-100 dark:bg-white/[0.07] text-zinc-700 dark:text-zinc-300 text-[11px] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  100% Free
                </div>
              </div>
            </div>

            {/* Also Shipped Section */}
            <div className="px-4 py-3.5 sm:px-5 sm:py-4 border-t border-zinc-100 dark:border-white/[0.07] space-y-2.5 sm:space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                <span>Also Shipped</span>
                <span className="font-mono tabular-nums">{ALSO_SHIPPED.length}</span>
              </div>

              <div className="space-y-2.5">
                {ALSO_SHIPPED.map((project) => (
                  <a
                    key={project.name}
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 p-1.5 -mx-1.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-white/[0.05] transition-colors"
                  >
                    <ProjectIcon src={project.logoSrc} name={project.name} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-semibold text-zinc-900 dark:text-white truncate">
                        {project.name}
                      </div>
                      <div className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate">
                        {project.tagline}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Bottom Utility Bar */}
            <div className="px-4 sm:px-5 py-3 bg-zinc-50/80 dark:bg-[#0c0c0f] border-t border-zinc-100 dark:border-white/[0.07] flex items-center justify-between gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setSupportView('main');
                  setSupportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 -ml-1.5 rounded-full font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/12 transition-colors cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500/15" />
                Support
              </button>

              <a
                href="https://codewithvick.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-white hover:underline whitespace-nowrap"
              >
                See everything
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Floating Pill Trigger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="h-9 sm:h-10 pl-1.5 sm:pl-2 pr-3 sm:pr-3.5 rounded-full bg-white/95 dark:bg-[#121215]/95 border border-zinc-200 dark:border-white/[0.1] shadow-[0_8px_28px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.6)] hover:border-zinc-400 dark:hover:border-white/25 inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[12.5px] transition-all active:scale-[0.98] cursor-pointer backdrop-blur-md"
        >
          <CreatorAvatar size="sm" />
          <span className="text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap">
            Created by{' '}
            <span className="font-semibold text-zinc-900 dark:text-white">
              codewithvick
            </span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Support CodeWithVick Pop-Out Modal */}
      {supportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 dark:bg-black/75 backdrop-blur-sm amicro-backdrop-in"
          onClick={() => setSupportModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Support CodeWithVick"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] max-h-[calc(100dvh-2rem)] overflow-y-auto studio-scroll rounded-[26px] bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] shadow-[0_28px_72px_rgba(0,0,0,0.18)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.8)] amicro-modal-in"
          >
            {/* Header Banner */}
            <div className="relative px-6 pt-6 pb-5 bg-zinc-50/75 dark:bg-white/[0.02] border-b border-zinc-100 dark:border-white/[0.07]">
              <button
                type="button"
                onClick={() => setSupportModalOpen(false)}
                aria-label="Close support dialog"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col items-center text-center space-y-2.5">
                <div className="relative">
                  <CreatorAvatar size="lg" />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center ring-2 ring-white dark:ring-[#121215]">
                    <Heart className="w-3 h-3 fill-white" />
                  </span>
                </div>
                <div>
                  <h2 className="text-[18px] font-bold tracking-[-0.02em] text-zinc-900 dark:text-white">
                    Support CodeWithVick
                  </h2>
                  <p className="mt-1 text-[13px] text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-[300px]">
                    QR Studio is 100% free with zero paywalls or watermarks. Support helps keep tools like this free forever.
                  </p>
                </div>
              </div>
            </div>

            {/* Support Actions */}
            {supportView === 'opay' ? (
              <div className="p-4 sm:p-5 space-y-3.5 amicro-modal-in">
                <button
                  type="button"
                  onClick={() => setSupportView('main')}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to support options</span>
                </button>

                {/* OPay Bank Transfer Card */}
                <div className="rounded-2xl bg-white dark:bg-[#17171B] border border-zinc-200/90 dark:border-white/[0.1] divide-y divide-zinc-100 dark:divide-white/[0.07] overflow-hidden">
                  <div className="px-4 py-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-zinc-500 dark:text-zinc-400">
                      Bank Transfer
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6FAF4] dark:bg-[#1DCF9F]/15 text-[#0F6E52] dark:text-[#4AE3B5] text-[12px] font-bold">
                      <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" aria-hidden="true">
                        <circle
                          cx="10.5"
                          cy="10"
                          r="6.2"
                          fill="none"
                          stroke="#1DCF9F"
                          strokeWidth="2.8"
                        />
                        <circle cx="4.5" cy="10" r="2.2" fill="#210F60" className="dark:fill-white" />
                      </svg>
                      OPay
                    </span>
                  </div>

                  <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-medium text-zinc-500 dark:text-zinc-400">
                        Account Number
                      </div>
                      <div className="mt-0.5 font-mono text-[22px] font-bold tracking-[0.04em] tabular-nums text-zinc-950 dark:text-white leading-tight">
                        7064115772
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyOpayAccount}
                      className="h-9 px-3.5 rounded-full bg-white dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.12] hover:border-zinc-400 dark:hover:border-white/25 text-[12.5px] font-semibold text-zinc-800 dark:text-zinc-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedOpay ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="px-4 py-3 flex items-center justify-between gap-2 text-[13px]">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                      Account Name
                    </span>
                    <span className="font-bold text-zinc-950 dark:text-white">
                      Victor Alozie
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyOpayAccount}
                  className="w-full h-11.5 px-4 rounded-full bg-[#111113] dark:bg-white hover:opacity-90 active:scale-[0.99] text-white dark:text-[#09090B] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  {copiedOpay ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                      <span>OPay account number copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy OPay account number</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="p-5 space-y-2.5">
                {/* Compact Click-to-View OPay Support Row */}
                <button
                  type="button"
                  onClick={() => setSupportView('opay')}
                  className="w-full text-left group flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#E6FAF4]/60 dark:bg-[#1DCF9F]/[0.09] border border-[#1DCF9F]/30 hover:border-[#1DCF9F]/65 transition-all cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#E6FAF4] dark:bg-[#1DCF9F]/20 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 20 20" className="w-5 h-5" aria-hidden="true">
                      <circle
                        cx="10.5"
                        cy="10"
                        r="6.2"
                        fill="none"
                        stroke="#1DCF9F"
                        strokeWidth="2.8"
                      />
                      <circle cx="4.5" cy="10" r="2.2" fill="#210F60" className="dark:fill-white" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold text-zinc-900 dark:text-white">
                      Support via OPay
                    </div>
                    <div className="text-[12px] text-zinc-500 dark:text-zinc-400 truncate">
                      Bank transfer · Tap to view account details
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#0F6E52] dark:text-[#4AE3B5] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                <a
                  href="https://github.com/codewithvick"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/75 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/25 transition-all"
                >
                  <span className="w-10 h-10 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-[#09090B] flex items-center justify-center shrink-0">
                    <Star className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold text-zinc-900 dark:text-white">
                      Star &amp; Follow on GitHub
                    </div>
                    <div className="text-[12px] text-zinc-500 dark:text-zinc-400 truncate">
                      Explore more free tools by @codewithvick
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </a>

                <a
                  href="https://x.com/codewithvick"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/75 dark:border-white/[0.08] hover:border-zinc-400 dark:hover:border-white/25 transition-all"
                >
                  <span className="w-10 h-10 rounded-xl bg-zinc-900/10 dark:bg-white/[0.08] text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                    </svg>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold text-zinc-900 dark:text-white">
                      Follow @codewithvick on X
                    </div>
                    <div className="text-[12px] text-zinc-500 dark:text-zinc-400 truncate">
                      Get updates on new free web apps
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl bg-[#111113] dark:bg-white hover:opacity-90 text-white dark:text-[#09090B] text-[13px] font-semibold transition-all cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                      <span>Link copied — thanks for sharing!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Share QR Studio with a friend</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
