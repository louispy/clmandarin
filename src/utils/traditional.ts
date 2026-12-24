// Simplified → traditional for running text (vocab words carry their own
// `traditional` field). Uses the same OpenCC setting as the scraper: Taiwan
// characters, no Taiwan vocabulary swaps. The converter is ~1 MB, so it loads
// the first time traditional is shown.

export type HanziConverter = (text: string) => string;

let converterPromise: Promise<HanziConverter> | null = null;

export function loadTraditionalConverter(): Promise<HanziConverter> {
  if (!converterPromise) {
    converterPromise = import('opencc-js/cn2t').then(({ Converter }) => {
      const convert = Converter({ from: 'cn', to: 'tw' });
      const cache = new Map<string, string>();
      return (text) => {
        let out = cache.get(text);
        if (out === undefined) {
          out = convert(text);
          // Pinyin, highlights and taps are matched by offset, so a conversion
          // that changes the length can't be used.
          if (out.length !== text.length) out = text;
          cache.set(text, out);
        }
        return out;
      };
    });
    converterPromise.catch(() => (converterPromise = null));
  }
  return converterPromise;
}
