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
      ? 'w-8 h-8 rounded-[9px]'
      : size === 'lg'
        ? 'w-12 h-12 rounded-[14px]'
        : 'w-9 h-9 rounded-[10px]';

  const svgSize = size === 'sm' ? 18 : size === 'lg' ? 26 : 20;
  const textSize =
    size === 'sm'
      ? 'text-[15.5px]'
      : size === 'lg'
        ? 'text-[21px]'
        : 'text-[16.5px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Precision Architectural Monochrome Mark — adapts seamlessly to Light & Dark */}
      <span
        className={`${iconDims} bg-[#111113] dark:bg-white text-white dark:text-[#09090B] border border-black/10 dark:border-white/20 flex items-center justify-center shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.12)] dark:shadow-[0_2px_12px_rgba(255,255,255,0.08)] transition-colors`}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          {/* Minimal Swiss Geometric Q-Aperture Mark */}
          {/* Top-left sharp precision finder */}
          <path
            d="M3.5 9.5V5.5C3.5 4.395 4.395 3.5 5.5 3.5H9.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Top-right sharp precision finder */}
          <path
            d="M14.5 3.5H18.5C19.605 3.5 20.5 4.395 20.5 5.5V9.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Bottom-left sharp precision finder */}
          <path
            d="M3.5 14.5V18.5C3.5 19.605 4.395 20.5 5.5 20.5H9.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Center geometric Q-ring & precision tail */}
          <rect
            x="8"
            y="8"
            width="6.5"
            height="6.5"
            rx="1.8"
            fill="currentColor"
          />
          <path
            d="M15.8 15.8L20 20"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSize} font-bold tracking-[-0.035em] text-[#111113] dark:text-white leading-none`}
        >
          QR Studio
        </span>
      )}
    </span>
  );
}
