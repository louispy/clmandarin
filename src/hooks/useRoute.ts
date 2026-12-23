import { useState, useCallback } from 'react';
import type { QuizLinkConfig } from '../utils/deeplink';

// Top-level destinations. A discriminated union rather than a bare string so
// later phases can hang params off a tab (a built-in deck level, a quiz phase)
// without every caller having to change shape.
export type Route =
  | { tab: 'home' }
  // Browse has no tab of its own — it is reached from Home's search box and
  // "Browse all words" tile, and the header treats it as a child of Home.
  | { tab: 'browse' }
  | { tab: 'cards'; deckId?: string }
  // From a ?go=quiz/… link: decks (or exact words) and settings to start with,
  // in place of the remembered ones.
  | { tab: 'quiz'; deckIds?: string[]; wordIds?: string[]; config?: QuizLinkConfig }
  // A shared set of words from a ?go=words/… link. No tab of its own.
  | { tab: 'words'; wordIds: string[] }
  // Texts has no tab either — it is reached from Home's tile. The feature is
  // unchanged, and outstanding ?text= share links keep working.
  | { tab: 'texts' }
  // level/lesson/slot: where a ?go=lessons/… link points.
  | { tab: 'lessons'; level?: number; lesson?: number; slot?: number };

export type Tab = Route['tab'];

export function useRoute(initial: Route | (() => Route) = { tab: 'home' }) {
  const [route, setRoute] = useState<Route>(initial);

  // Every tab reuses the same scroll container, so the previous view's scroll
  // position leaks through. Force the top after the new view mounts.
  const navigate = useCallback((next: Route) => {
    setRoute(next);
    requestAnimationFrame(() => window.scrollTo(0, 0));
  }, []);

  return { route, navigate };
}
