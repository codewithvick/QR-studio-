import { useEffect, useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { QRDesignConfig } from '../types/qr';
import { buildQRCodeStylingOptions } from '../utils/qrRenderer';
import { getReadableTextColor } from '../utils/qrPayload';

interface LiveQRCodeProps {
  data: string;
  design: QRDesignConfig;
  size?: number;
  compact?: boolean;
}

function formatScriptLabel(raw: string): string {
  const trimmed = (raw || 'Scan me!').trim();
  if (!trimmed) return 'Scan me!';
  const upper = trimmed.toUpperCase();
  if (upper === 'SCAN ME') return 'Scan me!';
  if (upper === 'VISIT SITE') return 'Visit site!';
  if (upper === 'JOIN WIFI' || upper === 'JOIN WI-FI') return 'Join WiFi!';
  if (upper === 'CHAT WITH US') return 'Chat with us!';
  if (upper === 'EMAIL US') return 'Email us!';
  if (upper === 'CALL US') return 'Call us!';
  if (upper === 'TEXT US') return 'Text us!';
  // If the label is all uppercase, convert to clean sentence case so cursive script stays readable
  if (trimmed === upper && /[A-Z]/.test(trimmed)) {
    const lower = trimmed.toLowerCase().replace(/\bwifi\b/g, 'WiFi').replace(/\bqr\b/g, 'QR');
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return trimmed;
}

export function LiveQRCode({
  data,
  design,
  size = 216,
  compact = false,
}: LiveQRCodeProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    async function renderMatrix() {
      try {
        const options = buildQRCodeStylingOptions(data, design, size);
        const qr = new QRCodeStyling(options);
        const raw = await qr.getRawData('svg');
        if (cancelled || !raw) return;

        let text = '';
        if (raw instanceof Blob) {
          text = await raw.text();
        } else {
          text = new TextDecoder().decode(raw);
        }

        if (cancelled) return;

        // Normalize root <svg> so it cleanly scales to exact container size with zero overflow/duplication
        const normalized = text
          .replace(/<\?xml[^>]*\?>/g, '')
          .replace(
            /<svg\b([^>]*)>/,
            (_match, attrs: string) => {
              const cleaned = attrs
                .replace(/\swidth="[^"]*"/g, '')
                .replace(/\sheight="[^"]*"/g, '');
              const hasViewBox = /viewBox=/i.test(cleaned);
              return `<svg${cleaned}${hasViewBox ? '' : ` viewBox="0 0 ${size} ${size}"`} width="100%" height="100%">`;
            }
          )
          .trim();

        setSvgMarkup(normalized);
      } catch {
        // Keep last valid SVG on transient render failure
      }
    }

    renderMatrix();

    return () => {
      cancelled = true;
    };
  }, [data, design, size]);

  // Single atomic SVG host — impossible for duplicate stacked QR codes to appear
  const qrCanvas = (
    <div
      style={{ width: size, height: size }}
      className="flex items-center justify-center overflow-hidden [&>svg]:w-full [&>svg]:h-full [&>svg]:block"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );

  if (compact) {
    return (
      <div
        className="inline-flex items-center justify-center rounded-xl overflow-hidden border border-[#E5E7EB] dark:border-[#27272D]"
        style={{ backgroundColor: design.bgColor }}
      >
        {qrCanvas}
      </div>
    );
  }

  const rawLabel = (design.frameLabel || 'SCAN ME').trim();
  const label = rawLabel.toUpperCase();
  const frameColor = design.frameColor || '#111111';
  const labelTextColor = getReadableTextColor(frameColor);
  const isLightFrame = labelTextColor === '#111111';

  if (design.frameStyle === 'none') {
    return (
      <div
        className="inline-flex flex-col items-center p-3.5 sm:p-4 rounded-[20px] border border-zinc-200/80 dark:border-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.06)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.5)] transition-all duration-200"
        style={{ backgroundColor: design.bgColor }}
      >
        {qrCanvas}
      </div>
    );
  }

  if (design.frameStyle === 'bottom-pill') {
    return (
      <div
        className="inline-flex flex-col items-center px-5 pt-5 pb-4 rounded-[26px] border border-[#E5E7EB] dark:border-white/12 shadow-[0_14px_38px_rgba(0,0,0,0.09)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
        style={{ backgroundColor: design.bgColor }}
      >
        {qrCanvas}
        <div
          className="mt-3.5 px-6 py-2 rounded-full text-[12px] font-bold tracking-[0.12em] whitespace-nowrap"
          style={{ backgroundColor: frameColor, color: labelTextColor }}
        >
          {label}
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'top-badge') {
    return (
      <div
        className="inline-flex flex-col items-center px-5 pt-4 pb-5 rounded-[26px] border shadow-[0_14px_38px_rgba(0,0,0,0.09)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
        style={{
          backgroundColor: design.bgColor,
          borderColor: `${frameColor}33`,
        }}
      >
        <div className="relative mb-3.5 flex flex-col items-center">
          <div
            className="px-6 py-2 rounded-xl text-[12px] font-bold tracking-[0.12em] whitespace-nowrap"
            style={{ backgroundColor: frameColor, color: labelTextColor }}
          >
            {label}
          </div>
          <div
            className="w-2.5 h-2.5 rotate-45 -mt-1.5"
            style={{ backgroundColor: frameColor }}
          />
        </div>
        {qrCanvas}
      </div>
    );
  }

  if (design.frameStyle === 'minimal-border') {
    return (
      <div
        className="inline-flex flex-col items-center px-5 pt-5 pb-4 rounded-[26px] shadow-[0_14px_38px_rgba(0,0,0,0.09)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)]"
        style={{
          backgroundColor: design.bgColor,
          border: `3.5px solid ${frameColor}`,
        }}
      >
        {qrCanvas}
        <div
          className="w-full mt-3 pt-2.5 text-center text-[12.5px] font-bold tracking-[0.14em] whitespace-nowrap border-t"
          style={{
            color: frameColor,
            borderColor: `${frameColor}26`,
          }}
        >
          {label}
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'polaroid') {
    const scriptLabel = formatScriptLabel(rawLabel);
    const scriptFontSize =
      scriptLabel.length <= 9
        ? 40
        : scriptLabel.length <= 13
          ? 34
          : scriptLabel.length <= 17
            ? 28
            : 23;
    return (
      <div
        className="inline-flex flex-col items-center px-5 pt-5 pb-4 rounded-[22px] border border-zinc-200/80 dark:border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.08)]"
        style={{ backgroundColor: design.bgColor }}
      >
        {qrCanvas}
        {/* Unified vector sweeping ink arrow + tilted handwritten script (guaranteed zero overlap & zero overflow) */}
        <svg
          viewBox="0 0 240 78"
          style={{ width: size }}
          className="h-[74px] -mt-1 select-none overflow-visible"
          fill="none"
          aria-label={scriptLabel}
        >
          {/* Organic sweeping curved ink arrow on the left pointing up-right toward bottom-left QR finder */}
          <path
            d="M34 60 C 14 43, 16 20, 38 6"
            stroke={frameColor}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M25 9 L 39 5 L 36 19"
            stroke={frameColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="138"
            y="54"
            textAnchor="middle"
            transform="rotate(-11 138 54)"
            fill={frameColor}
            fontSize={scriptFontSize}
            fontWeight="400"
            style={{
              fontFamily: "'Sacramento', 'Bradley Hand', 'Segoe Script', cursive",
            }}
          >
            {scriptLabel}
          </text>
        </svg>
      </div>
    );
  }

  if (design.frameStyle === 'browser') {
    return (
      <div
        className="inline-flex flex-col items-center rounded-[24px] overflow-hidden shadow-[0_16px_42px_rgba(0,0,0,0.12)]"
        style={{
          backgroundColor: design.bgColor,
          border: `3.5px solid ${frameColor}`,
        }}
      >
        <div
          className="w-full px-4 py-2.5 flex items-center gap-1.5 border-b-2"
          style={{ borderColor: frameColor }}
        >
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: frameColor }} />
          <span className="w-2.5 h-2.5 rounded-full opacity-60" style={{ backgroundColor: frameColor }} />
          <span className="w-2.5 h-2.5 rounded-full opacity-35" style={{ backgroundColor: frameColor }} />
          <span
            className="ml-2 flex-1 h-2.5 rounded-full opacity-15"
            style={{ backgroundColor: frameColor }}
          />
        </div>
        <div className="px-4 pt-3.5 pb-4 flex flex-col items-center">
          {qrCanvas}
          <div
            className="mt-3 px-5 py-1.5 rounded-full text-[11.5px] font-bold tracking-[0.12em] whitespace-nowrap"
            style={{ backgroundColor: frameColor, color: labelTextColor }}
          >
            {label}
          </div>
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'ticket') {
    return (
      <div
        className="relative inline-flex flex-col items-center p-3.5 pb-4 rounded-[26px] shadow-[0_16px_42px_rgba(0,0,0,0.14)]"
        style={{ backgroundColor: frameColor }}
      >
        <div
          className="p-2.5 rounded-[18px] overflow-hidden"
          style={{ backgroundColor: design.bgColor }}
        >
          {qrCanvas}
        </div>
        <div className="relative w-full mt-3.5 pt-3 border-t-2 border-dashed flex items-center justify-center" style={{ borderColor: `${labelTextColor}66` }}>
          <span className="absolute -left-5.5 -top-2.5 w-4.5 h-4.5 rounded-full bg-white dark:bg-[#121215]" />
          <span className="absolute -right-5.5 -top-2.5 w-4.5 h-4.5 rounded-full bg-white dark:bg-[#121215]" />
          <span
            className="text-[13px] font-extrabold tracking-[0.15em] whitespace-nowrap"
            style={{ color: labelTextColor }}
          >
            {label}
          </span>
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'clipboard') {
    return (
      <div className="relative inline-flex flex-col items-center pt-3">
        <div
          className="w-24 h-6 rounded-t-xl rounded-b-md flex items-center justify-center -mb-3 z-10 shadow-xs"
          style={{ backgroundColor: frameColor }}
        >
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: design.bgColor }} />
        </div>
        <div
          className="inline-flex flex-col items-center pt-5 px-4 pb-3 rounded-[24px] shadow-[0_16px_42px_rgba(0,0,0,0.12)]"
          style={{
            backgroundColor: design.bgColor,
            border: `4px solid ${frameColor}`,
          }}
        >
          {qrCanvas}
          <div
            className="w-full mt-3 py-2 px-4 rounded-xl text-center text-[12.5px] font-bold tracking-[0.14em] whitespace-nowrap"
            style={{ backgroundColor: frameColor, color: labelTextColor }}
          >
            {label}
          </div>
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'envelope') {
    return (
      <div
        className="inline-flex flex-col items-center p-[3px] rounded-[24px] overflow-hidden shadow-[0_16px_42px_rgba(0,0,0,0.14)]"
        style={{ backgroundColor: frameColor }}
      >
        <div
          className="w-full rounded-t-[21px] p-3.5 pb-4 flex items-center justify-center"
          style={{ backgroundColor: design.bgColor }}
        >
          {qrCanvas}
        </div>
        {/* Seamless V-flap envelope pocket with zero corner seam */}
        <div className="relative w-full -mt-4">
          <svg
            viewBox="0 0 240 62"
            preserveAspectRatio="none"
            className="w-full h-[56px] block"
            aria-hidden="true"
          >
            <path d="M0 4 L120 28 L240 4 L240 62 L0 62 Z" fill={frameColor} />
            <path
              d="M0 4 L120 28 L240 4"
              fill="none"
              stroke={design.bgColor}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="absolute inset-x-0 bottom-[11px] text-center text-[12px] font-extrabold tracking-[0.14em] whitespace-nowrap"
            style={{ color: labelTextColor }}
          >
            {label}
          </span>
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'coffee') {
    return (
      <div className="inline-flex flex-col items-center">
        {/* Steam lines */}
        <svg viewBox="0 0 120 26" className="w-28 h-6 mb-1" fill="none" stroke={frameColor} strokeWidth="3.5" strokeLinecap="round">
          <path d="M30 22 Q24 12 32 4" />
          <path d="M60 22 Q54 12 62 4" />
          <path d="M90 22 Q84 12 92 4" />
        </svg>
        {/* Cup body + handle */}
        <div className="flex items-center">
          <div
            className="p-3.5 rounded-[24px] shadow-[0_14px_38px_rgba(0,0,0,0.12)]"
            style={{
              backgroundColor: design.bgColor,
              border: `4px solid ${frameColor}`,
            }}
          >
            {qrCanvas}
          </div>
          <div
            className="w-6 h-20 -ml-1 rounded-r-2xl border-[5px] border-l-0"
            style={{ borderColor: frameColor }}
          />
        </div>
        {/* Saucer label */}
        <div
          className="mt-2 px-7 py-2 rounded-full text-[12px] font-extrabold tracking-[0.14em] whitespace-nowrap shadow-xs"
          style={{ backgroundColor: frameColor, color: labelTextColor }}
        >
          {label}
        </div>
      </div>
    );
  }

  if (design.frameStyle === 'bag') {
    return (
      <div className="inline-flex flex-col items-center">
        {/* Proportional vector tote bag handle */}
        <svg
          viewBox="0 0 120 32"
          className="w-28 h-7.5 -mb-1 shrink-0"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M24 32 V19 C24 6, 96 6, 96 19 V32"
            stroke={frameColor}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
        </svg>
        <div
          className="inline-flex flex-col items-center p-3.5 pb-4 rounded-[26px] shadow-[0_16px_42px_rgba(0,0,0,0.14)]"
          style={{ backgroundColor: frameColor }}
        >
          <div
            className="p-2.5 rounded-[18px] overflow-hidden"
            style={{ backgroundColor: design.bgColor }}
          >
            {qrCanvas}
          </div>
          <div
            className="mt-3 text-[12.5px] font-extrabold tracking-[0.15em] whitespace-nowrap"
            style={{ color: labelTextColor }}
          >
            {label}
          </div>
        </div>
      </div>
    );
  }

  // scan-card (Tactile Share-as-Card style)
  return (
    <div
      className="inline-flex flex-col items-center p-4 pb-4 rounded-[28px] shadow-[0_16px_42px_rgba(0,0,0,0.14)] border border-black/5"
      style={{ backgroundColor: frameColor }}
    >
      <div
        className="p-2.5 rounded-[20px] overflow-hidden shadow-xs"
        style={{ backgroundColor: design.bgColor }}
      >
        {qrCanvas}
      </div>
      <div
        className="mt-3 text-[13.5px] font-bold tracking-[0.14em] whitespace-nowrap"
        style={{ color: labelTextColor }}
      >
        {label}
      </div>
      {design.showBadge && (
        <div
          className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-[0.02em]"
          style={{
            backgroundColor: isLightFrame
              ? 'rgba(17,17,17,0.08)'
              : 'rgba(255,255,255,0.11)',
            color: isLightFrame ? '#111111' : 'rgba(255,255,255,0.88)',
          }}
        >
          <span className="w-2 h-2 rounded-[2px] bg-[#FFE01B] shrink-0" />
          Made with QR Studio
        </div>
      )}
    </div>
  );
}
