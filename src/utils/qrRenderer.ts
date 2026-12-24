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
    design.eyeDotStyle ||
    (design.eyeStyle === 'dot'
      ? 'dot'
      : design.eyeStyle === 'extra-rounded'
        ? 'dot'
        : 'square');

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
      ...(imageUrl && !imageUrl.startsWith('data:') ? { crossOrigin: 'anonymous' } : {}),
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

  const nestedSvg = normalizeNestedQrSvg(rawSvgText, qrSize);

  const rawLabel = (design.frameLabel || 'SCAN ME').trim().slice(0, 26);
  const label = escapeXml(rawLabel.toUpperCase());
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

  if (design.frameStyle === 'polaroid') {
    const width = 760;
    const height = 930;
    const qrX = (width - qrSize) / 2;
    const qrY = 52;
    const upper = rawLabel.toUpperCase();
    let formattedScript = rawLabel;
    if (upper === 'SCAN ME') formattedScript = 'Scan me!';
    else if (upper === 'VISIT SITE') formattedScript = 'Visit site!';
    else if (upper === 'JOIN WIFI' || upper === 'JOIN WI-FI') formattedScript = 'Join WiFi!';
    else if (upper === 'CHAT WITH US') formattedScript = 'Chat with us!';
    else if (upper === 'EMAIL US') formattedScript = 'Email us!';
    else if (upper === 'CALL US') formattedScript = 'Call us!';
    else if (upper === 'TEXT US') formattedScript = 'Text us!';
    else if (rawLabel === upper && /[A-Z]/.test(rawLabel)) {
      const lower = rawLabel.toLowerCase().replace(/\bwifi\b/g, 'WiFi').replace(/\bqr\b/g, 'QR');
      formattedScript = lower.charAt(0).toUpperCase() + lower.slice(1);
    }
    const scriptText = escapeXml(formattedScript);
    const scriptFontSize =
      formattedScript.length <= 9
        ? 112
        : formattedScript.length <= 13
          ? 96
          : formattedScript.length <= 17
            ? 80
            : 66;
    const arrowBaseY = qrY + qrSize;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="42" fill="${bg}"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <path d="M150 ${arrowBaseY + 168} C 96 ${arrowBaseY + 118}, 104 ${arrowBaseY + 54}, 162 ${arrowBaseY + 14}" fill="none" stroke="${frameColor}" stroke-width="8.5" stroke-linecap="round"/>
  <path d="M126 ${arrowBaseY + 24} L 164 ${arrowBaseY + 12} L 156 ${arrowBaseY + 50}" fill="none" stroke="${frameColor}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="434" y="${arrowBaseY + 156}" text-anchor="middle" transform="rotate(-11 434 ${arrowBaseY + 156})" font-family="'Sacramento', 'Bradley Hand', 'Segoe Script', cursive" font-size="${scriptFontSize}" font-weight="400" fill="${frameColor}">${scriptText}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'browser') {
    const width = 760;
    const height = 910;
    const qrX = (width - qrSize) / 2;
    const qrY = 120;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="42" fill="${bg}"/>
  <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="34" fill="none" stroke="${frameColor}" stroke-width="10"/>
  <line x1="16" y1="96" x2="${width - 16}" y2="96" stroke="${frameColor}" stroke-width="6"/>
  <circle cx="72" cy="56" r="13" fill="${frameColor}"/>
  <circle cx="114" cy="56" r="13" fill="${frameColor}" fill-opacity="0.65"/>
  <circle cx="156" cy="56" r="13" fill="${frameColor}" fill-opacity="0.35"/>
  <rect x="210" y="42" width="480" height="28" rx="14" fill="${frameColor}" fill-opacity="0.1"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <rect x="200" y="${qrY + qrSize + 26}" width="360" height="72" rx="36" fill="${frameColor}"/>
  <text x="${width / 2}" y="${qrY + qrSize + 73}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="32" font-weight="700" letter-spacing="2" fill="${labelTextColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'ticket') {
    const width = 760;
    const height = 910;
    const qrX = (width - qrSize) / 2;
    const qrY = 52;
    const tearY = qrY + qrSize + 44;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <path d="M52 14 H708 A38 38 0 0 1 746 52 V${tearY - 34} A34 34 0 0 0 746 ${tearY + 34} V858 A38 38 0 0 1 708 896 H52 A38 38 0 0 1 14 858 V${tearY + 34} A34 34 0 0 0 14 ${tearY - 34} V52 A38 38 0 0 1 52 14 Z" fill="${frameColor}"/>
  <rect x="44" y="40" width="${width - 88}" height="${qrSize + 24}" rx="28" fill="${bg}"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <line x1="64" y1="${tearY}" x2="${width - 64}" y2="${tearY}" stroke="${labelTextColor}" stroke-width="5" stroke-dasharray="16 14" stroke-opacity="0.55"/>
  <text x="${width / 2}" y="${tearY + 102}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="40" font-weight="800" letter-spacing="3.5" fill="${labelTextColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'clipboard') {
    const width = 760;
    const height = 940;
    const qrX = (width - qrSize) / 2;
    const qrY = 122;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="20" y="64" width="${width - 40}" height="${height - 84}" rx="42" fill="${bg}" stroke="${frameColor}" stroke-width="12"/>
  <rect x="230" y="22" width="300" height="76" rx="26" fill="${frameColor}"/>
  <circle cx="${width / 2}" cy="44" r="14" fill="${bg}"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <rect x="26" y="${qrY + qrSize + 28}" width="${width - 52}" height="106" rx="28" fill="${frameColor}"/>
  <text x="${width / 2}" y="${qrY + qrSize + 94}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="38" font-weight="700" letter-spacing="3" fill="${labelTextColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'envelope') {
    const width = 760;
    const height = 910;
    const qrX = (width - qrSize) / 2;
    const qrY = 48;
    const envTop = 430;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect x="44" y="28" width="${width - 88}" height="${qrSize + 44}" rx="32" fill="${bg}" stroke="${frameColor}" stroke-width="8"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <path d="M22 ${envTop + 260} L22 854 A36 36 0 0 0 58 890 H702 A36 36 0 0 0 738 854 V${envTop + 260} L380 792 Z" fill="${frameColor}"/>
  <path d="M22 ${envTop + 260} L380 792 L738 ${envTop + 260}" fill="none" stroke="${bg}" stroke-width="10" stroke-linejoin="round"/>
  <text x="${width / 2}" y="852" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="36" font-weight="800" letter-spacing="3" fill="${labelTextColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'coffee') {
    const width = 840;
    const height = 960;
    const qrX = 76;
    const qrY = 174;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <path d="M266 116 Q246 76 274 42" fill="none" stroke="${frameColor}" stroke-width="12" stroke-linecap="round"/>
  <path d="M396 116 Q376 76 404 42" fill="none" stroke="${frameColor}" stroke-width="12" stroke-linecap="round"/>
  <path d="M526 116 Q506 76 534 42" fill="none" stroke="${frameColor}" stroke-width="12" stroke-linecap="round"/>
  <path d="M726 248 H768 A56 56 0 0 1 824 304 V480 A56 56 0 0 1 768 536 H726" fill="none" stroke="${frameColor}" stroke-width="26" stroke-linecap="round"/>
  <rect x="44" y="148" width="698" height="690" rx="52" fill="${bg}" stroke="${frameColor}" stroke-width="14"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <rect x="18" y="854" width="750" height="84" rx="42" fill="${frameColor}"/>
  <text x="393" y="908" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="36" font-weight="800" letter-spacing="3" fill="${labelTextColor}">${label}</text>
</svg>`;
    return { svgText, width, height };
  }

  if (design.frameStyle === 'bag') {
    const width = 760;
    const height = 960;
    const qrX = (width - qrSize) / 2;
    const qrY = 154;
    const svgText = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <path d="M248 134 V96 A132 132 0 0 1 512 96 V134" fill="none" stroke="${frameColor}" stroke-width="22" stroke-linecap="round"/>
  <rect x="24" y="122" width="${width - 48}" height="814" rx="46" fill="${frameColor}"/>
  <rect x="46" y="142" width="${width - 92}" height="${qrSize + 24}" rx="30" fill="${bg}"/>
  <g transform="translate(${qrX}, ${qrY})">${nestedSvg}</g>
  <text x="${width / 2}" y="886" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif" font-size="40" font-weight="800" letter-spacing="3.5" fill="${labelTextColor}">${label}</text>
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

export function normalizeNestedQrSvg(rawSvgText: string, qrSize: number): string {
  let nestedSvg = rawSvgText.replace(/<\?xml[^>]*\?>/g, '').trim();
  const openTagMatch = nestedSvg.match(/^<svg\b[^>]*>/);
  if (openTagMatch) {
    let openTag = openTagMatch[0];
    if (!/\bviewBox\s*=/.test(openTag)) {
      openTag = openTag.replace(/^<svg\b/, `<svg viewBox="0 0 ${qrSize} ${qrSize}"`);
    }
    if (!/\bxmlns:xlink\s*=/.test(openTag) && /\bxlink:href\s*=/.test(nestedSvg)) {
      openTag = openTag.replace(
        /^<svg\b/,
        '<svg xmlns:xlink="http://www.w3.org/1999/xlink"'
      );
    }
    nestedSvg = openTag + nestedSvg.slice(openTagMatch[0].length);
  }
  return nestedSvg;
}

export function ensureMasterSvgNamespaces(svgText: string): string {
  if (!/\bxmlns:xlink\s*=/.test(svgText) && /\bxlink:href\s*=/.test(svgText)) {
    return svgText.replace(
      /^<svg\b/,
      '<svg xmlns:xlink="http://www.w3.org/1999/xlink"'
    );
  }
  return svgText;
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function svgToBase64DataUrl(svgText: string): string {
  const bytes = new TextEncoder().encode(svgText);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load SVG image'));
    img.src = src;
  });
}

export async function rasterizeSvgToPngBlob(
  svgText: string,
  targetWidth: number,
  targetHeight: number
): Promise<Blob> {
  const safeSvg = ensureMasterSvgNamespaces(svgText);
  const svgBlob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    let img: HTMLImageElement;
    try {
      img = await loadImage(svgUrl);
    } catch {
      img = await loadImage(svgToBase64DataUrl(safeSvg));
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas context');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Failed to encode PNG'));
            return;
          }
          resolve(blob);
        },
        'image/png',
        1.0
      );
    });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function downloadQRAsSvg(
  data: string,
  design: QRDesignConfig,
  filenameBase: string
): Promise<void> {
  const { svgText } = await generateCompositeSvg(data, design);
  const safeSvg = ensureMasterSvgNamespaces(svgText);
  const blob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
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
  const pngBlob = await rasterizeSvgToPngBlob(svgText, targetWidth, targetHeight);
  const safeName = filenameBase.replace(/[^a-z0-9-_]+/gi, '-').toLowerCase() || 'qr-studio';
  triggerFileDownload(pngBlob, `${safeName}-2048px.png`);
}
