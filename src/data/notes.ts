import { db } from '../db';
import type { LessonNote } from '../types';

/** The only place in the app that touches the `notes` table. */
export const noteRepo = {
  get(id: string): Promise<LessonNote | undefined> {
    return db.notes.get(id);
  },

  /** An empty note is deleted rather than stored. */
  async save(id: string, body: string): Promise<void> {
    if (body.trim()) await db.notes.put({ id, body, updatedAt: Date.now() });
    else await db.notes.delete(id);
  },
};

export const lessonNoteId = (level: number, lesson: number) => `hsk${level}:${lesson}`;
