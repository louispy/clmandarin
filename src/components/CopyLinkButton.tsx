import { useState } from 'react';
import { deepLinkUrl } from '../utils/deeplink';

const LINK_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0">
    <path d="M12.232 4.232a2.5 2.5 0 0 1 3.536 3.536l-1.225 1.224a.75.75 0 0 0 1.061 1.06l1.224-1.224a4 4 0 0 0-5.656-5.656l-3 3a4 4 0 0 0 .225 5.865.75.75 0 0 0 .977-1.138 2.5 2.5 0 0 1-.142-3.667l3-3Z" />
    <path d="M11.603 7.963a.75.75 0 0 0-.977 1.138 2.5 2.5 0 0 1 .142 3.667l-3 3a2.5 2.5 0 0 1-3.536-3.536l1.225-1.224a.75.75 0 0 0-1.061-1.06l-1.224 1.224a4 4 0 1 0 5.656 5.656l3-3a4 4 0 0 0-.225-5.865Z" />
  </svg>
);

// Copies a ?go= link to this place in the app. Falls back to a prompt where
// the clipboard is unavailable (plain http, older browsers). `path` may be a
// function when the link has to be worked out on click; null means there is
// nothing to link to. `text` shows a label beside the icon.
export function CopyLinkButton({
  path,
  label = 'Copy link',
  text,
}: {
  path: string | (() => string | null | Promise<string | null>);
  label?: string;
  text?: string;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'none'>('idle');

  const flash = (next: 'copied' | 'none') => {
    setState(next);
    window.setTimeout(() => setState('idle'), 1500);
  };

  const copy = async () => {
    const resolved = typeof path === 'string' ? path : await path();
    if (!resolved) return flash('none');
    const url = deepLinkUrl(resolved);
    try {
      await navigator.clipboard.writeText(url);
      flash('copied');
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  return (
    <button
      onClick={copy}
      title={label}
      aria-label={label}
      className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold transition-colors ${
        state === 'copied'
          ? 'text-cn-gold-dark dark:text-cn-gold-light'
          : 'text-cn-muted hover:bg-cn-red/10 hover:text-cn-red dark:text-cn-muted-dark dark:hover:text-cn-red-light'
      }`}
    >
      {state === 'copied' ? (
        'Copied ✓'
      ) : state === 'none' ? (
        'No link'
      ) : (
        <>
          {LINK_ICON}
          {text}
        </>
      )}
    </button>
  );
}
