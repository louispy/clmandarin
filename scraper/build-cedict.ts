// Build the compact CC-CEDICT file used by the tap-to-look-up popup.
//
// Source: CC-CEDICT (https://cc-cedict.org), CC BY-SA 4.0. Downloaded from
// MDBG into scraper/cache/ (gitignored). Output: public/data/cedict.txt, one
// entry per line: simplified \t traditional (empty when identical) \t marked
// pinyin \t definitions joined by " / ". The app credits CC-CEDICT in the popup.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { numberedToMarked } from '../src/utils/pinyin';

const URL = 'https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz';
const CACHE = join('scraper', 'cache', 'cedict');
const GZ = join(CACHE, 'cedict.txt.gz');
const OUT = join('public', 'data', 'cedict.txt');

if (!existsSync(GZ) || process.argv.includes('--refresh')) {
  mkdirSync(CACHE, { recursive: true });
  execFileSync('curl', ['-sSL', '-o', GZ, URL]);
}
const raw = execFileSync('gunzip', ['-c', GZ], { maxBuffer: 64 * 1024 * 1024 }).toString('utf8');

const LINE = /^(\S+) (\S+) \[([^\]]*)\] \/(.*)\/$/;
// Entries that only point at another form add noise to a learner popup.
const NOISE = /^(old variant of|archaic variant of|Japanese variant of|erroneous variant of)/;

const MAX_SENSES = 6;

let date = '';
const out: string[] = [];
for (const line of raw.split('\n')) {
  if (line.startsWith('#')) {
    const m = line.match(/^#! date=(\S+)/);
    if (m) date = m[1];
    continue;
  }
  const m = line.trim().match(LINE);
  if (!m) continue;
  const [, trad, simp, py, defsRaw] = m;
  const defs = defsRaw
    .split('/')
    .filter((d) => d && !NOISE.test(d))
    .slice(0, MAX_SENSES)
    // Cross-references "綠帽子|绿帽子[lu:4 mao4 zi5]" → "绿帽子".
    .map((d) => d.replace(/(?:[\p{Script=Han}·，]+\|)?([\p{Script=Han}·，]+)\[[^\]]*\]/gu, '$1'));
  if (defs.length === 0) continue;
  const pinyin = numberedToMarked(py.replace(/u:/g, 'v'));
  out.push([simp, trad === simp ? '' : trad, pinyin, defs.join(' / ')].join('\t'));
}

writeFileSync(OUT, `#CC-CEDICT ${date} CC BY-SA 4.0 https://cc-cedict.org\n${out.join('\n')}\n`);
console.log(`${out.length} entries → ${OUT} (${(readFileSync(OUT).length / 1e6).toFixed(1)} MB)`);
