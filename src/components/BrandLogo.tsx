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
      ? 'w-8.5 h-8.5 rounded-[10px]'
      : size === 'lg'
        ? 'w-12 h-12 rounded-[14px]'
        : 'w-9.5 h-9.5 rounded-[11px]';

  const svgSize = size === 'sm' ? 20 : size === 'lg' ? 28 : 22;
  const textSize =
    size === 'sm'
      ? 'text-[15.5px]'
      : size === 'lg'
        ? 'text-[21px]'
        : 'text-[16.5px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Bespoke QR-Code Mark with 3 Rounded Finder Eyes + Signature Scan Spark */}
      <span
        className={`${iconDims} bg-[#111113] dark:bg-white text-white dark:text-[#09090B] border border-black/10 dark:border-white/20 flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.14)] dark:shadow-[0_2px_14px_rgba(255,255,255,0.08)] transition-colors`}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          {/* Top-Left QR Finder Square */}
          <rect
            x="2.5"
            y="2.5"
            width="7.5"
            height="7.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect x="5" y="5" width="2.5" height="2.5" rx="0.8" fill="currentColor" />

          {/* Top-Right QR Finder Square */}
          <rect
            x="14"
            y="2.5"
            width="7.5"
            height="7.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect x="16.5" y="5" width="2.5" height="2.5" rx="0.8" fill="currentColor" />

          {/* Bottom-Left QR Finder Square */}
          <rect
            x="2.5"
            y="14"
            width="7.5"
            height="7.5"
            rx="2"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect x="5" y="16.5" width="2.5" height="2.5" rx="0.8" fill="currentColor" />

          {/* Bottom-Right QR Data Dots + Pure Monochrome 4-Point Spark */}
          <rect x="13" y="13" width="2.4" height="2.4" rx="0.8" fill="currentColor" />
          <path
            d="M18.2 13.3L19.15 16.05L21.9 17L19.15 17.95L18.2 20.7L17.25 17.95L14.5 17L17.25 16.05L18.2 13.3Z"
            fill="currentColor"
          />
          <rect x="13" y="19.1" width="2.4" height="2.4" rx="0.8" fill="currentColor" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSize} tracking-[-0.035em] leading-none inline-flex items-baseline gap-1`}
        >
          <span className="font-extrabold text-[#111113] dark:text-white">
            QR
          </span>
          <span className="font-semibold text-zinc-500 dark:text-zinc-400">
            Studio
          </span>
        </span>
      )}
    </span>
  );
}
