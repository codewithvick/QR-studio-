import QRCodeStyling, { Options as QRCodeStylingOptions } from 'qr-code-styling';
import { QRDesignConfig } from '../types/qr';
import { getPresetLogoDataUrl } from '../data/qrCatalog';
import { getReadableTextColor } from './qrPayload';

function wrapCustomLogoWithShape(
  dataUrl: string,
  shape: QRDesignConfig['logoShape']
): string {
  const rx = shape === 'circle' ? 48 : shape === 'square' ? 8 : 22;
  const innerRx = shape === 'circle' ? 42 : shape === 'square' ? 4 : 16;
  const safeHref = dataUrl.replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <defs>
      <clipPath id="qr-logo-clip">
        <rect x="10" y="10" width="76" height="76" rx="${innerRx}" />
      </clipPath>
    </defs>
    <rect x="2" y="2" width="92" height="92" rx="${rx}" fill="#FFFFFF" />
    <image href="${safeHref}" x="10" y="10" width="76" height="76" preserveAspectRatio="xMidYMid slice" clip-path="url(#qr-logo-clip)" />
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function buildQRCodeStylingOptions(
  data: string,
  design: QRDesignConfig,
  size = 280
): QRCodeStylingOptions {
  const shape = design.logoShape || 'rounded';
  const imageUrl =
    design.logoPreset === 'custom'
      ? design.customLogoDataUrl
        ? wrapCustomLogoWithShape(design.customLogoDataUrl, shape)
        : undefined
      : getPresetLogoDataUrl(design.logoPreset, design.fgColor, shape);

  const rotationRad = ((design.gradientAngle % 360) * Math.PI) / 180;

  const dotsOptions: QRCodeStylingOptions['dotsOptions'] = design.useGradient
    ? {
        type: design.dotStyle,
        gradient: {
          type: 'linear',
          rotation: rotationRad,
          colorStops: [
            { offset: 0, color: design.fgColor },
            { offset: 1, color: design.fgColorSecondary },
          ],
        },
      }
    : {
        type: design.dotStyle,
        color: design.fgColor,
      };

  const eyeColor = design.customEyeColor ? design.eyeColor : design.fgColor;

  const cornersDotType =
    design.eyeStyle === 'dot'
      ? 'dot'
      : design.eyeStyle === 'extra-rounded'
        ? 'dot'
        : 'square';

  const logoSize = Math.min(0.4, Math.max(0.22, design.logoSize || 0.34));

  return {
    width: size,
    height: size,
    type: 'svg',
    data: data || 'https://yourdomain.com',
    margin: Math.round((design.margin / 280) * size),
    qrOptions: {
      errorCorrectionLevel: design.errorCorrection,
    },
    dotsOptions,
    backgroundOptions: {
      color: design.bgColor,
    },
    cornersSquareOptions: {
      type: design.eyeStyle,
      color: eyeColor,
    },
    cornersDotOptions: {
      type: cornersDotType,
      color: eyeColor,
    },
    image: imageUrl,
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: logoSize,
      margin: Math.max(4, Math.round(size * 0.02)),
      crossOrigin: 'anonymous',
    },
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a print-ready composite SVG string containing both the genuinely scannable
 * qr-code-styling SVG matrix and the user's selected Frame + CTA label.
 */
export async function generateCompositeSvg(
  data: string,
  design: QRDesignConfig
): Promise<{ svgText: string; width: number; height: number }> {
  const qrSize = 640;
  const instance = new QRCodeStyling(buildQRCodeStylingOptions(data, design, qrSize));
  const rawBlob = await instance.getRawData('svg');
  if (!rawBlob) {
    throw new Error('Failed to generate QR SVG data.');
  }

  let rawSvgText = '';
  if (rawBlob instanceof Blob) {
    rawSvgText = await rawBlob.text();
  } else {
    rawSvgText = new TextDecoder().decode(rawBlob);
  }

  // Normalize inner SVG so it can be cleanly nested inside our master SVG coordinate system
  const nestedSvg = rawSvgText
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/<svg\b/, `<svg viewBox="0 0 ${qrSize} ${qrSize}"`)
    .trim();

  const label = escapeXml((design.frameLabel || 'SCAN ME').trim().toUpperCase().slice(0, 26));
  const frameColor = design.frameColor || '#111111';
  const labelTextColor = getReadableTextColor(frameColor);
  const bg = design.bgColor || '#FFFFFF';

  if (design.frameStyle === 'none') {
    const pad = 32;
    const total = qrSize + pad * 2;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}">
  <rect x="0" y="0" width="${total}" height="${total}" rx="28" fill="${bg}"/>
  <g transform="translate(${pad}, ${pad})">${nestedSvg}</g>
</svg>`;
    return { svgText, width: total, height: total };
  }

  if (design.frameStyle === 'bottom-pill') {
    const width = 740;
    const height = 860;
    const qrX = (width - qrSize) / 2;
    const qrY = 44;
    const pillW = Math.min(540, Math.max(260, label.length * 24 + 96));
    const pillX = (width - pillW) / 2;
    const pillY = qrY + qrSize + 36;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="44" fill="${bg}"/>
  <rect x="10" y="10" width="${width - 20}" height="${height - 20}" rx="38" fill="none" stroke="#E5E7EB" stroke-width="3"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <rect x="${pillX}" y="${pillY}" width="${pillW}" height="88" rx="44" fill="${frameColor}"/>
  <text x="${width / 2}" y="${pillY + 56}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="34" font-weight="700" letter-spacing="2.5" fill="${labelTextColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'top-badge') {
    const width = 740;
    const height = 870;
    const badgeW = Math.min(540, Math.max(260, label.length * 24 + 96));
    const badgeX = (width - badgeW) / 2;
    const badgeY = 38;
    const qrX = (width - qrSize) / 2;
    const qrY = 166;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="44" fill="${bg}"/>
  <rect x="10" y="10" width="${width - 20}" height="${height - 20}" rx="38" fill="none" stroke="${frameColor}" stroke-width="4" stroke-opacity="0.22"/>
  <rect x="${badgeX}" y="${badgeY}" width="${badgeW}" height="86" rx="22" fill="${frameColor}"/>
  <polygon points="${width / 2 - 16},${badgeY + 86} ${width / 2 + 16},${badgeY + 86} ${width / 2},${badgeY + 104}" fill="${frameColor}"/>
  <text x="${width / 2}" y="${badgeY + 55}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="34" font-weight="700" letter-spacing="2.5" fill="${labelTextColor}">${label}</text>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'minimal-border') {
    const width = 760;
    const height = 860;
    const qrX = (width - qrSize) / 2;
    const qrY = 56;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="48" fill="${bg}"/>
  <rect x="18" y="18" width="${width - 36}" height="${height - 36}" rx="36" fill="none" stroke="${frameColor}" stroke-width="10"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <line x1="88" y1="${qrY + qrSize + 24}" x2="${width - 88}" y2="${qrY + qrSize + 24}" stroke="${frameColor}" stroke-width="2" stroke-opacity="0.16"/>
  <text x="${width / 2}" y="${qrY + qrSize + 96}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="36" font-weight="700" letter-spacing="3" fill="${frameColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  // scan-card
  const width = 760;
  const height = design.showBadge ? 948 : 890;
  const qrX = (width - qrSize) / 2;
  const qrY = 56;
  const isLightFrame = labelTextColor === '#111111';
  const badgeMarkup = design.showBadge
    ? `<rect x="${width / 2 - 146}" y="${height - 74}" width="292" height="44" rx="22" fill="${isLightFrame ? 'rgba(17,17,17,0.08)' : 'rgba(255,255,255,0.12)'}"/>
  <rect x="${width / 2 - 118}" y="${height - 59}" width="14" height="14" rx="4" fill="#FFE01B"/>
  <text x="${width / 2 + 10}" y="${height - 46}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="20" font-weight="600" fill="${isLightFrame ? '#111111' : 'rgba(255,255,255,0.88)'}">Made with QR Studio</text>`
    : '';
  const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="52" fill="${frameColor}"/>
  <rect x="34" y="34" width="${width - 68}" height="${qrSize + 44}" rx="34" fill="${bg}"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <text x="${width / 2}" y="${design.showBadge ? height - 108 : height - 64}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="40" font-weight="700" letter-spacing="3.5" fill="${labelTextColor}">${label}</text>
  ${badgeMarkup}
</svg>`;
  return { svgText, width, height };
}

function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadQRAsSvg(
  data: string,
  design: QRDesignConfig,
  filenameBase: string
): Promise<void> {
  const { svgText } = await generateCompositeSvg(data, design);
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const safeName = filenameBase.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'qr-studio';
  triggerFileDownload(blob, `${safeName}.svg`);
}

export async function downloadQRAsPng(
  data: string,
  design: QRDesignConfig,
  filenameBase: string,
  targetWidth = 2048
): Promise<void> {
  const { svgText, width, height } = await generateCompositeSvg(data, design);
  const scale = targetWidth / width;
  const targetHeight = Math.round(height * scale);

  const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not initialize canvas context'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        canvas.toBlob(
          (pngBlob) => {
            if (!pngBlob) {
              reject(new Error('Failed to encode PNG'));
              return;
            }
            const safeName = filenameBase.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'qr-studio';
            triggerFileDownload(pngBlob, `${safeName}-2048px.png`);
            resolve();
          },
          'image/png',
          1.0
        );
      };
      img.onerror = () => reject(new Error('Failed to rasterize SVG to PNG'));
      img.src = svgUrl;
    });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
