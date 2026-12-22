import { useEffect, useRef, useState } from 'react';
import { lessonNoteId, noteRepo } from '../../data/notes';

const SAVE_DELAY = 500;

// "My notes" at the end of a lesson: free text, saved locally as you type.
export function LessonNotes({ level, lesson }: { level: number; lesson: number }) {
  const id = lessonNoteId(level, lesson);
  const [body, setBody] = useState<string | null>(null); // null until loaded
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let cancelled = false;
    noteRepo.get(id).then((n) => !cancelled && setBody(n?.body ?? ''));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Write any unsaved edit when the lesson unmounts (level change, tab switch).
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      if (pending.current != null) void noteRepo.save(id, pending.current);
    },
    [id]
  );

  // Grow with the text instead of scrolling inside a small box.
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [body, open]);

  if (body == null) return null;

  const change = (value: string) => {
    setBody(value);
    setSaved(false);
    pending.current = value;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      await noteRepo.save(id, value);
      pending.current = null;
      setSaved(true);
    }, SAVE_DELAY);
  };

  if (!open && !body) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-fit rounded-lg px-2.5 py-1.5 text-xs font-bold text-cn-muted transition-colors hover:bg-cn-gold/10 hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream"
      >
        + Add a note
      </button>
    );
  }

  return (
    <section className="rounded-2xl border border-cn-gold/30 bg-cn-gold/5 px-4 py-3 dark:border-cn-gold/20 dark:bg-cn-gold/10">
      <div className="mb-1.5 flex items-baseline justify-between">
        <p className="text-[11px] font-black uppercase tracking-wider text-cn-gold-dark dark:text-cn-gold-light">My notes</p>
        <span className="text-[11px] text-cn-muted dark:text-cn-muted-dark">{saved ? 'Saved' : 'Saving…'}</span>
      </div>
      <textarea
        ref={areaRef}
        value={body}
        autoFocus={open && !body}
        onChange={(e) => change(e.target.value)}
        onBlur={() => !body && setOpen(false)}
        rows={2}
        placeholder="Words to remember, grammar, anything…"
        className="w-full resize-none overflow-hidden bg-transparent text-base leading-relaxed text-cn-ink outline-none placeholder:text-cn-muted/60 dark:text-cn-cream dark:placeholder:text-cn-muted-dark/60"
      />
    </section>
  );
}
