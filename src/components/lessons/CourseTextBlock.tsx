import { memo, useMemo } from 'react';
import type { CourseText, CourseWord } from '../../types';
import type { ReaderToggleState } from '../../hooks/useReaderToggles';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { usePinyinTokens } from '../../hooks/usePinyinTokens';
import { slotLabel } from '../../utils/course';
import { RubyLine } from '../reader/RubyLine';
import { CopyLinkButton } from '../CopyLinkButton';
import { NoteButton } from '../notes/NoteButton';
import { NewWords } from './NewWords';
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
  linkPath,
  noteId,
  words,
}: {
  text: CourseText;
  textKey: string;
  toggles: ReaderToggleState;
  highlight: { key: string; range: [number, number] } | null;
  onLookup: (target: LookupTarget) => void;
  linkPath: string;
  noteId: string;
  words: CourseWord[];
}) {
  const show = useDisplayText();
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
    <section
      data-slot={text.slot}
      // Phones drop the card frame (it cost a fifth of the line width) for a divider.
      className="border-t border-cn-border pt-4 dark:border-cn-border-dark sm:rounded-2xl sm:border sm:bg-cn-surface sm:px-4 sm:py-3 sm:dark:bg-cn-surface-dark"
    >
      <div className="mb-2 flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-wider text-cn-gold-dark dark:text-cn-gold-light">
            {show(slotLabel(text.slot))} · {text.kind === 'dialogue' ? 'Dialogue' : 'Passage'}
          </p>
          {text.title && <h3 className="text-lg font-bold text-cn-ink dark:text-cn-cream">{show(text.title)}</h3>}
          {text.titleEn && <p className="text-xs text-cn-muted dark:text-cn-muted-dark">{text.titleEn}</p>}
        </div>
        <NoteButton noteId={noteId} title={show(text.title ?? slotLabel(text.slot))} />
        <CopyLinkButton path={linkPath} label="Copy a link to this text" />
      </div>

      {(words.length > 0 || !!text.extraWords?.length) && (
        <div className="mb-3">
          <NewWords words={words} extra={text.extraWords} lookupKey={`${textKey}:w`} onLookup={onLookup} />
        </div>
      )}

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
              <div key={i} data-anchor className={`${line.speaker ? 'sm:flex sm:gap-2.5' : ''} ${sameTurn ? '-mt-1.5' : ''}`}>
                {line.speaker && (
                  <span
                    className={`block text-xs font-bold sm:w-11 sm:shrink-0 sm:pt-1 sm:text-sm ${
                      side === 0 ? 'text-cn-red dark:text-cn-red-light' : 'text-cn-gold-dark dark:text-cn-gold-light'
                    }`}
                  >
                    {sameTurn ? '' : show(line.speaker)}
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
