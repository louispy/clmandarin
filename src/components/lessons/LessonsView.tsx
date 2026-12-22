import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MandarinText } from '../../types';
import { COURSE_LEVELS, courseTextAsUserText, courseTextSourceId, loadCourseLevel, type CourseLessonFull } from '../../utils/course';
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
// a sticky lesson index, reader toggles and tap-to-look-up.
export function LessonsView({
  userTexts,
  onAddText,
  onOpenText,
}: {
  userTexts: MandarinText[];
  onAddText: (input: ReturnType<typeof courseTextAsUserText>) => Promise<void>;
  onOpenText: (sourceId: string) => void;
}) {
  const [level, setLevel] = useState(() => {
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
  // the top of the screen where it was.
  // Falls back to the line's text block when the line itself is re-created
  // (a passage switching between paragraph and line-by-line).
  const anchorRef = useRef<{ el: HTMLElement; top: number }[] | null>(null);
  const toggleKeepingPlace = useCallback(
    (which: Parameters<typeof toggle>[0]) => {
      for (const el of containerRef.current?.querySelectorAll<HTMLElement>('[data-anchor]') ?? []) {
        const r = el.getBoundingClientRect();
        if (r.bottom > stickyBottom) {
          const block = el.closest<HTMLElement>('section, article');
          anchorRef.current = [el, ...(block ? [block] : [])].map((e) => ({ el: e, top: e.getBoundingClientRect().top }));
          break;
        }
      }
      toggle(which);
    },
    [toggle, stickyBottom]
  );
  useLayoutEffect(() => {
    const a = anchorRef.current?.find((c) => c.el.isConnected);
    anchorRef.current = null;
    if (a) window.scrollBy({ top: a.el.getBoundingClientRect().top - a.top, behavior: 'instant' });
  }, [toggles]);

  const jump = useCallback(
    (lesson: number) => {
      const el = containerRef.current?.querySelector<HTMLElement>(`article[data-lesson="${lesson}"]`);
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

  // Come back to the lesson you were reading.
  useEffect(() => {
    if (resumed.current || !lessons || !barH) return;
    resumed.current = true;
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

  // Which course texts are already copied into Texts, per lesson.
  const added = useMemo(() => {
    const ids = new Set(userTexts.map((t) => t.sourceId).filter(Boolean));
    const map = new Map<number, Set<number>>();
    for (const l of lessons ?? []) {
      map.set(l.lesson, new Set(l.texts.filter((t) => ids.has(courseTextSourceId(level, l.lesson, t.slot))).map((t) => t.slot)));
    }
    return map;
  }, [userTexts, lessons, level]);

  const handleAdd = useCallback(
    (lesson: CourseLessonFull, slot: number) => {
      const text = lesson.texts.find((t) => t.slot === slot);
      if (!text) return;
      const sourceId = courseTextSourceId(level, lesson.lesson, slot);
      if (userTexts.some((t) => t.sourceId === sourceId)) onOpenText(sourceId);
      else void onAddText(courseTextAsUserText(level, lesson.lesson, text));
    },
    [level, userTexts, onAddText, onOpenText]
  );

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
              addedSlots={added.get(l.lesson) ?? EMPTY}
              onAddText={handleAdd}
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

const EMPTY = new Set<number>();
