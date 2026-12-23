import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useBackButton } from '../../hooks/useBackButton';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

// The note on one text: a text box that saves as you type. Closes with ✕,
// Escape, the back button or a tap outside.
export function NoteModal({
  title,
  body,
  saved,
  onChange,
  onDelete,
  onClose,
}: {
  title: string;
  body: string;
  saved: boolean;
  onChange: (value: string) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  useBackButton(onClose);
  useBodyScrollLock();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // In a portal: lessons use content-visibility, which would trap a fixed
  // element inside the lesson instead of covering the screen.
  // The app's dark class sits on a wrapper inside the root, so carry it over.
  const dark = !!document.querySelector('.dark');
  return createPortal(
    <div className={dark ? 'dark' : ''}>
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label={`My note: ${title}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-2xl border border-cn-border bg-cn-surface p-4 shadow-2xl dark:border-cn-border-dark dark:bg-cn-surface-dark sm:rounded-2xl sm:p-5"
      >
        <div className="mb-3 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-wider text-cn-gold-dark dark:text-cn-gold-light">My note</p>
            <h2 className="truncate text-lg font-bold text-cn-ink dark:text-cn-cream">{title}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-lg px-2 py-1 text-lg leading-none text-cn-muted transition-colors hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream"
          >
            ✕
          </button>
        </div>

        <textarea
          value={body}
          autoFocus
          onChange={(e) => onChange(e.target.value)}
          rows={8}
          placeholder="Words to remember, grammar, anything…"
          className="min-h-40 w-full flex-1 resize-none rounded-xl border border-cn-border bg-transparent px-3 py-2 text-base leading-relaxed text-cn-ink outline-none placeholder:text-cn-muted/60 focus:border-cn-gold dark:border-cn-border-dark dark:text-cn-cream dark:placeholder:text-cn-muted-dark/60"
        />

        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-cn-muted dark:text-cn-muted-dark">
            {saved ? (body.trim() ? 'Saved on this device' : 'Only you can see this') : 'Saving…'}
          </span>
          <button
            onClick={() => {
              onDelete();
              onClose();
            }}
            disabled={!body}
            className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-cn-red transition-colors hover:bg-cn-red/10 disabled:opacity-30 dark:text-cn-red-light"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
    </div>,
    document.body
  );
}
