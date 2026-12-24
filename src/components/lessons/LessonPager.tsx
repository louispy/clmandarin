import type { CourseLessonFull } from '../../utils/course';
import { useDisplayText } from '../../hooks/useHanziConverter';

// Previous / next lesson, at the end of a lesson.
export function LessonPager({
  lessons,
  current,
  onGo,
}: {
  lessons: CourseLessonFull[];
  current: number;
  onGo: (lesson: number) => void;
}) {
  const show = useDisplayText();
  const i = lessons.findIndex((l) => l.lesson === current);
  const link = (l: CourseLessonFull | undefined, label: string, side: string) =>
    l && (
      <button
        onClick={() => onGo(l.lesson)}
        className={`flex min-w-0 flex-col rounded-xl border border-cn-border bg-cn-surface px-3 py-2.5 transition-colors hover:border-cn-red/40 dark:border-cn-border-dark dark:bg-cn-surface-dark ${side}`}
      >
        <span className="text-xs font-bold text-cn-red dark:text-cn-red-light">{label}</span>
        <span className="w-full truncate text-base text-cn-ink dark:text-cn-cream">
          {l.lesson}. {l.title && show(l.title)}
        </span>
      </button>
    );

  return (
    <nav aria-label="Lessons" className="mt-8 grid grid-cols-2 gap-2">
      {link(lessons[i - 1], '← Previous', 'col-start-1 text-left')}
      {link(lessons[i + 1], 'Next →', 'col-start-2 text-right')}
    </nav>
  );
}
