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

- **Each text must make sense on its own.** A reader may open any text alone, including from a shared link. Say who is meant and where things are: write 周明和宋佳的飞机, not 他们的飞机, and 新房子那边都准备好了吧, not 东西都准备好了吧. When a text sets up something a later text pays off, such as a surprise, give the reader enough in this text to follow it. Dramatic irony is fine. Leaving the reader confused is not.
- **Re-read every text cold**, as someone who hasn't read the rest of the lesson. If a line only makes sense once you know the next text, add the missing context.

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
| 爷爷 / 奶奶 | In dialogues: 周明's grandparents. 爷爷 is a retired manager who once trained in Beijing opera, walks at 6 a.m. (L7), takes everyone to the opera (L13) and is learning computers and phone payment at 70 (L16, L18). In passages: the narrator's grandparents. |
| 许文 | 郑伟's girlfriend, and 宋佳's university friend. Practical; teases 郑伟. |
| 何经理 | Manager at 宋佳's new company (from lesson 3). Strict but fair. |
| 杜海 | 唐芳's husband. Easy-going. |
| 豆豆 | 唐芳 and 杜海's son, about 6. Curious, cheeky. |
| 安娜 | 宋佳's colleague from abroad (from lesson 17, where 安娜 is a vocab word). Keen photographer, first time in Asia. |
| Minor | 刘爷爷 (爷爷's lifelong friend, L2), 赵阿姨 (grew Mum's grapes, L5), 宋佳's 奶奶, 阿姨 and 叔叔 (L8), 刘奶奶 (neighbour, L14). Unnamed roles: 售货员, 大夫, 师傅, 护士, 记者. |

Running threads in HSK 4:
- 郑伟's business is never described in detail. It fails in L9.
- 唐芳 studies for a master's in translation from L10.
- 许文 works in America for three months from L11.
- Whenever 周明 says something wise, it turns out 宋佳 said it first.
- 豆豆 lectures everyone about pollution (L14), and loves tigers (L17, L18).


Add new characters as lessons need them, and list them here. **Don't use the book's cast** (小林, 王静, 马克, 小夏, 小雨, 小李, 小张, 孙月, 王经理, 马经理, 高老师, 李老师…). If a vocab word is itself a name, such as 安娜 in HSK 4 lesson 17, use it, but give the character our own story.

## HSK 4 story plan

The lessons stand alone, but the cast carries a light thread through the book. 周明 and 宋佳's relationship grows from lesson 1 to lesson 20, 宋佳 changes jobs in lesson 3, and 郑伟 tries a business in lesson 4, which goes wrong in lesson 9. Below are the starting situations. Bend them to fit each lesson's words, and remember that passages don't need the cast.

- **2 真正的朋友:** 郑伟 can't settle into his new job or make friends; 周明 drags him to a 聚会. 宋佳 and 许文 catch up after not being in touch since 毕业. Passage: friends as a mirror (镜子).
- **3 经理对我印象不错:** 宋佳 is nervous before an interview, and 周明 builds her 信心. 何经理 interviews her. She gets the offer, so it's a 约会 tonight. Passages: interview advice (首先…其次…); honesty at work.
- **4 不要太着急赚钱:** 郑伟 wants to quit and do 生意 to 赚 money fast, and 周明 says to build experience first. 宋佳's first week, with 何经理 and a 调查 plan. Passages: young people and money; 责任.
- **5 只买对的，不买贵的:** 周明 and 宋佳 shop for a 沙发 and an air conditioner (台, 制冷, 效果). 唐芳 is hooked on 打折. Mum 寄s grapes (葡萄). Passages: how people shop; adverts (广告).
- **6 一分钱一分货:** 唐芳's cheap 袜子 fall apart. A supermarket 售货员 pushes 果汁 and a 会员卡. Something needs 修理. Passages: a shop's anniversary sale notice; you get what you pay for.
- **7 最好的医生是自己:** 郑伟 is overworking, 咳嗽ing and 抽烟ing; he sees a 大夫. 唐芳 tries to 减肥. 爷爷's daily 散步. Passages: a 教授's walking 研究; worries (烦恼) and health.
- **8 生活中不缺少美:** 宋佳 and a taxi 师傅 stuck in 堵车 have a nice chat. 巧克力 for a sad colleague. A visit to 亲戚. Passages: small beauty everywhere (到处); a 积极 attitude.
- **9 阳光总在风雨后:** 郑伟's business 失败, and he thinks about 放弃. 周明 loses a 网球 match but 坚持s. Passages: a 作家's early failures; what failure teaches (总结, 经历).
- **10 幸福的标准:** 唐芳 weighs a 硕士 degree. 宋佳 and her 母亲 on a 礼拜天. 郑伟 jokes about being 穷 vs 富. Passages: what happiness means (在…看来, 比如).
- **11 读书好，读好书，好读书:** 豆豆 and 杜海 work through a 填空 homework. 周明 reads 杂志, and 宋佳 wants him to read books. 许文 is learning English 语法. Passages: building a reading habit (养成); how to read.
- **12 用心发现世界:** 宋佳 cooks with Mum (盐, 勺子). 周明 and 宋佳 have a 误会 that they resolve by 商量. 唐芳 thinks about how to 教育 豆豆. Passages: noticing things (仔细); saving (节约).
- **13 喝着茶看京剧:** 爷爷 takes 周明 and 宋佳 to 京剧. 宋佳 讨论s an idea at work. A 餐厅 and leftovers in a 纸袋. Passages: opera 演员 and 观众; traditions in the 互联网 age.
- **14 保护地球母亲:** 周明 is on a 出差 trip and the hotel has 毛巾, 牙膏 and 塑料袋. 豆豆 learns about 污染 and lectures 杜海. The office cuts plastic. Passages: small things for the 地球; 垃圾.
- **15 教育孩子的艺术:** 豆豆 and 弹钢琴; his 闹钟 rings, and he won't 醒. 打针 with a 护士. 爷爷 and 奶奶 with their 孙子 in the 寒假. Passages: praise vs 批评; raising children.
- **16 生活可以更美好:** 周明 fills in a 签证 表格 for a trip. 郑伟 输s and loses his cool (冷静). A 记者 interview. Passages: putting things off; 自信 and 尊重.
- **17 人与自然:** 安娜 arrives, and 周明 and 宋佳 take her to 香山 and the 长城. 豆豆 at the zoo (老虎) on 六一儿童节. A 美人鱼 bedtime story. Passages: forests (森林) and oceans (海洋); people and nature.
- **18 科技与世界:** 爷爷 learns to 付款 by phone. 唐芳 forgets a 密码. 安娜 迷路s and calls for help. Passages: life in this 世纪; letters (信封, 邮局) vs messages. Keep away from the book's topics: children's science books, computers in schools, dreams.
- **19 生活的味道:** 周明 and 宋佳 look at a flat to 租 and meet the 房东. They make 饺子 with Mum. A 理发 gone wrong. Passages: the taste of home; sport (乒乓球, 羽毛球).
- **20 路上的风景:** A trip: the 航班 is 推迟ed, and there's the 登机牌 and the 高速公路. 周明 gives 宋佳 the 钥匙 to their new home, and the friends 干杯 and 祝贺. Passages: travel; the scenery along the way (life as a journey). This lesson closes the arc.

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
- **Known characters** (agreed 2026-12-22): once a character has appeared in *any* taught word, it counts as known on its own, and so do everyday combinations of known characters that aren't HSK words. For example, 床 is known from 起床, 信 from 相信, 美 from 美国, and 饭 from 米饭.
- **Basic words:** `BASIC_WORDS` holds everyday words the HSK 2.0 lists leave out entirely and whose characters never appear early. Today that's only 英语. Keep it tiny.
- **Grammar points:** the Chinese forms in a lesson's grammar point labels (叫作, 除此以外, 在于…) count as taught from that lesson on.
- **Doubled separable verbs:** 散散步 or 聊聊天 pass once 散步 or 聊天 is taught.
- **Segmenter splits:** `Intl.Segmenter` sometimes breaks a taught word apart (互联网 → 互 | 联 | 网). A flagged piece passes if it joins with up to two neighbouring pieces to make taught words.
- **Later words are always caught:** a token that is itself an HSK or course word taught later (要是 before L7, 不行 at HSK 5) is flagged, even if its characters are known. So is such a word split across two tokens. This check is what keeps the known-characters rule safe. There are two known segmenter artifacts it ignores: 两 | 个人, and 的 | 人才 | 知道.

**Judgment on known characters.** The checker only knows that a character has been *seen*, not which meaning was learned. Use a known character in a new meaning only when it's everyday and obvious from context and the English, like 信 = letter after 相信 = believe. Don't lean on it to smuggle in vocabulary that belongs to a later level. If a word would really be new to a learner, write around it even when the checker passes it.

Any other widening of the rules needs the user's OK.

## Workflow

1. Read the lesson entry in `data/course/hsk{L}.json`: title, theme, grammar points, `textSlots`, words.
2. Draft all texts, then run `npm run course:check -- --verbose`. Fix untaught words by rewriting, and re-run until there are 0 issues.
3. Re-read it as dialogue: would two people actually say this? Cut any line that exists only for a vocab word.
4. Show the user each lesson (Chinese and English) for review. Write in batches of 2–3 lessons.
