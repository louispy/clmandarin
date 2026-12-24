import { useEffect, useRef } from 'react';
import type { ReaderToggleKey, ReaderToggleState } from '../../hooks/useReaderToggles';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { ReaderToggles } from '../reader/ReaderToggles';

// Sticky bar under the app header: reader toggles, plus a strip of lesson
// numbers that jumps to a lesson and follows the scroll (like a dictionary's
// thumb index).
export function LessonsToolbar({
  top,
  level,
  lessons,
  current,
  toggles,
  onToggle,
  onJump,
  onContents,
  barRef,
}: {
  top: number;
  level: number;
  lessons: { lesson: number; title?: string }[];
  current: number | null;
  toggles: ReaderToggleState;
  onToggle: (which: ReaderToggleKey) => void;
  onJump: (lesson: number) => void;
  onContents: () => void;
  barRef: (el: HTMLDivElement | null) => void;
}) {
  const show = useDisplayText();
  const stripRef = useRef<HTMLDivElement>(null);

  // Keep the current lesson's number in view inside the strip.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-chip="${current}"]`);
    if (!strip || !chip) return;
    strip.scrollTo({ left: chip.offsetLeft - strip.clientWidth / 2 + chip.offsetWidth / 2, behavior: 'smooth' });
  }, [current]);

  return (
    <div
      ref={barRef}
      style={{ top }}
      className="sticky z-30 -mx-4 border-b border-cn-border bg-cn-paper/95 px-4 pb-2 pt-1.5 backdrop-blur dark:border-cn-border-dark dark:bg-cn-paper-dark/95"
    >
      <div className="flex items-center justify-between gap-2">
        <ReaderToggles toggles={toggles} onToggle={onToggle} />
        <button
          onClick={onContents}
          className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-bold text-cn-muted hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream"
          title="Back to the list of lessons"
        >
          HSK {level} ☰
        </button>
      </div>
      {/* The label stays put while the numbers scroll, so it's clear they're lessons. */}
      <div className="mt-1.5 flex items-center gap-2">
        <span className="shrink-0 text-[11px] font-black uppercase tracking-wider text-cn-gold-dark dark:text-cn-gold-light">
          Lessons
        </span>
        <div ref={stripRef} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
          {lessons.map((l) => (
            <button
              key={l.lesson}
              data-chip={l.lesson}
              onClick={() => onJump(l.lesson)}
              title={l.title ? `Lesson ${l.lesson}: ${show(l.title)}` : `Lesson ${l.lesson}`}
              aria-label={`Lesson ${l.lesson}`}
              className={`h-7 min-w-7 shrink-0 rounded-full px-1.5 text-xs font-bold transition-colors ${
                current === l.lesson
                  ? 'bg-cn-red text-white shadow-sm shadow-cn-red/20'
                  : 'bg-cn-surface text-cn-muted hover:text-cn-ink dark:bg-cn-surface-dark dark:text-cn-muted-dark dark:hover:text-cn-cream'
              }`}
            >
              {l.lesson}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
