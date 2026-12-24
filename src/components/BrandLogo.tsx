interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  className = '',
}: BrandLogoProps) {
  const iconDims =
    size === 'sm'
      ? 'w-8 h-8 rounded-[10px]'
      : size === 'lg'
        ? 'w-12 h-12 rounded-[15px]'
        : 'w-9 h-9 rounded-[11px]';

  const svgSize = size === 'sm' ? 19 : size === 'lg' ? 28 : 22;
  const textSize =
    size === 'sm'
      ? 'text-[15px]'
      : size === 'lg'
        ? 'text-[21px]'
        : 'text-[16px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`${iconDims} bg-gradient-to-br from-[#38BDF8] via-[#0284C7] to-[#1D4ED8] ring-1 ring-white/40 dark:ring-white/15 flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(2,132,199,0.28)]`}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
        >
          {/* Top-left rounded QR finder */}
          <rect
            x="3.5"
            y="3.5"
            width="8.5"
            height="8.5"
            rx="2.6"
            stroke="#FFFFFF"
            strokeWidth="2.3"
          />
          <rect x="6.5" y="6.5" width="2.5" height="2.5" rx="0.8" fill="#FFFFFF" />

          {/* Top-right rounded QR finder */}
          <rect
            x="16"
            y="3.5"
            width="8.5"
            height="8.5"
            rx="2.6"
            stroke="#FFFFFF"
            strokeWidth="2.3"
          />
          <rect x="19" y="6.5" width="2.5" height="2.5" rx="0.8" fill="#FFFFFF" />

          {/* Bottom-left rounded QR finder */}
          <rect
            x="3.5"
            y="16"
            width="8.5"
            height="8.5"
            rx="2.6"
            stroke="#FFFFFF"
            strokeWidth="2.3"
          />
          <rect x="6.5" y="19" width="2.5" height="2.5" rx="0.8" fill="#FFFFFF" />

          {/* Bottom-right signature stylized Q-dot cluster */}
          <circle cx="17.5" cy="17.5" r="2.1" fill="#FFFFFF" />
          <circle cx="23" cy="17.5" r="1.65" fill="#BAE6FD" />
          <circle cx="17.5" cy="23" r="1.65" fill="#BAE6FD" />
          <rect x="20.7" y="20.7" width="3.8" height="3.8" rx="1.2" fill="#FFFFFF" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSize} font-bold tracking-[-0.03em] text-[#0C2D48] dark:text-white leading-none`}
        >
          QR Studio
        </span>
      )}
    </span>
  );
}
