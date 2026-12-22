import { memo, useMemo } from 'react';
import type { CourseText } from '../../types';
import type { ReaderToggleState } from '../../hooks/useReaderToggles';
import { usePinyinTokens } from '../../hooks/usePinyinTokens';
import { slotLabel } from '../../utils/course';
import { RubyLine } from '../reader/RubyLine';
import type { LookupTarget } from '../../hooks/useWordLookup';

// One lesson text. Dialogues read line by line with the speaker on the left;
// passages read as one paragraph, or sentence by sentence when the English is
// shown. `textKey` prefixes the look-up keys so only this block re-renders
// when its highlight changes.
export const CourseTextBlock = memo(function CourseTextBlock({
  text,
  textKey,
  toggles,
  highlight,
  onLookup,
  added,
  onAdd,
}: {
  text: CourseText;
  textKey: string;
  toggles: ReaderToggleState;
  highlight: { key: string; range: [number, number] } | null;
  onLookup: (target: LookupTarget) => void;
  added: boolean;
  onAdd: () => void;
}) {
  const lines = useMemo(() => text.lines.map((l) => l.zh), [text.lines]);
  const paragraph = useMemo(() => (text.kind === 'passage' ? [lines.join('')] : []), [lines, text.kind]);
  const tokens = usePinyinTokens(lines);
  const paraTokens = usePinyinTokens(paragraph);
  const names = text.names;
  const speakers = useMemo(() => [...new Set(text.lines.map((l) => l.speaker).filter(Boolean))] as string[], [text.lines]);
  const range = (key: string) => (highlight?.key === key ? highlight.range : null);
  const tap = (key: string, sentence: string) => (index: number) => onLookup({ key, text: sentence, index, names });
  const showLines = toggles.hanzi || toggles.pinyin;

  return (
    <section className="rounded-2xl border border-cn-border bg-cn-surface px-4 py-3 dark:border-cn-border-dark dark:bg-cn-surface-dark">
      <div className="mb-2 flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-wider text-cn-gold-dark dark:text-cn-gold-light">
            {slotLabel(text.slot)} · {text.kind === 'dialogue' ? 'Dialogue' : 'Passage'}
          </p>
          {text.title && <h3 className="text-lg font-bold text-cn-ink dark:text-cn-cream">{text.title}</h3>}
          {text.titleEn && <p className="text-xs text-cn-muted dark:text-cn-muted-dark">{text.titleEn}</p>}
        </div>
        <button
          onClick={onAdd}
          className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
            added
              ? 'text-cn-muted dark:text-cn-muted-dark'
              : 'bg-cn-red/10 text-cn-red hover:bg-cn-red/20 dark:bg-cn-red/20 dark:text-cn-red-light'
          }`}
          title={added ? 'Open in Texts' : 'Copy this text into your Texts tab'}
        >
          {added ? 'In Texts ✓' : '+ Texts'}
        </button>
      </div>

      {text.kind === 'passage' && !toggles.translation ? (
        <RubyLine
          data-anchor
          text={paragraph[0]}
          tokens={paraTokens[0]}
          showHanzi={toggles.hanzi}
          showPinyin={toggles.pinyin}
          highlight={range(`${textKey}:p`)}
          onTap={tap(`${textKey}:p`, paragraph[0])}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {text.lines.map((line, i) => {
            const key = `${textKey}:${i}`;
            const side = speakers.indexOf(line.speaker ?? '');
            // A turn of several sentences shows the speaker once.
            const sameTurn = i > 0 && !!line.speaker && text.lines[i - 1].speaker === line.speaker;
            return (
              <div key={i} data-anchor className={`${line.speaker ? 'flex gap-2.5' : ''} ${sameTurn ? '-mt-1.5' : ''}`}>
                {line.speaker && (
                  <span
                    className={`w-11 shrink-0 pt-1 text-sm font-bold ${
                      side === 0 ? 'text-cn-red dark:text-cn-red-light' : 'text-cn-gold-dark dark:text-cn-gold-light'
                    }`}
                  >
                    {sameTurn ? '' : line.speaker}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  {showLines && (
                    <RubyLine
                      text={line.zh}
                      tokens={tokens[i]}
                      showHanzi={toggles.hanzi}
                      showPinyin={toggles.pinyin}
                      highlight={range(key)}
                      onTap={tap(key, line.zh)}
                    />
                  )}
                  {toggles.translation && (
                    <p className={`text-sm leading-snug text-cn-muted dark:text-cn-muted-dark ${showLines ? 'mt-0.5' : ''}`}>
                      {line.en}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
});
