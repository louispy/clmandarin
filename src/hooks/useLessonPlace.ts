import { useCallback, useEffect, useState } from 'react';
import { COURSE_LEVELS, loadCourseLevel, type CourseLessonFull } from '../utils/course';
import { useBackSteps } from './useBackButton';

const LEVEL_KEY = 'clm-lessons-level';
const PLACE_KEY = 'clm-lessons-place'; // last lesson read, per level

const readPlaces = (): Record<number, number> => {
  try {
    return JSON.parse(localStorage.getItem(PLACE_KEY) ?? '{}');
  } catch {
    return {};
  }
};

export interface LessonTarget {
  level: number;
  lesson?: number;
  slot?: number;
}

// Where to scroll once the lesson is on screen: an exact position, or the top
// of the lesson or of one of its texts.
export type LessonAim = { y: number } | { slot?: number };

interface Place {
  level: number;
  lesson?: number;
  aim: LessonAim;
}

function firstPlace(target?: LessonTarget): Place {
  if (target && COURSE_LEVELS.includes(target.level)) {
    const { level, lesson, slot } = target;
    // A level link starts at its table of contents.
    return lesson ? { level, lesson, aim: { slot } } : { level, lesson: readPlaces()[level], aim: { y: 0 } };
  }
  const saved = Number(localStorage.getItem(LEVEL_KEY));
  const level = COURSE_LEVELS.includes(saved) ? saved : COURSE_LEVELS[0] ?? 1;
  return { level, lesson: readPlaces()[level], aim: { y: 0 } };
}

// Which lesson the Lessons tab shows. Starts at `target` (from a ?go= link) or
// the lesson last read; each move can be undone with the back button.
export function useLessonPlace(target?: LessonTarget) {
  const [place, setPlace] = useState(() => firstPlace(target));
  const [loaded, setLoaded] = useState<{ level: number; lessons?: CourseLessonFull[]; error?: string } | null>(null);
  const addBackStep = useBackSteps();
  const { level } = place;

  useEffect(() => {
    let cancelled = false;
    loadCourseLevel(level)
      .then((lessons) => !cancelled && setLoaded({ level, lessons }))
      .catch((err) => !cancelled && setLoaded({ level, error: err instanceof Error ? err.message : 'Could not load lessons' }));
    return () => {
      cancelled = true;
    };
  }, [level]);

  const current = loaded?.level === level ? loaded : null;
  const lessons = current?.lessons ?? null;
  const lesson = lessons?.find((l) => l.lesson === place.lesson) ?? lessons?.[0] ?? null;
  const number = lesson?.lesson;

  useEffect(() => {
    if (number) localStorage.setItem(PLACE_KEY, JSON.stringify({ ...readPlaces(), [level]: number }));
  }, [level, number]);

  const move = useCallback(
    (next: Place) => {
      if (next.level !== level || next.lesson !== number) {
        const back: Place = { level, lesson: number, aim: { y: window.scrollY } };
        addBackStep(() => {
          localStorage.setItem(LEVEL_KEY, String(back.level));
          setPlace(back);
        });
      }
      setPlace(next);
    },
    [level, number, addBackStep]
  );

  const goToLesson = useCallback((n: number) => move({ level, lesson: n, aim: {} }), [move, level]);
  const goToLevel = useCallback(
    (l: number) => {
      if (l === level) return;
      localStorage.setItem(LEVEL_KEY, String(l));
      move({ level: l, lesson: readPlaces()[l], aim: { y: 0 } });
    },
    [move, level]
  );

  return { place, level, lessons, lesson, error: current?.error, goToLesson, goToLevel };
}
