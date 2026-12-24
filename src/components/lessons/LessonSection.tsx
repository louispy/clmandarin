import { memo, useMemo } from 'react';
import type { ReaderToggleState } from '../../hooks/useReaderToggles';
import type { LookupTarget } from '../../hooks/useWordLookup';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { wordsByText, type CourseLessonFull } from '../../utils/course';
import { lessonTextNoteId } from '../../data/notes';
import { CourseTextBlock } from './CourseTextBlock';
import { LessonNotes } from './LessonNotes';
import { NewWords } from './NewWords';
import type { CourseWord } from '../../types';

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
}: {
  level: number;
  lesson: CourseLessonFull;
  toggles: ReaderToggleState;
  highlight: LessonHighlight | null;
  onLookup: (target: LookupTarget) => void;
}) {
  const show = useDisplayText();
  const prefix = `${level}:${lesson.lesson}`;
  const words = useMemo(() => wordsByText(lesson), [lesson]);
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
        <span className="shrink-0 text-sm font-black text-cn-red dark:text-cn-red-light">{show(`第${lesson.lesson}课`)}</span>
        <div className="min-w-0">
          <h2 className="text-2xl font-black text-cn-ink dark:text-cn-cream">{lesson.title && show(lesson.title)}</h2>
          {lesson.titleEn && <p className="text-sm text-cn-muted dark:text-cn-muted-dark">{lesson.titleEn}</p>}
        </div>
      </header>

      {/* Grammar for the whole lesson; new words sit with the text that uses them. */}
      {lesson.grammar && lesson.grammar.length > 0 && (
        <details className="group rounded-xl bg-cn-gold/5 px-3 py-2 dark:bg-cn-gold/10">
          <summary className="cursor-pointer select-none text-xs font-bold text-cn-gold-dark dark:text-cn-gold-light">
            {show('语法')} · {lesson.grammar.length} grammar points
          </summary>
          <ul className="mt-2 flex flex-col gap-0.5 text-sm text-cn-ink dark:text-cn-cream">
            {lesson.grammar.map((g) => (
              <li key={g}>· {show(g)}</li>
            ))}
          </ul>
        </details>
      )}
      <NewWords words={words.get(0) ?? []} lookupKey={`${prefix}:w`} onLookup={onLookup} label="Other new words" />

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
            linkPath={`lessons/hsk${level}/${lesson.lesson}/${t.slot}`}
            noteId={lessonTextNoteId(level, lesson.lesson, t.slot)}
            words={words.get(t.slot) ?? EMPTY_WORDS}
          />
        );
      })}

      <LessonNotes level={level} lesson={lesson.lesson} />
    </article>
  );
});

const EMPTY_WORDS: CourseWord[] = [];
