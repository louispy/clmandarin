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
  return (
    <div className="flex items-center gap-1">
      {LABELS.map(([key, label]) => (
        <button
          key={key}
          onClick={() => onToggle(key)}
          aria-pressed={toggles[key]}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3 ${
            toggles[key]
              ? 'bg-cn-red/10 text-cn-red dark:bg-cn-red/20 dark:text-cn-red-light'
              : 'text-cn-muted hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream'
          }`}
        >
          {label}
          <span className="hidden sm:inline"> {toggles[key] ? 'on' : 'off'}</span>
        </button>
      ))}
    </div>
  );
}
