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
      ? 'w-7 h-7 rounded-[9px]'
      : size === 'lg'
        ? 'w-11 h-11 rounded-[14px]'
        : 'w-8 h-8 rounded-[10px]';

  const svgSize = size === 'sm' ? 18 : size === 'lg' ? 28 : 20;
  const textSize =
    size === 'sm'
      ? 'text-[14.5px]'
      : size === 'lg'
        ? 'text-[20px]'
        : 'text-[15.5px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`${iconDims} bg-[#111111] dark:bg-[#18181D] ring-1 ring-black/10 dark:ring-white/15 flex items-center justify-center shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.12)]`}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          {/* Signature warm-yellow viewfinder corner brackets */}
          <path
            d="M5 11V7.5C5 6.12 6.12 5 7.5 5H11"
            stroke="#FFE01B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M21 5H24.5C25.88 5 27 6.12 27 7.5V11"
            stroke="#FFE01B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M5 21V24.5C5 25.88 6.12 27 7.5 27H11"
            stroke="#FFE01B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M21 27H24.5C25.88 27 27 25.88 27 24.5V21"
            stroke="#FFE01B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Precision optical QR lens mark */}
          <circle
            cx="15"
            cy="15"
            r="4.75"
            stroke="#FFFFFF"
            strokeWidth="2.4"
          />
          <circle cx="15" cy="15" r="1.5" fill="#FFE01B" />
          <path
            d="M18.6 18.6L22.2 22.2"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={`${textSize} font-bold tracking-[-0.03em] text-[#111111] dark:text-white leading-none`}
        >
          QR Studio
        </span>
      )}
    </span>
  );
}
