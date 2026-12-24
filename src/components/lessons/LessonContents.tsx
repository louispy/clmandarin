import { useState } from 'react';
import type { CourseLessonFull } from '../../utils/course';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { InfoModal } from '../InfoModal';

const OPEN_KEY = 'clm-lessons-contents-open';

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
  const show = useDisplayText();
  // The lesson list folds away; the choice is remembered. Collapsed by default.
  const [open, setOpen] = useState(() => localStorage.getItem(OPEN_KEY) === '1');
  const [infoOpen, setInfoOpen] = useState(false);
  const toggleOpen = () => {
    setOpen(!open);
    localStorage.setItem(OPEN_KEY, open ? '0' : '1');
  };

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
        {lessons && (
          <div className="flex items-center gap-2">
            <button
              onClick={toggleOpen}
              aria-expanded={open}
              className="flex flex-1 items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-black uppercase tracking-wider text-cn-gold-dark transition-colors hover:bg-cn-gold/10 dark:text-cn-gold-light"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden
                className={`h-4 w-4 shrink-0 transition-transform ${open ? '' : '-rotate-90'}`}
              >
                <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
              </svg>
              Contents · {lessons.length} lessons
            </button>
            <button
              onClick={() => setInfoOpen(true)}
              className="mr-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-cn-border text-[10px] font-black text-cn-muted transition-colors hover:border-cn-red hover:text-cn-red dark:border-cn-border-dark dark:text-cn-muted-dark dark:hover:text-cn-red-light"
              aria-label="About these lessons"
              title="About these lessons"
            >
              i
            </button>
          </div>
        )}
        {lessons ? (
          open && (
            <ol className="mt-1 grid gap-1 sm:grid-cols-2">
              {lessons.map((l) => (
                <li key={l.lesson}>
                  <button
                    onClick={() => onJump(l.lesson)}
                    className="flex w-full items-baseline gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-cn-gold/10"
                  >
                    <span className="w-6 shrink-0 text-right text-sm font-black text-cn-red dark:text-cn-red-light">{l.lesson}</span>
                    <span className="min-w-0">
                      <span className="text-base text-cn-ink dark:text-cn-cream">{l.title && show(l.title)}</span>
                      {l.titleEn && <span className="ml-2 text-xs text-cn-muted dark:text-cn-muted-dark">{l.titleEn}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )
        ) : (
          <p className="py-8 text-center text-sm text-cn-muted dark:text-cn-muted-dark">Loading lessons…</p>
        )}
      </div>

      {infoOpen && (
        <InfoModal title={`HSK ${level} lessons`} onClose={() => setInfoOpen(false)}>
          <div className="flex flex-col gap-3">
            <p>
              These lessons follow the HSK Standard Course {level}: the same lessons, new words and grammar points, in
              the same order.
            </p>
            <p>
              The texts are original, written for this app. Each one uses only words taught up to that lesson, so
              you can read it with what you already know.
            </p>
            <p>Tap any word to look it up and save it to your cards.</p>
          </div>
        </InfoModal>
      )}
    </div>
  );
}
