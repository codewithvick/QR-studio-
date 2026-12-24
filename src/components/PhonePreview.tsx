import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Pause,
  Phone,
  Play,
  RefreshCw,
  Star,
  UserPlus,
  Wifi,
} from 'lucide-react';
import { QRContentData, QRTypeId } from '../types/qr';
import {
  formatInternationalPhone,
  getMonogramInitials,
} from '../utils/qrPayload';
import { WhatsAppIcon } from './BrandIcons';
import { getCountryByDialCode } from './CountryCodeSelect';

interface PhonePreviewProps {
  type: QRTypeId;
  content: QRContentData;
  isPaused?: boolean;
  slug?: string;
}

const FRAME_BLOCKED_HOSTS = [
  'github.com',
  'google.com',
  'x.com',
  'twitter.com',
  'instagram.com',
  'facebook.com',
  'fb.com',
  'linkedin.com',
  'tiktok.com',
  'youtube.com',
  'youtu.be',
  'reddit.com',
  'figma.com',
  'notion.so',
  'amazon.com',
  'apple.com',
  'netflix.com',
  'spotify.com',
  'whatsapp.com',
  'wa.me',
  'discord.com',
];

interface SitePreviewData {
  title?: string;
  description?: string;
  logoUrl?: string;
  imageUrl?: string;
  screenshotUrl?: string;
}

const sitePreviewCache = new Map<string, SitePreviewData>();

function isLikelyFrameBlocked(host: string): boolean {
  const lower = host.toLowerCase();
  return FRAME_BLOCKED_HOSTS.some(
    (blocked) => lower === blocked || lower.endsWith(`.${blocked}`)
  );
}

function WebsiteLivePreview({ url, host }: { url: string; host: string }) {
  const defaultMode = isLikelyFrameBlocked(host) ? 'snapshot' : 'live';
  const [viewMode, setViewMode] = useState<'live' | 'snapshot'>(defaultMode);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [snapshotData, setSnapshotData] = useState<SitePreviewData | null>(
    () => sitePreviewCache.get(url) ?? null
  );
  const [snapshotError, setSnapshotError] = useState(false);

  useEffect(() => {
    const nextDefault = isLikelyFrameBlocked(host) ? 'snapshot' : 'live';
    setViewMode(nextDefault);
    setIframeLoaded(false);
    setSnapshotData(sitePreviewCache.get(url) ?? null);
    setSnapshotError(false);
  }, [url, host]);

  useEffect(() => {
    if (viewMode !== 'snapshot') return;
    if (sitePreviewCache.has(url)) {
      setSnapshotData(sitePreviewCache.get(url) ?? null);
      return;
    }

    let cancelled = false;
    setSnapshotLoading(true);
    setSnapshotError(false);

    const endpoint = `https://api.microlink.io/?url=${encodeURIComponent(
      url
    )}&screenshot=true&screenshot.viewport.width=390&screenshot.viewport.height=780&screenshot.viewport.isMobile=true`;

    fetch(endpoint)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Preview failed'))))
      .then((json) => {
        if (cancelled) return;
        const d = json?.data;
        const parsed: SitePreviewData = {
          title: typeof d?.title === 'string' ? d.title : undefined,
          description: typeof d?.description === 'string' ? d.description : undefined,
          logoUrl: typeof d?.logo?.url === 'string' ? d.logo.url : undefined,
          imageUrl: typeof d?.image?.url === 'string' ? d.image.url : undefined,
          screenshotUrl:
            typeof d?.screenshot?.url === 'string' ? d.screenshot.url : undefined,
        };
        sitePreviewCache.set(url, parsed);
        setSnapshotData(parsed);
      })
      .catch(() => {
        if (!cancelled) setSnapshotError(true);
      })
      .finally(() => {
        if (!cancelled) setSnapshotLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [viewMode, url]);

  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
    host
  )}&sz=64`;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Realistic Mobile Safari Top Address Bar with Live / Snapshot Switch */}
      <div className="px-2.5 pt-1 pb-2 bg-white border-b border-[#EFEFF2] flex items-center gap-1.5 shrink-0">
        <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5 h-7 rounded-xl bg-[#F4F4F6] px-2.5 text-[10px] text-[#3F3F46]">
          <Lock className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
          <span className="truncate font-mono font-medium">{host}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (viewMode === 'live') {
              setViewMode('snapshot');
            } else {
              setIframeLoaded(false);
              setIframeKey((k) => k + 1);
              setViewMode('live');
            }
          }}
          title={
            viewMode === 'live'
              ? 'Site blank or blocked? Switch to Snapshot preview'
              : 'Switch to Live interactive site'
          }
          className="h-7 px-2 rounded-lg bg-[#F4F4F6] hover:bg-[#E4E4E7] text-[9.5px] font-semibold text-[#3F3F46] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          {viewMode === 'live' ? 'Snap' : 'Live'}
        </button>
      </div>

      {/* Real Website Viewport */}
      <div className="flex-1 relative overflow-hidden bg-[#FAFAFB]">
        {viewMode === 'live' ? (
          <>
            {!iframeLoaded && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#FAFAFB] px-4 text-center">
                <img
                  src={faviconUrl}
                  alt=""
                  className="w-7 h-7 rounded-lg border border-[#E4E4E7] bg-white p-0.5 object-contain"
                />
                <div className="text-[11px] font-semibold text-[#18181B] truncate max-w-full">
                  Loading {host}...
                </div>
                <div className="w-24 h-1 rounded-full bg-[#E4E4E7] overflow-hidden">
                  <div className="w-1/2 h-full rounded-full bg-[#111113] animate-pulse" />
                </div>
              </div>
            )}

            <div className="w-full h-full overflow-hidden relative bg-white">
              <iframe
                key={`${url}-${iframeKey}`}
                src={url}
                title={`Live preview of ${host}`}
                onLoad={() => setIframeLoaded(true)}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                referrerPolicy="no-referrer"
                className="w-[390px] h-[166.7%] sm:h-[157.5%] scale-[0.6] sm:scale-[0.635] border-0 bg-white origin-top-left"
              />
            </div>
          </>
        ) : snapshotLoading ? (
          <div className="h-full flex flex-col items-center justify-center gap-2.5 px-4 text-center">
            <RefreshCw className="w-5 h-5 text-[#71717A] animate-spin" />
            <div className="text-[11px] font-medium text-[#52525B]">
              Capturing live preview of {host}...
            </div>
          </div>
        ) : snapshotData?.screenshotUrl ? (
          <div className="w-full h-full overflow-y-auto studio-scroll bg-white">
            <img
              src={snapshotData.screenshotUrl}
              alt={`Live capture of ${host}`}
              className="w-full h-auto block"
            />
          </div>
        ) : (
          <div className="h-full p-3.5 flex flex-col justify-center gap-3">
            <div className="rounded-2xl bg-white border border-[#EBEBEF] overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
              {snapshotData?.imageUrl ? (
                <img
                  src={snapshotData.imageUrl}
                  alt={snapshotData.title || host}
                  className="w-full h-28 object-cover bg-[#F4F4F5]"
                />
              ) : (
                <div className="h-20 bg-[#F4F4F6] flex items-center justify-center">
                  <img
                    src={snapshotData?.logoUrl || faviconUrl}
                    alt={host}
                    className="w-9 h-9 rounded-xl object-contain bg-white p-1 border border-[#E4E4E7]"
                  />
                </div>
              )}
              <div className="p-3 space-y-1">
                <div className="flex items-center gap-1.5">
                  <img
                    src={snapshotData?.logoUrl || faviconUrl}
                    alt=""
                    className="w-4 h-4 rounded-sm object-contain shrink-0"
                  />
                  <span className="text-[10px] font-mono text-[#71717A] truncate">
                    {host}
                  </span>
                </div>
                <div className="text-[12.5px] font-bold text-[#111113] leading-snug line-clamp-2">
                  {snapshotData?.title || host}
                </div>
                {snapshotData?.description ? (
                  <p className="text-[10.5px] text-[#71717A] leading-relaxed line-clamp-3">
                    {snapshotData.description}
                  </p>
                ) : snapshotError ? (
                  <p className="text-[10.5px] text-[#71717A] leading-relaxed">
                    Tap Open Website below to visit {host} directly.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clean Bottom Safari Action Bar */}
      <div className="px-2.5 py-2 bg-white border-t border-[#EFEFF2] shrink-0">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-9 rounded-full bg-[#111113] hover:opacity-90 text-white text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-opacity"
        >
          Open Website
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}

export function PhonePreview({
  type,
  content,
  isPaused = false,
  slug,
}: PhonePreviewProps) {
  const [rating, setRating] = useState(5);
  const [copiedCode, setCopiedCode] = useState(false);
  const [wifiJoined, setWifiJoined] = useState(false);
  const [showWifiPass, setShowWifiPass] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [tappedLinkId, setTappedLinkId] = useState<string | null>(null);
  const [demoEmailSubject, setDemoEmailSubject] = useState('');
  const [demoEmailBody, setDemoEmailBody] = useState('');
  const [demoSmsBody, setDemoSmsBody] = useState('');

  const accent = content.accentColor || '#111111';

  const getHostname = (url: string) => {
    try {
      const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      return new URL(normalized).hostname.replace(/^www\./, '');
    } catch {
      return 'yourdomain.com';
    }
  };

  const renderScreenBody = () => {
    if (isPaused) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center px-5 py-8">
          <div className="w-11 h-11 rounded-2xl bg-[#F4F4F5] flex items-center justify-center mb-3.5 text-[#18181B]">
            <Pause className="w-5 h-5" />
          </div>
          <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[#111111]">
            QR Code Paused
          </h3>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#71717A]">
            This QR code is currently paused. Resume it anytime from My QR Codes.
          </p>
        </div>
      );
    }

    switch (type) {
      case 'website': {
        const cleanUrl = content.websiteUrl.trim()
          ? /^https?:\/\//i.test(content.websiteUrl.trim())
            ? content.websiteUrl.trim()
            : `https://${content.websiteUrl.trim()}`
          : 'https://yourdomain.com';
        const host = getHostname(cleanUrl);
        return <WebsiteLivePreview url={cleanUrl} host={host} />;
      }

      case 'wifi':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4 text-center bg-[#FAFAFB]">
            <div className="space-y-3 pt-1">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#111113] text-white flex items-center justify-center shadow-xs">
                <Wifi className="w-6 h-6" strokeWidth={1.8} />
              </div>
              <div>
                <h3 className="text-[15.5px] font-bold tracking-[-0.02em] text-[#111113]">
                  Join Wi-Fi Network?
                </h3>
                <p className="mt-0.5 text-[11px] text-[#71717A]">
                  Scanned with phone camera
                </p>
              </div>
              <div className="text-left rounded-2xl bg-white border border-[#EBEBEF] divide-y divide-[#F4F4F5] overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-[11px] text-[#71717A]">Network</span>
                  <span className="text-[11.5px] font-semibold text-[#111113] truncate max-w-[135px]">
                    {content.wifiSsid || 'Guest-WiFi'}
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-[11px] text-[#71717A]">Security</span>
                  <span className="text-[11px] font-mono font-medium text-[#111113]">
                    {content.wifiEncryption === 'nopass' || !content.wifiPassword.trim()
                      ? 'Open'
                      : content.wifiEncryption === 'WPA'
                        ? 'WPA / WPA2'
                        : 'WEP'}
                  </span>
                </div>
                {content.wifiEncryption !== 'nopass' && content.wifiPassword.trim() && (
                  <div className="flex items-center justify-between px-3 py-2.5 gap-2">
                    <span className="text-[11px] text-[#71717A] shrink-0">Password</span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[11px] font-mono font-medium text-[#111113] truncate">
                        {showWifiPass
                          ? content.wifiPassword
                          : '•'.repeat(Math.min(12, Math.max(6, content.wifiPassword.length)))}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowWifiPass((v) => !v)}
                        aria-label={showWifiPass ? 'Hide password' : 'Show password'}
                        className="text-zinc-400 hover:text-zinc-800 cursor-pointer shrink-0"
                      >
                        {showWifiPass ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setWifiJoined((v) => !v)}
              className={`w-full h-10 rounded-full text-[12px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer ${
                wifiJoined
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#111113] text-white hover:opacity-90'
              }`}
            >
              {wifiJoined ? (
                <>
                  <Check className="w-4 h-4" /> Connected to {content.wifiSsid || 'Wi-Fi'}
                </>
              ) : (
                'Join Network'
              )}
            </button>
          </div>
        );

      case 'whatsapp': {
        const formatted = formatInternationalPhone(
          content.whatsappCountryCode,
          content.whatsappPhone
        );
        const displayPhone = formatted.display || '+1 415 555 0194';
        const waDigits = formatted.e164.replace(/[^\d]/g, '');
        const waHref = `https://wa.me/${waDigits || '14155550199'}${
          content.whatsappMessage.trim()
            ? `?text=${encodeURIComponent(content.whatsappMessage.trim())}`
            : ''
        }`;
        return (
          <div className="flex flex-col h-full wa-doodle-chat">
            <div className="px-3.5 py-2.5 bg-white/95 backdrop-blur-xs border-b border-[#E5E0D8] flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                <WhatsAppIcon className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-semibold text-[#111113] truncate">
                  {displayPhone}
                </div>
                <div className="flex items-center gap-1 text-[10px] font-medium text-[#16A34A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
                  <span>WhatsApp Direct</span>
                </div>
              </div>
            </div>
            <div className="flex-1 p-3.5 flex flex-col justify-end space-y-2.5">
              <div className="self-start max-w-[85%] rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[11.5px] leading-snug text-[#1F2937] shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
                Welcome! Tap below to open this chat in WhatsApp.
              </div>
              <div className="self-end max-w-[88%] rounded-2xl rounded-tr-sm bg-[#D9FDD3] px-3 py-2 text-[11.5px] leading-relaxed text-[#111B21] shadow-[0_1px_2px_rgba(0,0,0,0.08)] break-words">
                {content.whatsappMessage || 'Hi! I scanned your QR code.'}
                <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-[#54656F] font-mono">
                  <span>9:41 AM</span>
                  <svg
                    viewBox="0 0 16 11"
                    width="13"
                    height="9"
                    fill="none"
                    aria-hidden="true"
                    className="text-[#53BDEB]"
                  >
                    <path
                      d="M1.5 5.8L4.6 8.8L10.5 2.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M5.5 5.8L8.6 8.8L14.5 2.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <div className="p-2.5 bg-white/95 backdrop-blur-xs border-t border-[#E5E0D8]">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 pl-4 pr-1 rounded-full bg-[#111113] hover:opacity-92 text-white text-[12px] font-semibold flex items-center justify-between transition-opacity"
              >
                <span>Open in WhatsApp</span>
                <span className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
              </a>
            </div>
          </div>
        );
      }

      case 'vcard': {
        const initials = getMonogramInitials(content.vcardFullName || 'AM');
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4">
            <div className="space-y-3">
              <div className="text-center pt-0.5">
                {content.brandLogoDataUrl ? (
                  <img
                    src={content.brandLogoDataUrl}
                    alt={content.vcardFullName || 'Brand logo'}
                    className="mx-auto w-12 h-12 rounded-full object-contain bg-white p-1 border border-[#E5E7EB] mb-2.5"
                  />
                ) : (
                  <div
                    className="mx-auto w-12 h-12 rounded-full text-white flex items-center justify-center text-[15px] font-semibold mb-2.5"
                    style={{ backgroundColor: accent }}
                  >
                    {initials}
                  </div>
                )}
                <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[#111111]">
                  {content.vcardFullName || 'Full Name'}
                </h3>
                <p className="text-[11.5px] text-[#71717A] mt-0.5">
                  {[content.vcardRole, content.vcardCompany].filter(Boolean).join(' · ')}
                </p>
              </div>

              {content.vcardBio && (
                <p className="text-[11px] leading-snug text-center text-[#52525B] px-1 line-clamp-2">
                  {content.vcardBio}
                </p>
              )}

              <div className="space-y-1.5">
                {content.vcardPhone && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F5F7] text-[11.5px] text-[#18181B]">
                    <Phone className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
                    <span className="truncate">{content.vcardPhone}</span>
                  </div>
                )}
                {content.vcardEmail && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F5F7] text-[11.5px] text-[#18181B]">
                    <Mail className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
                    <span className="truncate">{content.vcardEmail}</span>
                  </div>
                )}
                {content.vcardWebsite && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F5F7] text-[11.5px] text-[#18181B]">
                    <Globe className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
                    <span className="truncate">{getHostname(content.vcardWebsite)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2.5">
              <div
                className="w-full h-10 rounded-full text-white text-[12.5px] font-medium flex items-center justify-center gap-1.5"
                style={{ backgroundColor: accent }}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Save Contact
              </div>
            </div>
          </div>
        );
      }

      case 'links': {
        const initials = getMonogramInitials(content.linksTitle || 'NS');
        return (
          <div className="px-3.5 py-3.5 space-y-3">
            {/* Compact Profile Header so avatar, title, handle, bio & 4+ links fit cleanly */}
            <div className="text-center space-y-1">
              {content.linksAvatarMode === 'image' && content.linksAvatarDataUrl ? (
                <img
                  src={content.linksAvatarDataUrl}
                  alt={content.linksTitle || 'Profile avatar'}
                  className="mx-auto w-11 h-11 rounded-2xl object-cover border border-[#E5E7EB]"
                />
              ) : (
                <div
                  className="mx-auto w-11 h-11 rounded-2xl text-white flex items-center justify-center text-[13.5px] font-semibold tracking-tight shadow-xs"
                  style={{ backgroundColor: accent }}
                >
                  {initials}
                </div>
              )}
              <div className="pt-0.5">
                <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111] leading-tight">
                  {content.linksTitle || 'Link-in-Bio'}
                </h3>
                {content.linksHandle && (
                  <div className="text-[10.5px] font-mono text-[#71717A] mt-0.5">
                    {content.linksHandle}
                  </div>
                )}
              </div>
              {content.linksSubtitle && (
                <p className="text-[11px] text-[#71717A] leading-[1.35] px-1.5 line-clamp-2">
                  {content.linksSubtitle}
                </p>
              )}
            </div>

            {/* Interactive Link Cards */}
            <div className="space-y-1.5">
              {content.linksItems.map((item) => {
                const isTapped = tappedLinkId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTappedLinkId(item.id);
                      setTimeout(() => setTappedLinkId(null), 500);
                    }}
                    className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl border transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                      isTapped
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-[#F5F5F7] hover:bg-[#ECECF0] text-[#111111] border-transparent hover:border-[#E4E4E7]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-[12px] font-medium truncate leading-tight">
                        {item.label || 'Untitled link'}
                      </div>
                      {item.subtitle && (
                        <div
                          className={`text-[10px] truncate mt-0.5 leading-tight ${
                            isTapped ? 'text-white/75' : 'text-[#71717A]'
                          }`}
                        >
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                    <ArrowUpRight
                      className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                        isTapped ? 'text-white translate-x-0.5 -translate-y-0.5' : 'text-[#71717A]'
                      }`}
                    />
                  </button>
                );
              })}

              {content.linksItems.length === 0 && (
                <div className="py-6 text-center rounded-xl border border-dashed border-[#E5E7EB] text-[11px] text-[#71717A]">
                  Add links on the left to preview them here
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'menu':
        return (
          <div className="px-3.5 py-3.5 space-y-3">
            <div
              className="p-3.5 rounded-2xl text-white flex items-start gap-2.5"
              style={{ backgroundColor: accent }}
            >
              {content.brandLogoDataUrl && (
                <img
                  src={content.brandLogoDataUrl}
                  alt={content.menuTitle}
                  className="w-9 h-9 rounded-xl object-contain bg-white p-1 shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.12em] opacity-75">
                  Digital Menu
                </div>
                <h3 className="mt-0.5 text-[15px] font-semibold tracking-[-0.02em]">
                  {content.menuTitle}
                </h3>
                <p className="mt-0.5 text-[10.5px] opacity-80 leading-snug">
                  {content.menuSubtitle}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {content.menuItems.slice(0, 5).map((dish) => (
                <div
                  key={dish.id}
                  className="pb-2 border-b border-[#F4F4F5] last:border-0 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-[#111111] truncate">
                      {dish.name}
                    </div>
                    <div className="text-[10.5px] text-[#71717A] line-clamp-2 mt-0.5 leading-snug">
                      {dish.description}
                    </div>
                  </div>
                  <span className="text-[11.5px] font-mono font-semibold text-[#111111] tabular-nums shrink-0">
                    {content.menuCurrency}
                    {dish.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'pdf':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4">
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#F5F5F7] p-3.5 flex flex-col items-center justify-center border border-[#EBEBEF]">
                <div className="w-20 h-26 rounded-lg bg-white shadow-sm border border-[#E5E7EB] p-2 flex flex-col justify-between">
                  <div
                    className="w-5 h-5 rounded-md flex items-center justify-center text-white"
                    style={{ backgroundColor: accent }}
                  >
                    <FileText className="w-3 h-3" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded bg-[#18181B]" />
                    <div className="h-1.5 w-3/4 rounded bg-[#D4D4D8]" />
                    <div className="h-1.5 w-5/6 rounded bg-[#E4E4E7]" />
                  </div>
                </div>
                <span className="mt-2 text-[10px] font-mono text-[#71717A]">
                  {content.pdfFileName || 'document.pdf'}
                </span>
              </div>
              <div className="text-center">
                <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
                  {content.pdfTitle}
                </h3>
                <p className="mt-0.5 text-[11px] text-[#71717A]">
                  {content.pdfSubtitle}
                </p>
                <p className="mt-0.5 text-[10.5px] font-mono text-[#A1A1AA]">
                  {content.pdfFileSize}
                </p>
              </div>
            </div>
            <div
              className="w-full h-10 rounded-full text-white text-[12.5px] font-medium flex items-center justify-center"
              style={{ backgroundColor: accent }}
            >
              View PDF Document
            </div>
          </div>
        );

      case 'business':
        return (
          <div className="px-4 py-4 space-y-3.5">
            <div className="text-center space-y-1">
              {content.brandLogoDataUrl ? (
                <img
                  src={content.brandLogoDataUrl}
                  alt={content.businessName}
                  className="mx-auto w-12 h-12 rounded-2xl object-contain bg-white p-1 border border-[#E5E7EB]"
                />
              ) : (
                <div
                  className="mx-auto w-11 h-11 rounded-2xl text-white flex items-center justify-center text-[15px] font-semibold"
                  style={{ backgroundColor: accent }}
                >
                  {getMonogramInitials(content.businessName || 'B')}
                </div>
              )}
              <h3 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#111111]">
                {content.businessName}
              </h3>
              <p className="text-[11px] text-[#71717A]">{content.businessCategory}</p>
            </div>
            <p className="text-[11.5px] text-center text-[#52525B] leading-snug">
              {content.businessTagline}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { icon: Phone, label: 'Call' },
                { icon: Mail, label: 'Email' },
                { icon: Globe, label: 'Web' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="py-2 rounded-xl bg-[#F5F5F7] flex flex-col items-center gap-1 text-[#111111]"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-medium">{label}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-[11px] text-[#52525B] pt-1">
              <div className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-[#71717A] mt-0.5 shrink-0" />
                <span>{content.businessHours}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#71717A] mt-0.5 shrink-0" />
                <span>{content.businessAddress}</span>
              </div>
            </div>
          </div>
        );

      case 'event':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-[#71717A]">
                <Calendar className="w-3.5 h-3.5" />
                {content.eventOrganizer}
              </div>
              <h3 className="text-[17px] font-semibold leading-tight tracking-[-0.02em] text-[#111111]">
                {content.eventTitle}
              </h3>
              <div className="p-3 rounded-2xl bg-[#F5F5F7] space-y-1.5 text-[11.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Date</span>
                  <span className="font-medium text-[#111111]">{content.eventDate}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#71717A]">Time</span>
                  <span className="font-medium text-[#111111]">{content.eventTime}</span>
                </div>
                <div className="pt-1 border-t border-[#E5E7EB] text-[#52525B] flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#71717A]" />
                  <span>{content.eventVenue}</span>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-[#71717A] line-clamp-3">
                {content.eventDescription}
              </p>
            </div>
            <div
              className="w-full h-10 rounded-full text-white text-[12.5px] font-medium flex items-center justify-center"
              style={{ backgroundColor: accent }}
            >
              Reserve Spot
            </div>
          </div>
        );

      case 'coupon':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4 text-center">
            <div className="space-y-3">
              <div className="text-[11px] font-medium text-[#71717A]">
                {content.couponBrand}
              </div>
              <div
                className="rounded-2xl p-5 text-white space-y-1"
                style={{
                  backgroundColor: accent === '#111111' ? '#DC582A' : accent,
                }}
              >
                <div className="text-[10px] uppercase tracking-[0.16em] opacity-80">
                  Exclusive Offer
                </div>
                <div className="text-[28px] font-bold tracking-[-0.03em] leading-none">
                  {content.couponOffer}
                </div>
                <div className="text-[10.5px] opacity-85 pt-0.5">
                  {content.couponExpiry}
                </div>
              </div>
              <p className="text-[11px] leading-snug text-[#71717A]">
                {content.couponDescription}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1600);
                }}
                className="w-full py-2 px-3.5 rounded-xl border border-dashed border-[#A1A1AA] bg-[#FAFAFA] flex items-center justify-between text-[12.5px] font-mono font-semibold text-[#111111] cursor-pointer"
              >
                <span>{content.couponCode}</span>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-sans font-medium text-[#71717A]">
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </span>
              </button>
            </div>
            <div className="w-full h-10 rounded-full bg-[#18181B] text-white text-[12.5px] font-medium flex items-center justify-center">
              Redeem Now
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-5 text-center">
            <div className="space-y-3 pt-2">
              <div className="text-[11px] font-medium text-[#71717A]">
                {content.reviewPlatform} Review
              </div>
              <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[#111111]">
                {content.reviewBusiness}
              </h3>
              <p className="text-[11.5px] leading-relaxed text-[#71717A]">
                {content.reviewPrompt}
              </p>
              <div className="flex items-center justify-center gap-1.5 py-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} stars`}
                    className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        n <= rating
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : 'text-[#D4D4D8]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="text-[11.5px] font-medium text-[#52525B]">
                {rating === 5
                  ? 'Loved it — 5 out of 5'
                  : rating >= 4
                    ? 'Great experience'
                    : 'Thank you for your honest rating'}
              </div>
            </div>
            <div className="w-full h-10 rounded-full bg-[#18181B] text-white text-[12.5px] font-medium flex items-center justify-center">
              Continue to {content.reviewPlatform}
            </div>
          </div>
        );

      case 'forms':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4">
            <div className="space-y-2.5">
              <div>
                <h3 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#111111]">
                  {content.formTitle}
                </h3>
                <p className="mt-0.5 text-[11px] text-[#71717A] leading-snug">
                  {content.formDescription}
                </p>
              </div>
              {formSubmitted ? (
                <div className="p-4 rounded-2xl bg-[#F0FDF4] text-center space-y-1.5 my-5">
                  <Check className="w-5 h-5 text-[#16A34A] mx-auto" />
                  <div className="text-[12.5px] font-semibold text-[#14532D]">
                    Response recorded
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormSubmitted(false)}
                    className="text-[11px] underline text-[#15803D] cursor-pointer"
                  >
                    Reset preview
                  </button>
                </div>
              ) : (
                <div className="space-y-2 pt-0.5">
                  {content.formFields.slice(0, 4).map((f) => (
                    <div key={f.id} className="space-y-1">
                      <div className="text-[10.5px] font-medium text-[#52525B]">
                        {f.label}
                      </div>
                      <div
                        className={`w-full rounded-xl bg-[#F5F5F7] border border-[#E5E7EB] px-2.5 text-[11px] text-[#A1A1AA] flex items-center ${
                          f.type === 'textarea' ? 'h-12 items-start py-1.5' : 'h-7'
                        }`}
                      >
                        Enter {f.label.toLowerCase()}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {!formSubmitted && (
              <button
                type="button"
                onClick={() => setFormSubmitted(true)}
                className="w-full h-9 rounded-full text-white text-[12px] font-medium cursor-pointer mt-2.5"
                style={{ backgroundColor: accent }}
              >
                {content.formButtonLabel || 'Submit'}
              </button>
            )}
          </div>
        );

      case 'video':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-4">
            <div className="space-y-3">
              <div className="relative aspect-video rounded-2xl bg-[#111111] overflow-hidden flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-white text-[#111111] flex items-center justify-center shadow-md">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/70 text-[9.5px] font-mono text-white">
                  {content.videoDuration || '02:18'}
                </span>
              </div>
              <div>
                <div className="text-[10.5px] text-[#71717A]">{content.videoCreator}</div>
                <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111] mt-0.5">
                  {content.videoTitle}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#71717A]">
                  {content.videoDescription}
                </p>
              </div>
            </div>
            <div
              className="w-full h-10 rounded-full text-white text-[12.5px] font-medium flex items-center justify-center"
              style={{ backgroundColor: accent }}
            >
              Watch Video
            </div>
          </div>
        );

      case 'mp3':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-5 text-center">
            <div className="space-y-3.5">
              <div
                className="mx-auto w-32 h-32 rounded-3xl flex flex-col items-center justify-center text-white shadow-sm"
                style={{ backgroundColor: accent }}
              >
                <div className="flex items-end gap-1 h-9">
                  {[14, 28, 22, 34, 18, 26, 12].map((h, i) => (
                    <span
                      key={i}
                      className="w-1.5 rounded-full bg-white/90 transition-all"
                      style={{
                        height: audioPlaying
                          ? `${Math.max(10, (h + i * 7) % 34)}px`
                          : `${h}px`,
                      }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
                  {content.mp3Title}
                </h3>
                <p className="text-[11.5px] text-[#71717A] mt-0.5">
                  {content.mp3Artist} · {content.mp3Album}
                </p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded-full bg-[#EFEFF2] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: audioPlaying ? '62%' : '28%',
                      backgroundColor: accent,
                    }}
                  />
                </div>
                <div className="flex justify-between text-[9.5px] font-mono text-[#71717A] tabular-nums">
                  <span>{audioPlaying ? '02:48' : '01:14'}</span>
                  <span>{content.mp3Duration}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAudioPlaying((p) => !p)}
              className="w-full h-10 rounded-full bg-[#18181B] text-white text-[12.5px] font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              {audioPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause Audio
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" /> Play Track
                </>
              )}
            </button>
          </div>
        );

      case 'images':
        return (
          <div className="px-4 py-4 space-y-3">
            <div>
              <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
                {content.imagesTitle}
              </h3>
              <p className="text-[11px] text-[#71717A] mt-0.5">
                {content.imagesSubtitle}
              </p>
            </div>
            {content.imagesItems.length > 0 ? (
              <div className="grid grid-cols-2 gap-1.5">
                {content.imagesItems.slice(0, 4).map((img) => (
                  <img
                    key={img.id}
                    src={img.dataUrl}
                    alt={img.caption}
                    className="aspect-square w-full object-cover rounded-xl border border-[#E5E7EB]"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {['#F3ECE4', '#E6EEF4', '#EAE8F2', '#E9F0EC'].map((bg, idx) => (
                  <div
                    key={bg}
                    className="aspect-square rounded-xl flex items-end p-2"
                    style={{ backgroundColor: bg }}
                  >
                    <span className="text-[9.5px] font-mono text-[#3F3F46]">
                      0{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div
              className="w-full h-9 rounded-full text-white text-[12px] font-medium flex items-center justify-center"
              style={{ backgroundColor: accent }}
            >
              Open Full Gallery
            </div>
          </div>
        );

      case 'instagram':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-5 text-center">
            <div className="space-y-3 pt-2">
              <div className="mx-auto w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-[#F59E0B] via-[#EC4899] to-[#8B5CF6]">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[16px] font-bold text-[#111111]">
                  {getMonogramInitials(content.instagramDisplayName || 'NS')}
                </div>
              </div>
              <div>
                <h3 className="text-[15.5px] font-semibold text-[#111111]">
                  {content.instagramDisplayName}
                </h3>
                <p className="text-[11.5px] font-mono text-[#71717A]">
                  @{content.instagramUsername.replace(/^@/, '')}
                </p>
              </div>
              <p className="text-[11.5px] text-[#52525B] leading-relaxed">
                {content.instagramBio}
              </p>
            </div>
            <div className="w-full h-10 rounded-full bg-[#18181B] text-white text-[12.5px] font-medium flex items-center justify-center">
              Follow on Instagram
            </div>
          </div>
        );

      case 'facebook':
        return (
          <div className="flex flex-col justify-between h-full px-4 py-5 text-center">
            <div className="space-y-3 pt-2">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#1877F2] text-white flex items-center justify-center text-[20px] font-bold">
                f
              </div>
              <div>
                <h3 className="text-[15.5px] font-semibold text-[#111111]">
                  {content.facebookDisplayName}
                </h3>
                <p className="text-[11px] font-mono text-[#71717A]">
                  facebook.com/
                  {content.facebookPage.replace(/^https?:\/\/(www\.)?facebook\.com\//i, '')}
                </p>
              </div>
              <p className="text-[11.5px] text-[#52525B] leading-relaxed">
                {content.facebookDescription}
              </p>
            </div>
            <div className="w-full h-10 rounded-full bg-[#18181B] text-white text-[12.5px] font-medium flex items-center justify-center">
              Open Facebook Page
            </div>
          </div>
        );

      case 'email': {
        const emailTo = content.emailTo.trim() || 'hello@yourdomain.com';
        const presetSubject = content.emailSubject.trim();
        const presetBody = content.emailBody.trim();
        const effectiveSubject = presetSubject || demoEmailSubject.trim();
        const effectiveBody = presetBody || demoEmailBody.trim();
        const queryParts: string[] = [];
        if (effectiveSubject) {
          queryParts.push(`subject=${encodeURIComponent(effectiveSubject)}`);
        }
        if (effectiveBody) {
          queryParts.push(`body=${encodeURIComponent(effectiveBody)}`);
        }
        const mailtoHref = `mailto:${emailTo}${
          queryParts.length > 0 ? `?${queryParts.join('&')}` : ''
        }`;

        return (
          <div className="flex flex-col justify-between h-full px-3.5 py-4 bg-[#FAFAFB]">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 px-0.5">
                <div className="w-10 h-10 rounded-2xl bg-[#111113] text-white flex items-center justify-center shadow-xs shrink-0">
                  <Mail className="w-4.5 h-4.5" strokeWidth={1.85} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold tracking-[-0.02em] text-[#111113] leading-tight">
                    Email
                  </h3>
                  <div className="text-[11px] text-[#71717A] font-medium">
                    Opens your mail app
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-[#EBEBEF] shadow-[0_2px_10px_rgba(0,0,0,0.03)] divide-y divide-[#F4F4F5] text-[11px] overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-[#71717A] shrink-0">To</span>
                  <span className="font-semibold text-[#111113] truncate font-mono text-[10.5px]">
                    {emailTo}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-[#71717A] shrink-0">Subject</span>
                  {presetSubject ? (
                    <span className="font-semibold text-[#111113] truncate">
                      {presetSubject}
                    </span>
                  ) : (
                    <input
                      type="text"
                      value={demoEmailSubject}
                      onChange={(e) => setDemoEmailSubject(e.target.value)}
                      placeholder="Quick hello..."
                      aria-label="Demo email subject"
                      className="flex-1 min-w-0 bg-transparent text-right font-medium text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none"
                    />
                  )}
                </div>
                <div className="px-3 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#71717A]">Message</span>
                    {!presetBody && (
                      <span className="text-[9.5px] font-medium text-[#A1A1AA]">
                        Demo prompt
                      </span>
                    )}
                  </div>
                  {presetBody ? (
                    <p className="text-[#27272A] whitespace-pre-line leading-relaxed line-clamp-4">
                      {presetBody}
                    </p>
                  ) : (
                    <textarea
                      rows={3}
                      value={demoEmailBody}
                      onChange={(e) => setDemoEmailBody(e.target.value)}
                      placeholder="Hi! I scanned your QR code and wanted to connect..."
                      aria-label="Demo email message"
                      className="w-full bg-[#FAFAFB] rounded-xl border border-[#EBEBEF] focus:border-[#111113]/30 px-2.5 py-2 resize-none text-[11px] text-[#111113] placeholder:text-[#A1A1AA] leading-relaxed focus:outline-none transition-colors"
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(emailTo).catch(() => {});
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1500);
                }}
                className="h-10 px-3 rounded-full bg-white hover:bg-[#F4F4F5] text-[#111113] border border-[#E4E4E7] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3 h-3 text-[#16A34A]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy
                  </>
                )}
              </button>
              <a
                href={mailtoHref}
                className="flex-1 h-10 pl-3.5 pr-1 rounded-full bg-[#111113] hover:opacity-92 text-white text-[11.5px] font-semibold flex items-center justify-between transition-opacity"
              >
                <span>Compose</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#111113] flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          </div>
        );
      }

      case 'sms': {
        const formatted = formatInternationalPhone(
          content.smsCountryCode || '+1',
          content.smsPhone
        );
        const displayPhone = formatted.display || '+1 415 555 0194';
        const country = getCountryByDialCode(formatted.dialCode);
        const presetSmsText = content.smsMessage.trim();
        const effectiveSmsText = presetSmsText || demoSmsBody.trim();
        const smsHref = `sms:${formatted.e164 || '+14155550194'}${
          effectiveSmsText ? `?body=${encodeURIComponent(effectiveSmsText)}` : ''
        }`;

        return (
          <div className="flex flex-col h-full bg-[#FAFAFB]">
            <div className="px-3.5 py-2.5 bg-white border-b border-[#EFEFF2] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#111113] text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" strokeWidth={1.9} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11.5px] font-semibold font-mono text-[#111113] truncate tabular-nums">
                    {displayPhone}
                  </div>
                  <div className="text-[10px] text-[#71717A] font-medium">
                    Text Message
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-[9.5px] font-bold tracking-wide text-[#18181B] shrink-0">
                {country.iso}
              </span>
            </div>

            <div className="flex-1 p-3.5 flex flex-col justify-end space-y-2.5">
              {effectiveSmsText ? (
                <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-[#111113] text-white px-3 py-2 text-[11.5px] leading-relaxed shadow-[0_2px_8px_rgba(0,0,0,0.08)] break-words">
                  {effectiveSmsText}
                </div>
              ) : (
                <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-[#E4E4E7]/80 text-[#52525B] px-3 py-2 text-[11px] leading-relaxed">
                  Hi! I scanned your QR code and wanted to reach out.
                </div>
              )}

              {!presetSmsText && (
                <input
                  type="text"
                  value={demoSmsBody}
                  onChange={(e) => setDemoSmsBody(e.target.value)}
                  placeholder="Try typing a demo text..."
                  aria-label="Demo text message"
                  className="w-full h-8.5 px-3 rounded-full bg-white border border-[#E4E4E7] focus:border-[#111113]/40 text-[11px] text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
                />
              )}
            </div>

            <div className="p-3 bg-white border-t border-[#EFEFF2] flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard
                    ?.writeText(formatted.e164 || displayPhone)
                    .catch(() => {});
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1500);
                }}
                className="h-10 px-3 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#111113] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3 h-3 text-[#16A34A]" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy
                  </>
                )}
              </button>
              <a
                href={smsHref}
                className="flex-1 h-10 pl-3.5 pr-1 rounded-full bg-[#111113] hover:opacity-92 text-white text-[11.5px] font-semibold flex items-center justify-between transition-opacity"
              >
                <span>Message</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#111113] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          </div>
        );
      }

      case 'phone': {
        const formatted = formatInternationalPhone(
          content.phoneCountryCode,
          content.phoneNumber
        );
        const displayPhone = formatted.display || '+1 415 555 0194';
        const country = getCountryByDialCode(formatted.dialCode);
        const telHref = `tel:${formatted.e164 || '+14155550194'}`;

        return (
          <div className="flex flex-col justify-between h-full px-3.5 py-4 bg-[#FAFAFB]">
            <div className="space-y-3">
              <div className="px-0.5">
                <h3 className="text-[15.5px] font-bold tracking-[-0.02em] text-[#111113] leading-tight">
                  Phone Number
                </h3>
                <div className="text-[11px] text-[#71717A] font-medium">
                  {content.phoneLabel || 'Ready to dial'}
                </div>
              </div>

              {/* Clean QR Studio Monochrome Phone Card */}
              <div className="p-3.5 rounded-2xl bg-[#111113] text-white space-y-3 shadow-[0_6px_20px_rgba(0,0,0,0.12)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-white/12 text-white flex items-center justify-center">
                      <Phone className="w-3 h-3" />
                    </span>
                    <span className="text-[11px] font-semibold text-zinc-200">
                      Direct Call
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tracking-wide text-white">
                    {country.iso}
                  </span>
                </div>

                <div className="text-[15.5px] font-bold font-mono tracking-tight text-white tabular-nums break-all">
                  {displayPhone}
                </div>

                <div className="pt-2 border-t border-white/10 text-[9.5px] font-medium text-zinc-400">
                  Opens dialer — calls never start automatically
                </div>
              </div>

              {/* Clean Monochrome Quick Actions */}
              <div className="rounded-2xl bg-white border border-[#EBEBEF] divide-y divide-[#F4F4F5] shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(formatted.e164 || displayPhone)
                      .catch(() => {});
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 1500);
                  }}
                  className="w-full px-3 py-2.5 flex items-center justify-between text-[11.5px] font-medium text-[#111113] hover:bg-[#FAFAFB] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#F4F4F5] flex items-center justify-center">
                      {copiedCode ? (
                        <Check className="w-3 h-3 text-[#16A34A]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#52525B]" />
                      )}
                    </span>
                    {copiedCode ? 'Copied Number' : 'Copy Number'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
                </button>
                <div className="px-3 py-2.5 flex items-center justify-between text-[11.5px] font-medium text-[#111113]">
                  <span className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#F4F4F5] text-[#52525B] flex items-center justify-center">
                      <UserPlus className="w-3 h-3" />
                    </span>
                    Save Contact
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
                </div>
              </div>
            </div>

            <div className="pt-2.5">
              <a
                href={telHref}
                className="w-full h-10 pl-4 pr-1 rounded-full bg-[#111113] hover:opacity-92 text-white text-[12px] font-semibold flex items-center justify-between transition-opacity"
              >
                <span>Call</span>
                <span className="w-8 h-8 rounded-full bg-white text-[#111113] flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
              </a>
            </div>
          </div>
        );
      }

      case 'location':
        return (
          <div className="flex flex-col justify-between h-full px-3.5 py-3.5">
            <div className="space-y-3">
              <div className="relative h-36 rounded-2xl bg-[#F4F4F5] overflow-hidden border border-[#E5E7EB]">
                <svg
                  className="w-full h-full text-[#E4E4E7]"
                  viewBox="0 0 240 160"
                  fill="none"
                >
                  <path d="M0 40H240M0 95H240M0 135H240" stroke="currentColor" strokeWidth="6" />
                  <path d="M55 0V160M135 0V160M195 0V160" stroke="currentColor" strokeWidth="6" />
                  <path d="M20 160L170 0" stroke="#FFFFFF" strokeWidth="10" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-lg">
                    <MapPin className="w-4 h-4" />
                  </div>
                </div>
              </div>
              <div className="px-1">
                <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[#111111]">
                  {content.locationName}
                </h3>
                <p className="text-[11.5px] text-[#71717A] mt-0.5">
                  {content.locationAddress}
                </p>
                <p className="text-[10.5px] font-mono text-[#A1A1AA] mt-1 tabular-nums">
                  {content.locationLat}, {content.locationLng}
                </p>
              </div>
            </div>
            <div className="w-full h-10 rounded-full bg-[#18181B] text-white text-[12.5px] font-medium flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Open in Maps
            </div>
          </div>
        );
    }
  };

  return (
    <div className="mx-auto w-full max-w-[248px] sm:max-w-[264px] rounded-[38px] sm:rounded-[42px] bg-[#141417] p-[7px] sm:p-[8px] shadow-[0_22px_54px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-black/15 dark:ring-white/15">
      <div className="w-full h-[396px] sm:h-[440px] rounded-[31px] sm:rounded-[34px] bg-white overflow-hidden flex flex-col relative">
        {/* Authentic iOS status bar with Dynamic Island, Signal, Wi-Fi & Battery */}
        <div className="h-9 px-5 pt-1 flex items-center justify-between text-[10.5px] font-semibold text-[#111113] shrink-0 select-none bg-white">
          <span className="tabular-nums tracking-tight">9:41</span>
          <div className="w-[62px] h-[16px] rounded-full bg-[#111113]" />
          <div className="flex items-center gap-1 text-[#111113]" aria-hidden="true">
            {/* Signal Bars */}
            <svg viewBox="0 0 14 10" className="w-3 h-2.5 fill-current">
              <rect x="0.5" y="6.5" width="2" height="3" rx="0.6" />
              <rect x="4" y="4.5" width="2" height="5" rx="0.6" />
              <rect x="7.5" y="2.5" width="2" height="7" rx="0.6" />
              <rect x="11" y="0.5" width="2" height="9" rx="0.6" />
            </svg>
            {/* Battery with terminal cap */}
            <svg viewBox="0 0 20 10" className="w-4.5 h-2.5">
              <rect x="0.75" y="1" width="16" height="8" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <rect x="2.2" y="2.4" width="12.5" height="5.2" rx="1" fill="currentColor" />
              <rect x="17.5" y="3.2" width="1.6" height="3.6" rx="0.7" fill="currentColor" opacity="0.65" />
            </svg>
          </div>
        </div>

        {/* Scrollable screen body */}
        <div className="flex-1 overflow-y-auto studio-scroll">
          {renderScreenBody()}
        </div>

        {/* Home indicator */}
        <div className="h-4 flex items-center justify-center shrink-0 bg-white">
          <div className="w-22 h-1 rounded-full bg-[#111113]/20" />
        </div>
      </div>
    </div>
  );
}
