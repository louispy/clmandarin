import { useState } from 'react';
import type { VocabWord } from '../../types';
import { useLookupActions } from './lookupContext';

const FAVORITES_ID = '__favorites__';

// Inline "save to a flashcard list" panel for one popup entry. `resolveWord`
// returns the VocabWord to save, creating a custom word first for entries that
// only exist in CC-CEDICT.
export function SaveWordMenu({
  wordId,
  resolveWord,
}: {
  wordId?: string;
  resolveWord: () => Promise<VocabWord>;
}) {
  const actions = useLookupActions();
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  if (!actions) return null;

  const save = async (listId: string | null, listName: string) => {
    const word = await resolveWord();
    if (listId) actions.onAddToList(listId, word.id);
    else await actions.onCreateListAndAdd(listName, word.id);
    setStatus(`Added to ${listName}`);
    setOpen(false);
    setNewName('');
  };

  const inList = (listId: string) => !!wordId && !!actions.lists.find((l) => l.id === listId)?.wordIds.includes(wordId);

  return (
    <div className="mt-1.5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-lg bg-cn-gold/10 px-2 py-1 text-xs font-bold text-cn-gold-dark transition-colors hover:bg-cn-gold/20 dark:bg-cn-gold/15 dark:text-cn-gold-light"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
          <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
        </svg>
        Add to flashcards
      </button>
      {status && !open && <span className="ml-2 text-xs text-cn-muted dark:text-cn-muted-dark">{status} ✓</span>}
      {open && (
        <div className="mt-1.5 flex flex-col rounded-xl border border-cn-border p-1 dark:border-cn-border-dark">
          {actions.lists.map((list) => {
            const has = inList(list.id);
            return (
              <button
                key={list.id}
                disabled={has}
                onClick={() => save(list.id, list.id === FAVORITES_ID ? 'Favorites' : list.name)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-cn-ink transition-colors hover:bg-cn-gold/10 disabled:opacity-50 dark:text-cn-cream"
              >
                <span className="truncate">{list.id === FAVORITES_ID ? '★ Favorites' : list.name}</span>
                <span className="ml-auto text-xs text-cn-muted dark:text-cn-muted-dark">{has ? 'added' : list.wordIds.length}</span>
              </button>
            );
          })}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newName.trim()) save(null, newName.trim());
            }}
            className="flex gap-1 px-1 py-1"
          >
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New list name…"
              className="min-w-0 flex-1 rounded-lg border border-cn-border bg-transparent px-2 py-1 text-sm text-cn-ink outline-none focus:border-cn-red dark:border-cn-border-dark dark:text-cn-cream"
            />
            <button
              type="submit"
              disabled={!newName.trim()}
              className="rounded-lg bg-cn-red px-2.5 py-1 text-xs font-bold text-white disabled:opacity-40"
            >
              Create
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
