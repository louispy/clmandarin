import { useCallback, useState } from 'react';

export interface ReaderToggleState {
  hanzi: boolean;
  pinyin: boolean;
  translation: boolean;
}

export type ReaderToggleKey = keyof ReaderToggleState;

const DEFAULTS: ReaderToggleState = { hanzi: true, pinyin: false, translation: false };

function read(key?: string): ReaderToggleState {
  if (!key) return DEFAULTS;
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

// Show/hide state for a reader's Hanzi, Pinyin and Translation lines. At least
// one stays on, so the reader never goes blank. Pass `storageKey` to remember
// the choice across visits.
export function useReaderToggles(storageKey?: string) {
  const [state, setState] = useState<ReaderToggleState>(() => read(storageKey));

  const toggle = useCallback(
    (which: ReaderToggleKey) => {
      setState((prev) => {
        const next = { ...prev, [which]: !prev[which] };
        if (!next.hanzi && !next.pinyin && !next.translation) return prev;
        if (storageKey) localStorage.setItem(storageKey, JSON.stringify(next));
        return next;
      });
    },
    [storageKey]
  );

  return { toggles: state, toggle };
}
