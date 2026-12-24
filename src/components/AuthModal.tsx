import { useEffect, useState } from 'react';
import { signInWithPopup, User } from 'firebase/auth';
import { Cloud, Download, Sparkles, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { ensureUserProfile } from '../lib/qrStore';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'signup';
  reason?: 'download' | 'default';
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export function AuthModal({
  open,
  initialMode,
  reason = 'default',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAuthMode(initialMode);
    setError(null);
  }, [initialMode, reason, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isDownloadPrompt = reason === 'download';

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        await ensureUserProfile(cred.user);
        onSuccess(cred.user);
      }
      onClose();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in was cancelled. Click below whenever you’re ready.');
      } else if (code === 'auth/popup-blocked') {
        setError('Your browser blocked the pop-up. Please allow pop-ups and try again.');
      } else {
        setError(
          err instanceof Error ? err.message : 'Unable to sign in right now. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[3px] amicro-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isDownloadPrompt ? 'Sign in free to download your QR code' : 'Sign in to QR Studio'}
    >
      <div
        className="w-full max-w-[410px] rounded-2xl bg-white dark:bg-[#121215] border border-[#E5E7EB] dark:border-[#242429] shadow-[0_24px_64px_rgba(0,0,0,0.22)] p-6 space-y-5 amicro-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" showWordmark={false} />
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-[#111111] dark:text-white">
                {isDownloadPrompt
                  ? 'Sign in free to download'
                  : authMode === 'signup'
                    ? 'Create your free account'
                    : 'Welcome back'}
              </h2>
              <p className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
                {isDownloadPrompt
                  ? 'Your QR code will download right away and save to your library.'
                  : '100% free forever — save and re-download your QR codes anytime.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#71717A] hover:text-[#111111] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#1E1E24] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher (only shown when opening Auth directly, not on download gate) */}
        {!isDownloadPrompt && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#18181C]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setError(null);
              }}
              className={`h-8 rounded-lg text-[12.5px] font-medium transition-all cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-white dark:bg-[#27272E] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setError(null);
              }}
              className={`h-8 rounded-lg text-[12.5px] font-medium transition-all cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-white dark:bg-[#27272E] text-[#111111] dark:text-white shadow-xs'
                  : 'text-[#71717A] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
          </div>
        )}

        {/* Plain-English Benefits */}
        <div className="space-y-2.5 py-1">
          <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B] dark:text-[#D4D4D8]">
            <Download className="w-4 h-4 text-[#111111] dark:text-white shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>Instant high-resolution PNG &amp; SVG downloads — always 100% free</span>
          </div>
          <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B] dark:text-[#D4D4D8]">
            <Cloud className="w-4 h-4 text-[#111111] dark:text-white shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>Automatically saves your designs to My QR Codes across devices</span>
          </div>
          <div className="flex items-start gap-2.5 text-[12.5px] text-[#52525B] dark:text-[#D4D4D8]">
            <Sparkles className="w-4 h-4 text-[#111111] dark:text-white shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>No subscriptions, no watermarks, no credit card ever</span>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-500/30 text-[12.5px] text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Primary Google Auth Button */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleAuth}
          className="w-full h-11 px-4 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[13.5px] font-semibold flex items-center justify-center gap-2.5 hover:opacity-90 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1H12v2.98h5.35c-.24 1.38-1.02 2.54-2.18 3.31v2.75h3.52c2.06-1.9 3.25-4.7 3.25-8.02 0-.69-.06-1.36-.19-2.02Z"
            />
            <path
              fill="currentColor"
              opacity="0.85"
              d="M12 22c2.95 0 5.42-.98 7.23-2.65l-3.52-2.75c-.98.66-2.23 1.05-3.71 1.05-2.85 0-5.27-1.92-6.13-4.51H2.23v2.84C4.03 19.55 7.72 22 12 22Z"
            />
            <path
              fill="currentColor"
              opacity="0.7"
              d="M5.87 13.14a6.06 6.06 0 0 1 0-3.88V6.42H2.23a9.99 9.99 0 0 0 0 8.96l3.64-2.24Z"
            />
            <path
              fill="currentColor"
              opacity="0.9"
              d="M12 5.95c1.61 0 3.05.55 4.19 1.64l3.14-3.14C17.42 2.66 14.95 1.6 12 1.6 7.72 1.6 4.03 4.05 2.23 7.62l3.64 2.84C6.73 7.87 9.15 5.95 12 5.95Z"
            />
          </svg>
          {loading
            ? 'Connecting to Google...'
            : isDownloadPrompt
              ? 'Continue with Google & Download'
              : authMode === 'signup'
                ? 'Continue with Google'
                : 'Sign in with Google'}
        </button>

        <p className="text-center text-[11.5px] text-[#71717A] dark:text-[#A1A1AA]">
          {isDownloadPrompt
            ? 'Free community-supported tool built by CodeWithVick.'
            : 'Design freely first — sign in whenever you’re ready to download.'}
        </p>
      </div>
    </div>
  );
}
