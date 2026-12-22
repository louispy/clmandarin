import type { CourseLessonFull } from '../../utils/course';

// Top of the Lessons tab: the HSK level picker and the level's table of contents.
export function LessonContents({
  levels,
  level,
  onLevel,
  lessons,
  onJump,
}: {
  levels: number[];
  level: number;
  onLevel: (level: number) => void;
  lessons: CourseLessonFull[] | null;
  onJump: (lesson: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3 pt-2">
      <div className="grid grid-cols-6 gap-1 rounded-xl border border-cn-border bg-cn-surface p-1 dark:border-cn-border-dark dark:bg-cn-surface-dark">
        {[1, 2, 3, 4, 5, 6].map((l) => {
          const ready = levels.includes(l);
          return (
            <button
              key={l}
              disabled={!ready}
              onClick={() => onLevel(l)}
              title={ready ? `HSK ${l}` : `HSK ${l} lessons are coming`}
              className={`flex flex-col items-center rounded-lg py-1.5 text-sm font-bold transition-colors disabled:cursor-not-allowed ${
                l === level
                  ? 'bg-cn-red text-white shadow-sm shadow-cn-red/20'
                  : 'text-cn-ink hover:bg-cn-gold/10 disabled:text-cn-muted/40 dark:text-cn-cream dark:disabled:text-cn-muted-dark/40'
              }`}
            >
              HSK {l}
              {!ready && <span className="text-[9px] font-semibold uppercase tracking-wide">soon</span>}
            </button>
          );
        })}
      </div>

      <div>
        <p className="px-1 text-xs text-cn-muted dark:text-cn-muted-dark">
          HSK Standard Course {level}: original texts written for this app, using only the words taught so far. Tap any word to look it up.
        </p>
        {lessons ? (
          <ol className="mt-2 grid gap-1 sm:grid-cols-2">
            {lessons.map((l) => (
              <li key={l.lesson}>
                <button
                  onClick={() => onJump(l.lesson)}
                  className="flex w-full items-baseline gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-cn-gold/10"
                >
                  <span className="w-6 shrink-0 text-right text-sm font-black text-cn-red dark:text-cn-red-light">{l.lesson}</span>
                  <span className="min-w-0">
                    <span className="text-base text-cn-ink dark:text-cn-cream">{l.title}</span>
                    {l.titleEn && <span className="ml-2 text-xs text-cn-muted dark:text-cn-muted-dark">{l.titleEn}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="py-8 text-center text-sm text-cn-muted dark:text-cn-muted-dark">Loading lessons…</p>
        )}
      </div>
    </div>
  );
}
