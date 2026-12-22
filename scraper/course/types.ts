// Shapes of the generated course data (data/course/*.json). Build-time types for
// now; Phase 1 moves the app-facing ones into src/types/index.ts.

export type TextKind = 'dialogue' | 'passage';

export interface CourseWord {
  hanzi: string;
  pinyin: string;
  // Matching VocabWord id from public/data/hsk-all.json, or null when the
  // course word isn't in the MandarinBean list (off-syllabus 超纲词, names…).
  vocabId: string | null;
  // Our own short gloss, only for words without a vocabId.
  gloss?: string;
}

export interface CourseLesson {
  lesson: number;
  title?: string;        // the book's Chinese lesson title
  titleEn?: string;      // our own English rendering
  grammar?: string[];    // grammar point labels (facts, not the book's wording)
  textSlots?: TextKind[]; // number and kind of texts, mirroring the book
  words: CourseWord[];   // new words introduced in this lesson
}

export interface CourseLevel {
  course: 'hsk-standard';
  level: number;
  source: { deck: string; commit: string };
  lessons: CourseLesson[];
  supplementary: CourseWord[]; // 补充 words not tied to a lesson
}

// One original lesson text, written by us (data/course/texts/*.json).
export interface CourseTextLine {
  speaker?: string; // dialogue only
  zh: string;       // exactly one sentence
  en: string;
}

export interface CourseText {
  slot: number;      // 1-based position in the lesson
  kind: TextKind;
  title?: string;
  titleEn?: string;
  names?: string[];  // people/place names used, always allowed by the checker
  lines: CourseTextLine[];
}

export interface CourseLessonTexts {
  level: number;
  lesson: number;
  texts: CourseText[];
}
