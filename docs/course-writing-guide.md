# Course writing guide

How to write the lesson texts in `data/course/texts/` (and later the grammar examples and exercises). HSK 4 lesson 1 (`hsk4-lesson01.json`) is the reference for tone. These rules were agreed 2026-12-22 and extended to all levels on 2026-12-23.

## Ground rules

- **Original writing only.** Each lesson follows the book's *structure*: its theme, its new words, its grammar points and its number and kind of texts (`data/course/hsk{L}.json`). The book's texts, plots and characters are never copied or closely paraphrased.
- **The book is the source of truth for structure.** Same lessons, same number of texts, same kind of text (dialogue or passage), same new words, including words outside the official HSK lists. See "Layout by level" below. Don't invent a different split.
- **Use every new word** of the lesson at least once across its texts, and use each of its **grammar points** naturally at least once. The book's own character names (王方, 大卫, 小丽 …) are already removed from the word lists and are never used.
- **No untaught vocab.** For HSK L, lesson N, a text may use only:
  - HSK 1 … L-1
  - HSK L lessons 1 … N
  - names
  - the interjections listed below
  - up to **2 listed extra words** per text (see below)
  
  `npm run course:check` enforces this.
- **Extra words.** When a sentence would be unnatural without an untaught word, a text may use it and list it in its `extraWords` (hanzi, pinyin, English). At most 2 per text. This is a ceiling, not a target: most texts should have none. The app shows them under the text as "Extra".
- **Coherence comes first.** Each line follows from the one before: a reply answers what was said, and a passage sentence builds on the last. No line exists only to use a word. If a word won't fit naturally, change the situation rather than force the sentence.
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

## Layout by level

From each volume's own notes, cross-checked lesson by lesson. `data/course/hsk{L}.json` has the exact `textSlots` per lesson, and the checker enforces them.

| Level | Texts per lesson | Length of one text (hanzi) |
|---|---|---|
| HSK 1 | 3 dialogues | Lessons 1–2: one exchange (4–8). Lesson 3: 10–20. Lessons 4–15: 20–45, about 4 lines |
| HSK 2 | 4 dialogues | 25–60, about 4–6 lines |
| HSK 3 | Lessons 1–10: 4 dialogues. Lessons 11–20: 3 dialogues, then 1 short passage | Dialogues 55–115, 5–8 lines; passage 85–130 |
| HSK 4 | 3 dialogues, then 2 passages | 110–300 |
| HSK 5 | 1 passage (lesson 7: 2 short passages) | 550–750, rising slightly through the book |
| HSK 6 | 1 passage (lesson 31: an interview, written as a dialogue) | Lessons 1–10: 650–900. 11–20: 750–900. 21–30: 850–1,100. 31–40: 1,100–1,450 |

- Aim for the book's length. A text may run up to about half as long again when that's what it takes to use every word naturally. Don't go shorter.
- The book labels HSK 1–2 speakers A and B. We use our cast's names instead.
- A dialogue has exactly 2 speakers.
- At HSK 5–6 a lesson is one long passage carrying 35–75 new words. Plan the passage around the words first: group them by theme, give each group a paragraph, then write. Dense is fine; a list of unrelated sentences is not.

## The cast across levels

The levels follow the same people over about eight years. Keep the timeline straight:

| Level | When | What's going on |
|---|---|---|
| HSK 1 | University, first year | 宋佳 and 许文 are classmates. 杰克, a new American student, is learning Chinese with 陈老师. 唐芳 and 杜海 are at home with 豆豆, who is about 3. |
| HSK 2 | University, final year | Classes, exams, sport, part-time work, birthdays, and the run-up to graduation. 周明 and 郑伟 appear in their own scenes (flatmates, first jobs). They never meet 宋佳. |
| HSK 3 | First jobs | 宋佳 works in Beijing. 许文 takes a job in the south, and the two drift out of touch. 周明 joins the company where 唐芳 works. 郑伟 is his flatmate. 杰克 comes back to Beijing to work and plays football with 郑伟. The last lesson ends with 郑伟 dragging 周明 to 杰克's birthday party, and 宋佳 getting ready for the same party. They don't meet on the page. |
| HSK 4 | Three months later | 周明 and 宋佳 are together ("一个朋友过生日，她也去了"). See the HSK 4 plan. |
| HSK 5 | The year after | They've moved into the new flat. Passages may be told by one of the cast, or have no cast at all. |
| HSK 6 | Some years on | Parenthood, ageing grandparents, careers. Mostly essays, reportage and stories without the cast. |

Hard rules:
- **周明 and 宋佳 do not meet, talk or hear of each other before HSK 4.**
- **宋佳 and 许文 lose touch after graduation** (HSK 3) and only catch up again in HSK 4 lesson 2. 许文 is not yet 郑伟's girlfriend in HSK 3; they may meet late in the level.
- 安娜 does not appear before HSK 4 lesson 17.
- 豆豆 is about 3 in HSK 1, 5 in HSK 3 and 6 in HSK 4.

Extra cast for the early levels: 杰克 (American student, cheerful, a bit lazy, his mum loves cooking Chinese food), 陈老师 (his Chinese teacher, dry sense of humour, has a small daughter 乐乐). Unnamed roles: 店员, 服务员, 医生, 司机, 王小姐, 张先生.

Added while writing HSK 3 and 5:
- 方晴: 宋佳's colleague and friend at her first job (HSK 3).
- 天天: 豆豆's older cousin, in primary school (HSK 3 lesson 10).
- 周明's 爸爸 phones in HSK 3 lesson 8. 宋佳 moves flat in lesson 1; her upstairs neighbour sings at 6 a.m. (lesson 17). 周明's office is on the 12th floor.
- 杜海 is an engineer (HSK 5 lesson 13). 朵朵 is the neighbours' small daughter. 罗阿姨 runs the shop under 周明 and 宋佳's flat (HSK 5 lesson 29). 郑伟's 叔叔 quit his job to sail the "彩虹号" (HSK 5 lesson 3).
- 豆豆 is about 7 in HSK 5.

## HSK 3 story plan

One line per lesson. Bend it to fit the words.

- **1 周末你有什么打算:** 郑伟 wants a weekend of 游戏; 周明 has work to finish. 宋佳 is about to 搬 to a new flat and ropes a friend in. A trip south: 地图 and 面包.
- **2 他什么时候回来:** 周明's first week at the company: 经理, 秘书, 办公室, which 楼. 唐芳 shows him round. 腿疼 after the stairs; someone took the wrong 伞.
- **3 桌子上放着很多饮料:** 宋佳 shops for 裤子 and a 衬衫. 爬山 plans. A table set for visitors: 饮料 and 新鲜 fruit.
- **4 她总是笑着跟客人说话:** Old 照片 from school. A 比赛. 唐芳 buys a 蛋糕 at the 超市. A new colleague who is always smiling.
- **5 我最近越来越胖了:** 郑伟 is getting fat. 周明 has a cold and a fever. 唐芳 on the 季节 and what to wear.
- **6 怎么突然找不到了:** Lost 眼镜. 锻炼 in the 公园 to 音乐. Someone explains something until it's 清楚.
- **7 我跟她都认识五年了:** Colleagues at the 银行. A wedding invitation. 郑伟 is 迟到 again. What people are 感兴趣 in.
- **8 你去哪儿我就去哪儿:** Stuck in the 电梯. 豆豆 and the 熊猫 at the zoo. How the city has changed.
- **9 她的汉语说得跟中国人一样好:** 杰克 is back in Beijing, and his 中文 has got much better. A 班 he wants to 参加. Parents who 担心.
- **10 数学比历史难多了:** 豆豆's cousin and school subjects. 周明 buys a 旧 bike. 宋佳 and the 中介: a flat with a good 环境.
- **11 别忘了把空调关了:** 图书馆 and a borrowed 词典. After the 会议: lights and 空调. Beer and 筷子 with 郑伟. Passage: a habit.
- **12 把重要的东西放在我这儿吧:** Off to the airport: 行李箱, 护照, the 司机. 豆豆 learns to 画. Passage: a small thing that made someone 生气.
- **13 我是走回来的:** 周明's 爷爷 and 奶奶 visit with a 礼物. Walking home. Passage: the grandparents' 生活.
- **14 你把水果拿过来:** Cleaning the flat before guests. 月亮 and a windy night. Passage: an evening with 叔叔 and 阿姨.
- **15 其他都没什么问题:** 杰克's 中文 水平. 许文 writes from the south about work. Passage: a 节日 on the 街道.
- **16 我现在累得下了班就想睡觉:** 周明 is worn out. 豆豆 won't 刷牙. Passage: life in a big 城市.
- **17 谁都有办法看好你的“病”:** 郑伟 wants to 请假. The 邻居 and their 爱好. Passage: a 决定.
- **18 我相信他们会同意的:** 宋佳 has an idea at work. 豆豆's questions about 动物. Passage: a 国家 or animal with an odd 特点.
- **19 你没看出来吗:** A haircut nobody notices. A trip on the 黄河 by 船. Passage: a face you remember.
- **20 我被他影响了:** 周明's 照相机. A good 成绩. 郑伟 drags 周明 to 杰克's birthday party; 宋佳 gets ready for it too. Passage: what a real friend is. The level ends there.

## HSK 5 and HSK 6

- Each lesson is one passage on the book's lesson topic, which its title and word list make plain. **Write from your own knowledge and ideas. Never look up, recall or imitate the book's text.**
- **Traditional tales** (子路背米, 纸上谈兵, 朝三暮四, 草船借箭, 完璧归赵, 高山流水 …) are retold from the tale as it is commonly known, in our own words and structure.
- **Real people and places** (鲁迅, 老舍, 济南 …): keep to well-known facts. Don't invent quotes or details about real people.
- **Everything else:** an essay, story or piece of reportage of our own. A cast member may be the narrator or subject when the topic is personal (parents, work, moving, food from home).
- Give each passage a point of view and a concrete centre: a person, a scene, an example. End on a thought or image, not a slogan.
- English stays natural and in register. For idioms, give the sense first.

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
- **Extra words:** the text's `extraWords`, at most 2, each with pinyin and English.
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
4. Re-read each text cold, as someone who sees only that text: who is speaking, where, what happened, and does any line come from nowhere? Rewrite what fails. No user review gate: the user asked for all levels to be written straight through (2026-12-23).
