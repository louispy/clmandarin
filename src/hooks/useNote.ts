import { useCallback, useEffect, useRef, useState } from 'react';
import { noteRepo } from '../data/notes';

const SAVE_DELAY = 500;

/**
 * One note, loaded from and saved to IndexedDB as the user types.
 * `body` is null until the note has loaded. An emptied note is deleted.
 */
export function useNote(id: string) {
  const [body, setBody] = useState<string | null>(null);
  const [saved, setSaved] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    noteRepo.get(id).then((n) => !cancelled && setBody(n?.body ?? ''));
    // Write any unsaved edit when the owner unmounts or the id changes.
    return () => {
      cancelled = true;
      window.clearTimeout(timer.current);
      if (pending.current != null) void noteRepo.save(id, pending.current);
      pending.current = null;
      setBody(null);
      setSaved(true);
    };
  }, [id]);

  const change = useCallback(
    (value: string) => {
      setBody(value);
      setSaved(false);
      pending.current = value;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(async () => {
        await noteRepo.save(id, value);
        if (pending.current === value) {
          pending.current = null;
          setSaved(true);
        }
      }, SAVE_DELAY);
    },
    [id]
  );

  const remove = useCallback(async () => {
    window.clearTimeout(timer.current);
    pending.current = null;
    setBody('');
    setSaved(true);
    await noteRepo.save(id, '');
  }, [id]);

  return { body, saved, change, remove };
}
