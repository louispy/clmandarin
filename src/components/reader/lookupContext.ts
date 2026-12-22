import { createContext, useContext } from 'react';
import type { FlashcardList, VocabWord } from '../../types';

// What the word popup needs from the app to save a word: the user's lists and
// favorites, and a way to create a custom word for dictionary-only entries.
export interface LookupActions {
  lists: FlashcardList[];
  isFavorite: (wordId: string) => boolean;
  onToggleFavorite: (wordId: string) => void;
  onAddToList: (listId: string, wordId: string) => void;
  onCreateListAndAdd: (name: string, wordId: string) => Promise<void>;
  onAddCustomWord: (input: { hanzi: string; pinyin: string; english: string; hskLevel: number }) => Promise<VocabWord>;
}

export const LookupActionsContext = createContext<LookupActions | null>(null);

export function useLookupActions(): LookupActions | null {
  return useContext(LookupActionsContext);
}
