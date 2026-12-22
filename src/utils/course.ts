import type { CourseLesson, CourseLessonTexts, CourseLevel, CourseText } from '../types';
import { splitSentences } from './text';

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

// Stable id for a course text copied into the user's Texts tab, so the Lessons
// tab can show it as already added.
export const courseTextSourceId = (level: number, lesson: number, slot: number) =>
  `course:hsk${level}:${lesson}:${slot}`;

// A course text as a Texts-tab entry: one line per sentence (dialogue lines
// keep their speaker), with the English attached by sentence index.
export function courseTextAsUserText(level: number, lesson: number, text: CourseText) {
  const body: string[] = [];
  const translations: Record<number, string> = {};
  let index = 0;
  for (const line of text.lines) {
    const zh = line.speaker ? `${line.speaker}：${line.zh}` : line.zh;
    body.push(zh);
    translations[index] = line.en;
    index += Math.max(1, splitSentences(zh).length);
  }
  return {
    title: `HSK ${level} · ${lesson}.${text.slot} ${text.title ?? slotLabel(text.slot)}`,
    body: body.join('\n'),
    translations,
    sourceId: courseTextSourceId(level, lesson, text.slot),
  };
}
