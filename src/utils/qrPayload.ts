import { QRContentData, QRMode, QRTypeId } from '../types/qr';

export const DYNAMIC_BASE_URL = 'https://qr.yourdomain.com/q/';

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-_]+/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .slice(0, 64);
}

export function finalizeSlug(input: string): string {
  return sanitizeSlug(input).replace(/-+$/, '') || 'qr-link';
}

export function generateRandomSlug(prefix = 'links'): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${finalizeSlug(prefix).slice(0, 12)}-${suffix}`;
}

export function getMonogramInitials(name: string): string {
  const cleaned = (name || '').trim();
  if (!cleaned) return 'QR';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function escapeWifiField(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

function ensureHttp(url: string, fallback: string): string {
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const KNOWN_DIAL_CODES = [
  '+971', '+966', '+880', '+353', '+351', '+254', '+234', '+233', '+212',
  '+92', '+91', '+90', '+82', '+81', '+65', '+64', '+63', '+62', '+61', '+60',
  '+57', '+55', '+54', '+52', '+49', '+48', '+47', '+46', '+44', '+41', '+39',
  '+34', '+33', '+31', '+27', '+20', '+1',
];

export function formatInternationalPhone(
  countryCode: string | undefined,
  rawNumber: string
): { e164: string; display: string; dialCode: string; local: string } {
  const trimmed = (rawNumber || '').trim();
  const fallbackDial = (countryCode || '+1').trim() || '+1';

  if (!trimmed) {
    return { e164: '', display: '', dialCode: fallbackDial, local: '' };
  }

  // If the user explicitly typed a leading + (e.g. +234901104625), honor it and NEVER double-prefix!
  if (trimmed.startsWith('+')) {
    const allDigits = trimmed.replace(/[^\d]/g, '');
    const e164 = allDigits ? `+${allDigits}` : '';
    const matchedDial =
      KNOWN_DIAL_CODES.find((code) => e164.startsWith(code)) || fallbackDial;
    const localPart = e164.startsWith(matchedDial)
      ? e164.slice(matchedDial.length)
      : allDigits;
    return {
      e164,
      display: localPart ? `${matchedDial} ${localPart}` : e164,
      dialCode: matchedDial,
      local: localPart,
    };
  }

  const dialDigits = fallbackDial.replace(/[^\d]/g, '');
  let localDigits = trimmed.replace(/[^\d]/g, '');

  // If user pasted number already starting with the selected country dial digits (e.g. 234901... with +234)
  if (dialDigits.length >= 2 && localDigits.startsWith(dialDigits) && localDigits.length > dialDigits.length + 6) {
    localDigits = localDigits.slice(dialDigits.length);
  }

  // Strip local trunk leading zeros (e.g. 0901104625 -> 901104625)
  localDigits = localDigits.replace(/^0+/, '');

  const normalizedDial = dialDigits ? `+${dialDigits}` : '+1';
  const e164 = localDigits ? `${normalizedDial}${localDigits}` : '';
  const display = localDigits ? `${normalizedDial} ${localDigits}` : '';

  return { e164, display, dialCode: normalizedDial, local: localDigits };
}

export function buildStaticPayload(type: QRTypeId, content: QRContentData): string {
  switch (type) {
    case 'website':
      return ensureHttp(content.websiteUrl, 'https://yourdomain.com');

    case 'wifi': {
      const rawSsid = (content.wifiSsid || '').trim();
      const rawPass = (content.wifiPassword || '').trim();
      const enc =
        content.wifiEncryption === 'nopass' || !rawPass
          ? 'nopass'
          : content.wifiEncryption || 'WPA';
      const ssid = escapeWifiField(rawSsid || 'Guest-WiFi');
      const passSegment = enc === 'nopass' ? '' : `P:${escapeWifiField(rawPass)};`;
      const hiddenSegment = content.wifiHidden ? 'H:true;' : '';
      return `WIFI:T:${enc};S:${ssid};${passSegment}${hiddenSegment};`;
    }

    case 'whatsapp': {
      const formatted = formatInternationalPhone(
        content.whatsappCountryCode,
        content.whatsappPhone
      );
      const digits = formatted.e164.replace(/[^\d]/g, '');
      const text = content.whatsappMessage.trim()
        ? `?text=${encodeURIComponent(content.whatsappMessage.trim())}`
        : '';
      return `https://wa.me/${digits || '14155550199'}${text}`;
    }

    case 'vcard': {
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${content.vcardFullName || 'Alex Mercer'}`,
        content.vcardCompany ? `ORG:${content.vcardCompany}` : '',
        content.vcardRole ? `TITLE:${content.vcardRole}` : '',
        content.vcardPhone ? `TEL;TYPE=CELL:${content.vcardPhone}` : '',
        content.vcardEmail ? `EMAIL:${content.vcardEmail}` : '',
        content.vcardWebsite ? `URL:${ensureHttp(content.vcardWebsite, '')}` : '',
        content.vcardBio ? `NOTE:${content.vcardBio.replace(/\n/g, ' ')}` : '',
        'END:VCARD',
      ].filter(Boolean);
      return lines.join('\n');
    }

    case 'links': {
      const firstUrl = content.linksItems[0]?.url;
      return ensureHttp(firstUrl || 'https://yourdomain.com/links', 'https://yourdomain.com/links');
    }

    case 'menu':
      return ensureHttp(content.menuExternalUrl, 'https://yourdomain.com/menu');

    case 'pdf':
      return ensureHttp(content.pdfUrl, 'https://yourdomain.com/docs/catalog.pdf');

    case 'business':
      return ensureHttp(content.businessWebsite, 'https://yourdomain.com');

    case 'event':
      return ensureHttp(content.eventRsvpUrl, 'https://yourdomain.com/event');

    case 'coupon':
      return ensureHttp(content.couponUrl, 'https://yourdomain.com/offer');

    case 'review':
      return ensureHttp(content.reviewUrl, 'https://g.page/r/your-business/review');

    case 'forms':
      return ensureHttp(content.formDestinationUrl, 'https://yourdomain.com/form');

    case 'video':
      return ensureHttp(content.videoUrl, 'https://vimeo.com/902418221');

    case 'mp3':
      return ensureHttp(content.mp3Url, 'https://yourdomain.com/audio/session.mp3');

    case 'images':
      return ensureHttp(content.imagesUrl, 'https://yourdomain.com/gallery');

    case 'instagram': {
      const handle = content.instagramUsername.replace(/^@/, '').trim() || 'yourstudio';
      return `https://instagram.com/${handle}`;
    }

    case 'facebook': {
      const page = content.facebookPage.trim();
      if (/^https?:\/\//i.test(page)) return page;
      return `https://facebook.com/${page.replace(/^@/, '') || 'yourstudio'}`;
    }

    case 'email': {
      const to = content.emailTo.trim() || 'hello@yourdomain.com';
      const parts: string[] = [];
      if (content.emailSubject.trim()) {
        parts.push(`subject=${encodeURIComponent(content.emailSubject.trim())}`);
      }
      if (content.emailBody.trim()) {
        parts.push(`body=${encodeURIComponent(content.emailBody.trim())}`);
      }
      return `mailto:${to}${parts.length > 0 ? `?${parts.join('&')}` : ''}`;
    }

    case 'sms': {
      const formatted = formatInternationalPhone(
        content.smsCountryCode || '+1',
        content.smsPhone
      );
      const phone = formatted.e164 || '+14155550199';
      return `SMSTO:${phone}:${content.smsMessage.trim()}`;
    }

    case 'phone': {
      const formatted = formatInternationalPhone(
        content.phoneCountryCode,
        content.phoneNumber
      );
      return `tel:${formatted.e164 || '+14155550199'}`;
    }

    case 'location': {
      const lat = content.locationLat.trim() || '37.7749';
      const lng = content.locationLng.trim() || '-122.4194';
      return `geo:${lat},${lng}?q=${encodeURIComponent(content.locationName || `${lat},${lng}`)}`;
    }

    default:
      return 'https://yourdomain.com';
  }
}

export function getEncodedQRData(
  type: QRTypeId,
  mode: QRMode,
  slug: string,
  content: QRContentData
): string {
  if (mode === 'dynamic') {
    const clean = finalizeSlug(slug || 'links-ythnxb');
    return `${DYNAMIC_BASE_URL}${clean}`;
  }
  return buildStaticPayload(type, content);
}

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ScannabilityReport {
  ratio: number;
  inverted: boolean;
  status: 'optimal' | 'caution' | 'warning';
  message: string;
}

export function evaluateScannability(
  fgColor: string,
  fgColorSecondary: string,
  useGradient: boolean,
  bgColor: string
): ScannabilityReport {
  const r1 = getContrastRatio(fgColor, bgColor);
  const r2 = useGradient ? getContrastRatio(fgColorSecondary, bgColor) : r1;
  const ratio = Math.min(r1, r2);

  const fgLum = getRelativeLuminance(fgColor);
  const bgLum = getRelativeLuminance(bgColor);
  const inverted = fgLum > bgLum + 0.08;

  if (ratio < 3.5) {
    return {
      ratio,
      inverted,
      status: 'warning',
      message: 'Colors are too close — try darker dots on a lighter background.',
    };
  }
  if (inverted) {
    return {
      ratio,
      inverted,
      status: 'caution',
      message: 'Light dots on a dark background can be harder for some phones to read.',
    };
  }
  if (ratio < 5.0) {
    return {
      ratio,
      inverted,
      status: 'caution',
      message: 'Slightly light — darker colors will scan faster in dim lighting.',
    };
  }
  return {
    ratio,
    inverted,
    status: 'optimal',
    message: 'Easy to scan on any phone camera and ready to print.',
  };
}

export function getReadableTextColor(bgHex: string): '#FFFFFF' | '#111111' {
  const lum = getRelativeLuminance(bgHex);
  return lum > 0.42 ? '#111111' : '#FFFFFF';
}
