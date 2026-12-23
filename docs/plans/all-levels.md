# Plan: lessons for HSK 1, 2, 3, 5 and 6, text notes, and quiz/word sharing

Written 2026-12-23 on branch `course/hsk-all-levels`. Status: **done 2026-12-23** (approved with changes, see section 6). All 146 lessons are written and pass `course:check` with 0 issues; notes and link sharing are built. Nothing has had a native-speaker review. It extends `textbook-module.md` (Phase 4) and follows `docs/course-writing-guide.md`.

## 1. Scope

1. Original texts for every lesson of HSK 1, 2, 3, 5 and 6 (126 lessons).
2. A personal note on each text: a button that opens a modal.
3. Share buttons for a quiz and for chosen words.

Not included: grammar explanations and exercises (Phase 2 of the main plan), per-sentence word meanings, HSK 3.0.

## 2. Lesson texts

### Size

| Level | Lessons | New words (per lesson) |
|---|---|---|
| HSK 1 | 15 | 171 (4–17) |
| HSK 2 | 15 | 174 (7–16) |
| HSK 3 | 20 | 323 (12–22) |
| HSK 5 | 36 | 1,606 (35–52) |
| HSK 6 | 40 | 2,521 (52–74) |

**The layout follows the book, exactly.** Same number of lessons, same number of texts per lesson, and each text is a dialogue or a passage as the book has it. The per-lesson layout is researched for each level and recorded in `lesson-meta.ts` before any text is written. We don't invent our own split. Text length also follows the book's.

### Coherence comes first

- Each line must follow from the one before: a reply answers what was said, and a passage sentence builds on the last. No line exists only to use a word.
- Each text makes sense opened alone (the rule added in `ce74155`).
- Every text gets a **cold read** by a reader who sees only that text, not the word list. It answers: who is speaking, where, what happened, and does any line come from nowhere? Failures are rewritten.
- If a word can't fit naturally, change the situation rather than force the sentence.

### Unseen words: the loose rule

- As now, a text uses earlier levels, lessons up to its own, names, interjections and known characters.
- **New: up to 2 unseen words per text** when the sentence would be unnatural without them. They go in the text's new `extraWords` field (hanzi, pinyin, English) and appear in the app under the text's new words, labelled "Extra".
- The checker flags unlisted unseen words, and any text with more than 2.
- HSK 1 lessons 1–2 teach only 5 and 4 words, so those texts will be very short: greetings, names, thanks and apologies.

### Words we won't force

- **The book's character names.** The lists include 花花, 王方, 谢朋, 大卫, 杨笑笑, 小丽, 小刚, 马可, 小明, 李小美 and 小云. They're hidden from our new words and never used. 周明 is also on the HSK 3 list, but is already our own character, so he stays.
- **Every other word in the book's lesson list must be used**, including the 199 and 47 words at HSK 5 and 6 that are outside the official HSK list (橡子, 朝三暮四 …). They get our own glosses. Where such a word belongs to a traditional tale, we retell the tale in our own words or use the word in a different setting.

### Cast and story

HSK 4 starts with 周明 and 宋佳 having met at a friend's birthday party, so earlier levels must not have them meet.

| Level | Thread |
|---|---|
| HSK 1 | 宋佳 and 许文 at university, with a new American classmate, 杰克. 唐芳, 杜海 and little 豆豆 at home. |
| HSK 2 | Daily life: health, shopping, birthdays, travel. 周明 and 郑伟 appear, separately from 宋佳. |
| HSK 3 | First jobs, moving, weekends. The last lesson ends as everyone sets off for the birthday party. |
| HSK 5 | After the new flat: wedding plans, 郑伟's second try at business, 唐芳's translation work. Passages on culture, history and science. |
| HSK 6 | Some years later: parenthood, ageing grandparents, careers. Mostly essays, reportage and stories. |

安娜 stays out until HSK 4 lesson 17, where she arrives. Classical stories and idioms at HSK 5–6 are retold from the traditional tale in our own words, never from the book.

A one-line situation per lesson goes into the writing guide at the start of each level, before any text is written.

### Preparation per level

1. Add titles, grammar points and layout to `scraper/course/lesson-meta.ts`. The Chinese Grammar Wiki covers all 126 lessons, except that it lists no grammar for HSK 1 lessons 1–2. HSK 5–6 list about 2 points per lesson, mostly near-synonyms.
2. Check 2–3 lessons' word lists per level against an independent source.
3. Write glosses for the off-list words we use, and rerun `course:build`. Existing `hsk4-c…` ids must not change, because saved lists use them.

### Writing order

HSK 1 → 2 → 3 → 5 → 6, so that story and vocabulary build up. For each level:

1. Write lesson 1 first as the level's tone reference. No review gate: the rest follows straight away.
2. Write the remaining lessons in blocks of 3–4 by parallel agents.
3. Run the checker (0 issues), then the cold read, then a continuity read of the whole level.
4. Commit the level.

No native speaker has reviewed HSK 4, and none is planned here. That matters most at HSK 5–6.

## 3. A note on each text

- **Button:** a pencil beside the copy-link button in each lesson text's header. It's filled in when a note exists.
- **Modal:** the text's title, a text box that saves as you type, "Saved" status, and Delete. It closes with ✕, Escape, Back or a tap outside.
- **Texts tab too:** your own texts get the same button in the reader. Deleting a text deletes its note.
- **Storage:** the existing `notes` table, with ids `hsk4:3:2` (level:lesson:text) and `text:<uuid>`. No database migration.
- **Private:** notes never go into share links or exports.
- "My notes" at the end of each lesson stays as it is.

Code: move the save logic in `LessonNotes` into a shared `useNote(id)` hook, then add `NoteButton` and `NoteModal`.

## 4. Sharing a quiz or words

Links need no server and don't expire, because every device already has the HSK words.

| Link | Opens |
|---|---|
| `?go=quiz/hsk4,hsk5` | Quiz with those decks (works today, but has no button) |
| `?go=quiz/hsk4/en-hanzi.hard.20` | The same, with direction, difficulty and question count |
| `?go=words/hsk4-012,hsk4-c01` | A shared word set |

**Share buttons go on:**
- Quiz setup: the chosen decks and settings
- Quiz results: the missed words
- A text's "New words" panel: those words
- The word look-up sheet: that one word

**The shared word set screen** lists the words, with "Quiz these" (4 words or more) and "Save as list".

**Details**
- A shared quiz has the same words and settings, but questions are still drawn at random. It doesn't overwrite the recipient's own saved settings.
- If a quiz includes your own lists, the link carries their words instead, up to 100.
- Custom words exist only on your device, so they can't go in these links. For those, or for more than 100 words, the button points to the existing list sharing (`?share=`), which uses the Worker and expires.
- Unknown word ids are skipped. If none are valid, the app opens Home.

Code: extend `utils/deeplink.ts` and `useRoute`, add a `SharedWordsScreen`, and reuse `CopyLinkButton`.

## 5. Order of work

| Step | Result | Commit |
|---|---|---|
| 1 | Text notes | yes |
| 2 | Quiz and word sharing | yes |
| 3 | Checker and data changes: `extraWords`, optional words, hidden names | yes |
| 4 | HSK 1, all lessons | per level |
| 5 | HSK 2, 3, 5, 6 the same way | per level |

**Checks**
- Every step: typecheck, build, `course:check`, and lint with no new problems (there are 10 today).
- Steps 1–2: also tried in a browser at 375px and desktop width.
- Step 3: HSK 4 must still pass with 0 issues, and the checker's known-error cases must still be caught.

Nothing is pushed until you say so.

## 6. Decisions (2026-12-23)

1. **Layout:** same as the book at every level. Not our choice.
2. **Vocab:** same new words as the book's lesson lists, off-list words included. Only the book's character names are left out.
3. **Pilot reviews:** none. All levels are written without waiting.
4. **Unseen words:** up to 2 listed "Extra" words per text stays as a ceiling for naturalness, unless the user says to make it strict.
