import { useEffect, useRef, useState } from 'react';
import { useBackButton } from '../hooks/useBackButton';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useKeyboardInset } from '../hooks/useKeyboardInset';
import { authClient } from '../api/auth';

export function LoginModal({ onClose }: { onClose: () => void }) {
  useBodyScrollLock();
  useBackButton(onClose);
  const keyboardInset = useKeyboardInset();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const submit = async () => {
    if (busy || !email || !password) return;
    setError(null);
    setBusy(true);
    try {
      const res =
        mode === 'signin'
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({ email, password, name: name.trim() || email });
      if (res.error) {
        setError(res.error.message ?? 'Something went wrong');
        return;
      }
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error');
    } finally {
      setBusy(false);
    }
  };

  const google = () => {
    setError(null);
    // Redirects away to Google, then back to this origin.
    void authClient.signIn.social({ provider: 'google', callbackURL: window.location.origin });
  };

  const inputCls =
    'rounded-xl border border-cn-border bg-transparent px-3 py-2 text-base text-cn-ink outline-none focus:border-cn-red dark:border-cn-border-dark dark:text-cn-cream';

  return (
    <div
      onClick={onClose}
      style={{ paddingBottom: keyboardInset }}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 px-4 backdrop-blur-sm sm:items-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-cn-border bg-cn-surface p-6 shadow-2xl dark:border-cn-border-dark dark:bg-cn-surface-dark"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-cn-ink dark:text-cn-cream">
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-cn-muted hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <button
          onClick={google}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-cn-border px-4 py-2.5 text-sm font-bold text-cn-ink transition-colors hover:bg-cn-paper dark:border-cn-border-dark dark:text-cn-cream dark:hover:bg-cn-paper-dark"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
          </svg>
          Continue with Google
        </button>

        <div className="my-4 flex items-center gap-3 text-xs text-cn-muted dark:text-cn-muted-dark">
          <span className="h-px flex-1 bg-cn-border dark:bg-cn-border-dark" />
          or
          <span className="h-px flex-1 bg-cn-border dark:bg-cn-border-dark" />
        </div>

        <div className="flex flex-col gap-3">
          {mode === 'signup' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name (optional)"
              className={inputCls}
            />
          )}
          <input
            ref={emailRef}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className={inputCls}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void submit();
              if (e.key === 'Escape') onClose();
            }}
            placeholder="Password"
            className={inputCls}
          />
        </div>

        {error && <p className="mt-3 text-sm font-medium text-cn-red dark:text-cn-red-light">{error}</p>}

        <button
          onClick={() => void submit()}
          disabled={busy || !email || !password}
          className="mt-5 w-full rounded-xl bg-cn-red px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-cn-red/90 disabled:opacity-40"
        >
          {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>

        <button
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError(null);
          }}
          className="mt-3 w-full text-center text-sm font-medium text-cn-muted hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream"
        >
          {mode === 'signin' ? "No account? Create one" : 'Have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
