import { QRDesignConfig } from '../types/qr';

export interface QRContrastReport {
  minRatio: number;
  isInverted: boolean;
  severity: 'ok' | 'warning' | 'danger';
  title: string;
  message: string;
  canSwap: boolean;
}

function parseHexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const rgbA = parseHexToRgb(hexA);
  const rgbB = parseHexToRgb(hexB);
  if (!rgbA || !rgbB) return 21;
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Evaluates QR code color scannability using WCAG relative luminance and
 * real-world camera inversion rules (dark modules on a light background scan best).
 */
export function evaluateQRScannability(
  design: QRDesignConfig
): QRContrastReport {
  const bgRgb = parseHexToRgb(design.bgColor) ?? [255, 255, 255];
  const fgRgb = parseHexToRgb(design.fgColor) ?? [17, 17, 19];
  const bgLum = relativeLuminance(bgRgb);
  const fgLum = relativeLuminance(fgRgb);

  const inkColors: string[] = [design.fgColor];
  if (design.useGradient && design.fgColorSecondary) {
    inkColors.push(design.fgColorSecondary);
  }
  if (design.customEyeColor && design.eyeColor) {
    inkColors.push(design.eyeColor);
  }

  let minRatio = 21;
  for (const ink of inkColors) {
    const ratio = getContrastRatio(ink, design.bgColor);
    if (ratio < minRatio) {
      minRatio = ratio;
    }
  }

  const isInverted = fgLum > bgLum + 0.08;
  const formattedRatio = minRatio.toFixed(1);

  if (minRatio < 2.2) {
    return {
      minRatio,
      isInverted,
      severity: 'danger',
      title: 'Hard to scan',
      message: `Very low contrast (${formattedRatio}:1). Most phone cameras won’t read this color combo.`,
      canSwap: false,
    };
  }

  if (isInverted) {
    return {
      minRatio,
      isInverted: true,
      severity: minRatio < 3.0 ? 'danger' : 'warning',
      title: 'Inverted colors',
      message:
        'Light dots on a dark background can fail on older cameras. Dark dots on light scan best.',
      canSwap: minRatio >= 3.0 && !design.useGradient,
    };
  }

  if (minRatio < 3.0) {
    return {
      minRatio,
      isInverted: false,
      severity: 'warning',
      title: 'Low contrast',
      message: `Contrast is ${formattedRatio}:1 — light or pastel colors may struggle in dim lighting.`,
      canSwap: false,
    };
  }

  return {
    minRatio,
    isInverted: false,
    severity: 'ok',
    title: 'Easy to scan',
    message: '',
    canSwap: false,
  };
}
