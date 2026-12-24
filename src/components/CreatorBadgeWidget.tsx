import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Coffee,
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
  const [copiedLink, setCopiedLink] = useState(false);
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

  return (
    <>
      <div
        ref={rootRef}
        className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 flex flex-col items-end"
      >
        {/* Interactive Creator Card Popover */}
        {open && (
          <div
            role="dialog"
            aria-label="Created by Victor Kingsley (@codewithvick)"
            className="mb-2.5 w-[calc(100vw-1.5rem)] max-w-[344px] rounded-[24px] bg-white dark:bg-[#12131a] border border-[#E5E7EB] dark:border-white/[0.08] shadow-[0_24px_64px_rgba(0,0,0,0.16)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.7)] overflow-hidden amicro-dropdown-in"
          >
            {/* Top Bio Section */}
            <div className="p-5 space-y-3.5">
              <div className="flex items-center gap-3">
                <CreatorAvatar size="md" />
                <div className="min-w-0">
                  <div className="text-[15.5px] font-bold tracking-[-0.02em] text-[#111111] dark:text-white leading-tight">
                    Victor Kingsley
                  </div>
                  <div className="text-[12.5px] font-medium text-[#71717A] dark:text-[#A3A3B2] mt-0.5">
                    @codewithvick
                  </div>
                </div>
              </div>

              <p className="text-[13px] leading-[1.5] text-[#52525B] dark:text-[#D4D4D8]">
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
                  className="w-9 h-9 rounded-xl bg-[#F4F4F5] dark:bg-white/[0.06] hover:bg-[#E4E4E7] dark:hover:bg-white/[0.12] text-[#111111] dark:text-white flex items-center justify-center transition-colors"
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
                  className="w-9 h-9 rounded-xl bg-[#F4F4F5] dark:bg-white/[0.06] hover:bg-[#E4E4E7] dark:hover:bg-white/[0.12] text-[#111111] dark:text-white flex items-center justify-center transition-colors"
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
                  className="w-9 h-9 rounded-xl bg-[#F4F4F5] dark:bg-white/[0.06] hover:bg-[#E4E4E7] dark:hover:bg-white/[0.12] text-[#111111] dark:text-white flex items-center justify-center transition-colors"
                >
                  <Globe className="w-4 h-4" strokeWidth={1.75} />
                </a>

                <div className="ml-auto inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-[#FEF9C3] dark:bg-[#2A2614] text-[#854D0E] dark:text-[#FDE047] text-[11px] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  100% Free
                </div>
              </div>
            </div>

            {/* Also Shipped Section */}
            <div className="px-5 py-4 border-t border-[#F1F1F4] dark:border-white/[0.06] space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A] dark:text-[#A3A3B2]">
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
                    className="group flex items-center gap-3 p-1.5 -mx-1.5 rounded-xl hover:bg-[#F8F8FA] dark:hover:bg-white/[0.05] transition-colors"
                  >
                    <ProjectIcon src={project.logoSrc} name={project.name} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-semibold text-[#111111] dark:text-white truncate">
                        {project.name}
                      </div>
                      <div className="text-[11.5px] text-[#71717A] dark:text-[#A3A3B2] truncate">
                        {project.tagline}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#111111] dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Bottom Utility Bar */}
            <div className="px-5 py-3 bg-[#FAFAFA] dark:bg-[#0e0f15] border-t border-[#F1F1F4] dark:border-white/[0.06] flex items-center justify-between gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setSupportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 -ml-1.5 rounded-full font-semibold text-[#E11D48] dark:text-[#FB7185] hover:bg-rose-50 dark:hover:bg-rose-500/12 transition-colors cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-rose-500/15" />
                Support
              </button>

              <a
                href="https://github.com/codewithvick"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#8f66ff] hover:underline whitespace-nowrap"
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
          className="h-9 sm:h-10 pl-1.5 sm:pl-2 pr-3 sm:pr-3.5 rounded-full bg-white/95 dark:bg-[#12131a]/95 border border-[#E5E7EB] dark:border-white/[0.08] shadow-[0_8px_28px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.55)] hover:border-[#111111]/30 dark:hover:border-white/25 inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[12.5px] transition-all active:scale-[0.98] cursor-pointer backdrop-blur-md"
        >
          <CreatorAvatar size="sm" />
          <span className="text-[#52525B] dark:text-[#A3A3B2] font-medium whitespace-nowrap">
            Created by{' '}
            <span className="font-semibold text-[#2563EB] dark:text-[#8f66ff]">
              codewithvick
            </span>
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#71717A] dark:text-[#A3A3B2] transition-transform duration-150 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Support CodeWithVick Pop-Out Modal */}
      {supportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07182B]/45 dark:bg-black/70 backdrop-blur-sm amicro-backdrop-in"
          onClick={() => setSupportModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Support CodeWithVick"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-[28px] bg-white dark:bg-[#12131a] border border-[#BAE6FD]/80 dark:border-white/[0.08] shadow-[0_28px_72px_rgba(2,132,199,0.2)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.75)] overflow-hidden amicro-modal-in"
          >
            {/* Header Banner */}
            <div className="relative px-6 pt-6 pb-5 bg-gradient-to-b from-[#F0F9FF] to-white dark:from-[#7c4dff]/[0.12] dark:to-[#12131a] border-b border-[#E0F2FE] dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => setSupportModalOpen(false)}
                aria-label="Close support dialog"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/85 dark:bg-white/[0.06] text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col items-center text-center space-y-2.5">
                <div className="relative">
                  <CreatorAvatar size="lg" />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center ring-2 ring-white dark:ring-[#12131a]">
                    <Heart className="w-3 h-3 fill-white" />
                  </span>
                </div>
                <div>
                  <h2 className="text-[18px] font-bold tracking-[-0.02em] text-[#0C2D48] dark:text-white">
                    Support CodeWithVick
                  </h2>
                  <p className="mt-1 text-[13px] text-[#5B87A8] dark:text-[#A3A3B2] leading-relaxed max-w-[300px]">
                    QR Studio is 100% free with zero paywalls or watermarks. Support helps keep tools like this free forever.
                  </p>
                </div>
              </div>
            </div>

            {/* Support Actions */}
            <div className="p-5 space-y-2.5">
              <a
                href="https://github.com/sponsors/codewithvick"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#FFF1F2] dark:bg-rose-500/12 border border-rose-200/80 dark:border-rose-500/25 hover:border-rose-300 dark:hover:border-rose-400/40 transition-all"
              >
                <span className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Coffee className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[#0C2D48] dark:text-white">
                    Sponsor on GitHub
                  </div>
                  <div className="text-[12px] text-[#5B87A8] dark:text-[#A3A3B2]">
                    Buy Victor a coffee or sponsor open tools
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-rose-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
              </a>

              <a
                href="https://github.com/codewithvick"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8FDFF] dark:bg-white/[0.04] border border-[#E0F2FE] dark:border-white/[0.08] hover:border-[#7DD3FC] dark:hover:border-[#8f66ff]/40 transition-all"
              >
                <span className="w-10 h-10 rounded-xl bg-[#0284C7]/12 dark:bg-[#7c4dff]/18 text-[#0284C7] dark:text-[#8f66ff] flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[#0C2D48] dark:text-white">
                    Star &amp; Follow on GitHub
                  </div>
                  <div className="text-[12px] text-[#5B87A8] dark:text-[#A3A3B2]">
                    Explore more free tools by @codewithvick
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#7AA3C2] dark:text-[#A3A3B2] group-hover:text-[#0284C7] dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>

              <a
                href="https://x.com/codewithvick"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8FDFF] dark:bg-white/[0.04] border border-[#E0F2FE] dark:border-white/[0.08] hover:border-[#7DD3FC] dark:hover:border-[#8f66ff]/40 transition-all"
              >
                <span className="w-10 h-10 rounded-xl bg-[#0F172A]/8 dark:bg-white/[0.08] text-[#0F172A] dark:text-white flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[#0C2D48] dark:text-white">
                    Follow @codewithvick on X
                  </div>
                  <div className="text-[12px] text-[#5B87A8] dark:text-[#A3A3B2]">
                    Get updates on new free web apps
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#7AA3C2] dark:text-[#A3A3B2] group-hover:text-[#0C2D48] dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </a>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl bg-[#F0F9FF] dark:bg-white/[0.06] hover:bg-[#E0F2FE] dark:hover:bg-white/[0.1] border border-[#BAE6FD]/80 dark:border-white/[0.08] text-[13px] font-semibold text-[#0369A1] dark:text-white transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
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
          </div>
        </div>
      )}
    </>
  );
}
