import { memo } from 'react';
import type { ReaderToggleState } from '../../hooks/useReaderToggles';
import type { LookupTarget } from '../../hooks/useWordLookup';
import type { CourseLessonFull } from '../../utils/course';
import { CourseTextBlock } from './CourseTextBlock';

export interface LessonHighlight {
  key: string;
  range: [number, number];
}

// One lesson in the continuous Lessons scroll: its heading, the new words and
// grammar points at a glance, then its texts.
export const LessonSection = memo(function LessonSection({
  level,
  lesson,
  toggles,
  highlight,
  onLookup,
  addedSlots,
  onAddText,
}: {
  level: number;
  lesson: CourseLessonFull;
  toggles: ReaderToggleState;
  highlight: LessonHighlight | null;
  onLookup: (target: LookupTarget) => void;
  addedSlots: Set<number>;
  onAddText: (lesson: CourseLessonFull, slot: number) => void;
}) {
  const prefix = `${level}:${lesson.lesson}`;
  const lineCount = lesson.texts.reduce((n, t) => n + t.lines.length, 0);
  // Rough rendered height, so skipped (off-screen) lessons hold their place.
  const perLine = (toggles.hanzi ? 44 : 0) + (toggles.pinyin ? 22 : 0) + (toggles.translation ? 22 : 0);
  const estimate = 260 + lesson.texts.length * 90 + lineCount * Math.max(perLine, 28);

  return (
    <article
      id={`lesson-${lesson.lesson}`}
      data-lesson={lesson.lesson}
      style={{ containIntrinsicSize: `auto ${estimate}px` }}
      className="flex flex-col gap-3 pt-6 [content-visibility:auto]"
    >
      <header data-anchor className="flex items-baseline gap-3 border-b-2 border-cn-red/30 pb-2 dark:border-cn-red-light/30">
        <span className="shrink-0 text-sm font-black text-cn-red dark:text-cn-red-light">第{lesson.lesson}课</span>
        <div className="min-w-0">
          <h2 className="text-2xl font-black text-cn-ink dark:text-cn-cream">{lesson.title}</h2>
          {lesson.titleEn && <p className="text-sm text-cn-muted dark:text-cn-muted-dark">{lesson.titleEn}</p>}
        </div>
      </header>

      <details className="group rounded-xl bg-cn-gold/5 px-3 py-2 dark:bg-cn-gold/10">
        <summary className="cursor-pointer select-none text-xs font-bold text-cn-gold-dark dark:text-cn-gold-light">
          {lesson.words.length} new words{lesson.grammar?.length ? ` · ${lesson.grammar.length} grammar points` : ''}
        </summary>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {lesson.words.map((w) => (
            <button
              key={w.hanzi}
              data-i={0}
              onClick={() => onLookup({ key: `${prefix}:w`, text: w.hanzi, index: 0, span: w.hanzi.length })}
              className="rounded-lg border border-cn-border bg-cn-surface px-2 py-0.5 text-left dark:border-cn-border-dark dark:bg-cn-surface-dark"
            >
              <span className="text-base text-cn-ink dark:text-cn-cream">{w.hanzi}</span>
              <span className="ml-1 font-pinyin text-xs text-cn-muted dark:text-cn-muted-dark">{w.pinyin}</span>
            </button>
          ))}
        </div>
        {lesson.grammar && lesson.grammar.length > 0 && (
          <ul className="mt-2 flex flex-col gap-0.5 text-sm text-cn-ink dark:text-cn-cream">
            {lesson.grammar.map((g) => (
              <li key={g}>· {g}</li>
            ))}
          </ul>
        )}
      </details>

      {lesson.texts.map((t) => {
        const textKey = `${prefix}:${t.slot}`;
        return (
          <CourseTextBlock
            key={t.slot}
            text={t}
            textKey={textKey}
            toggles={toggles}
            highlight={highlight && highlight.key.startsWith(`${textKey}:`) ? highlight : null}
            onLookup={onLookup}
            added={addedSlots.has(t.slot)}
            onAdd={() => onAddText(lesson, t.slot)}
          />
        );
      })}
    </article>
  );
});
