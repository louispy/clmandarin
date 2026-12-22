# Course writing guide

How to write the lesson texts in `data/course/texts/` (and later the grammar examples and exercises). HSK 4 lesson 1 (`hsk4-lesson01.json`) is the reference for tone. These rules were agreed 2026-12-22.

## Ground rules

- **Original writing only.** Each lesson follows the book's *structure*: its theme, its new words, its grammar points and its number and kind of texts (`data/course/hsk{L}.json`). The book's texts, plots and characters are never copied or closely paraphrased.
- **Use every new word** of the lesson at least once across its texts, and use each of its **5 grammar points** naturally at least once.
- **No untaught vocab.** For HSK L, lesson N, a text may use only:
  - HSK 1 … L-1
  - HSK L lessons 1 … N
  - names
  - the interjections listed below
  
  `npm run course:check` enforces this.
- **English for every sentence**, written together with the Chinese.

## Tone and mood

The goal is people talking, not a textbook drilling words.

**Dialogues**
- **Give every dialogue a situation and a reason to talk.** Someone catches someone, someone is being nosy, someone wants something, someone is teasing. Give it a small arc: a set-up, a reveal, and a closing beat.
- **End on a reaction, a joke or a beat** ("哎呀，看你笑的！", "好好好…让我看看。"), not on a summary or a moral.
- **Vary turn length.** Use plenty of short turns ("没什么。", "妈！", "希望吧。") and only a few long ones. One speaker may say two or three short sentences in a row.
- **Have people react to each other.** They tease, dodge ("你听谁说的啊？"), push back ("别说了"), show surprise ("真的啊？", "看星星？"), and change their mind.
- **Use spoken Chinese:** sentence-final 啊/吧/呢, interjections (哎, 嗯, 哈哈, 哇), 好好好, 说真的, 快说说.
- **Avoid:**
  - interview ping-pong, where every line is a question followed by a full-sentence answer
  - answers that repeat the question
  - lines that exist only to show off a vocab word
  - everyone being equally polite and articulate

**Passages**
- **Be concrete and personal:** a specific person, habit, image or number (Grandpa warming a glass of milk every night) rather than general statements.
- **Opinion pieces need a voice.** Ask a question, weigh views, then take a position ("我觉得…").
- **End on a personal beat** ("每次听奶奶这么说，我都很感动。"), not on a slogan.

**English**
- **Natural and idiomatic, in the same register as the Chinese.** For example, 被你发现了 → "you caught me", 那你也学学啊 → "then take notes". Avoid word-for-word glosses.

## Cast

Use our own recurring characters, and let their personalities carry across lessons:

| Name | Who |
|---|---|
| 周明 | Office worker. Quiet, secretly romantic. Dating 宋佳. |
| 宋佳 (佳佳) | 周明's girlfriend. Funny, outgoing. Her mum calls her 佳佳. |
| 唐芳 | 周明's colleague. Nosy, teasing, warm. |
| 郑伟 | 周明's friend. A joker; his girlfriend says he isn't romantic. |
| 妈妈 | 宋佳's mum. Protective, direct. |
| 爷爷 / 奶奶 | The narrator's grandparents (passages). |

Add new characters as lessons need them, and list them here. **Don't use the book's cast** (小林, 王静, 马克, 小夏, 小雨, 小李, 小张, 孙月, 王经理, 马经理, 高老师, 李老师…). If a vocab word is itself a name, such as 安娜 in HSK 4 lesson 17, use it, but give the character our own story.

## Format

- One file per lesson: `data/course/texts/hsk{L}-lesson{NN}.json`. The types are in `scraper/course/types.ts`.
- **One sentence per line.** The app's reader splits on 。！？…, so never put two sentences on one line. Never use 「……」 mid-line, and never end a line with a closing quote: write `“我爱你”。`, not `…“我爱你。”`.
- **Same speaker on consecutive lines counts as one turn.**
- Every name a text uses goes in its `names` list. Speaker labels are allowed automatically.
- Each text gets a short `title` and a `titleEn`. Titles are vocab-checked too.

## Checker exceptions

Fix flagged words by **rewriting the sentence**. The checker allows only these exceptions, all in `scripts/check-vocab.ts`:
- **Names:** from each text's `names` list and its speaker labels.
- **Interjections:** `INTERJECTIONS` (哎, 哎呀, 哇, 嗯, 哦, 哈哈, 呀, 嘛).
- **Compound-only basics:** `DERIVED_FORMS`, such as 天 from 今天, 妈 from 妈妈 or 们 from 我们. Each counts only once its parent word is taught.

Add to `DERIVED_FORMS` only when a basic free form never appears alone in the lists *and* its parent word is clearly taught. Note the parent next to it. Any other widening of the rules needs the user's OK.

## Workflow

1. Read the lesson entry in `data/course/hsk{L}.json`: title, theme, grammar points, `textSlots`, words.
2. Draft all texts, then run `npm run course:check -- --verbose`. Fix untaught words by rewriting, and re-run until there are 0 issues.
3. Re-read it as dialogue: would two people actually say this? Cut any line that exists only for a vocab word.
4. Show the user each lesson (Chinese and English) for review. Write in batches of 2–3 lessons.
