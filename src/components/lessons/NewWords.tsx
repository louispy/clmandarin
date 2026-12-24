import type { CourseExtraWord, CourseWord } from '../../types';
import type { LookupTarget } from '../../hooks/useWordLookup';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { CopyLinkButton } from '../CopyLinkButton';
import { wordsLinkPath } from '../../utils/deeplink';
import { getBuiltInWordIdsByHanzi } from '../../utils/vocab-loader';

// Course-only words carry no vocab id in the lesson data, so those are found
// by their hanzi ("勺（子）" → 勺子).
async function linkPathFor(words: CourseWord[]): Promise<string | null> {
  const extra = await getBuiltInWordIdsByHanzi(
    words.filter((w) => !w.vocabId).map((w) => w.hanzi.replace(/[（）()]/g, ''))
  );
  return wordsLinkPath([...words.flatMap((w) => (w.vocabId ? [w.vocabId] : [])), ...extra]);
}

// A fold-out list of new words, open by default; tap one to look it up.
export function NewWords({
  words,
  extra = NO_EXTRA,
  lookupKey,
  onLookup,
  label = '生词',
}: {
  words: CourseWord[];
  /** Words this text uses that no lesson has taught yet. */
  extra?: CourseExtraWord[];
  lookupKey: string;
  onLookup: (target: LookupTarget) => void;
  label?: string;
}) {
  const show = useDisplayText();
  if (!words.length && !extra.length) return null;
  return (
    <details open className="group rounded-xl bg-cn-gold/5 px-3 py-2 dark:bg-cn-gold/10">
      <summary className="cursor-pointer select-none text-xs font-bold text-cn-gold-dark dark:text-cn-gold-light">
        {show(label)} · {words.length} new word{words.length === 1 ? '' : 's'}
        {extra.length > 0 && ` · ${extra.length} extra`}
      </summary>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {words.map((w) => (
          <button
            key={w.hanzi}
            data-i={0}
            onClick={() => onLookup({ key: lookupKey, text: w.hanzi, index: 0, span: w.hanzi.length })}
            className="rounded-lg border border-cn-border bg-cn-surface px-2 py-0.5 text-left dark:border-cn-border-dark dark:bg-cn-surface-dark"
          >
            <span className="text-base text-cn-ink dark:text-cn-cream">{show(w.hanzi)}</span>
            <span className="ml-1 font-pinyin text-xs text-cn-muted dark:text-cn-muted-dark">{w.pinyin}</span>
          </button>
        ))}
        {extra.map((w) => (
          <button
            key={w.hanzi}
            data-i={0}
            title={`Extra word, not on the lesson's list: ${w.en}`}
            onClick={() => onLookup({ key: lookupKey, text: w.hanzi, index: 0, span: w.hanzi.length })}
            className="rounded-lg border border-dashed border-cn-gold/60 bg-cn-surface px-2 py-0.5 text-left dark:bg-cn-surface-dark"
          >
            <span className="text-base text-cn-ink dark:text-cn-cream">{show(w.hanzi)}</span>
            <span className="ml-1 font-pinyin text-xs text-cn-muted dark:text-cn-muted-dark">{w.pinyin}</span>
            <span className="ml-1 text-xs text-cn-muted dark:text-cn-muted-dark">{w.en}</span>
            <span className="ml-1.5 text-[10px] font-black uppercase tracking-wide text-cn-gold-dark dark:text-cn-gold-light">Extra</span>
          </button>
        ))}
        {words.length > 0 && <CopyLinkButton path={() => linkPathFor(words)} label="Copy a link to these words" text="Share" />}
      </div>
    </details>
  );
}

const NO_EXTRA: CourseExtraWord[] = [];
