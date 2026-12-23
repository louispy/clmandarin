// Builds the HSK Standard Course lesson skeleton: which words each lesson
// introduces, plus lesson titles, grammar points and text slots where we have
// them (see lesson-meta.ts). Output: data/course/hsk{1-6}.json.
//
// Per-lesson word lists come from a community Anki deck that tags every word
// with its Standard Course level and chapter, pinned to a commit. Only
// (word, pinyin, level, lesson) is taken from it; its glosses and example
// sentences are not used.
//
// Usage: npm run course:build

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { Converter } from 'opencc-js';
import type { VocabWord } from '../../src/types';
import { BOOK_NAMES, EXTRA_GLOSSES, LESSON_META, PINYIN_FIXES } from './lesson-meta';
import type { CourseLesson, CourseLevel, CourseWord } from './types';
import { hanziForms, isPattern, loadMbWords } from './vocab';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE_DIR = join(ROOT, 'scraper', 'cache');
const OUT_DIR = join(ROOT, 'data', 'course');
// Course-only words, loaded by the app next to hsk-all.json (never edits it).
const EXTRA_VOCAB_FILE = join(ROOT, 'public', 'data', 'hsk-course-extra.json');
const toTraditional = Converter({ from: 'cn', to: 'tw' });

const DECK_REPO = 'RoelTim/mandarin-hsk-standardcourse-anki';
const DECK_COMMIT = '8dbe3f6110282bbf062750205d91b3501dc2b5f1';
const DECK_URL = `https://raw.githubusercontent.com/${DECK_REPO}/${DECK_COMMIT}/HSKStandardCourse.apkg`;

// Lessons per level in the Standard Course.
const LESSON_COUNTS: Record<number, number> = { 1: 15, 2: 15, 3: 20, 4: 20, 5: 36, 6: 40 };

interface DeckNote {
  id: number;
  hanzi: string;
  pinyin: string;
  level: number;
  chapter: string; // lesson number, or '补充' for supplementary words
}

async function ensureDeckDb(): Promise<string> {
  mkdirSync(CACHE_DIR, { recursive: true });
  const tag = DECK_COMMIT.slice(0, 7);
  const apkg = join(CACHE_DIR, `standard-course-${tag}.apkg`);
  const db = join(CACHE_DIR, `standard-course-${tag}.anki2`);
  if (!existsSync(apkg)) {
    console.log(`Downloading ${DECK_URL}`);
    const res = await fetch(DECK_URL);
    if (!res.ok) throw new Error(`Deck download failed: ${res.status} ${res.statusText}`);
    writeFileSync(apkg, Buffer.from(await res.arrayBuffer()));
  }
  if (!existsSync(db)) {
    // An .apkg is a zip; the notes live in its SQLite collection file.
    const bytes = execFileSync('unzip', ['-p', apkg, 'collection.anki2'], { maxBuffer: 64 * 1024 * 1024 });
    writeFileSync(db, bytes);
  }
  return db;
}

function clean(s: string): string {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readDeck(dbPath: string): DeckNote[] {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  const { models } = db.prepare('SELECT models FROM col').get() as { models: string };
  const model = Object.values(JSON.parse(models) as Record<string, { flds: { name: string }[] }>)[0];
  const field = (name: string) => {
    const i = model.flds.findIndex((f) => f.name.trim() === name);
    if (i < 0) throw new Error(`Deck has no "${name}" field`);
    return i;
  };
  const [iId, iZh, iPy, iLv, iCh] = ['ID', 'Chinese', 'Pinyin', 'Level', 'Chapter'].map(field);

  const rows = db.prepare('SELECT flds FROM notes').all() as { flds: string }[];
  db.close();
  return rows
    .map(({ flds }) => {
      const f = flds.split('\x1f').map(clean);
      return { id: Number(f[iId]), hanzi: f[iZh], pinyin: f[iPy], level: Number(f[iLv]), chapter: f[iCh] };
    })
    .sort((a, b) => a.id - b.id);
}

async function main() {
  const notes = readDeck(await ensureDeckDb());

  const mb = loadMbWords(ROOT);
  // Index MandarinBean words by every form they stand for. Paired patterns
  // (虽然……但是……) are indexed whole, so their halves don't claim 虽然 alone.
  const mbByForm = new Map<string, string>();
  const index = (key: string, id: string) => { if (!mbByForm.has(key)) mbByForm.set(key, id); };
  for (const w of mb) index(w.hanzi.replace(/\s+/g, ''), w.id);
  for (const w of mb) if (!isPattern(w.hanzi)) for (const form of hanziForms(w.hanzi)) index(form, w.id);

  mkdirSync(OUT_DIR, { recursive: true });
  let problems = 0;
  const extraVocab: VocabWord[] = [];
  const extraSeen = new Set<string>();

  for (const level of [1, 2, 3, 4, 5, 6]) {
    const meta = LESSON_META[level];
    const toWord = (n: DeckNote): CourseWord => {
      const keys = [n.hanzi.replace(/\s+/g, ''), ...(isPattern(n.hanzi) ? [] : hanziForms(n.hanzi))];
      const vocabId = keys.map((k) => mbByForm.get(k)).find(Boolean) ?? null;
      const word: CourseWord = { hanzi: n.hanzi, pinyin: PINYIN_FIXES[n.hanzi] ?? n.pinyin, vocabId };
      const gloss = keys.map((k) => EXTRA_GLOSSES[k]).find(Boolean);
      if (!vocabId && gloss) word.gloss = gloss;
      return word;
    };
    const dedupe = (words: CourseWord[]) =>
      words.filter((w, i) => words.findIndex((o) => o.hanzi === w.hanzi) === i);

    const levelNotes = notes.filter((n) => n.level === level);
    const lessons: CourseLesson[] = [];
    for (let lesson = 1; lesson <= LESSON_COUNTS[level]; lesson++) {
      const words = dedupe(
        levelNotes.filter((n) => n.chapter === String(lesson) && !BOOK_NAMES.has(n.hanzi.replace(/\s+/g, ''))).map(toWord),
      );
      const entry: CourseLesson = { lesson, words };
      const m = meta?.meta[lesson - 1];
      if (m) Object.assign(entry, { title: m.title, titleEn: m.titleEn, grammar: m.grammar, textSlots: m.slots ?? meta.slots });
      lessons.push(entry);
    }
    const supplementary = dedupe(levelNotes.filter((n) => n.chapter === '补充').map(toWord));

    const unknownChapters = [...new Set(levelNotes.map((n) => n.chapter))].filter(
      (c) => c !== '补充' && !(Number(c) >= 1 && Number(c) <= LESSON_COUNTS[level]),
    );
    const all = [...lessons.flatMap((l) => l.words), ...supplementary];
    const unmatched = all.filter((w) => !w.vocabId);
    // A MandarinBean word counts as covered when one of its forms is taught in
    // the course at this level or below (homographs like 得 share a form).
    const taught = new Set(
      notes.filter((n) => n.level <= level).flatMap((n) => [n.hanzi.replace(/\s+/g, ''), ...hanziForms(n.hanzi)]),
    );
    const mbMissing = mb.filter(
      (w) => w.hskLevel === level && ![w.hanzi.replace(/\s+/g, ''), ...hanziForms(w.hanzi)].some((f) => taught.has(f)),
    );

    const out: CourseLevel = {
      course: 'hsk-standard',
      level,
      source: { deck: DECK_REPO, commit: DECK_COMMIT },
      lessons,
      supplementary,
    };
    writeFileSync(join(OUT_DIR, `hsk${level}.json`), JSON.stringify(out, null, 2) + '\n');

    // Add course-only words to the app's vocab, for levels we are building
    // lessons for. Tagged with this HSK level and the lesson that teaches them;
    // ids (hsk4-c01 …) and numbers continue after the MandarinBean words.
    if (meta) {
      const lastNumber = Math.max(0, ...mb.filter((w) => w.hskLevel === level).map((w) => w.number));
      // A word an earlier level already added (闹钟, HSK 4 and 5) keeps that one entry.
      const extras = [
        ...lessons.flatMap((l) => l.words.filter((w) => !w.vocabId).map((w) => ({ w, lesson: l.lesson as number | undefined }))),
        ...supplementary.filter((w) => !w.vocabId).map((w) => ({ w, lesson: undefined })),
      ].filter(({ w }, i, all) => !extraSeen.has(w.hanzi) && all.findIndex((o) => o.w.hanzi === w.hanzi) === i);
      extras.forEach(({ w }) => extraSeen.add(w.hanzi));
      extras.forEach(({ w, lesson }, i) => {
        const entry: VocabWord = {
          id: `hsk${level}-c${String(i + 1).padStart(2, '0')}`,
          hskLevel: level,
          number: lastNumber + i + 1,
          hanzi: w.hanzi,
          pinyin: w.pinyin,
          english: w.gloss ?? '',
        };
        const traditional = toTraditional(w.hanzi);
        if (traditional !== w.hanzi) entry.traditional = traditional;
        if (lesson) entry.courseLesson = lesson;
        extraVocab.push(entry);
      });
    }

    const emptyLessons = lessons.filter((l) => l.words.length === 0).map((l) => l.lesson);
    console.log(
      `HSK ${level}: ${lessons.length} lessons, ${all.length} words` +
        ` (${unmatched.length} not in MandarinBean, ${mbMissing.length} MandarinBean words not in course)` +
        (meta ? ', titles + grammar' : ''),
    );
    if (unknownChapters.length) console.warn(`  ! unexpected chapters: ${unknownChapters.join(', ')}`);
    if (emptyLessons.length) console.warn(`  ! lessons with no words: ${emptyLessons.join(', ')}`);
    // Glosses are only required for levels whose lessons we are writing texts for.
    if (meta) {
      const noGloss = unmatched.filter((w) => !w.gloss).map((w) => w.hanzi);
      if (noGloss.length) console.warn(`  ! no gloss for: ${noGloss.join(' ')}`);
      if (mbMissing.length) console.warn(`  ! MandarinBean words missing from course: ${mbMissing.map((w) => w.hanzi).join(' ')}`);
      problems += noGloss.length + unknownChapters.length + emptyLessons.length;
    }
  }

  writeFileSync(EXTRA_VOCAB_FILE, JSON.stringify(extraVocab, null, 2) + '\n');
  console.log(`Wrote ${OUT_DIR} and ${EXTRA_VOCAB_FILE} (${extraVocab.length} course-only words)`);
  if (problems) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
