import type { TextKind } from './types';

// Lesson structure of the HSK Standard Course (标准教程). Only facts are kept
// here: the book's lesson titles, which grammar points each lesson teaches, and
// how many texts of which kind it has. English titles are our own wording.
//
// Grammar point list cross-checked against AllSet Learning's Chinese Grammar
// Wiki reference pages for HSK Standard Course 4上 / 4下.

interface LessonMeta {
  title: string;
  titleEn: string;
  grammar: string[];
}

// Every HSK 4 lesson has 5 texts: 3 two-speaker dialogues, then 2 passages.
const HSK4_SLOTS: TextKind[] = ['dialogue', 'dialogue', 'dialogue', 'passage', 'passage'];

const HSK4: LessonMeta[] = [
  { title: '简单的爱情', titleEn: 'Simple love', grammar: ['不仅……也/还/而且……', '从来', '刚', '即使……也……', '（在）……上'] },
  { title: '真正的朋友', titleEn: 'True friends', grammar: ['正好', '差不多', '尽管', '却', '而'] },
  { title: '经理对我印象不错', titleEn: 'The manager thinks well of me', grammar: ['挺', '本来', '另外', '首先……其次……', '不管'] },
  { title: '不要太着急赚钱', titleEn: "Don't rush to make money", grammar: ['以为', '原来', '并', '按照', '甚至'] },
  { title: '只买对的，不买贵的', titleEn: "Buy what's right, not what's pricey", grammar: ['肯定', '再说', '实际', '对……来说', '尤其'] },
  { title: '一分钱一分货', titleEn: 'You get what you pay for', grammar: ['竟然', '倍', '值得', '其中', '（在）……下'] },
  { title: '最好的医生是自己', titleEn: 'You are your own best doctor', grammar: ['估计', '来不及', '离合词重叠', '要是', '既……又/也/还……'] },
  { title: '生活中不缺少美', titleEn: 'Life is full of beauty', grammar: ['使', '只要', '可不是', '因此', '往往'] },
  { title: '阳光总在风雨后', titleEn: 'Sunshine comes after the storm', grammar: ['难道', '通过', '可是', '结果', '上（趋向补语）'] },
  { title: '幸福的标准', titleEn: 'What happiness means', grammar: ['不过', '确实', '在……看来', '由于', '比如'] },
  { title: '读书好，读好书，好读书', titleEn: 'Reading is good: read good books, love to read', grammar: ['连', '否则', '无论', '然而', '同时'] },
  { title: '用心发现世界', titleEn: 'Discover the world with your heart', grammar: ['并且', '再……也……', '对于', '名量词重叠', '相反'] },
  { title: '喝着茶看京剧', titleEn: 'Tea and Beijing opera', grammar: ['大概', '偶尔', '由', '进行', '随着'] },
  { title: '保护地球母亲', titleEn: 'Protect Mother Earth', grammar: ['够', '以', '既然', '于是', '什么的'] },
  { title: '教育孩子的艺术', titleEn: 'The art of raising children', grammar: ['想起来', '弄', '千万', '来（连接两个动作）', '左右'] },
  { title: '生活可以更美好', titleEn: 'Life can be better', grammar: ['可（强调）', '恐怕', '到底', '拿……来说', '敢'] },
  { title: '人与自然', titleEn: 'People and nature', grammar: ['倒', '干', '趟', '为了……而……', '仍然'] },
  { title: '科技与世界', titleEn: 'Technology and the world', grammar: ['是否', '受不了', '接着', '除此以外', '把……叫作……'] },
  { title: '生活的味道', titleEn: 'The flavours of life', grammar: ['疑问代词任指', '上（可能补语）', '出来（趋向补语）', '总的来说', '在于'] },
  { title: '路上的风景', titleEn: 'Scenery along the way', grammar: ['V着V着', '一……就……', '究竟', '起来（趋向补语）', 'V起'] },
];

export const LESSON_META: Record<number, { meta: LessonMeta[]; slots: TextKind[] }> = {
  4: { meta: HSK4, slots: HSK4_SLOTS },
};

// Our own glosses for course words that have no MandarinBean entry.
export const EXTRA_GLOSSES: Record<string, string> = {
  事半功倍: 'twice the result with half the effort',
  会员卡: 'membership card',
  六一儿童节: "Children's Day (June 1)",
  制冷: 'to cool; refrigeration',
  勺: 'spoon; ladle',
  勺子: 'spoon',
  受: 'to receive; to suffer; to bear',
  受到: 'to receive; to be subjected to',
  安娜: 'Anna (name)',
  并: '(before a negative) not at all; and',
  怪: 'strange; to blame',
  无法: 'unable to; no way to',
  既: 'both … and …; since',
  星星: 'star',
  暖: 'warm',
  流血: 'to bleed',
  空儿: 'free time',
  纸袋: 'paper bag',
  美人鱼: 'mermaid',
  袋: 'bag; sack',
  闹钟: 'alarm clock',
  香山: 'Fragrant Hills (park in Beijing)',
};

// Cleaner pinyin for course-only words whose deck pinyin has stray spacing or
// casing. Keyed by the deck's hanzi.
export const PINYIN_FIXES: Record<string, string> = {
  会员卡: 'huìyuánkǎ',
  纸袋: 'zhǐdài',
  '袋（子）': 'dài(zi)',
  香山: 'Xiāngshān',
  六一儿童节: 'Liù-Yī Értóngjié',
};
