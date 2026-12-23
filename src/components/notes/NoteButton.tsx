import { useState } from 'react';
import { useNote } from '../../hooks/useNote';
import { NoteModal } from './NoteModal';

// A pencil that opens the note for one text. Filled in when a note exists.
export function NoteButton({ noteId, title, className = '' }: { noteId: string; title: string; className?: string }) {
  const note = useNote(noteId);
  const [open, setOpen] = useState(false);
  const has = !!note.body?.trim();
  const label = has ? 'Open my note on this text' : 'Add a note to this text';

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={note.body == null}
        title={label}
        aria-label={label}
        className={`flex shrink-0 items-center rounded-lg px-2 py-1.5 transition-colors ${
          has
            ? 'text-cn-gold-dark hover:bg-cn-gold/10 dark:text-cn-gold-light'
            : 'text-cn-muted hover:bg-cn-gold/10 hover:text-cn-gold-dark dark:text-cn-muted-dark dark:hover:text-cn-gold-light'
        } ${className}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill={has ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={has ? 0 : 1.2}
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M13.488 2.513a1.75 1.75 0 0 0-2.475 0L3.22 10.306a1 1 0 0 0-.26.442l-.992 3.473a.375.375 0 0 0 .462.462l3.473-.992a1 1 0 0 0 .442-.26l7.793-7.793a1.75 1.75 0 0 0 0-2.475l-.65-.65Z" />
        </svg>
      </button>
      {open && note.body != null && (
        <NoteModal
          title={title}
          body={note.body}
          saved={note.saved}
          onChange={note.change}
          onDelete={note.remove}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
