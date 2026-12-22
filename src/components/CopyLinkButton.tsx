import { useState } from 'react';
import { deepLinkUrl } from '../utils/deeplink';

// Copies a ?go= link to this place in the app. Falls back to a prompt where
// the clipboard is unavailable (plain http, older browsers).
export function CopyLinkButton({ path, label = 'Copy link' }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = deepLinkUrl(path);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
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
        copied
          ? 'text-cn-gold-dark dark:text-cn-gold-light'
          : 'text-cn-muted hover:bg-cn-red/10 hover:text-cn-red dark:text-cn-muted-dark dark:hover:text-cn-red-light'
      }`}
    >
      {copied ? (
        'Copied ✓'
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
          <path d="M12.232 4.232a2.5 2.5 0 0 1 3.536 3.536l-1.225 1.224a.75.75 0 0 0 1.061 1.06l1.224-1.224a4 4 0 0 0-5.656-5.656l-3 3a4 4 0 0 0 .225 5.865.75.75 0 0 0 .977-1.138 2.5 2.5 0 0 1-.142-3.667l3-3Z" />
          <path d="M11.603 7.963a.75.75 0 0 0-.977 1.138 2.5 2.5 0 0 1 .142 3.667l-3 3a2.5 2.5 0 0 1-3.536-3.536l1.225-1.224a.75.75 0 0 0-1.061-1.06l-1.224 1.224a4 4 0 1 0 5.656 5.656l3-3a4 4 0 0 0-.225-5.865Z" />
        </svg>
      )}
    </button>
  );
}
