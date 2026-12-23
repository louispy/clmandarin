export interface VocabWord {
  id: string;
  hskLevel: number;   // 0 = untagged custom, 1-6 = HSK level
  number: number;
  hanzi: string;               // simplified
  traditional?: string;        // Taiwan-standard traditional; omitted when identical to hanzi
  pinyin: string;
  english: string;             // displayed (canonical or user-edited)
  englishOriginal?: string;    // canonical backup, set only when user has edited an HSK word
  userNote?: string;           // user's personal note / disambiguation / examples
  source?: 'custom';
  createdAt?: number;
  // Lesson of the HSK Standard Course that teaches this word. Set only on the
  // course-only words from hsk-course-extra.json (not in the main HSK list).
  courseLesson?: number;
}

export interface FlashcardList {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
  wordIds: string[];
  // Original creator's list id, set when the list was imported from a file or
  // share link. Used to recognize re-imports of the same source so the user
  // can choose between updating in place or saving as a new copy.
  sourceId?: string;
  // Per-list secret used to derive a stable share-link code as
  // sha256(id + shareToken). Lazily generated on first share, persisted in
  // IndexedDB. Never sent to the Worker or included in exports — only the
  // owner's device can recompute the URL.
  shareToken?: string;
}

export interface FlashcardListFile {
  version: 1;
  exportedAt: string;
  list: FlashcardList;
  words: VocabWord[];
}

// A user-authored Mandarin reading text. The body is raw hanzi; pinyin is
// auto-derived for display (never stored), and translations are the user's own
// per-sentence notes keyed by sentence index (see splitSentences).
export interface MandarinText {
  id: string;                          // UUID
  title: string;
  body: string;                        // raw hanzi the user entered
  translations: Record<number, string>; // sentence index → manual translation
  createdAt: number;
  updatedAt: number;
  // Original creator's text id, set when imported from a share link. Used to
  // recognize re-imports of the same source (mirrors FlashcardList.sourceId).
  sourceId?: string;
  // Per-text secret for deriving a stable share code. Never exported or shared.
  shareToken?: string;
}

export interface MandarinTextFile {
  version: 1;
  kind: 'text';                        // discriminates from FlashcardListFile
  exportedAt: string;
  text: MandarinText;
}

// ── HSK Standard Course (data/course/*.json, generated + our own texts) ──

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

// A word a text needs that hasn't been taught yet. At most 2 per text, and only
// when the sentence would be unnatural without it. Shown as "Extra".
export interface CourseExtraWord {
  hanzi: string;
  pinyin: string;
  en: string;
}

export interface CourseText {
  slot: number;      // 1-based position in the lesson
  kind: TextKind;
  title?: string;
  titleEn?: string;
  names?: string[];  // people/place names used, always allowed by the checker
  extraWords?: CourseExtraWord[]; // untaught words this text uses (max 2)
  lines: CourseTextLine[];
}

export interface CourseLessonTexts {
  level: number;
  lesson: number;
  texts: CourseText[];
}

// The user's own notes: one per course lesson, per lesson text and per own text.
export interface LessonNote {
  id: string;        // "hsk4:3" (lesson), "hsk4:3:2" (lesson text), "text:<uuid>" (own text)
  body: string;
  updatedAt: number;
}
