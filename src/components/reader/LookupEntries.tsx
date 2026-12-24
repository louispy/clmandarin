import type { VocabWord } from '../../types';
import { customWordFor, type LookupResult } from '../../utils/dictionary';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { SaveWordMenu } from './SaveWordMenu';
import { useLookupActions } from './lookupContext';
import { CopyLinkButton } from '../CopyLinkButton';
import { isLinkableWordId } from '../../utils/deeplink';

function levelLabel(w: VocabWord) {
  if (w.source === 'custom') return 'My word';
  if (w.courseLesson) return `HSK ${w.hskLevel} · Lesson ${w.courseLesson}`;
  return `HSK ${w.hskLevel}`;
}

// The meanings shown in the word popup: app vocab first, then CC-CEDICT, then
// the word's single characters for drilling in.
export function LookupEntries({ result, onDrill }: { result: LookupResult; onDrill: (offset: number) => void }) {
  const actions = useLookupActions();
  const show = useDisplayText();
  const shown = show(result.text).slice(result.start, result.end);
  // Han characters of the word with their offsets, for drilling in.
  const chars: [string, number][] = [];
  for (let i = 0; i < result.hanzi.length; i++) if (/\p{Script=Han}/u.test(result.hanzi[i])) chars.push([shown[i], i]);
  const empty = result.vocab.length === 0 && result.cedict.length === 0;

  return (
    <div className="mt-2 flex flex-col gap-3 pb-1">
      {result.isName && (
        <p className="text-sm text-cn-muted dark:text-cn-muted-dark">A name of someone or somewhere in this text.</p>
      )}

      {result.vocab.map((w) => (
        <div key={w.id} className="rounded-xl bg-cn-paper/70 px-3 py-2 dark:bg-cn-paper-dark/50">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-cn-red/10 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-cn-red dark:bg-cn-red/20 dark:text-cn-red-light">
              {levelLabel(w)}
            </span>
            <span className="min-w-0 flex-1 font-pinyin text-sm text-cn-muted dark:text-cn-muted-dark">{w.pinyin}</span>
            {isLinkableWordId(w.id) && <CopyLinkButton path={`words/${w.id}`} label="Copy a link to this word" />}
          </div>
          {w.english.trim() && <p className="mt-1 text-sm text-cn-ink dark:text-cn-cream">{w.english}</p>}
          {w.userNote && <p className="mt-0.5 text-xs italic text-cn-muted dark:text-cn-muted-dark">{w.userNote}</p>}
          <SaveWordMenu wordId={w.id} resolveWord={async () => w} />
        </div>
      ))}

      {result.cedict.length > 0 && (
        <div className="flex flex-col gap-2">
          {result.cedict.map((e, i) => (
            <div key={i} className="px-1">
              <span className="font-pinyin text-sm text-cn-muted dark:text-cn-muted-dark">{e.pinyin}</span>
              <p className="text-sm text-cn-ink dark:text-cn-cream">{e.english.replace(/ \/ /g, '; ')}</p>
              {result.vocab.length === 0 && actions && (
                <SaveWordMenu resolveWord={() => customWordFor(e, actions.onAddCustomWord)} />
              )}
            </div>
          ))}
          <p className="px-1 text-[10px] text-cn-muted/70 dark:text-cn-muted-dark/70">
            Dictionary:{' '}
            <a href="https://cc-cedict.org" target="_blank" rel="noreferrer" className="underline">
              CC-CEDICT
            </a>{' '}
            (CC BY-SA 4.0)
          </p>
        </div>
      )}

      {empty && !result.isName && (
        <p className="text-sm text-cn-muted dark:text-cn-muted-dark">
          {result.cedictMissing
            ? 'Not in the HSK lists. The full dictionary downloads the first time you look up a word online.'
            : 'Not in the dictionary.'}
        </p>
      )}

      {chars.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-cn-muted dark:text-cn-muted-dark">Characters:</span>
          {chars.map(([c, i]) => (
            <button
              key={i}
              onClick={() => onDrill(i)}
              className="rounded-lg border border-cn-border px-2 py-0.5 text-lg text-cn-ink transition-colors hover:border-cn-red/40 hover:text-cn-red dark:border-cn-border-dark dark:text-cn-cream dark:hover:text-cn-red-light"
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
