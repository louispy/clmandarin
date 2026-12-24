import { useEffect, useMemo, useRef, useState } from 'react';
import { COURSE_LEVELS } from '../../utils/course';
import { useReaderToggles } from '../../hooks/useReaderToggles';
import { useWordLookup } from '../../hooks/useWordLookup';
import { useElementHeight } from '../../hooks/useElementHeight';
import { useKeepPlace } from '../../hooks/useKeepPlace';
import { useLessonPlace, type LessonTarget } from '../../hooks/useLessonPlace';
import { useScrolledPast } from '../../hooks/useScrolledPast';
import { WordLookup } from '../reader/WordLookup';
import { LessonContents } from './LessonContents';
import { LessonPager } from './LessonPager';
import { LessonsToolbar } from './LessonsToolbar';
import { LessonSection, type LessonHighlight } from './LessonSection';
import { ScrollTopButton } from './ScrollTopButton';

// The Lessons tab: one lesson at a time, with a sticky lesson index, reader
// toggles and tap-to-look-up. `target` (from a ?go= link) opens a level, a
// lesson or one of its texts, in place of the lesson last read.
export function LessonsView({ target }: { target?: LessonTarget }) {
  const { place, level, lessons, lesson, error, goToLesson, goToLevel } = useLessonPlace(target);
  const [contentsOpen, setContentsOpen] = useState(!!target && !target.lesson);
  const { toggles, toggle } = useReaderToggles('clm-lessons-reader');
  const lookup = useWordLookup();
  const containerRef = useRef<HTMLDivElement>(null);
  const [barEl, setBarEl] = useState<HTMLDivElement | null>(null);
  const headerH = useElementHeight('[data-app-header]');
  const barH = useElementHeight(barEl);
  const stickyBottom = headerH + barH;
  const scrolled = useScrolledPast(400);
  const holdPlace = useKeepPlace(containerRef, stickyBottom, toggles);

  // Scroll to where the last move points, once per move, when its lesson and
  // the sticky bars are on screen.
  const settled = useRef<typeof place | null>(null);
  useEffect(() => {
    if (!lesson || !headerH || !barH || settled.current === place) return;
    settled.current = place;
    const { aim } = place;
    if ('y' in aim) {
      window.scrollTo({ top: aim.y, behavior: 'instant' });
      return;
    }
    const article = containerRef.current?.querySelector<HTMLElement>('article');
    const el = (aim.slot && lesson.lesson === place.lesson && article?.querySelector<HTMLElement>(`section[data-slot="${aim.slot}"]`)) || article;
    if (el) window.scrollBy({ top: el.getBoundingClientRect().top - stickyBottom + 1, behavior: 'instant' });
  }, [place, lesson, headerH, barH, stickyBottom]);

  const { open: openLookup, close: closeLookup, target: lookupTarget, result: lookupResult } = lookup;
  useEffect(() => closeLookup(), [place, closeLookup]);

  const openLesson = (n: number) => {
    setContentsOpen(false);
    goToLesson(n);
  };

  const highlight: LessonHighlight | null = useMemo(() => {
    const t = lookupTarget;
    const r = lookupResult;
    if (!t || !r || t.index < r.start || t.index >= r.end) return null;
    return { key: t.key, range: [r.start, r.end] };
  }, [lookupTarget, lookupResult]);

  return (
    <div ref={containerRef} className="flex flex-col pb-24">
      <LessonContents
        levels={COURSE_LEVELS}
        level={level}
        onLevel={goToLevel}
        lessons={lessons}
        current={lesson?.lesson}
        open={contentsOpen}
        onOpenChange={setContentsOpen}
        onPick={openLesson}
      />
      {error && <p className="py-6 text-center text-sm text-cn-red dark:text-cn-red-light">{error}</p>}

      {lessons && lesson && (
        <>
          <div className="h-4" />
          <LessonsToolbar
            top={headerH}
            level={level}
            lessons={lessons}
            current={lesson.lesson}
            toggles={toggles}
            onToggle={(which) => {
              holdPlace();
              toggle(which);
            }}
            onPick={openLesson}
            onContents={() => {
              setContentsOpen(true);
              window.scrollTo({ top: 0 });
            }}
            barRef={setBarEl}
          />
          <LessonSection
            key={`${level}:${lesson.lesson}`}
            level={level}
            lesson={lesson}
            toggles={toggles}
            highlight={highlight}
            onLookup={openLookup}
          />
          <LessonPager lessons={lessons} current={lesson.lesson} onGo={openLesson} />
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
