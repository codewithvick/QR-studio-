import {
  ColorPreset,
  PresetLogoId,
  QRContentData,
  QRDesignConfig,
  QRTypeMeta,
  SavedQRItem,
} from '../types/qr';

export const QR_TYPES: QRTypeMeta[] = [
  // Core / Dynamic
  {
    id: 'website',
    title: 'Website URL',
    subtitle: 'Open any webpage or landing page',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'VISIT SITE',
    defaultPresetLogo: 'globe',
  },
  {
    id: 'links',
    title: 'List of Links',
    subtitle: 'Minimal Link-in-Bio page with multiple destinations',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'VIEW LINKS',
    defaultPresetLogo: 'link',
  },
  {
    id: 'menu',
    title: 'Menu',
    subtitle: 'Digital dining or cafe menu card',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'VIEW MENU',
    defaultPresetLogo: 'menu',
  },
  {
    id: 'pdf',
    title: 'PDF',
    subtitle: 'Share brochures, decks, or lookbooks',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'OPEN PDF',
    defaultPresetLogo: 'none',
  },
  {
    id: 'business',
    title: 'Business Page',
    subtitle: 'Company profile, hours, and contact actions',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'LEARN MORE',
    defaultPresetLogo: 'globe',
  },
  {
    id: 'event',
    title: 'Event',
    subtitle: 'Schedule, venue, and one-tap RSVP pass',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'EVENT INFO',
    defaultPresetLogo: 'star',
  },
  {
    id: 'coupon',
    title: 'Coupon',
    subtitle: 'Redeemable promo code and offer card',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'CLAIM OFFER',
    defaultPresetLogo: 'star',
  },
  {
    id: 'review',
    title: 'Review',
    subtitle: 'Collect customer ratings and feedback',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'LEAVE REVIEW',
    defaultPresetLogo: 'star',
  },
  {
    id: 'forms',
    title: 'Forms',
    subtitle: 'Lead capture, check-in, or quick survey',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'OPEN FORM',
    defaultPresetLogo: 'none',
  },
  {
    id: 'video',
    title: 'Video',
    subtitle: 'Product demo, reel, or walkthrough clip',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'WATCH VIDEO',
    defaultPresetLogo: 'none',
  },
  {
    id: 'mp3',
    title: 'MP3',
    subtitle: 'Audio guide, podcast, or music preview',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'LISTEN NOW',
    defaultPresetLogo: 'none',
  },
  {
    id: 'images',
    title: 'Images',
    subtitle: 'Curated visual gallery or portfolio set',
    category: 'core',
    defaultMode: 'dynamic',
    defaultFrameLabel: 'VIEW GALLERY',
    defaultPresetLogo: 'none',
  },

  // Direct / Utility
  {
    id: 'wifi',
    title: 'WiFi',
    subtitle: 'Instant network join without typing passwords',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'JOIN WIFI',
    defaultPresetLogo: 'wifi',
  },
  {
    id: 'vcard',
    title: 'vCard',
    subtitle: 'Digital business card saved straight to Contacts',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'SAVE CONTACT',
    defaultPresetLogo: 'none',
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp',
    subtitle: 'Launch a chat with a pre-filled message',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'CHAT WITH US',
    defaultPresetLogo: 'whatsapp',
  },
  {
    id: 'instagram',
    title: 'Instagram',
    subtitle: 'Direct link to your Instagram profile',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'FOLLOW US',
    defaultPresetLogo: 'instagram',
  },
  {
    id: 'facebook',
    title: 'Facebook',
    subtitle: 'Connect visitors to your Facebook page',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'FOLLOW PAGE',
    defaultPresetLogo: 'facebook',
  },
  {
    id: 'email',
    title: 'Email',
    subtitle: 'Pre-addressed email with subject and body',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'EMAIL US',
    defaultPresetLogo: 'mail',
  },
  {
    id: 'sms',
    title: 'SMS',
    subtitle: 'Start a text message with custom copy',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'TEXT US',
    defaultPresetLogo: 'none',
  },
  {
    id: 'phone',
    title: 'Phone',
    subtitle: 'One-tap direct phone dialer',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'CALL NOW',
    defaultPresetLogo: 'phone',
  },
  {
    id: 'location',
    title: 'Location',
    subtitle: 'Open exact GPS coordinates in Maps',
    category: 'utility',
    defaultMode: 'static',
    defaultFrameLabel: 'GET DIRECTIONS',
    defaultPresetLogo: 'location',
  },
];

export const QR_TYPE_MAP: Record<string, QRTypeMeta> = Object.fromEntries(
  QR_TYPES.map((t) => [t.id, t])
);

export const COLOR_PRESETS: ColorPreset[] = [
  {
    id: 'monochrome',
    name: 'Monochrome',
    fgColor: '#111111',
    fgColorSecondary: '#27272A',
    useGradient: false,
    bgColor: '#FFFFFF',
    eyeColor: '#111111',
    frameColor: '#111111',
  },
  {
    id: 'midnight',
    name: 'Midnight Blue',
    fgColor: '#0F172A',
    fgColorSecondary: '#1D4ED8',
    useGradient: true,
    bgColor: '#FFFFFF',
    eyeColor: '#0F172A',
    frameColor: '#0F172A',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    fgColor: '#18181B',
    fgColorSecondary: '#52525B',
    useGradient: true,
    bgColor: '#FAFAFA',
    eyeColor: '#09090B',
    frameColor: '#18181B',
  },
  {
    id: 'forest',
    name: 'Forest',
    fgColor: '#064E3B',
    fgColorSecondary: '#047857',
    useGradient: true,
    bgColor: '#FFFFFF',
    eyeColor: '#064E3B',
    frameColor: '#064E3B',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    fgColor: '#9A3412',
    fgColorSecondary: '#BE123C',
    useGradient: true,
    bgColor: '#FFFFFF',
    eyeColor: '#9A3412',
    frameColor: '#9A3412',
  },
];

export const DEFAULT_DESIGN: QRDesignConfig = {
  frameStyle: 'bottom-pill',
  frameLabel: 'SCAN ME',
  frameColor: '#111111',
  dotStyle: 'rounded',
  eyeStyle: 'extra-rounded',
  useGradient: false,
  fgColor: '#111111',
  fgColorSecondary: '#3F3F46',
  gradientAngle: 135,
  bgColor: '#FFFFFF',
  eyeColor: '#111111',
  customEyeColor: false,
  logoPreset: 'none',
  customLogoDataUrl: null,
  logoShape: 'rounded',
  logoSize: 0.34,
  showBadge: false,
  errorCorrection: 'H',
  margin: 12,
};

export const DEFAULT_CONTENT: QRContentData = {
  // Website
  websiteUrl: 'https://yourdomain.com',
  websiteTitle: 'Northline — Digital Product Studio',

  // WiFi
  wifiSsid: 'Studio-Guest-5G',
  wifiPassword: 'design-craft-2026',
  wifiEncryption: 'WPA',
  wifiHidden: false,

  // WhatsApp
  whatsappCountryCode: '+1',
  whatsappPhone: '415 555 0194',
  whatsappMessage: 'Hi team! I scanned your QR code and would love to discuss a project.',

  // vCard
  vcardFullName: 'Alex Mercer',
  vcardRole: 'Principal Product Designer',
  vcardCompany: 'Northline Studio',
  vcardPhone: '+1 (415) 555-0194',
  vcardEmail: 'alex@yourdomain.com',
  vcardWebsite: 'https://yourdomain.com',
  vcardBio: 'Crafting high-precision web interfaces, design systems, and developer tools.',

  // List of Links
  linksTitle: 'Northline Studio',
  linksSubtitle: 'Independent design studio crafting minimalist software & brand systems.',
  linksHandle: '@northlinestudio',
  linksAvatarMode: 'monogram',
  linksAvatarDataUrl: null,
  linksItems: [
    {
      id: 'lnk-1',
      label: 'Explore Selected Works',
      url: 'https://yourdomain.com/work',
      subtitle: 'Case studies & shipped products',
    },
    {
      id: 'lnk-2',
      label: 'Book a Discovery Call',
      url: 'https://cal.com/northline',
      subtitle: '30 min product & architecture chat',
    },
    {
      id: 'lnk-3',
      label: 'Read Design Notes',
      url: 'https://yourdomain.com/notes',
      subtitle: 'Essays on UI craft & typography',
    },
    {
      id: 'lnk-4',
      label: 'Open Source Kits',
      url: 'https://github.com/northlinestudio',
      subtitle: 'UI primitives & CLI tools',
    },
  ],

  // Menu
  menuTitle: 'Sora Coffee & Bakehouse',
  menuSubtitle: 'Seasonal pour-overs & sourdough viennoiserie · Open 7am–5pm',
  menuCurrency: '$',
  menuExternalUrl: 'https://sorabakehouse.co/menu',
  menuItems: [
    {
      id: 'mn-1',
      name: 'Kyoto Cold Drip',
      description: '12-hour slow extraction, single-origin Ethiopian Guji',
      price: '6.50',
      category: 'Coffee',
    },
    {
      id: 'mn-2',
      name: 'Hojicha Oat Latte',
      description: 'Roasted green tea, micro-foamed oat milk, raw honey',
      price: '6.00',
      category: 'Coffee',
    },
    {
      id: 'mn-3',
      name: 'Black Sesame Kouign-Amann',
      description: 'Caramelized flaky pastry with toasted sesame glaze',
      price: '5.50',
      category: 'Bakery',
    },
    {
      id: 'mn-4',
      name: 'Yuzu Ricotta Tartine',
      description: 'Country sourdough, whipped ricotta, candied yuzu peel',
      price: '11.00',
      category: 'Kitchen',
    },
  ],

  // PDF
  pdfTitle: 'Brand System & Typography Guide',
  pdfSubtitle: '2026 Identity Manual · Print & Digital Standards',
  pdfAuthor: 'Northline Design Systems',
  pdfUrl: 'https://yourdomain.com/assets/brand-manual-2026.pdf',
  pdfFileName: 'brand-manual-2026.pdf',
  pdfFileSize: '4.2 MB · 28 pages',

  // Business Page
  businessName: 'Northline Studio',
  businessCategory: 'Design & Software Engineering',
  businessTagline: 'Minimalist digital products crafted with obsessive detail.',
  businessHours: 'Mon – Fri · 09:00 – 18:00',
  businessPhone: '+1 (415) 555-0194',
  businessEmail: 'hello@yourdomain.com',
  businessWebsite: 'https://yourdomain.com',
  businessAddress: '548 Market St, Suite 412, San Francisco, CA',

  // Event
  eventTitle: 'Design Systems Summit',
  eventOrganizer: 'Hosted by Northline',
  eventDate: 'Thu, Oct 22, 2026',
  eventTime: '18:30 – 21:30 PDT',
  eventVenue: 'Pier 27 Pavilion, San Francisco',
  eventDescription:
    'An intimate evening of lightning talks on typographic craft, motion design, and modern web architecture.',
  eventRsvpUrl: 'https://yourdomain.com/summit-rsvp',

  // Coupon
  couponOffer: '25% OFF',
  couponBrand: 'Atelier Goods',
  couponCode: 'STUDIO25',
  couponExpiry: 'Valid through Dec 31, 2026',
  couponDescription:
    'Enjoy 25% off your next online or in-studio order. Apply code at checkout.',
  couponUrl: 'https://ateliergoods.co/redeem?code=STUDIO25',

  // Review
  reviewBusiness: 'Sora Coffee & Bakehouse',
  reviewPrompt:
    'How was your visit today? Your feedback helps our small team craft better mornings.',
  reviewPlatform: 'Google',
  reviewUrl: 'https://g.page/r/sora-bakehouse/review',

  // Forms
  formTitle: 'Studio Waitlist & Brief',
  formDescription:
    'Tell us about what you are building and we will reply within one business day.',
  formButtonLabel: 'Submit Inquiry',
  formDestinationUrl: 'https://yourdomain.com/intake',
  formFields: [
    { id: 'ff-1', label: 'Your Name', type: 'text', required: true },
    { id: 'ff-2', label: 'Work Email', type: 'email', required: true },
    { id: 'ff-3', label: 'Project Scope', type: 'textarea', required: false },
  ],

  // Video
  videoTitle: 'QR Studio — Product Walkthrough',
  videoCreator: 'Northline Studio',
  videoDuration: '02:18',
  videoUrl: 'https://vimeo.com/902418221',
  videoDescription:
    'See how to craft print-ready vector QR codes and manage dynamic redirects in seconds.',

  // MP3
  mp3Title: 'Evening Analog Sessions (Vol. 4)',
  mp3Artist: 'Studio Tape Archive',
  mp3Album: 'Deep Focus Instruments',
  mp3Duration: '04:32',
  mp3Url: 'https://yourdomain.com/audio/analog-vol-4.mp3',
  mp3FileName: 'analog-vol-4.mp3',

  // Images
  imagesTitle: 'Autumn Architectural Study',
  imagesSubtitle: '12 plates · Minimalist concrete & daylight series',
  imagesUrl: 'https://yourdomain.com/gallery/autumn-study',
  imagesItems: [],

  // Instagram
  instagramUsername: 'northlinestudio',
  instagramDisplayName: 'Northline Studio',
  instagramBio: 'Design engineering · Minimalist software · Crafted interfaces',

  // Facebook
  facebookPage: 'northlinestudio',
  facebookDisplayName: 'Northline Studio',
  facebookDescription: 'Product updates, design breakdowns, and community workshops.',

  // Email
  emailTo: 'hello@yourdomain.com',
  emailSubject: 'New Project Inquiry',
  emailBody: 'Hi team,\n\nWe would love to collaborate on an upcoming launch.',

  // SMS
  smsCountryCode: '+1',
  smsPhone: '415 555 0194',
  smsMessage: 'Hi! Sending a quick note after scanning your card.',

  // Phone
  phoneCountryCode: '+1',
  phoneNumber: '415 555 0194',
  phoneLabel: 'Studio Reception Line',

  // Location
  locationName: 'Northline Studio HQ',
  locationAddress: '548 Market St, San Francisco, CA 94104',
  locationLat: '37.7897',
  locationLng: '-122.4014',

  // Shared landing accent & brand logo
  accentColor: '#111111',
  brandLogoDataUrl: null,
};

function getShapeRadii(shape: 'rounded' | 'circle' | 'square'): {
  outerRx: number;
  innerRx: number;
} {
  if (shape === 'circle') return { outerRx: 44, innerRx: 36 };
  if (shape === 'square') return { outerRx: 8, innerRx: 4 };
  return { outerRx: 22, innerRx: 16 };
}

function buildPresetLogoSvg(
  innerMarkup: string,
  bgFill: string,
  shape: 'rounded' | 'circle' | 'square' = 'rounded',
  extraDefs = ''
): string {
  const { outerRx, innerRx } = getShapeRadii(shape);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${extraDefs ? `<defs>${extraDefs}</defs>` : ''}
    <rect x="4" y="4" width="88" height="88" rx="${outerRx}" fill="#FFFFFF"/>
    <rect x="12" y="12" width="72" height="72" rx="${innerRx}" fill="${bgFill}"/>
    ${innerMarkup}
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getPresetLogoDataUrl(
  preset: PresetLogoId,
  accentColor = '#111111',
  shape: 'rounded' | 'circle' | 'square' = 'rounded'
): string | undefined {
  switch (preset) {
    case 'whatsapp':
      return buildPresetLogoSvg(
        `<g transform="translate(22, 22) scale(2.16)" fill="#FFFFFF">
          <path d="M12.031 2C6.506 2 2.025 6.473 2.023 11.994c0 1.763.461 3.485 1.337 5.002L2 22l5.129-1.344a9.978 9.978 0 0 0 4.899 1.248h.004c5.524 0 10.005-4.474 10.008-9.995A9.958 9.958 0 0 0 19.11 4.83 9.939 9.939 0 0 0 12.031 2Zm5.847 14.129c-.248.698-1.445 1.334-1.996 1.416-.513.076-1.163.109-1.877-.118-.433-.138-.988-.321-1.696-.628-2.985-1.288-4.934-4.294-5.084-4.494-.148-.199-1.212-1.613-1.212-3.077 0-1.464.767-2.184 1.039-2.482.273-.297.595-.372.793-.372.199 0 .397.002.57.01.183.009.429-.07.671.512.248.596.843 2.059.918 2.208.074.149.124.323.025.521-.099.199-.149.323-.298.497-.148.174-.313.389-.446.522-.149.149-.304.31-.13.608.173.298.771 1.272 1.656 2.061 1.139 1.015 2.099 1.33 2.397 1.479.298.149.472.124.645-.075.174-.199.744-.869.942-1.167.199-.298.397-.248.67-.149.273.099 1.736.819 2.034.968.298.149.496.224.57.348.075.124.075.72-.173 1.418Z"/>
        </g>`,
        '#25D366',
        shape
      );
    case 'instagram':
      return buildPresetLogoSvg(
        `<g transform="translate(24, 24) scale(2)" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25"/>
          <circle cx="12" cy="12" r="4.25"/>
          <circle cx="17.5" cy="6.5" r="1.15" fill="#FFFFFF" stroke="none"/>
        </g>`,
        'url(#ig-grad)',
        shape,
        `<linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#F59E0B"/>
          <stop offset="50%" stop-color="#EC4899"/>
          <stop offset="100%" stop-color="#8B5CF6"/>
        </linearGradient>`
      );
    case 'x':
      return buildPresetLogoSvg(
        `<g transform="translate(26, 26) scale(1.85)" fill="#FFFFFF">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"/>
        </g>`,
        '#0F0F12',
        shape
      );
    case 'youtube':
      return buildPresetLogoSvg(
        `<g transform="translate(22, 22) scale(2.16)" fill="#FFFFFF">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.92 4.78 12 4.78 12 4.78s-5.92 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95C2 8.92 2 12 2 12s0 3.08.42 4.81a2.75 2.75 0 0 0 1.94 1.95c1.72.46 7.64.46 7.64.46s5.92 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95C22 15.08 22 12 22 12s0-3.08-.42-4.81ZM10 15.15V8.85L15.45 12 10 15.15Z"/>
        </g>`,
        '#FF0000',
        shape
      );
    case 'tiktok':
      return buildPresetLogoSvg(
        `<g transform="translate(24, 24) scale(2)">
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" fill="#25F4EE" transform="translate(-0.7,-0.5)"/>
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" fill="#FE2C55" transform="translate(0.7,0.5)"/>
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" fill="#FFFFFF"/>
        </g>`,
        '#0F0F12',
        shape
      );
    case 'facebook':
      return buildPresetLogoSvg(
        `<g transform="translate(23, 23) scale(2.1)" fill="#FFFFFF">
          <path d="M13.5 21.5v-8.1h2.72l.41-3.16H13.5V8.22c0-.91.26-1.54 1.57-1.54h1.68V3.85c-.29-.04-1.29-.12-2.45-.12-2.42 0-4.08 1.48-4.08 4.2v2.31H7.48v3.16h2.74v8.1h3.28Z"/>
        </g>`,
        '#1877F2',
        shape
      );
    case 'linkedin':
      return buildPresetLogoSvg(
        `<g transform="translate(24, 24) scale(2)" fill="#FFFFFF">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.02c0-3.1-1.65-4.78-4.32-4.78-1.99 0-2.88 1.09-3.38 1.86V8.5H9.36c.04.95 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.86-1.34 1.31 0 1.84 1 1.84 2.47V19.5h3.38v-6.48Z"/>
        </g>`,
        '#0A66C2',
        shape
      );
    case 'github':
      return buildPresetLogoSvg(
        `<g transform="translate(23, 23) scale(2.08)" fill="#FFFFFF">
          <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.35 9.35 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"/>
        </g>`,
        '#181717',
        shape
      );
    case 'telegram':
      return buildPresetLogoSvg(
        `<g transform="translate(22, 23) scale(2.1)" fill="#FFFFFF">
          <path d="M20.665 3.717 2.935 10.554c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434Z"/>
        </g>`,
        '#26A5E4',
        shape
      );
    case 'spotify':
      return buildPresetLogoSvg(
        `<g transform="translate(23, 23) scale(2.08)" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round">
          <path d="M5.5 9.2c4.2-1.2 9.2-.9 13 1.1"/>
          <path d="M6.8 13.1c3.4-.9 7.4-.6 10.4 1"/>
          <path d="M8.1 16.8c2.6-.6 5.6-.4 7.8.8"/>
        </g>`,
        '#1DB954',
        shape
      );
    case 'google':
      return buildPresetLogoSvg(
        `<g transform="translate(23, 23) scale(2.08)">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"/>
        </g>`,
        '#F8FAFC',
        shape
      );
    case 'wifi':
      return buildPresetLogoSvg(
        `<g transform="translate(26, 26)" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 16.5a22 22 0 0 1 32 0"/><path d="M11.5 22.5a14.5 14.5 0 0 1 21 0"/><path d="M17 28.5a7 7 0 0 1 10 0"/><circle cx="22" cy="34" r="1.8" fill="#FFFFFF"/>
        </g>`,
        '#0284C7',
        shape
      );
    case 'link':
      return buildPresetLogoSvg(
        `<g transform="translate(26, 26)" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 26a7 7 0 0 1 0-10l4.5-4.5a7 7 0 0 1 10 10l-2 2"/><path d="M26 18a7 7 0 0 1 0 10l-4.5 4.5a7 7 0 0 1-10-10l2-2"/>
        </g>`,
        accentColor,
        shape
      );
    case 'globe':
      return buildPresetLogoSvg(
        `<g transform="translate(26, 26)" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="22" cy="22" r="15"/><path d="M7 22h30"/><path d="M22 7a22 22 0 0 1 6 15 22 22 0 0 1-6 15 22 22 0 0 1-6-15 22 22 0 0 1 6-15Z"/>
        </g>`,
        '#0EA5E9',
        shape
      );
    case 'menu':
      return buildPresetLogoSvg(
        `<g transform="translate(26, 26)" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 8v12a4 4 0 0 0 8 0V8"/><path d="M16 8v28"/><path d="M30 8v28"/><path d="M30 8a6 6 0 0 1 6 6v8h-6"/>
        </g>`,
        '#EA580C',
        shape
      );
    case 'star':
      return buildPresetLogoSvg(
        `<g transform="translate(26, 26)">
          <polygon points="22 6 26.8 15.8 37.6 17.4 29.8 25 31.6 35.8 22 30.7 12.4 35.8 14.2 25 6.4 17.4 17.2 15.8 22 6" fill="#FFFFFF"/>
        </g>`,
        '#F59E0B',
        shape
      );
    case 'phone':
      return buildPresetLogoSvg(
        `<g transform="translate(25, 25) scale(1.9)" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/>
        </g>`,
        '#16A34A',
        shape
      );
    case 'mail':
      return buildPresetLogoSvg(
        `<g transform="translate(25, 25) scale(1.9)" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2.5"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
        </g>`,
        '#2563EB',
        shape
      );
    case 'location':
      return buildPresetLogoSvg(
        `<g transform="translate(25, 25) scale(1.9)" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
        </g>`,
        '#E11D48',
        shape
      );
    default:
      return undefined;
  }
}

export const PRESET_LOGOS: { id: PresetLogoId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'x', label: 'X' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'github', label: 'GitHub' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'google', label: 'Google' },
  { id: 'wifi', label: 'WiFi' },
  { id: 'link', label: 'Link' },
  { id: 'mail', label: 'Email' },
  { id: 'star', label: 'Star' },
];

export const SEEDED_QR_ITEMS: SavedQRItem[] = [
  {
    id: 'seed-northline-links',
    name: 'Northline Studio Links',
    type: 'links',
    mode: 'dynamic',
    slug: 'links-ythnxb',
    content: {
      ...DEFAULT_CONTENT,
      accentColor: '#111111',
    },
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'bottom-pill',
      frameLabel: 'VIEW LINKS',
      frameColor: '#111111',
      dotStyle: 'rounded',
      eyeStyle: 'extra-rounded',
      logoPreset: 'link',
    },
    scans: 1428,
    active: true,
    createdAt: '2026-10-12T09:15:00.000Z',
    updatedAt: '2026-12-18T14:22:00.000Z',
  },
  {
    id: 'seed-atelier-wifi',
    name: 'Atelier Roasters — Guest WiFi',
    type: 'wifi',
    mode: 'static',
    slug: 'atelier-wifi',
    content: {
      ...DEFAULT_CONTENT,
      wifiSsid: 'Atelier-Roasters-Guest',
      wifiPassword: 'espresso-pour-2026',
      wifiEncryption: 'WPA',
      wifiHidden: false,
      accentColor: '#064E3B',
    },
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'scan-card',
      frameLabel: 'JOIN WIFI',
      frameColor: '#064E3B',
      fgColor: '#064E3B',
      fgColorSecondary: '#047857',
      useGradient: true,
      eyeColor: '#064E3B',
      dotStyle: 'dots',
      eyeStyle: 'dot',
      logoPreset: 'wifi',
    },
    scans: 612,
    active: true,
    createdAt: '2026-11-03T11:30:00.000Z',
    updatedAt: '2026-12-20T08:40:00.000Z',
  },
  {
    id: 'seed-sora-menu',
    name: 'Sora Seasonal Tasting Menu',
    type: 'menu',
    mode: 'dynamic',
    slug: 'sora-menu',
    content: {
      ...DEFAULT_CONTENT,
      accentColor: '#0F172A',
    },
    design: {
      ...DEFAULT_DESIGN,
      frameStyle: 'minimal-border',
      frameLabel: 'VIEW MENU',
      frameColor: '#0F172A',
      fgColor: '#0F172A',
      fgColorSecondary: '#1D4ED8',
      useGradient: true,
      eyeColor: '#0F172A',
      dotStyle: 'classy-rounded',
      eyeStyle: 'extra-rounded',
      logoPreset: 'menu',
    },
    scans: 894,
    active: true,
    createdAt: '2026-11-19T16:45:00.000Z',
    updatedAt: '2026-12-22T19:05:00.000Z',
  },
];
