import { DECK_DEFS, MY_WORDS_DECK_ID } from './decks';

// Links that open the app at a given place: `?go=<path>`.
//
//   lessons/hsk4          HSK 4 lessons
//   lessons/hsk4/3        HSK 4, lesson 3
//   lessons/hsk4/3/2      HSK 4, lesson 3, text 2
//   quiz/hsk4             Quiz with the HSK 4 deck chosen
//   quiz/hsk4,hsk5        …with several decks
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
  | { tab: 'quiz'; deckIds: string[] }
  | { tab: 'cards'; deckId: string };

const LEVEL_RE = /^hsk([1-6])$/;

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
      const deckIds = (rest[0] ?? '').split(/[,+ ]/).map(deckIdFor).filter((id): id is string => !!id);
      return deckIds.length ? { tab, deckIds } : null;
    }
    case 'cards': {
      const deckId = rest[0] ? deckIdFor(rest[0]) : null;
      return deckId ? { tab, deckId } : null;
    }
    default:
      return null;
  }
}

/** Full shareable URL for an in-app path such as "lessons/hsk4/3/2". */
export function deepLinkUrl(path: string): string {
  // Built by hand: URLSearchParams would encode the slashes as %2F.
  return `${window.location.origin}${import.meta.env.BASE_URL}?${DEEP_LINK_PARAM}=${path}`;
}
