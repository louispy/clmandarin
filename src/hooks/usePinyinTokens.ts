import { useEffect, useState } from 'react';
import { sentenceToTokens, type PinyinToken } from '../utils/text';

// Per-character pinyin for a list of sentences. pinyin-pro loads lazily, so the
// tokens arrive asynchronously; until then the entry is undefined.
export function usePinyinTokens(sentences: string[]): (PinyinToken[] | undefined)[] {
  const [tokens, setTokens] = useState<{ for: string[]; value: PinyinToken[][] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all(sentences.map(sentenceToTokens))
      .then((value) => {
        if (!cancelled) setTokens({ for: sentences, value });
      })
      .catch(() => {
        if (!cancelled) setTokens(null);
      });
    return () => {
      cancelled = true;
    };
  }, [sentences]);

  return tokens?.for === sentences ? tokens.value : [];
}
