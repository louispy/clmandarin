# Plan: HSK Standard Course in app form

Goal: the HSK Standard Course (标准教程) as an app module. It covers lesson texts, grammar with exercises, and per-lesson vocab, for all 6 levels. We start with HSK 4.

## Ground rules (decided 2026-12-22)

- **Original content, not the book's.** Claude writes new texts, grammar explanations, examples and exercises for each lesson. Only the lesson *structure* follows the book: themes, which words and grammar points each lesson teaches, and the number and kind of texts. The book's wording is copyrighted, so we don't copy or closely paraphrase it. Everything we produce is ours and can ship in the public build.
- **Every new word in a lesson is used** somewhere across that lesson's texts.
- **No untaught vocab.** HSK level L, lesson N may use:
  - all words from HSK 1 … L-1, plus
  - HSK L lessons 1 … N, plus
  - names of people and places.
  - Nothing else. A failing sentence gets rewritten.
- **English for everything.** Each sentence gets a translation, written together with the text and stored with it. Users can still edit translations in the app.
- **Written in this session**, lesson by lesson, and saved as JSON in the repo. No API key and no runtime translation.
- **Opt-in.** The Texts tab still starts empty. Users "download" lessons from a catalog into their own Texts.

## Phase 0: Lesson skeleton data (done 2026-12-22, uncommitted)

1. **Sources** (research done):
   - **Per-lesson word lists:** the community Anki deck [RoelTim/mandarin-hsk-standardcourse-anki](https://github.com/RoelTim/mandarin-hsk-standardcourse-anki), pinned to commit `8dbe3f6`. It tags every word with its Standard Course level and lesson, for all 6 levels (15/15/20/20/36/40 lessons). We take only the word, its pinyin, its level and its lesson, not the deck's glosses or example sentences. Spot checks of HSK 4 lessons 1, 8 and 20 against independent flashcard sets and a lesson blog all matched.
   - **Grammar points per lesson:** AllSet Learning's Chinese Grammar Wiki pages for HSK Standard Course 4上 and 4下. They're typed into `scraper/course/lesson-meta.ts` along with the book's lesson titles. The English titles are our own.
   - **Text layout:** checked in 17 of the 20 HSK 4 lessons. Every lesson has 5 texts: 3 two-speaker dialogues of about 6 turns each, then 2 passages of 4–8 sentences each. A text is about 110–300 hanzi, and a lesson is about 700 hanzi early in the book and about 1,100 late.
2. **Build script:** `npm run course:build` (`scraper/course/build-course.ts`) downloads the pinned deck into `scraper/cache/` (gitignored) and writes `data/course/hsk{1-6}.json`. Each file holds lessons → new words, plus titles, grammar points and text slots where `lesson-meta.ts` has them (HSK 4 so far). No book text is stored anywhere.
3. **Mapping to app vocab:** done. For HSK 4, all 600 MandarinBean words appear in the course, either in the 20 lessons or as 2 补充 words. 19 course words have no MandarinBean entry, such as 星星, 闹钟, 安娜 and 香山; each has our own gloss. 9 HSK 4 course words are listed under HSK 5 or 6 by MandarinBean (亮, 代表, 精神 …). They map to those ids and count as taught from their course lesson.
4. **Checker:** `npm run course:check` (`scripts/check-vocab.ts`). It checks:
   - untaught words, using `Intl.Segmenter` plus a split-into-taught-words fallback for glued tokens such as 觉得很
   - unused new words, including split verb-object words such as 开了个玩笑
   - layout against the book: number of texts, dialogue vs passage, 2 speakers per dialogue
   - one sentence per line
   - missing English
   
   Names come from each text's `names` list and its speaker labels. It only warns; `--strict` exits non-zero and `--verbose` shows each token it split. It's tested against sample texts with deliberate errors. **Hooking it into the deploy workflow waits for Phase 1**, since there are no texts yet.

**Cast:** the texts use our own recurring characters, not the book's (小林, 王静, 马克 …).

## Phase 1: HSK 4 texts (first deliverable)

5. **Content (done 2026-12-22, branch `course/hsk4-texts`).** HSK 4 lessons 1–20 are written in `data/course/texts/hsk4-lesson{NN}.json`. Each has 5 texts (3 dialogues, then 2 passages), with every new word and all 5 grammar points used. They run 729–1,219 hanzi per lesson, and all pass `course:check` with 0 issues. Tone, cast and the story thread are in `docs/course-writing-guide.md`. No native-speaker review has been done yet.
6. **All other levels (done 2026-12-23, branch `course/hsk-all-levels`).** HSK 1, 2, 3, 5 and 6 are written to the book's own layout; see `docs/plans/all-levels.md`.
6. **Data model (done, simpler than planned).** No Dexie migration. A course text copied into Texts is a normal `MandarinText`: one line per sentence, with the speaker written in as "周明：…", the English as its translations, and `sourceId = course:hsk{L}:{lesson}:{slot}` so the Lessons tab knows it was added. Course types now live in `src/types/index.ts`.
7. **Lessons tab (done 2026-12-22).** `src/components/lessons/`. This was a change from the plan: there's no separate level → lesson → text navigation. Each level is **one continuous scroll**, like a dictionary:
   - HSK 1–6 picker, with levels that have no texts yet marked "soon"
   - table of contents
   - sticky bar with the Hanzi / Pinyin / Translation toggles and a strip of lesson numbers that jumps to a lesson and follows the scroll
   - "back to top" button
   - per-lesson heading with a collapsible list of new words (each tappable) and the grammar point labels
   - "+ Texts" button on each text (it becomes "In Texts ✓", which opens the copy)
   - remembers the level and the last lesson read
   - lesson data is bundled per lesson with `import.meta.glob`, so the service worker precaches it and it works offline
   - off-screen lessons skip rendering (`content-visibility`); jumps re-aim until settled, and toggling keeps the line you're reading in place
8. **Reader (done).** Hanzi / Pinyin / Translation toggles are shared by Texts and Lessons, and at least one stays on. Dialogue lines show the speaker once per turn. Passages read as one paragraph when the English is off. Lines now use normal text flow, so no line starts with "，".
8b. **Tap to look up a word (done; per-sentence meanings not yet).** Tap any character in either reader. A bottom sheet shows the word, pinyin, HSK entries (level or course lesson), the CC-CEDICT meanings, a Listen button, "Add to flashcards" (any list, or a new one; dictionary-only words become custom words), and the word's characters to drill into.
   - **Matching:** the `Intl.Segmenter` word if a dictionary knows it, otherwise the longest dictionary match from the tapped character. A text's `names` are recognised as whole words.
   - **Dictionaries:** app vocab from IndexedDB, then `public/data/cedict.txt`, built by `npm run dict:build` (125k entries, 8.6 MB, 3.7 MB gzipped). It's fetched on first tap and cached by the service worker (`CacheFirst`), not precached. Attribution appears in the popup.
   - **Still to do:** meanings per sentence for course texts (信 = "letter" here). Generate them with the segmenter at build time and review them.
   - **Not offered:** translating an arbitrary selected phrase.
   - **Known data gap:** 15 HSK particles (的, 了, 吗…) have a blank English meaning in `hsk-all.json`. The popup skips the blank and the CC-CEDICT meanings cover them; the file stays as it is.
9. **Pinyin accuracy.** pinyin-pro sometimes gets the tone wrong on characters with more than one reading (了, 行, 得…). Optionally store pinyin overrides per text for the cases the checker flags.
10. **Offline (done).** See 7 and 8b.

## Phase 2: Grammar + exercises (HSK 4)

11. For each grammar point: our own explanation, original example sentences with translations, and links back to the lesson's texts. All of it goes through the same vocab checker.
12. Exercise types modelled on the book's formats, with original items: fill in the blank, word order, choose the right word, and judge true/false. Answers are checked in the app and progress is saved in IndexedDB.
13. Grammar and exercises appear as sections of the lesson page in the Lessons tab.

## Phase 3: Lesson vocab (HSK 4)

14. Per-lesson word lists built from the Phase 0 skeleton, reusing the existing `VocabWord` data.
15. "Add lesson N as flashcard list" in one tap. Optionally, a filter in the vocab browser for "words up to lesson N".

## Phase 4: Remaining levels

16. Repeat Phases 1–3 for HSK 1–3, then 5–6. HSK 5–6 are much larger (1,300 and 2,500 words), so plan more texts per lesson and more batches.

## Decisions

- **Layout:** a single **Lessons** tab. Each lesson page holds texts, grammar, exercises and vocab. The Texts tab stays for the user's own texts, plus any lesson texts they've added.
- **Checker:** warns only, never blocks a deploy.
- **Course-only words** (19 for HSK 4) go into the app's vocab as a *separate* file, `public/data/hsk-course-extra.json`. It's generated by `course:build`, and each entry is tagged with the course level (`hskLevel`) and the lesson that teaches it (`courseLesson`). Ids are `hsk4-c01 …`. The MandarinBean list `hsk-all.json` and its level tags are **never edited**, so words like 精神 keep their HSK 5 label even though the course teaches them in HSK 4.

## Open questions

- Whether lesson data and texts ship inside the PWA precache or are fetched when the user opens a lesson. `vite.config.ts` currently precaches every `*.json` under `public/`.
