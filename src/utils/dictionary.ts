import { db } from '../db';
import type { VocabWord } from '../types';

// Tap-to-look-up: find the word under a tapped character and its meanings.
// Meanings come from the app's own vocab first (HSK lists, course extras, the
// user's custom words and edits), then CC-CEDICT, which is fetched on first use
// and kept by the service worker.

export interface CedictEntry {
  hanzi: string;
  traditional?: string;
  pinyin: string;
  english: string;
}

export interface LookupResult {
  text: string; // the tapped string, for converting the word in context
  start: number; // range of the word within the tapped string
  end: number;
  hanzi: string;
  vocab: VocabWord[];
  cedict: CedictEntry[];
  isName: boolean;
  // CC-CEDICT couldn't be loaded (offline before its first download).
  cedictMissing: boolean;
}

const MAX_WORD = 8;
const HAN = /\p{Script=Han}/u;

let vocabIndex: Promise<Map<string, VocabWord[]>> | null = null;
let cedictIndex: Promise<Map<string, CedictEntry[]>> | null = null;

function addTo<T>(map: Map<string, T[]>, key: string, value: T) {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

function loadVocabIndex() {
  if (!vocabIndex) {
    vocabIndex = db.vocab.toArray().then((words) => {
      const map = new Map<string, VocabWord[]>();
      for (const w of words) {
        addTo(map, w.hanzi, w);
        if (w.traditional && w.traditional !== w.hanzi) addTo(map, w.traditional, w);
      }
      for (const list of map.values()) list.sort((a, b) => (a.hskLevel || 9) - (b.hskLevel || 9));
      return map;
    });
    vocabIndex.catch(() => (vocabIndex = null));
  }
  return vocabIndex;
}

// Call after the vocab table changes (custom word added, meaning edited).
export function invalidateVocabIndex() {
  vocabIndex = null;
}

function loadCedict() {
  if (!cedictIndex) {
    cedictIndex = fetch(`${import.meta.env.BASE_URL}data/cedict.txt`)
      .then((res) => {
        if (!res.ok) throw new Error(`Dictionary download failed (${res.status})`);
        return res.text();
      })
      .then((text) => {
        const map = new Map<string, CedictEntry[]>();
        for (const line of text.split('\n')) {
          if (!line || line.startsWith('#')) continue;
          const [hanzi, trad, pinyin, english] = line.split('\t');
          const entry: CedictEntry = { hanzi, pinyin, english, ...(trad ? { traditional: trad } : {}) };
          addTo(map, hanzi, entry);
          if (trad) addTo(map, trad, entry);
        }
        return map;
      });
    cedictIndex.catch(() => (cedictIndex = null));
  }
  return cedictIndex;
}

let segmenter: Intl.Segmenter | null | undefined;
function wordSegments(text: string): { start: number; end: number }[] | null {
  if (segmenter === undefined) {
    segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  }
  if (!segmenter) return null;
  return [...segmenter.segment(text)].map((s) => ({ start: s.index, end: s.index + s.segment.length }));
}

// `text` is the whole sentence and `index` the tapped UTF-16 offset in it.
// `names` are people/place names to recognise as whole words; `span` forces the
// word to be exactly that many characters from `index` (drilling into a word).
export async function lookupAt(
  text: string,
  index: number,
  { names = [], span }: { names?: string[]; span?: number } = {}
): Promise<LookupResult | null> {
  if (!HAN.test(text[index] ?? '')) return null;
  const [vocab, loaded] = await Promise.all([loadVocabIndex(), loadCedict().catch(() => null)]);
  const cedict = loaded ?? new Map<string, CedictEntry[]>();
  const known = (w: string) => vocab.has(w) || cedict.has(w);
  const result = (start: number, end: number, isName = false): LookupResult => {
    const hanzi = text.slice(start, end);
    return { text, start, end, hanzi, vocab: vocab.get(hanzi) ?? [], cedict: cedict.get(hanzi) ?? [], isName, cedictMissing: !loaded };
  };

  if (span) return result(index, Math.min(text.length, index + span));

  for (const name of names) {
    for (let at = text.indexOf(name); at !== -1; at = text.indexOf(name, at + 1)) {
      if (index >= at && index < at + name.length) return result(at, at + name.length, true);
    }
  }

  // Prefer the segmenter's word if the dictionaries know it; it splits a
  // sentence more sensibly than greedy matching (研究|生命, not 研究生|命).
  const seg = wordSegments(text)?.find((s) => index >= s.start && index < s.end);
  if (seg && seg.end - seg.start > 1 && known(text.slice(seg.start, seg.end))) return result(seg.start, seg.end);

  // Otherwise the longest dictionary word starting at the tapped character,
  // falling back to the character itself.
  for (let len = Math.min(MAX_WORD, text.length - index); len > 1; len--) {
    if (known(text.slice(index, index + len))) return result(index, index + len);
  }
  return result(index, index + 1);
}

// One simplified form can stand for several traditional words (发 is 發 or 髮).
// When the word is shown in traditional, keep only the entries for that form;
// if none match (a variant the dictionary writes differently), keep them all.
export function entriesForShown(result: LookupResult, shown: string): LookupResult {
  if (shown === result.hanzi) return result;
  const cedict = result.cedict.filter((e) => e.traditional === shown);
  if (cedict.length === 0) return result;
  return { ...result, cedict, vocab: result.vocab.filter((w) => !w.traditional || w.traditional === shown) };
}

// Warm the dictionaries (e.g. when a reader opens) without blocking anything.
export function preloadVocabIndex() {
  void loadVocabIndex();
}

// The VocabWord to save for a CC-CEDICT entry: an existing custom word with the
// same hanzi and pinyin, or a new one created by `create`.
export async function customWordFor(
  entry: CedictEntry,
  create: (input: { hanzi: string; pinyin: string; english: string; hskLevel: number }) => Promise<VocabWord>
): Promise<VocabWord> {
  const pinyin = entry.pinyin.replace(/\s+/g, '');
  const existing = await db.vocab
    .where('hanzi')
    .equals(entry.hanzi)
    .filter((w) => w.source === 'custom' && w.pinyin === pinyin)
    .first();
  if (existing) return existing;
  const word = await create({
    hanzi: entry.hanzi,
    pinyin,
    english: entry.english.split(' / ').slice(0, 3).join('; '),
    hskLevel: 0,
  });
  invalidateVocabIndex();
  return word;
}
