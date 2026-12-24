export type QRTypeId =
  // Core / Dynamic
  | 'website'
  | 'links'
  | 'menu'
  | 'pdf'
  | 'business'
  | 'event'
  | 'coupon'
  | 'review'
  | 'forms'
  | 'video'
  | 'mp3'
  | 'images'
  // Direct / Utility
  | 'wifi'
  | 'vcard'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'email'
  | 'sms'
  | 'phone'
  | 'location';

export type QRCategory = 'core' | 'utility';

export type QRMode = 'dynamic' | 'static';

export type FrameStyle =
  | 'none'
  | 'bottom-pill'
  | 'top-badge'
  | 'minimal-border'
  | 'scan-card'
  | 'polaroid'
  | 'browser'
  | 'ticket'
  | 'clipboard'
  | 'envelope'
  | 'coffee'
  | 'bag';

export type DotStyle =
  | 'square'
  | 'rounded'
  | 'extra-rounded'
  | 'dots'
  | 'classy'
  | 'classy-rounded';

export type EyeStyle = 'square' | 'extra-rounded' | 'dot';

export type EyeDotStyle = 'dot' | 'square';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type PresetLogoId =
  | 'none'
  | 'whatsapp'
  | 'instagram'
  | 'x'
  | 'youtube'
  | 'tiktok'
  | 'facebook'
  | 'linkedin'
  | 'github'
  | 'telegram'
  | 'spotify'
  | 'google'
  | 'wifi'
  | 'link'
  | 'globe'
  | 'menu'
  | 'star'
  | 'phone'
  | 'mail'
  | 'location'
  | 'custom';

export type LogoShape = 'rounded' | 'circle' | 'square';

export interface LinkItem {
  id: string;
  label: string;
  url: string;
  subtitle?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
}

export interface FormFieldItem {
  id: string;
  label: string;
  type: 'text' | 'email' | 'textarea' | 'rating';
  required: boolean;
}

export interface ImageGalleryItem {
  id: string;
  caption: string;
  dataUrl: string;
}

export interface QRContentData {
  // Website
  websiteUrl: string;
  websiteTitle: string;

  // WiFi
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: 'WPA' | 'WEP' | 'nopass';
  wifiHidden: boolean;

  // WhatsApp
  whatsappCountryCode: string;
  whatsappPhone: string;
  whatsappMessage: string;

  // vCard
  vcardFullName: string;
  vcardRole: string;
  vcardCompany: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardWebsite: string;
  vcardBio: string;

  // List of Links (Link-in-Bio)
  linksTitle: string;
  linksSubtitle: string;
  linksHandle: string;
  linksAvatarMode: 'monogram' | 'image';
  linksAvatarDataUrl: string | null;
  linksItems: LinkItem[];

  // Menu
  menuTitle: string;
  menuSubtitle: string;
  menuCurrency: string;
  menuExternalUrl: string;
  menuItems: MenuItem[];

  // PDF
  pdfTitle: string;
  pdfSubtitle: string;
  pdfAuthor: string;
  pdfUrl: string;
  pdfFileName: string;
  pdfFileSize: string;

  // Business Page
  businessName: string;
  businessCategory: string;
  businessTagline: string;
  businessHours: string;
  businessPhone: string;
  businessEmail: string;
  businessWebsite: string;
  businessAddress: string;

  // Event
  eventTitle: string;
  eventOrganizer: string;
  eventDate: string;
  eventTime: string;
  eventVenue: string;
  eventDescription: string;
  eventRsvpUrl: string;

  // Coupon
  couponOffer: string;
  couponBrand: string;
  couponCode: string;
  couponExpiry: string;
  couponDescription: string;
  couponUrl: string;

  // Review
  reviewBusiness: string;
  reviewPrompt: string;
  reviewPlatform: 'Google' | 'Trustpilot' | 'TripAdvisor' | 'Custom';
  reviewUrl: string;

  // Forms
  formTitle: string;
  formDescription: string;
  formButtonLabel: string;
  formDestinationUrl: string;
  formFields: FormFieldItem[];

  // Video
  videoTitle: string;
  videoCreator: string;
  videoDuration: string;
  videoUrl: string;
  videoDescription: string;

  // MP3
  mp3Title: string;
  mp3Artist: string;
  mp3Album: string;
  mp3Duration: string;
  mp3Url: string;
  mp3FileName: string;

  // Images
  imagesTitle: string;
  imagesSubtitle: string;
  imagesUrl: string;
  imagesItems: ImageGalleryItem[];

  // Instagram
  instagramUsername: string;
  instagramDisplayName: string;
  instagramBio: string;

  // Facebook
  facebookPage: string;
  facebookDisplayName: string;
  facebookDescription: string;

  // Email
  emailTo: string;
  emailSubject: string;
  emailBody: string;

  // SMS
  smsCountryCode?: string;
  smsPhone: string;
  smsMessage: string;

  // Phone
  phoneCountryCode: string;
  phoneNumber: string;
  phoneLabel: string;

  // Location
  locationName: string;
  locationAddress: string;
  locationLat: string;
  locationLng: string;

  // Shared landing accent color & optional uploaded brand logo for rich mobile cards
  accentColor: string;
  brandLogoDataUrl: string | null;
}

export interface QRDesignConfig {
  frameStyle: FrameStyle;
  frameLabel: string;
  frameColor: string;
  dotStyle: DotStyle;
  eyeStyle: EyeStyle;
  eyeDotStyle?: EyeDotStyle;
  useGradient: boolean;
  fgColor: string;
  fgColorSecondary: string;
  gradientAngle: number;
  bgColor: string;
  eyeColor: string;
  customEyeColor: boolean;
  logoPreset: PresetLogoId;
  customLogoDataUrl: string | null;
  logoShape: LogoShape;
  logoSize: number;
  showBadge: boolean;
  errorCorrection: ErrorCorrectionLevel;
  margin: number;
}

export interface SavedQRItem {
  id: string;
  name: string;
  type: QRTypeId;
  mode: QRMode;
  slug: string;
  content: QRContentData;
  design: QRDesignConfig;
  scans: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QRTypeMeta {
  id: QRTypeId;
  title: string;
  subtitle: string;
  category: QRCategory;
  defaultMode: QRMode;
  defaultFrameLabel: string;
  defaultPresetLogo: PresetLogoId;
}

export interface ColorPreset {
  id: string;
  name: string;
  fgColor: string;
  fgColorSecondary: string;
  useGradient: boolean;
  bgColor: string;
  eyeColor: string;
  frameColor: string;
}
