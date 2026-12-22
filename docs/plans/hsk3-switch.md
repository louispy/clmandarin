# Plan: HSK 2.0 ⇄ HSK 3.0 switch (later, after the textbook module)

Goal: a toggle at the top of the app that switches everything between the current HSK 2.0 system (6 levels, Standard Course) and HSK 3.0. HSK 3.0 has 9 bands and its own new course series (新标准教程). "Everything" means vocab, levels, filters, course lessons, texts and grammar.

## Shape (to decide)

- **Option A: global toggle.** One app with a "standard" setting (`hsk2` | `hsk3`). Every data source is chosen by that setting.
- **Option B: separate module.** HSK 3.0 lives as its own section next to the current app and shares only the UI components.
- Either way, the user's own lists and texts stay separate from the standard. Only the reference content changes.

## Work involved

1. **Vocab data.** Get the HSK 3.0 word lists (bands 1–6 plus advanced 7–9, roughly 11k words). Use id format `h3-b{band}-{n}` so ids never clash with `hsk{L}-{n}`.
2. **Level model.** Generalise the code's hard-coded "HSK 1–6" (filters, badges, the 360px header layout) to a list of levels that the standard provides.
3. **Mapping table.** Map HSK 2.0 words to HSK 3.0 bands, so the app can show "this word moved to band X" and so a list made under one standard still makes sense under the other.
4. **Course content.** Repeat the textbook module plan (`textbook-module.md`) for the 新标准教程 lesson structure. The rules are the same: original texts, the untaught-vocab check, and English for everything.
5. **Persistence.** Save the toggle state in local settings. Flashcard lists remember which standard they were built under.

## Open questions

- Toggle (A) or module (B)?
- Should HSK 3.0's handwriting and character lists (汉字表) and grammar syllabus be included too, or only vocab and the course?
- Which source to use for the HSK 3.0 lists: needs research.
