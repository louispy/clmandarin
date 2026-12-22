import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { COURSE_LEVELS, loadCourseLevel, type CourseLessonFull } from '../../utils/course';
import { useReaderToggles } from '../../hooks/useReaderToggles';
import { useWordLookup } from '../../hooks/useWordLookup';
import { useElementHeight } from '../../hooks/useElementHeight';
import { useLessonScrollSpy } from '../../hooks/useLessonScrollSpy';
import { WordLookup } from '../reader/WordLookup';
import { LessonContents } from './LessonContents';
import { LessonsToolbar } from './LessonsToolbar';
import { LessonSection, type LessonHighlight } from './LessonSection';
import { ScrollTopButton } from './ScrollTopButton';

const LEVEL_KEY = 'clm-lessons-level';
const PLACE_KEY = 'clm-lessons-place'; // last lesson read, per level

const readPlace = (): Record<number, number> => {
  try {
    return JSON.parse(localStorage.getItem(PLACE_KEY) ?? '{}');
  } catch {
    return {};
  }
};

// The Lessons tab: one continuous scroll per HSK level, dictionary style, with
// a sticky lesson index, reader toggles and tap-to-look-up. `target` (from a
// ?go= link) opens a level and jumps to a lesson or one of its texts, in place
// of the remembered reading position.
export function LessonsView({ target }: { target?: { level: number; lesson?: number; slot?: number } }) {
  const [level, setLevel] = useState(() => {
    if (target && COURSE_LEVELS.includes(target.level)) return target.level;
    const saved = Number(localStorage.getItem(LEVEL_KEY));
    return COURSE_LEVELS.includes(saved) ? saved : COURSE_LEVELS[0] ?? 1;
  });
  const [loaded, setLoaded] = useState<{ level: number; lessons?: CourseLessonFull[]; error?: string } | null>(null);
  const lessons = (loaded?.level === level && loaded.lessons) || null;
  const loadError = loaded?.level === level ? loaded.error : undefined;
  const { toggles, toggle } = useReaderToggles('clm-lessons-reader');
  const lookup = useWordLookup();
  const containerRef = useRef<HTMLDivElement>(null);
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  const headerH = useElementHeight('[data-app-header]');
  const barH = useElementHeight(barEl);
  const stickyBottom = headerH + barH;
  const { current, scrolled } = useLessonScrollSpy(containerRef, stickyBottom, lessons);
  const resumed = useRef(false);
  const pendingTarget = useRef(target && COURSE_LEVELS.includes(target.level) ? target : undefined);

  useEffect(() => {
    let cancelled = false;
    loadCourseLevel(level)
      .then((l) => !cancelled && setLoaded({ level, lessons: l }))
      .catch((err) => !cancelled && setLoaded({ level, error: err instanceof Error ? err.message : 'Could not load lessons' }));
    return () => {
      cancelled = true;
    };
  }, [level]);

  // Toggling pinyin or English changes every lesson's height. Keep the line at
  // the top of the screen where it was. For a tall block (a passage paragraph)
  // keep the same point inside it, not just its top edge. Falls back to the
  // line's text block when the line itself is re-created (a passage switching
  // between paragraph and line-by-line).
  //
  // Only look inside the lesson actually under the bar: off-screen lessons are
  // skipped (content-visibility) and sized by an estimate, so their lines can
  // report positions far outside their own box — on a phone, a long passage
  // from the previous lesson would otherwise be picked as the anchor.
  const anchorRef = useRef<{ el: HTMLElement; top: number; frac: number }[] | null>(null);
  const toggleKeepingPlace = useCallback(
    (which: Parameters<typeof toggle>[0]) => {
      // The lesson under the bar, then the next one in case its last line
      // has already scrolled past (the gap between two lessons is at the bar).
      const articles = [...(containerRef.current?.querySelectorAll<HTMLElement>('article[data-lesson]') ?? [])];
      const i = articles.findIndex((a) => a.getBoundingClientRect().bottom > stickyBottom);
      const near = i < 0 ? [] : articles.slice(i, i + 2);
      for (const el of near.flatMap((a) => [...a.querySelectorAll<HTMLElement>('[data-anchor]')])) {
        if (el.getBoundingClientRect().bottom <= stickyBottom) continue;
        const block = el.closest<HTMLElement>('section, article');
        anchorRef.current = [el, ...(block ? [block] : [])].map((e) => {
          const r = e.getBoundingClientRect();
          return { el: e, top: r.top, frac: r.height ? Math.max(0, (stickyBottom - r.top) / r.height) : 0 };
        });
        break;
      }
      toggle(which);
    },
    [toggle, stickyBottom]
  );
  useLayoutEffect(() => {
    const a = anchorRef.current?.find((c) => c.el.isConnected);
    anchorRef.current = null;
    if (!a) return;
    const r = a.el.getBoundingClientRect();
    // Where its top should be so the same fraction of it sits at the bar.
    const want = a.frac > 0 ? stickyBottom - a.frac * r.height : a.top;
    window.scrollBy({ top: r.top - want, behavior: 'instant' });
  }, [toggles]); // eslint-disable-line react-hooks/exhaustive-deps -- runs once per toggle

  const jump = useCallback(
    (lesson: number, slot?: number) => {
      const article = containerRef.current?.querySelector<HTMLElement>(`article[data-lesson="${lesson}"]`);
      const el = (slot && article?.querySelector<HTMLElement>(`section[data-slot="${slot}"]`)) || article;
      if (!el) return;
      // Off-screen lessons use estimated heights; once the lessons around the
      // target render, it moves. Re-aim for a few frames until it settles.
      let tries = 8;
      const aim = () => {
        const off = el.getBoundingClientRect().top - stickyBottom + 1;
        if (Math.abs(off) > 1) window.scrollBy({ top: off, behavior: 'instant' });
        if (--tries > 0) requestAnimationFrame(aim);
      };
      aim();
    },
    [stickyBottom]
  );

  // Go where the link points, or come back to the lesson you were reading.
  useEffect(() => {
    if (resumed.current || !lessons || !barH) return;
    resumed.current = true;
    const t = pendingTarget.current;
    pendingTarget.current = undefined;
    if (t?.lesson) {
      const { lesson, slot } = t;
      requestAnimationFrame(() => jump(lesson, slot));
      return;
    }
    if (t) return; // a level link starts at its table of contents
    const place = readPlace()[level];
    if (place && place > 1) requestAnimationFrame(() => jump(place));
  }, [lessons, barH, level, jump]);

  useEffect(() => {
    if (current == null) return;
    localStorage.setItem(PLACE_KEY, JSON.stringify({ ...readPlace(), [level]: current }));
  }, [current, level]);

  const changeLevel = (l: number) => {
    setLevel(l);
    localStorage.setItem(LEVEL_KEY, String(l));
    lookup.close();
    resumed.current = false;
  };

  const { open: openLookup, target: lookupTarget, result: lookupResult } = lookup;
  const highlight: LessonHighlight | null = useMemo(() => {
    const t = lookupTarget;
    const r = lookupResult;
    if (!t || !r || t.index < r.start || t.index >= r.end) return null;
    return { key: t.key, range: [r.start, r.end] };
  }, [lookupTarget, lookupResult]);

  return (
    <div ref={containerRef} className="flex flex-col pb-24">
      <LessonContents levels={COURSE_LEVELS} level={level} onLevel={changeLevel} lessons={lessons} onJump={jump} />
      {loadError && <p className="py-6 text-center text-sm text-cn-red dark:text-cn-red-light">{loadError}</p>}

      {lessons && (
        <>
          <div className="h-4" />
          <LessonsToolbar
            top={headerH}
            level={level}
            lessons={lessons}
            current={current}
            toggles={toggles}
            onToggle={toggleKeepingPlace}
            onJump={jump}
            onContents={() => window.scrollTo({ top: 0 })}
            barRef={setBarEl}
          />
          {lessons.map((l) => (
            <LessonSection
              key={l.lesson}
              level={level}
              lesson={l}
              toggles={toggles}
              highlight={highlight && highlight.key.startsWith(`${level}:${l.lesson}:`) ? highlight : null}
              onLookup={openLookup}
            />
          ))}
        </>
      )}

      {scrolled && !lookup.target && <ScrollTopButton />}
      {lookup.target && (
        <WordLookup
          result={lookup.result}
          loading={lookup.loading}
          error={lookup.error}
          onClose={lookup.close}
          onDrill={(o) => lookup.result && openLookup({ ...lookup.target!, index: lookup.result.start + o, span: 1 })}
        />
      )}
    </div>
  );
}
