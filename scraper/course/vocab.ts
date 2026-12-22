import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface MbWord {
  id: string;
  hskLevel: number;
  number: number;
  hanzi: string;
  pinyin: string;
  english: string;
}

// Part-of-speech notes MandarinBean puts in parentheses, e.g. "过（动词）".
const POS_NOTES = new Set(['动', '动词', '名词', '量词', '副词', '助动词', '叹词']);

/**
 * Every written form a vocab entry stands for, longest first:
 * - "这 (这儿)"        → 这儿, 这        (alternate written in full)
 * - "勺（子）"          → 勺子, 勺        (optional suffix)
 * - "过（动词）"        → 过              (part-of-speech note dropped)
 * - "虽然……但是……"    → 虽然, 但是      (paired pattern: each half)
 * - "精诚所至，金石为开" → the phrase, and each clause
 */
export function hanziForms(hanzi: string): string[] {
  const s = hanzi.replace(/\s+/g, '').replace(/\(/g, '（').replace(/\)/g, '）');
  const forms = new Set<string>();

  const paren = s.match(/^([^（]+)（([^）]+)）$/);
  if (paren) {
    const [, base, extra] = paren;
    forms.add(base);
    if (extra.startsWith(base)) forms.add(extra);
    else if (!POS_NOTES.has(extra)) forms.add(base + extra);
  } else if (s.includes('…')) {
    for (const part of s.split(/…+/)) if (part) forms.add(part);
  } else {
    forms.add(s);
    if (/[，,]/.test(s)) for (const part of s.split(/[，,]/)) if (part) forms.add(part);
  }
  return [...forms].sort((a, b) => b.length - a.length);
}

// True for paired patterns like 虽然……但是…… whose halves are separate words.
export function isPattern(hanzi: string): boolean {
  return hanzi.includes('…');
}

export function loadMbWords(root: string): MbWord[] {
  return JSON.parse(readFileSync(join(root, 'public', 'data', 'hsk-all.json'), 'utf8')) as MbWord[];
}
