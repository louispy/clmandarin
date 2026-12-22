import type { CourseLesson, CourseLessonTexts, CourseLevel, CourseWord } from '../types';

// Course data is bundled from data/course/ at build time. Each file becomes its
// own lazily loaded chunk (precached by the service worker like any other JS),
// so opening HSK 4 never downloads HSK 5's lessons.
const levelFiles = import.meta.glob<CourseLevel>('../../data/course/hsk[1-6].json', {
  import: 'default',
});
const textFiles = import.meta.glob<CourseLessonTexts>('../../data/course/texts/hsk*-lesson*.json', {
  import: 'default',
});

const TEXT_PATH = /hsk(\d)-lesson(\d+)\.json$/;

// Levels with at least one written lesson text, known without loading anything.
export const COURSE_LEVELS: number[] = [
  ...new Set(
    Object.keys(textFiles)
      .map((p) => Number(p.match(TEXT_PATH)?.[1]))
      .filter(Boolean)
  ),
].sort((a, b) => a - b);

export interface CourseLessonFull extends CourseLesson {
  texts: CourseLessonTexts['texts'];
}

const cache = new Map<number, Promise<CourseLessonFull[]>>();

// All lessons of a level that have texts, in order, with their texts attached.
export function loadCourseLevel(level: number): Promise<CourseLessonFull[]> {
  let p = cache.get(level);
  if (!p) {
    p = (async () => {
      const meta = await levelFiles[`../../data/course/hsk${level}.json`]();
      const entries = Object.entries(textFiles).filter(
        ([path]) => Number(path.match(TEXT_PATH)?.[1]) === level
      );
      const texts = await Promise.all(entries.map(([, load]) => load()));
      const byLesson = new Map(texts.map((t) => [t.lesson, t.texts]));
      return meta.lessons
        .filter((l) => byLesson.has(l.lesson))
        .map((l) => ({ ...l, texts: byLesson.get(l.lesson)! }));
    })();
    p.catch(() => cache.delete(level));
    cache.set(level, p);
  }
  return p;
}

const SLOT_NAMES = ['一', '二', '三', '四', '五', '六', '七', '八'];
export const slotLabel = (slot: number) => `课文${SLOT_NAMES[slot - 1] ?? slot}`;


// The lesson's new words split by text, as a textbook lists them: each word
// goes under the first of our texts it appears in (title included). Words no
// text uses come back under slot 0.
export function wordsByText(lesson: CourseLessonFull): Map<number, CourseWord[]> {
  const out = new Map<number, CourseWord[]>();
  const bodies = lesson.texts.map((t) => ({ slot: t.slot, zh: (t.title ?? '') + t.lines.map((l) => l.zh).join('') }));
  for (const w of lesson.words) {
    // "勺（子）" matches 勺子 or 勺.
    const forms = [w.hanzi.replace(/[（）()]/g, ''), w.hanzi.replace(/[（(][^）)]*[）)]/g, '')];
    const slot = bodies.find((b) => forms.some((f) => f && b.zh.includes(f)))?.slot ?? 0;
    out.set(slot, [...(out.get(slot) ?? []), w]);
  }
  return out;
}
