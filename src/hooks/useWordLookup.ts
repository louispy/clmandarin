import { useCallback, useEffect, useRef, useState } from 'react';
import { lookupAt, type LookupResult } from '../utils/dictionary';

export interface LookupTarget {
  key: string;     // identifies the tapped sentence, for highlighting
  text: string;    // the sentence
  index: number;   // tapped offset within it
  names?: string[];
  span?: number;   // look up exactly this many characters (drill-down)
}

// State for the tap-to-look-up popup: which word is open, its result, and
// whether the dictionaries are still loading.
export function useWordLookup() {
  const [target, setTarget] = useState<LookupTarget | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  const open = useCallback((t: LookupTarget) => {
    setTarget(t);
    setLoading(true);
    setError(null);
  }, []);
  const close = useCallback(() => {
    seq.current++;
    setTarget(null);
    setResult(null);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!target) return;
    const mine = ++seq.current;
    lookupAt(target.text, target.index, { names: target.names, span: target.span })
      .then((r) => {
        if (seq.current !== mine) return;
        if (r) setResult(r);
        else close();
      })
      .catch((err) => {
        if (seq.current === mine) setError(err instanceof Error ? err.message : 'Lookup failed');
      })
      .finally(() => {
        if (seq.current === mine) setLoading(false);
      });
  }, [target, close]);

  // The highlighted range, only once the result matches the current tap.
  const highlightFor = useCallback(
    (key: string): [number, number] | null =>
      target && result && target.key === key && target.index >= result.start && target.index < result.end
        ? [result.start, result.end]
        : null,
    [target, result]
  );

  return { target, result, loading, error, open, close, highlightFor };
}
