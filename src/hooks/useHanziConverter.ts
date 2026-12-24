import { createContext, useContext, useEffect, useState } from 'react';
import { loadTraditionalConverter, type HanziConverter } from '../utils/traditional';
import type { Script } from './useScript';

const asIs: HanziConverter = (text) => text;

// Turns stored hanzi into the script the user picked, for display only. Look-ups,
// pinyin and saved data always use the original text.
export const HanziConverterContext = createContext<HanziConverter>(asIs);

export function useDisplayText(): HanziConverter {
  return useContext(HanziConverterContext);
}

// The context's value. Text stays as written until the converter has loaded,
// and if it can't load (offline before its first download).
export function useHanziConverter(script: Script): HanziConverter {
  const [converter, setConverter] = useState<HanziConverter | null>(null);

  useEffect(() => {
    if (script !== 'tw' || converter) return;
    let cancelled = false;
    loadTraditionalConverter()
      .then((c) => {
        if (!cancelled) setConverter(() => c);
      })
      .catch((err) => console.warn('Could not load the traditional converter', err));
    return () => {
      cancelled = true;
    };
  }, [script, converter]);

  return script === 'tw' && converter ? converter : asIs;
}
