import { useEffect, useState } from 'react';
import type { VocabWord } from '../types';
import { displayHanzi, type Script } from '../hooks/useScript';
import { getWordsByIds } from '../utils/vocab-loader';
import { displayGloss, MIN_QUIZ_WORDS } from '../utils/quiz';

// Where a ?go=words/… link lands: the shared words, with a quiz on them and a
// way to keep them as a list. Ids this device doesn't know are skipped; if
// none are known the app goes Home.
export function SharedWordsScreen({
  wordIds,
  script,
  onQuiz,
  onSaveAsList,
  onHome,
}: {
  wordIds: string[];
  script: Script;
  onQuiz: (wordIds: string[]) => void;
  onSaveAsList: (name: string, wordIds: string[]) => Promise<void>;
  onHome: () => void;
}) {
  const [words, setWords] = useState<VocabWord[] | null>(null);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('Shared words');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getWordsByIds(wordIds).then((found) => {
      if (cancelled) return;
      if (found.length === 0) onHome();
      else setWords(found);
    });
    return () => {
      cancelled = true;
    };
  }, [wordIds, onHome]);

  if (!words) return null;
  const ids = words.map((w) => w.id);

  const save = async () => {
    if (busy || !name.trim()) return;
    setBusy(true);
    try {
      await onSaveAsList(name.trim(), ids);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pt-1">
      <div>
        <p className="text-[11px] font-black uppercase tracking-wider text-cn-gold-dark dark:text-cn-gold-light">
          Shared with you
        </p>
        <h2 className="text-2xl font-black text-cn-ink dark:text-cn-cream">
          {words.length} {words.length === 1 ? 'word' : 'words'}
        </h2>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          {words.length >= MIN_QUIZ_WORDS && (
            <button
              onClick={() => onQuiz(ids)}
              className="flex-1 rounded-2xl bg-cn-red px-5 py-3 text-sm font-black text-white shadow-lg shadow-cn-red/25 transition-all hover:bg-cn-red-dark"
            >
              Quiz these
            </button>
          )}
          <button
            onClick={() => setNaming((v) => !v)}
            className="flex-1 rounded-2xl border border-cn-border px-4 py-3 text-sm font-bold text-cn-ink transition-colors hover:border-cn-red/40 dark:border-cn-border-dark dark:text-cn-cream"
          >
            Save as list
          </button>
        </div>
        {words.length < MIN_QUIZ_WORDS && (
          <p className="text-xs text-cn-muted dark:text-cn-muted-dark">A quiz needs at least {MIN_QUIZ_WORDS} words.</p>
        )}
        {naming && (
          <div className="flex gap-2">
            <input
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && save()}
              aria-label="List name"
              className="min-w-0 flex-1 rounded-xl border border-cn-border bg-transparent px-3 py-2 text-base text-cn-ink outline-none focus:border-cn-red dark:border-cn-border-dark dark:text-cn-cream"
            />
            <button
              onClick={save}
              disabled={busy || !name.trim()}
              className="rounded-xl bg-cn-red px-4 py-2 text-sm font-bold text-white transition-all hover:bg-cn-red-dark disabled:opacity-40"
            >
              Save
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col divide-y divide-cn-border rounded-2xl border border-cn-border dark:divide-cn-border-dark dark:border-cn-border-dark">
        {words.map((w) => (
          <div key={w.id} className="flex items-center gap-3 px-3 py-3">
            <span className="min-w-[3.25rem] text-xl font-bold text-cn-ink dark:text-cn-cream">{displayHanzi(w, script)}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-pinyin text-[13px] text-cn-red dark:text-cn-red-light">{w.pinyin}</span>
              <span className="block truncate text-sm text-cn-muted dark:text-cn-muted-dark">{displayGloss(w.english)}</span>
            </span>
            <span className="shrink-0 font-pinyin text-[11px] text-cn-muted dark:text-cn-muted-dark">HSK {w.hskLevel}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
