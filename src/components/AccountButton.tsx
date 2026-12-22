import { useState } from 'react';
import { authClient } from '../api/auth';
import { LoginModal } from './LoginModal';

/**
 * Header account control. Shows a "Sign in" button when logged out, or an
 * avatar initial (tap to sign out) when logged in. Only rendered when
 * IS_ONLINE — the offline/demo build never mounts this.
 */
export function AccountButton() {
  const { data: session, isPending } = authClient.useSession();
  const [showLogin, setShowLogin] = useState(false);

  if (isPending) {
    return <div className="h-8 w-8 animate-pulse rounded-full bg-cn-surface dark:bg-cn-surface-dark" />;
  }

  if (session) {
    const label = session.user.name || session.user.email || '?';
    return (
      <button
        onClick={() => void authClient.signOut()}
        title={`Signed in as ${session.user.email} — tap to sign out`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cn-red text-sm font-black text-white"
        aria-label="Account"
      >
        {label.charAt(0).toUpperCase()}
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowLogin(true)}
        className="shrink-0 whitespace-nowrap rounded-xl px-2 py-1 text-xs font-bold text-cn-muted transition-colors hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream sm:px-3 sm:text-sm"
      >
        Sign in
      </button>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  );
}
