// Checks our original course texts against the "no untaught vocab" rule.
//
// For HSK level L, lesson N, a text may only use:
//   - every word of HSK 1 … L-1 (course lessons, 补充, and the MandarinBean list)
//   - words from HSK L lessons 1 … N
//   - the names listed on the text, and its dialogue speakers
//   - up to 2 untaught words listed in the text's `extraWords` (with pinyin and
//     English), for sentences that would be unnatural without them
// It also checks that every new word of lesson N appears somewhere in that
// lesson's texts, and that the lesson has the book's number and kind of texts.
//
// Texts are split into words with Intl.Segmenter. It sometimes glues words
// together (觉得很, 一起去), so a token that isn't itself a taught word still
// passes if it can be split completely into taught words.
//
// Warn-only by design: always exits 0 unless --strict is given.
//
// Usage: npm run course:check [-- --strict] [-- --verbose] [-- path/to/texts.json …]

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CourseLessonTexts, CourseLevel } from '../scraper/course/types';
import { hanziForms, isPattern, loadMbWords } from '../scraper/course/vocab';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COURSE_DIR = join(ROOT, 'data', 'course');
const TEXTS_DIR = join(COURSE_DIR, 'texts');

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const verbose = args.includes('--verbose');
const files = args.filter((a) => !a.startsWith('--'));

const NUMBER = /^[零〇一二三四五六七八九十百千万亿两半几第]+$/u;
const MAX_WORD = 8;
const SENTENCE_END = /[。！？!?…]/u;
const MAX_EXTRA_WORDS = 2;

const levels = new Map<number, CourseLevel>();
for (let l = 1; l <= 6; l++) {
  const p = join(COURSE_DIR, `hsk${l}.json`);
  if (existsSync(p)) levels.set(l, JSON.parse(readFileSync(p, 'utf8')) as CourseLevel);
}
if (!levels.size) {
  console.error('No course data. Run `npm run course:build` first.');
  process.exit(1);
}
const mb = loadMbWords(ROOT);

const formsOf = (hanzi: string) => hanziForms(hanzi);

// Known characters (agreed 2026-12-22): once a character has appeared in any
// taught word, it counts as known on its own: 床 from 起床, 信 from 相信, 美
// from 美国. Real HSK words taught later are still flagged by the
// "taught later" check below, which is what keeps this rule from leaking.
//
// Basic words the HSK 2.0 lists leave out entirely, allowed everywhere.
// Keep this list tiny and obvious.
const BASIC_WORDS = ['英语'];

// Interjections carry tone, not vocabulary load, but the lists put most of
// them at HSK 5–6 (哎, 嗯, 哇). Without them dialogues sound robotic, so they
// are allowed everywhere, like names. Content words stay strict.
const INTERJECTIONS = ['哎', '哎呀', '哇', '嗯', '哦', '哈哈', '呀', '嘛'];

// Chinese forms a grammar point label teaches: every run of hanzi outside
// fullwidth brackets. "把……叫作……" → 把, 叫作; "上（可能补语）" → 上;
// "谁, 哪 (who, which)" → 谁, 哪.
function grammarForms(label: string): string[] {
  return label.replace(/（[^）]*）/g, '').match(/\p{Script=Han}+/gu) ?? [];
}

// Two segmenter mistakes that make a later word appear out of nowhere:
//   两 | 个人 (for 两个 | 人): a number or 这/那/每/几/多 before 个人
//   的 | 人才 | 知道 (for 人 | 才知道): 人才/天才 followed by more text, where 才
//   is the adverb "only then"
function isSegmentArtifact(tokens: (string | null)[], i: number): boolean {
  const token = tokens[i]!;
  // 最好 as plain "best" (最 + 好), which the book itself uses from HSK 2. The
  // HSK 4 word is the adverb "had better"; keep that sense out by hand.
  if (token === '最好') return true;
  const prev = tokens[i - 1] ?? '';
  if (token === '个人' && /[零〇一二三四五六七八九十百千万两几每这那哪多]$/u.test(prev)) return true;
  if ((token === '人才' || token === '天才') && tokens[i + 1]) return true;
  return false;
}

// Where every known word is first taught, e.g. 要是 → "HSK 4 lesson 7".
// Used to catch later words that would otherwise pass by splitting into
// taught characters (要是 → 要 + 是).
const firstTaught = new Map<string, { level: number; lesson: number; label: string }>();
function noteTaught(form: string, level: number, lesson: number, label: string) {
  const prev = firstTaught.get(form);
  if (!prev || level < prev.level || (level === prev.level && lesson < prev.lesson))
    firstTaught.set(form, { level, lesson, label });
}
for (const [l, data] of levels) {
  for (const x of data.lessons) for (const w of x.words) formsOf(w.hanzi).forEach((f) => noteTaught(f, l, x.lesson, `HSK ${l} lesson ${x.lesson}`));
  for (const w of data.supplementary) formsOf(w.hanzi).forEach((f) => noteTaught(f, l, 999, `HSK ${l} 补充`));
}
for (const w of mb) formsOf(w.hanzi).forEach((f) => noteTaught(f, w.hskLevel, 999, `HSK ${w.hskLevel}`));

function allowedFor(level: number, lesson: number): Set<string> {
  const allowed = new Set<string>();
  for (const w of mb) if (w.hskLevel < level) formsOf(w.hanzi).forEach((f) => allowed.add(f));
  for (const [l, data] of levels) {
    if (l > level) continue;
    const words = [
      ...data.lessons.filter((x) => l < level || x.lesson <= lesson).flatMap((x) => x.words),
      ...(l < level ? data.supplementary : []),
    ];
    for (const w of words) formsOf(w.hanzi).forEach((f) => allowed.add(f));
    // A lesson's grammar points count as taught from that lesson on.
    for (const x of data.lessons)
      if (l < level || x.lesson <= lesson) (x.grammar ?? []).flatMap(grammarForms).forEach((f) => allowed.add(f));
  }
  for (const form of [...allowed]) for (const ch of form) if (/\p{Script=Han}/u.test(ch)) allowed.add(ch);
  INTERJECTIONS.forEach((i) => allowed.add(i));
  BASIC_WORDS.forEach((w) => allowed.add(w));
  return allowed;
}

// Split a token into as few allowed words as possible; null if impossible.
function decompose(token: string, allowed: Set<string>): string[] | null {
  const best: (string[] | null)[] = Array(token.length + 1).fill(null);
  best[0] = [];
  for (let i = 0; i < token.length; i++) {
    if (!best[i]) continue;
    for (let j = i + 1; j <= Math.min(token.length, i + MAX_WORD); j++) {
      const piece = token.slice(i, j);
      if (!allowed.has(piece) && !NUMBER.test(piece)) continue;
      const next = [...best[i]!, piece];
      if (!best[j] || next.length < best[j]!.length) best[j] = next;
    }
  }
  return best[token.length];
}

// Join token i with neighbours (no breaks in between) and try to split the
// result into taught words; returns the pieces, or null.
function rejoin(tokens: (string | null)[], i: number, allowed: Set<string>): string[] | null {
  for (let span = 2; span <= 5; span++) {
    for (let start = i - span + 1; start <= i; start++) {
      const end = start + span - 1;
      if (start < 0 || end >= tokens.length) continue;
      const window = tokens.slice(start, end + 1);
      if (window.some((t) => !t)) continue;
      const parts = decompose(window.join(''), allowed);
      if (parts) return parts;
    }
  }
  return null;
}

// Characters of a token that no allowed word covers, for a readable report.
function uncovered(token: string, allowed: Set<string>): string {
  const covered = Array(token.length).fill(false);
  for (let i = 0; i < token.length; i++)
    for (let j = i + 1; j <= Math.min(token.length, i + MAX_WORD); j++)
      if (allowed.has(token.slice(i, j))) for (let k = i; k < j; k++) covered[k] = true;
  return [...token].map((c, i) => (covered[i] ? '·' : c)).join('');
}

// Does the lesson text use this word? Paired patterns need every half; a
// two- or three-character verb-object word may be split (开了个玩笑).
function uses(text: string, hanzi: string): 'yes' | 'split' | 'no' {
  if (isPattern(hanzi)) return formsOf(hanzi).every((f) => text.includes(f)) ? 'yes' : 'no';
  const forms = formsOf(hanzi);
  if (forms.some((f) => text.includes(f))) return 'yes';
  for (const f of forms) {
    if (f.length < 2 || f.length > 3) continue;
    const re = new RegExp(`${f[0]}[^。！？，、；：]{1,4}${f.slice(1)}`, 'u');
    if (re.test(text)) return 'split';
  }
  return 'no';
}

const segmenter = new Intl.Segmenter('zh', { granularity: 'word' });

function checkLesson(path: string): number {
  const data = JSON.parse(readFileSync(path, 'utf8')) as CourseLessonTexts;
  const { level, lesson } = data;
  const meta = levels.get(level)?.lessons.find((l) => l.lesson === lesson);
  const tag = `HSK ${level} lesson ${lesson}`;
  if (!meta) {
    console.warn(`${tag}: no such lesson in data/course/hsk${level}.json (${path})`);
    return 1;
  }

  const base = allowedFor(level, lesson);
  const issues: string[] = [];
  const notes: string[] = [];

  // Structure: same number and kind of texts as the book.
  const kinds = data.texts.map((t) => t.kind).join(',');
  if (meta.textSlots && kinds !== meta.textSlots.join(','))
    issues.push(`texts are [${kinds}], book has [${meta.textSlots.join(',')}]`);

  for (const text of data.texts) {
    const allowed = new Set(base);
    const names = [...(text.names ?? []), ...text.lines.map((l) => l.speaker ?? '')].filter(Boolean);
    names.forEach((n) => allowed.add(n));

    // Listed untaught words: allowed in this text only, and kept honest.
    const extras = text.extraWords ?? [];
    const body = (text.title ?? '') + text.lines.map((l) => l.zh).join('');
    if (extras.length > MAX_EXTRA_WORDS)
      issues.push(`text ${text.slot}: ${extras.length} extra words (at most ${MAX_EXTRA_WORDS})`);
    for (const x of extras) {
      if (!x.pinyin?.trim() || !x.en?.trim()) issues.push(`text ${text.slot}: extra word ${x.hanzi} needs pinyin and English`);
      if (base.has(x.hanzi)) issues.push(`text ${text.slot}: extra word ${x.hanzi} is already taught, so don't list it`);
      else if (!body.includes(x.hanzi)) issues.push(`text ${text.slot}: extra word ${x.hanzi} is not used`);
      allowed.add(x.hanzi);
    }

    const speakers = new Set(text.lines.map((l) => l.speaker).filter(Boolean));
    if (text.kind === 'dialogue' && speakers.size !== 2) issues.push(`text ${text.slot}: dialogue has ${speakers.size} speakers`);
    if (text.kind === 'passage' && speakers.size) issues.push(`text ${text.slot}: passage has speaker labels`);

    if (text.title && !text.titleEn?.trim()) issues.push(`text ${text.slot}: title has no English`);

    const byLength = [...names].sort((a, b) => b.length - a.length);
    const checkWords = (zh: string, where: string) => {
      // Blank out names first, so the segmenter can't split them (佳佳 → 佳 | 佳).
      const stripped = byLength.reduce((t, n) => t.split(n).join(' '), zh);
      // Hanzi-only tokens; null marks a break (punctuation, space, latin).
      const tokens: (string | null)[] = [];
      for (const { segment, isWordLike } of segmenter.segment(stripped)) {
        const han = segment.replace(/[^\p{Script=Han}]/gu, '');
        tokens.push(isWordLike && han ? han : null);
      }
      // A later word split across two tokens (表 | 达) must still be caught, now
      // that single known characters pass on their own.
      tokens.forEach((token, i) => {
        const next = tokens[i + 1];
        if (!token || !next) return;
        const pair = token + next;
        const later = allowed.has(pair) || pair === '最好' ? undefined : firstTaught.get(pair);
        if (later && !allowed.has(token) && !allowed.has(next)) return; // both unknown: reported below
        if (later) issues.push(`${where}: "${pair}" is taught later (${later.label})`);
      });
      tokens.forEach((token, i) => {
        if (!token || allowed.has(token) || NUMBER.test(token)) return;
        const later = token.length > 1 && !isSegmentArtifact(tokens, i) ? firstTaught.get(token) : undefined;
        // A taught word the segmenter cut up (初级中学 → 初级 | 中学, 不屑一顾 →
        // 不屑 | 一 | 顾) is not a later word, even when one piece happens to be one.
        let insideTaught = false;
        for (let from = Math.max(0, i - 3); from <= i && !insideTaught; from++) {
          for (let to = i; to <= Math.min(tokens.length - 1, i + 3); to++) {
            if (from === to) continue;
            const joined = tokens.slice(from, to + 1).join('');
            if (tokens.slice(from, to + 1).every(Boolean) && allowed.has(joined)) insideTaught = true;
          }
        }
        if (later && !insideTaught) {
          issues.push(`${where}: "${token}" is taught later (${later.label})`);
          return;
        }
        const parts = decompose(token, allowed);
        if (parts) {
          if (verbose) notes.push(`${where}: ${token} → ${parts.join(' + ')}`);
          return;
        }
        // Doubled separable verb (离合词重叠): 散散步, 聊聊天 pass when 散步 / 聊天 do.
        const doubled = token.match(/^(\p{Script=Han})\1(\p{Script=Han}+)$/u);
        if (doubled && allowed.has(doubled[1] + doubled[2])) return;
        // The segmenter sometimes splits a taught word (互联网 → 互 | 联 | 网,
        // 纸袋 → 纸 | 袋). Accept the token if joining it with up to two
        // neighbours on each side splits cleanly into taught words.
        const joined = rejoin(tokens, i, allowed);
        if (joined) {
          if (verbose) notes.push(`${where}: ${token} rejoined → ${joined.join(' + ')}`);
          return;
        }
        issues.push(`${where}: untaught "${token}" (${uncovered(token, allowed)})`);
      });
    };

    if (text.title) checkWords(text.title, `text ${text.slot} title`);
    text.lines.forEach((line, i) => {
      const where = `text ${text.slot} line ${i + 1}`;
      if (!line.en?.trim()) issues.push(`${where}: missing English`);
      const ends = line.zh.match(new RegExp(SENTENCE_END.source, 'gu')) ?? [];
      if (ends.length > 1 || (ends.length === 1 && !SENTENCE_END.test(line.zh.trim().slice(-1))))
        issues.push(`${where}: should be exactly one sentence (the reader splits on 。！？)`);
      checkWords(line.zh, where);
    });
  }

  // Coverage: every new word of this lesson is used.
  const all = data.texts.flatMap((t) => t.lines.map((l) => l.zh)).join('\n');
  for (const w of meta.words) {
    const used = uses(all, w.hanzi);
    if (used === 'no') issues.push(`new word not used: ${w.hanzi}`);
    else if (used === 'split' && verbose) notes.push(`used split: ${w.hanzi}`);
  }

  const chars = (all.match(/\p{Script=Han}/gu) ?? []).length;
  console.log(`${tag} (${meta.title ?? ''}): ${data.texts.length} texts, ${chars} hanzi, ${issues.length} issue(s)`);
  for (const m of issues) console.log(`  ! ${m}`);
  for (const m of notes) console.log(`  · ${m}`);
  return issues.length;
}

const targets = files.length
  ? files
  : existsSync(TEXTS_DIR)
    ? readdirSync(TEXTS_DIR).filter((f) => f.endsWith('.json')).sort().map((f) => join(TEXTS_DIR, f))
    : [];
if (!targets.length) console.log('No course texts to check yet (data/course/texts/*.json).');

const total = targets.reduce((sum, p) => sum + checkLesson(p), 0);
if (targets.length) console.log(total ? `\n${total} issue(s) found (warning only).` : '\nAll texts pass.');
if (strict && total) process.exitCode = 1;
