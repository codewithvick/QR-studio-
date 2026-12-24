import { DotStyle, EyeDotStyle, EyeStyle, FrameStyle } from '../types/qr';

/**
 * Shared miniature 3x3 QR matrix used inside all FrameThumbnail SVGs so every
 * frame silhouette reads instantly as a real QR card at a glance.
 */
function MiniQRMatrix({
  x = 20,
  y = 18,
  scale = 1,
}: {
  x?: number | string;
  y?: number | string;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Top-left finder */}
      <rect x="0" y="0" width="8" height="8" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <rect x="2.6" y="2.6" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
      {/* Top-right finder */}
      <rect x="16" y="0" width="8" height="8" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <rect x="18.6" y="2.6" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
      {/* Bottom-left finder */}
      <rect x="0" y="16" width="8" height="8" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <rect x="2.6" y="18.6" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
      {/* Center & bottom-right data modules */}
      <rect x="10.8" y="1.2" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="10.8" y="6" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="1.2" y="10.8" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="6" y="10.8" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="10.8" y="10.8" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
      <rect x="15.8" y="10.8" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="20.4" y="10.8" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="10.8" y="15.8" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="15.8" y="15.8" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="11" y="20.4" width="2.4" height="2.4" rx="0.5" fill="currentColor" />
      <rect x="20.2" y="15.8" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
      <rect x="15.8" y="20.4" width="7.2" height="2.6" rx="0.6" fill="currentColor" />
    </g>
  );
}

export function FrameThumbnail({ frame }: { frame: FrameStyle }) {
  switch (frame) {
    case 'none':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <circle cx="32" cy="36" r="14" fill="none" stroke="currentColor" strokeWidth="2.8" />
          <line x1="22.5" y1="26.5" x2="41.5" y2="45.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'bottom-pill':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="11" y="8" width="42" height="40" rx="6" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="2" />
          <MiniQRMatrix x="20" y="16" scale={1} />
          <rect x="12" y="53" width="40" height="11" rx="5.5" fill="currentColor" />
          <rect x="21" y="57.3" width="22" height="2.4" rx="1.2" fill="white" fillOpacity="0.92" />
        </svg>
      );

    case 'top-badge':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="12" y="8" width="40" height="11" rx="5.5" fill="currentColor" />
          <rect x="21" y="12.3" width="22" height="2.4" rx="1.2" fill="white" fillOpacity="0.92" />
          <polygon points="29,19 35,19 32,23" fill="currentColor" />
          <rect x="11" y="25" width="42" height="39" rx="6" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="2" />
          <MiniQRMatrix x="20" y="32.5" scale={1} />
        </svg>
      );

    case 'minimal-border':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="10" y="7" width="44" height="58" rx="8" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="2.4" />
          <MiniQRMatrix x="20" y="15" scale={1} />
          <line x1="16" y1="47" x2="48" y2="47" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.4" />
          <rect x="20" y="53.5" width="24" height="3.2" rx="1.6" fill="currentColor" />
        </svg>
      );

    case 'scan-card':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="10" y="7" width="44" height="58" rx="8" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="2" />
          <path d="M10 15a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v3H10v-3Z" fill="currentColor" />
          <MiniQRMatrix x="20" y="23" scale={1} />
          <rect x="16" y="53" width="32" height="7" rx="3.5" fill="currentColor" />
          <rect x="23" y="55.6" width="18" height="1.8" rx="0.9" fill="white" fillOpacity="0.9" />
        </svg>
      );

    case 'polaroid':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <MiniQRMatrix x={20} y={11} scale={1} />
          <path
            d="M15 57 C 9 49, 10 41, 17 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M12.5 36.8 L 17.5 35.8 L 16.5 40.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 62 C 29 59, 39 55, 49 51"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="12 3 9 2"
          />
        </svg>
      );

    case 'browser':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="9" y="8" width="46" height="56" rx="7" fill="currentColor" fillOpacity="0.05" stroke="currentColor" strokeWidth="2" />
          <circle cx="15.5" cy="14" r="1.5" fill="currentColor" />
          <circle cx="20.5" cy="14" r="1.5" fill="currentColor" fillOpacity="0.6" />
          <circle cx="25.5" cy="14" r="1.5" fill="currentColor" fillOpacity="0.35" />
          <line x1="9" y1="19" x2="55" y2="19" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.35" />
          <MiniQRMatrix x="20" y="24" scale={1} />
          <rect x="20" y="54" width="24" height="3.2" rx="1.6" fill="currentColor" />
        </svg>
      );

    case 'ticket':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <path
            d="M12 8h40a3 3 0 0 1 3 3v34a4.5 4.5 0 0 0 0 9v7a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3v-7a4.5 4.5 0 0 0 0-9V11a3 3 0 0 1 3-3Z"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="2"
          />
          <MiniQRMatrix x="20" y="16" scale={1} />
          <line x1="14" y1="49.5" x2="50" y2="49.5" stroke="currentColor" strokeDasharray="3 2.5" strokeWidth="1.5" strokeOpacity="0.55" />
          <rect x="18" y="54.5" width="28" height="5" rx="2.5" fill="currentColor" />
        </svg>
      );

    case 'clipboard':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="22" y="5" width="20" height="7" rx="3.5" fill="currentColor" />
          <rect x="11" y="10" width="42" height="55" rx="6" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="2" />
          <MiniQRMatrix x="20" y="19" scale={1} />
          <path d="M11 53h42v6a6 6 0 0 1-6 6H17a6 6 0 0 1-6-6v-6Z" fill="currentColor" />
          <rect x="22" y="57.8" width="20" height="2.4" rx="1.2" fill="white" fillOpacity="0.92" />
        </svg>
      );

    case 'envelope':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          <rect x="15" y="9" width="34" height="32" rx="4" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.8" />
          <MiniQRMatrix x="21" y="14" scale={0.92} />
          <path
            d="M10 34l22 14 22-14v24a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V34Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="21" y="54.5" width="22" height="3" rx="1.5" fill="currentColor" />
        </svg>
      );

    case 'coffee':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          {/* Cup lid */}
          <path d="M17 11h30l-2-5H19l-2 5Z" fill="currentColor" />
          <rect x="13" y="11" width="38" height="4.5" rx="2.2" fill="currentColor" />
          {/* Tapered cup body */}
          <path
            d="M16 17h32l-4 46a3 3 0 0 1-3 2.5H23a3 3 0 0 1-3-2.5L16 17Z"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <MiniQRMatrix x="21.5" y="23" scale={0.88} />
          <rect x="22" y="52" width="20" height="6" rx="3" fill="currentColor" />
        </svg>
      );

    case 'bag':
      return (
        <svg viewBox="0 0 64 72" className="w-11 h-12" aria-hidden="true">
          {/* Top bag handle */}
          <path
            d="M23 16v-3a9 9 0 0 1 18 0v3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Bag body */}
          <path
            d="M13 16h38l3 44a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4l3-44Z"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <MiniQRMatrix x="20.5" y="23" scale={0.96} />
          <path d="M11 52h42l.6 8a4 4 0 0 1-4 4H14.4a4 4 0 0 1-4-4l.6-8Z" fill="currentColor" />
          <rect x="22" y="56.8" width="20" height="2.4" rx="1.2" fill="white" fillOpacity="0.92" />
        </svg>
      );
  }
}

export function DotPatternThumbnail({ style }: { style: DotStyle }) {
  switch (style) {
    case 'square':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <rect x="4" y="4" width="7" height="7" fill="currentColor" />
          <rect x="14.5" y="4" width="7" height="7" fill="currentColor" />
          <rect x="25" y="4" width="7" height="7" fill="currentColor" opacity="0.35" />
          <rect x="4" y="14.5" width="7" height="7" fill="currentColor" opacity="0.35" />
          <rect x="14.5" y="14.5" width="7" height="7" fill="currentColor" />
          <rect x="25" y="14.5" width="7" height="7" fill="currentColor" />
          <rect x="4" y="25" width="7" height="7" fill="currentColor" />
          <rect x="14.5" y="25" width="7" height="7" fill="currentColor" opacity="0.35" />
          <rect x="25" y="25" width="7" height="7" fill="currentColor" />
        </svg>
      );

    case 'rounded':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <rect x="4" y="4" width="7" height="7" rx="2.2" fill="currentColor" />
          <rect x="14.5" y="4" width="7" height="7" rx="2.2" fill="currentColor" />
          <rect x="25" y="4" width="7" height="7" rx="2.2" fill="currentColor" opacity="0.35" />
          <rect x="4" y="14.5" width="7" height="7" rx="2.2" fill="currentColor" opacity="0.35" />
          <rect x="14.5" y="14.5" width="7" height="7" rx="2.2" fill="currentColor" />
          <rect x="25" y="14.5" width="7" height="7" rx="2.2" fill="currentColor" />
          <rect x="4" y="25" width="7" height="7" rx="2.2" fill="currentColor" />
          <rect x="14.5" y="25" width="7" height="7" rx="2.2" fill="currentColor" opacity="0.35" />
          <rect x="25" y="25" width="7" height="7" rx="2.2" fill="currentColor" />
        </svg>
      );

    case 'extra-rounded':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <rect x="4" y="4" width="17.5" height="7" rx="3.5" fill="currentColor" />
          <circle cx="28.5" cy="7.5" r="3.5" fill="currentColor" opacity="0.35" />
          <circle cx="7.5" cy="18" r="3.5" fill="currentColor" opacity="0.35" />
          <rect x="14.5" y="14.5" width="17.5" height="7" rx="3.5" fill="currentColor" />
          <circle cx="7.5" cy="28.5" r="3.5" fill="currentColor" />
          <circle cx="18" cy="28.5" r="3.5" fill="currentColor" opacity="0.35" />
          <circle cx="28.5" cy="28.5" r="3.5" fill="currentColor" />
        </svg>
      );

    case 'dots':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <circle cx="7.5" cy="7.5" r="3.6" fill="currentColor" />
          <circle cx="18" cy="7.5" r="3.6" fill="currentColor" />
          <circle cx="28.5" cy="7.5" r="3.6" fill="currentColor" opacity="0.35" />
          <circle cx="7.5" cy="18" r="3.6" fill="currentColor" opacity="0.35" />
          <circle cx="18" cy="18" r="3.6" fill="currentColor" />
          <circle cx="28.5" cy="18" r="3.6" fill="currentColor" />
          <circle cx="7.5" cy="28.5" r="3.6" fill="currentColor" />
          <circle cx="18" cy="28.5" r="3.6" fill="currentColor" opacity="0.35" />
          <circle cx="28.5" cy="28.5" r="3.6" fill="currentColor" />
        </svg>
      );

    case 'classy-rounded':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <path d="M4 8a4 4 0 0 1 4-4h3v7H4V8Z" fill="currentColor" />
          <path d="M14.5 4H21.5v7h-7V4Z" fill="currentColor" />
          <path d="M25 4h3a4 4 0 0 1 4 4v3h-7V4Z" fill="currentColor" opacity="0.35" />
          <path d="M4 14.5h7v7H8a4 4 0 0 1-4-4v-3Z" fill="currentColor" opacity="0.35" />
          <path d="M14.5 14.5h7v7h-7v-7Z" fill="currentColor" />
          <path d="M25 14.5h7v3a4 4 0 0 1-4 4h-3v-7Z" fill="currentColor" />
          <path d="M4 28.5A3.5 3.5 0 0 1 7.5 25H11v7H4v-3.5Z" fill="currentColor" />
          <path d="M14.5 25h7v7h-7v-7Z" fill="currentColor" opacity="0.35" />
          <path d="M25 25h7v3.5a3.5 3.5 0 0 1-3.5 3.5H25v-7Z" fill="currentColor" />
        </svg>
      );

    case 'classy':
      return (
        <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
          <polygon points="7.5,3.5 11.5,7.5 7.5,11.5 3.5,7.5" fill="currentColor" />
          <polygon points="18,3.5 22,7.5 18,11.5 14,7.5" fill="currentColor" />
          <polygon points="28.5,3.5 32.5,7.5 28.5,11.5 24.5,7.5" fill="currentColor" opacity="0.35" />
          <polygon points="7.5,14 11.5,18 7.5,22 3.5,18" fill="currentColor" opacity="0.35" />
          <polygon points="18,14 22,18 18,22 14,18" fill="currentColor" />
          <polygon points="28.5,14 32.5,18 28.5,22 24.5,18" fill="currentColor" />
          <polygon points="7.5,24.5 11.5,28.5 7.5,32.5 3.5,28.5" fill="currentColor" />
          <polygon points="18,24.5 22,28.5 18,32.5 14,28.5" fill="currentColor" opacity="0.35" />
          <polygon points="28.5,24.5 32.5,28.5 28.5,32.5 24.5,28.5" fill="currentColor" />
        </svg>
      );
  }
}

export function EyeFrameThumbnail({ style }: { style: EyeStyle }) {
  return (
    <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
      {style === 'square' && (
        <>
          <rect x="4" y="4" width="24" height="24" rx="1" fill="none" stroke="currentColor" strokeWidth="3.5" />
          <rect x="11.5" y="11.5" width="9" height="9" rx="1" fill="currentColor" fillOpacity="0.28" />
        </>
      )}
      {style === 'extra-rounded' && (
        <>
          <rect x="4" y="4" width="24" height="24" rx="7.5" fill="none" stroke="currentColor" strokeWidth="3.5" />
          <rect x="11.5" y="11.5" width="9" height="9" rx="3" fill="currentColor" fillOpacity="0.28" />
        </>
      )}
      {style === 'dot' && (
        <>
          <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="3.5" />
          <circle cx="16" cy="16" r="4.5" fill="currentColor" fillOpacity="0.28" />
        </>
      )}
    </svg>
  );
}

export function EyeDotThumbnail({ style }: { style: EyeDotStyle }) {
  return (
    <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
      <rect
        x="4.5"
        y="4.5"
        width="23"
        height="23"
        rx={style === 'dot' ? '7' : '2'}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="2.5"
      />
      {style === 'dot' ? (
        <circle cx="16" cy="16" r="5.5" fill="currentColor" />
      ) : (
        <rect x="10.5" y="10.5" width="11" height="11" rx="1.2" fill="currentColor" />
      )}
    </svg>
  );
}
