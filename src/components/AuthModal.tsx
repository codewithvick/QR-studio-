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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07182B]/45 dark:bg-black/70 backdrop-blur-sm amicro-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isDownloadPrompt ? 'Sign in free to download your QR code' : 'Sign in to QR Studio'}
    >
      <div
        className="w-full max-w-[408px] rounded-[28px] bg-white dark:bg-[#12131a] border border-[#BAE6FD]/85 dark:border-white/[0.08] shadow-[0_28px_72px_rgba(2,132,199,0.2)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.75)] overflow-hidden amicro-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Soft Tinted Top Header */}
        <div className="relative px-6 pt-6 pb-5 bg-gradient-to-b from-[#F0F9FF] to-white dark:from-[#7c4dff]/[0.12] dark:to-[#12131a] border-b border-[#E0F2FE] dark:border-white/[0.06]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/85 dark:bg-white/[0.06] flex items-center justify-center text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center text-center space-y-2.5">
            <BrandLogo size="lg" showWordmark={false} />
            <div className="space-y-1">
              <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#0C2D48] dark:text-white">
                {isDownloadPrompt
                  ? 'Sign in free to download'
                  : authMode === 'signup'
                    ? 'Create your free account'
                    : 'Welcome back'}
              </h2>
              <p className="text-[13px] text-[#5B87A8] dark:text-[#A3A3B2] leading-relaxed max-w-[300px]">
                {isDownloadPrompt
                  ? 'Your high-res QR downloads immediately and saves to your free folder.'
                  : '100% free forever — save and re-download your QR codes anytime.'}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Mode Switcher (only shown when opening Auth directly, not on download gate) */}
          {!isDownloadPrompt && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F0F9FF] dark:bg-[#0b0b11] border border-[#E0F2FE] dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setError(null);
                }}
                className={`h-8.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-white dark:bg-[#1e1f2c] text-[#0C2D48] dark:text-white shadow-xs'
                    : 'text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white'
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
                className={`h-8.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                  authMode === 'signin'
                    ? 'bg-white dark:bg-[#1e1f2c] text-[#0C2D48] dark:text-white shadow-xs'
                    : 'text-[#5B87A8] dark:text-[#A3A3B2] hover:text-[#0C2D48] dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
            </div>
          )}

          {/* Crisp Feature Chips */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8FDFF] dark:bg-white/[0.03] border border-[#E0F2FE]/80 dark:border-white/[0.06]">
              <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] dark:bg-[#7c4dff]/15 text-[#0284C7] dark:text-[#8f66ff] flex items-center justify-center shrink-0">
                <Download className="w-4 h-4" strokeWidth={1.9} />
              </span>
              <span className="text-[12.5px] font-medium text-[#0C2D48] dark:text-[#E4E4E7]">
                Crisp 2048px PNG &amp; vector SVG downloads
              </span>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8FDFF] dark:bg-white/[0.03] border border-[#E0F2FE]/80 dark:border-white/[0.06]">
              <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] dark:bg-[#7c4dff]/15 text-[#0284C7] dark:text-[#8f66ff] flex items-center justify-center shrink-0">
                <Cloud className="w-4 h-4" strokeWidth={1.9} />
              </span>
              <span className="text-[12.5px] font-medium text-[#0C2D48] dark:text-[#E4E4E7]">
                Auto-saved into your personal QR folder
              </span>
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8FDFF] dark:bg-white/[0.03] border border-[#E0F2FE]/80 dark:border-white/[0.06]">
              <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] dark:bg-[#7c4dff]/15 text-[#0284C7] dark:text-[#8f66ff] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" strokeWidth={1.9} />
              </span>
              <span className="text-[12.5px] font-medium text-[#0C2D48] dark:text-[#E4E4E7]">
                100% free forever — no watermarks, no card
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-500/30 text-[12.5px] text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Authentic Google-Styled Sign-In Button (Official 4-Color Google G) */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleAuth}
            className="w-full h-12 px-5 rounded-full bg-white hover:bg-[#F8FAFC] active:bg-[#F1F5F9] text-[#1F1F1F] border border-[#DADCE0] dark:border-white/85 shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.35)] text-[14px] font-medium tracking-[0.01em] flex items-center justify-center gap-3 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
              />
            </svg>
            <span>
              {loading
                ? 'Connecting to Google...'
                : isDownloadPrompt
                  ? 'Continue with Google & Download'
                  : authMode === 'signup'
                    ? 'Continue with Google'
                    : 'Sign in with Google'}
            </span>
          </button>

          <p className="text-center text-[11.5px] text-[#5B87A8] dark:text-[#A3A3B2]">
            Free community-supported tool built by{' '}
            <span className="font-semibold text-[#0369A1] dark:text-[#c8c8d4]">
              CodeWithVick
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
