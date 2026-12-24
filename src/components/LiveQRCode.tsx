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

  const label = (design.frameLabel || 'SCAN ME').trim().toUpperCase();
  const frameColor = design.frameColor || '#111111';
  const labelTextColor = getReadableTextColor(frameColor);
  const isLightFrame = labelTextColor === '#111111';

  if (design.frameStyle === 'none') {
    return (
      <div
        className="inline-flex flex-col items-center p-4 sm:p-5 rounded-[26px] border border-white/80 dark:border-white/15 shadow-[0_20px_50px_rgba(2,132,199,0.13)] dark:shadow-[0_24px_64px_rgba(124,77,255,0.18),0_14px_36px_rgba(0,0,0,0.6)] transition-all duration-200"
        style={{ backgroundColor: design.bgColor }}
      >
        {qrCanvas}
      </div>
    );
  }

  if (design.frameStyle === 'bottom-pill') {
    return (
      <div
        className="inline-flex flex-col items-center px-5 pt-5 pb-4 rounded-[26px] border border-[#E5E7EB] dark:border-[#27272D] shadow-[0_12px_36px_rgba(0,0,0,0.07)]"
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
        className="inline-flex flex-col items-center px-5 pt-4 pb-5 rounded-[26px] border shadow-[0_12px_36px_rgba(0,0,0,0.07)]"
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
        className="inline-flex flex-col items-center px-5 pt-5 pb-4 rounded-[26px] shadow-[0_12px_36px_rgba(0,0,0,0.07)]"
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
