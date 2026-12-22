import type { PinyinToken } from '../../utils/text';

// One sentence of hanzi with optional pinyin above it. With hanzi hidden the
// pinyin stands on its own. Every Chinese character is tappable: `onTap` gets
// its offset in the sentence, and `highlight` marks the looked-up word.
export function RubyLine({
  text,
  tokens,
  showHanzi,
  showPinyin,
  highlight,
  onTap,
  className = '',
  ...rest
}: {
  text: string;
  tokens: PinyinToken[] | undefined;
  showHanzi: boolean;
  showPinyin: boolean;
  highlight?: [number, number] | null;
  onTap?: (index: number) => void;
  className?: string;
  'data-anchor'?: boolean;
}) {
  if (!showHanzi && !showPinyin) return null;

  // Until pinyin is ready, render the plain characters.
  const items = tokens ?? [...text].map((char) => ({ char, pinyin: '', isHanzi: /\p{Script=Han}/u.test(char) }));
  const offsets: number[] = [];
  items.reduce((at, tok) => (offsets.push(at), at + tok.char.length), 0);
  const pinyinOnly = !showHanzi;

  return (
    <p
      {...rest}
      onClick={(e) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
        if (el && onTap) onTap(Number(el.dataset.i));
      }}
      className={`${
        pinyinOnly
          ? 'font-pinyin text-lg leading-relaxed'
          : showPinyin
            ? 'text-xl leading-[2.7] sm:text-2xl'
            : 'text-xl leading-relaxed sm:text-2xl'
      } text-cn-ink max-sm:text-justify dark:text-cn-cream ${className}`}
    >
      {items.map((tok, j) => {
        const i = offsets[j];
        if (!tok.isHanzi) return <span key={j}>{tok.char}</span>;
        const lit = highlight && i >= highlight[0] && i < highlight[1];
        const tap = `${onTap ? 'cursor-pointer' : ''} rounded-sm ${lit ? 'bg-cn-gold/30 dark:bg-cn-gold/25' : ''}`;
        if (pinyinOnly) {
          return (
            <span key={j} data-i={i} className={`${tap} mr-1 inline-block text-cn-red dark:text-cn-red-light`}>
              {tok.pinyin || tok.char}
            </span>
          );
        }
        if (showPinyin) {
          return (
            <ruby key={j} data-i={i} className={`${tap} mx-px`}>
              {tok.char}
              <rt className="font-pinyin text-[0.6em] text-cn-red dark:text-cn-red-light">{tok.pinyin}</rt>
            </ruby>
          );
        }
        return (
          <span key={j} data-i={i} className={tap}>
            {tok.char}
          </span>
        );
      })}
    </p>
  );
}
