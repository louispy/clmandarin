import { DECK_DEFS, MY_WORDS_DECK_ID } from './decks';
import type { QuizConfig, QuizDirection } from './quiz';

// Links that open the app at a given place: `?go=<path>`.
//
//   lessons/hsk4          HSK 4 lessons
//   lessons/hsk4/3        HSK 4, lesson 3
//   lessons/hsk4/3/2      HSK 4, lesson 3, text 2
//   quiz/hsk4             Quiz with the HSK 4 deck chosen
//   quiz/hsk4,hsk5        …with several decks
//   quiz/hsk4/en-hanzi.hard.20      …with direction, difficulty and count
//   quiz/w:hsk4-012,hsk4-c01/hard   a quiz on exactly these words
//   words/hsk4-012,hsk4-c01         a shared set of words
//   cards/hsk4            the HSK 4 deck
//   home | texts          those screens
//
// A query parameter rather than a path because GitHub Pages only serves real
// files: /clmandarin/lessons/… would 404 before the app loads.

export const DEEP_LINK_PARAM = 'go';

export type DeepLink =
  | { tab: 'home' }
  | { tab: 'texts' }
  | { tab: 'lessons'; level: number; lesson?: number; slot?: number }
  | { tab: 'quiz'; deckIds: string[]; wordIds?: string[]; config?: QuizLinkConfig }
  | { tab: 'words'; wordIds: string[] }
  | { tab: 'cards'; deckId: string };

/** The quiz settings a link can carry. Timing stays the recipient's own. */
export type QuizLinkConfig = Partial<Pick<QuizConfig, 'direction' | 'difficulty' | 'count'>>;

const LEVEL_RE = /^hsk([1-6])$/;
// Built-in words only ("hsk4-012", "hsk4-c01"): every device has them, so a
// link needs no server. Custom words live on one device and can't be linked.
const WORD_ID_RE = /^hsk[1-6]-c?\d+$/;
export const MAX_LINK_WORDS = 100;
const WORDS_PREFIX = 'w:';
const DIRECTIONS: QuizDirection[] = ['hanzi-en', 'en-hanzi', 'hanzi-pinyin', 'pinyin-hanzi', 'audio-hanzi'];

export const isLinkableWordId = (id: string) => WORD_ID_RE.test(id);

function parseWordIds(part: string | undefined): string[] {
  const ids = (part ?? '').split(/[,+ ]/).filter(isLinkableWordId);
  return [...new Set(ids)].slice(0, MAX_LINK_WORDS);
}

/** "en-hanzi.hard.20", in any order; unknown pieces are ignored. */
function parseQuizConfig(part: string | undefined): QuizLinkConfig | undefined {
  if (!part) return undefined;
  const out: QuizLinkConfig = {};
  for (const piece of part.split('.')) {
    if ((DIRECTIONS as string[]).includes(piece)) out.direction = piece as QuizDirection;
    else if (piece === 'hard' || piece === 'normal') out.difficulty = piece;
    else if (/^\d{1,3}$/.test(piece) && Number(piece) >= 4) out.count = Number(piece);
  }
  return Object.keys(out).length ? out : undefined;
}

/** "hsk4" → "__hsk4__", "mywords" → "__mywords__". */
function deckIdFor(part: string): string | null {
  if (part === 'mywords') return MY_WORDS_DECK_ID;
  const id = `__${part}__`;
  return DECK_DEFS.some((d) => d.id === id) ? id : null;
}

const positiveInt = (s: string | undefined) => {
  if (!s || !/^\d+$/.test(s)) return undefined;
  const n = Number(s);
  return n > 0 ? n : undefined;
};

/** Anything unknown or malformed gives null, and the app opens as usual. */
export function parseDeepLink(raw: string | null): DeepLink | null {
  if (!raw) return null;
  const [tab, ...rest] = raw.toLowerCase().split('/').filter(Boolean);
  switch (tab) {
    case 'home':
    case 'texts':
      return { tab };
    case 'lessons': {
      const m = rest[0]?.match(LEVEL_RE);
      if (!m) return null;
      const lesson = positiveInt(rest[1]);
      return { tab, level: Number(m[1]), lesson, slot: lesson ? positiveInt(rest[2]) : undefined };
    }
    case 'quiz': {
      const config = parseQuizConfig(rest[1]);
      if (rest[0]?.startsWith(WORDS_PREFIX)) {
        const wordIds = parseWordIds(rest[0].slice(WORDS_PREFIX.length));
        return wordIds.length ? { tab, deckIds: [], wordIds, config } : null;
      }
      const deckIds = (rest[0] ?? '').split(/[,+ ]/).map(deckIdFor).filter((id): id is string => !!id);
      return deckIds.length ? { tab, deckIds, config } : null;
    }
    case 'words': {
      const wordIds = parseWordIds(rest[0]);
      return wordIds.length ? { tab, wordIds } : null;
    }
    case 'cards': {
      const deckId = rest[0] ? deckIdFor(rest[0]) : null;
      return deckId ? { tab, deckId } : null;
    }
    default:
      return null;
  }
}

/** Path for a set of words, or null when none of them can go in a link. */
export function wordsLinkPath(ids: string[]): string | null {
  const ok = [...new Set(ids.filter(isLinkableWordId))].slice(0, MAX_LINK_WORDS);
  return ok.length ? `words/${ok.join(',')}` : null;
}

/**
 * Path for a quiz on built-in decks ("__hsk4__") or on exact words. Null when
 * the words can't all go in a link: custom words, or more than the limit.
 */
export function quizLinkPath(
  source: { deckIds: string[] } | { wordIds: string[] },
  config: QuizLinkConfig
): string | null {
  let what: string;
  if ('deckIds' in source) {
    what = source.deckIds.map((id) => id.replace(/^__|__$/g, '')).join(',');
  } else {
    if (source.wordIds.length > MAX_LINK_WORDS || !source.wordIds.every(isLinkableWordId)) return null;
    what = WORDS_PREFIX + source.wordIds.join(',');
  }
  if (!what || what === WORDS_PREFIX) return null;
  const settings = [config.direction, config.difficulty, config.count].filter((v) => v != null).join('.');
  return `quiz/${what}${settings ? `/${settings}` : ''}`;
}

/** Full shareable URL for an in-app path such as "lessons/hsk4/3/2". */
export function deepLinkUrl(path: string): string {
  // Built by hand: URLSearchParams would encode the slashes as %2F.
  return `${window.location.origin}${import.meta.env.BASE_URL}?${DEEP_LINK_PARAM}=${path}`;
}
