import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Globe,
  Heart,
  Sparkles,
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

function CreatorAvatar({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dims = size === 'sm' ? 'w-5 h-5' : 'w-11 h-11';
  return (
    <span
      className={`${dims} rounded-full bg-[#243BFF] ring-2 ring-[#243BFF]/20 dark:ring-[#586BFF]/35 flex items-center justify-center overflow-hidden shrink-0 select-none`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 40 40"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="20" cy="20" r="20" fill="#243BFF" />
        <path
          d="M11.5 34.5C12.5 29.5 15.8 27 20 27C24.2 27 27.5 29.5 28.5 34.5"
          fill="#0B0E1A"
        />
        <circle cx="20" cy="19" r="6.2" fill="#0B0E1A" />
        <path
          d="M13.8 18.2C13.8 14.4 16.5 12 20 12C23.5 12 26.2 14.4 26.2 18.2C25.2 16.9 23.8 16.3 20 16.3C16.2 16.3 14.8 16.9 13.8 18.2Z"
          fill="#0B0E1A"
        />
        <circle cx="20" cy="19.8" r="4.1" fill="#8C5638" />
        <path d="M15.4 18.6C15.8 15.8 17.6 14.5 20 14.5C22.4 14.5 24.2 15.8 24.6 18.6C23.2 17.4 21.7 17 20 17C18.3 17 16.8 17.4 15.4 18.6Z" fill="#0B0E1A" />
        <circle cx="18.6" cy="19.9" r="0.7" fill="#0B0E1A" />
        <circle cx="21.4" cy="19.9" r="0.7" fill="#0B0E1A" />
        <path d="M17.8 28.4L20 30.8L22.2 28.4" stroke="#FACC15" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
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

interface CreatorBadgeWidgetProps {
  onOpenDashboard: () => void;
}

export function CreatorBadgeWidget({ onOpenDashboard }: CreatorBadgeWidgetProps) {
  const [open, setOpen] = useState(false);
  const [supportThanked, setSupportThanked] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
      {/* Interactive Creator Card Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="Created by Victor Kingsley (@codewithvick)"
          className="mb-2.5 w-[332px] sm:w-[348px] rounded-[24px] bg-white dark:bg-[#141418] border border-[#E5E7EB] dark:border-[#27272D] shadow-[0_24px_64px_rgba(0,0,0,0.16)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden amicro-dropdown-in"
        >
          {/* Top Bio Section */}
          <div className="p-5 space-y-3.5">
            <div className="flex items-center gap-3">
              <CreatorAvatar size="md" />
              <div className="min-w-0">
                <div className="text-[15.5px] font-bold tracking-[-0.02em] text-[#111111] dark:text-white leading-tight">
                  Victor Kingsley
                </div>
                <div className="text-[12.5px] font-medium text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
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
                className="w-9 h-9 rounded-xl bg-[#F4F4F5] dark:bg-[#1E1E24] hover:bg-[#E4E4E7] dark:hover:bg-[#27272E] text-[#111111] dark:text-white flex items-center justify-center transition-colors"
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
                className="w-9 h-9 rounded-xl bg-[#F4F4F5] dark:bg-[#1E1E24] hover:bg-[#E4E4E7] dark:hover:bg-[#27272E] text-[#111111] dark:text-white flex items-center justify-center transition-colors"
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
                className="w-9 h-9 rounded-xl bg-[#F4F4F5] dark:bg-[#1E1E24] hover:bg-[#E4E4E7] dark:hover:bg-[#27272E] text-[#111111] dark:text-white flex items-center justify-center transition-colors"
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
          <div className="px-5 py-4 border-t border-[#F1F1F4] dark:border-[#222228] space-y-3">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#71717A] dark:text-[#A1A1AA]">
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
                  className="group flex items-center gap-3 p-1.5 -mx-1.5 rounded-xl hover:bg-[#F8F8FA] dark:hover:bg-[#1C1C22] transition-colors"
                >
                  <ProjectIcon src={project.logoSrc} name={project.name} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold text-[#111111] dark:text-white truncate">
                      {project.name}
                    </div>
                    <div className="text-[11.5px] text-[#71717A] dark:text-[#A1A1AA] truncate">
                      {project.tagline}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#A1A1AA] group-hover:text-[#111111] dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Bottom Utility Bar */}
          <div className="px-5 py-3 bg-[#FAFAFA] dark:bg-[#101014] border-t border-[#F1F1F4] dark:border-[#222228] flex items-center justify-between gap-2 text-[12px]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onOpenDashboard();
                  setOpen(false);
                }}
                className="font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setSupportThanked(true);
                  setTimeout(() => setSupportThanked(false), 2400);
                }}
                className="inline-flex items-center gap-1 font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#E11D48] dark:hover:text-[#FB7185] transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-3 h-3 ${
                    supportThanked ? 'fill-[#E11D48] text-[#E11D48]' : ''
                  }`}
                />
                {supportThanked ? 'Thank you!' : 'Support'}
              </button>
            </div>

            <a
              href="https://github.com/codewithvick"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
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
        className="h-10 pl-2 pr-3.5 rounded-full bg-white dark:bg-[#141418] border border-[#E5E7EB] dark:border-[#27272D] shadow-[0_8px_28px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.45)] hover:border-[#111111]/30 dark:hover:border-white/30 inline-flex items-center gap-2 text-[12.5px] transition-all active:scale-[0.98] cursor-pointer"
      >
        <CreatorAvatar size="sm" />
        <span className="text-[#52525B] dark:text-[#A1A1AA] font-medium whitespace-nowrap">
          Created by{' '}
          <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
            codewithvick
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#71717A] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
    </div>
  );
}
