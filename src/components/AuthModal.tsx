import { useEffect, useState } from 'react';
import { getAdditionalUserInfo, signInWithPopup, User } from 'firebase/auth';
import { Cloud, Download, Sparkles, X } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { ensureUserProfile } from '../lib/qrStore';
import { BrandLogo } from './BrandLogo';

interface AuthModalProps {
  open: boolean;
  initialMode: 'signin' | 'signup';
  reason?: 'download' | 'default';
  onClose: () => void;
  onSuccess: (user: User, isNewUser?: boolean) => void;
}

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in was cancelled. Click below whenever you’re ready.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the pop-up. Please allow pop-ups and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to Google. Check your connection and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized for Google Sign-In yet.';
  }

  const raw = err instanceof Error ? err.message : '';
  const trimmed = raw.trim();
  if (
    !trimmed ||
    trimmed.startsWith('{') ||
    /Missing or insufficient permissions|permission-denied|Firestore Error/i.test(trimmed)
  ) {
    return 'Unable to complete sign-in right now. Please try again in a moment.';
  }
  return trimmed.slice(0, 180);
}

export function AuthModal({
  open,
  reason = 'default',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [reason, open]);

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
        const isNewUser = Boolean(getAdditionalUserInfo(cred)?.isNewUser);
        try {
          await ensureUserProfile(cred.user);
        } catch {
          // Non-blocking: Auth succeeded; onAuthStateChanged & cloud store handle sync.
        }
        onSuccess(cred.user, isNewUser);
      }
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 dark:bg-black/75 backdrop-blur-sm amicro-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isDownloadPrompt ? 'Continue free to download your QR code' : 'Continue to QR Studio'}
    >
      <div
        className="w-full max-w-[408px] max-h-[92dvh] flex flex-col rounded-[24px] sm:rounded-[26px] bg-white dark:bg-[#121215] border border-zinc-200 dark:border-white/[0.1] shadow-[0_28px_72px_rgba(0,0,0,0.16)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.8)] overflow-hidden amicro-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto studio-scroll">
          {/* Crisp Neutral Header */}
          <div className="relative px-4 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5 bg-zinc-50/75 dark:bg-white/[0.02] border-b border-zinc-100 dark:border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-8 h-8 rounded-full bg-white dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center space-y-2.5">
              <BrandLogo size="lg" showWordmark={false} />
              <div className="space-y-1">
                <h2 className="text-[18px] sm:text-[19px] font-bold tracking-[-0.02em] text-zinc-900 dark:text-white">
                  {isDownloadPrompt
                    ? 'Save & download free'
                    : 'Continue to QR Studio'}
                </h2>
                <p className="text-[12.5px] sm:text-[13px] text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-[312px]">
                  {isDownloadPrompt
                    ? 'No account yet? One click with Google creates your free account and starts your download immediately.'
                    : 'New here or returning? One click with Google automatically creates your free account or signs you right in.'}
                </p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
            {/* Crisp Feature Rows */}
            <div className="space-y-2 sm:space-y-2.5">
              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07]">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-white/[0.08] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" strokeWidth={1.9} />
                </span>
                <span className="text-[12px] sm:text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 min-w-0">
                  Crisp 2048px PNG &amp; vector SVG downloads
                </span>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07]">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-white/[0.08] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
                  <Cloud className="w-4 h-4" strokeWidth={1.9} />
                </span>
                <span className="text-[12px] sm:text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 min-w-0">
                  Auto-saved into your personal My QRs folder
                </span>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.07]">
                <span className="w-8 h-8 rounded-xl bg-white dark:bg-white/[0.08] border border-zinc-200/80 dark:border-white/[0.08] text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" strokeWidth={1.9} />
                </span>
                <span className="text-[12px] sm:text-[12.5px] font-medium text-zinc-800 dark:text-zinc-200 min-w-0">
                  100% free forever — no forms, no watermarks
                </span>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-500/30 text-[12.5px] leading-snug text-red-700 dark:text-red-300 break-words [overflow-wrap:anywhere] overflow-hidden"
              >
                {error}
              </div>
            )}

            {/* Authentic Google-Styled Sign-In Button (Official 4-Color Google G) */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleAuth}
                className="w-full h-11.5 sm:h-12 px-4 sm:px-5 rounded-full bg-white hover:bg-zinc-50 active:bg-zinc-100 text-[#1F1F1F] border border-[#DADCE0] dark:border-white/90 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_6px_24px_rgba(0,0,0,0.4)] text-[13.5px] sm:text-[14px] font-medium tracking-[0.01em] flex items-center justify-center gap-2.5 sm:gap-3 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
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
                <span className="truncate">
                  {loading
                    ? 'Connecting to Google...'
                    : isDownloadPrompt
                      ? 'Continue with Google & Download'
                      : 'Continue with Google'}
                </span>
              </button>

              <p className="text-center text-[11.5px] text-zinc-500 dark:text-zinc-400">
                First time? Your free account is created automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
