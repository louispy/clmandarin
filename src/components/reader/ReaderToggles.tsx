import type { ReaderToggleKey, ReaderToggleState } from '../../hooks/useReaderToggles';

const LABELS: [ReaderToggleKey, string][] = [
  ['hanzi', 'Hanzi'],
  ['pinyin', 'Pinyin'],
  ['translation', 'Translation'],
];

// The Hanzi / Pinyin / Translation switches shared by the Texts and Lessons readers.
export function ReaderToggles({
  toggles,
  onToggle,
}: {
  toggles: ReaderToggleState;
  onToggle: (which: ReaderToggleKey) => void;
}) {
  // Bordered pills with a tick box, so they read as switches: a bare word in
  // grey (the old "Pinyin off") didn't look clickable.
  return (
    <div className="flex items-center gap-1.5">
      <span className="mr-0.5 hidden text-[11px] font-black uppercase min-[420px]:inline tracking-wider text-cn-muted dark:text-cn-muted-dark">Show</span>
      {LABELS.map(([key, label]) => {
        const on = toggles[key];
        return (
          <button
            key={key}
            onClick={() => onToggle(key)}
            aria-pressed={on}
            className={`flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-2.5 text-xs font-bold transition-colors ${
              on
                ? 'border-cn-red/40 bg-cn-red/10 text-cn-red dark:border-cn-red-light/40 dark:bg-cn-red/20 dark:text-cn-red-light'
                : 'border-cn-border bg-cn-surface text-cn-muted hover:border-cn-red/40 hover:text-cn-ink dark:border-cn-border-dark dark:bg-cn-surface-dark dark:text-cn-muted-dark dark:hover:text-cn-cream'
            }`}
          >
            <span
              aria-hidden
              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                on ? 'border-cn-red bg-cn-red text-white dark:border-cn-red-light dark:bg-cn-red-light' : 'border-current opacity-60'
              }`}
            >
              {on && (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
                  <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                </svg>
              )}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}
