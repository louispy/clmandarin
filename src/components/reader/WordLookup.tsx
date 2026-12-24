import { useEffect, useMemo, useRef, useState } from 'react';
import { entriesForShown, type LookupResult } from '../../utils/dictionary';
import { speak } from '../../utils/speech';
import { hanziToPinyin } from '../../utils/pinyin';
import { useDisplayText } from '../../hooks/useHanziConverter';
import { useBackButton } from '../../hooks/useBackButton';
import { NoAudioModal } from '../NoAudioModal';
import { LookupEntries } from './LookupEntries';

// Bottom sheet for a tapped word. Tapping another character swaps its content;
// tapping anywhere else, Escape or Back closes it.
export function WordLookup({
  result: found,
  loading,
  error,
  onClose,
  onDrill,
}: {
  result: LookupResult | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onDrill: (offset: number) => void;
}) {
  const show = useDisplayText();
  const shown = found ? show(found.text).slice(found.start, found.end) : '';
  const result = useMemo(() => found && entriesForShown(found, shown), [found, shown]);
  useBackButton(onClose);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [noAudio, setNoAudio] = useState(false);
  const [namePinyin, setNamePinyin] = useState<{ for: string; value: string } | null>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (sheetRef.current?.contains(el) || el.closest('[data-i]')) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const hanzi = result?.hanzi ?? '';
  useEffect(() => {
    if (!result?.isName) return;
    hanziToPinyin(result.hanzi).then((value) => setNamePinyin({ for: result.hanzi, value }));
  }, [result]);

  const pinyin =
    result?.isName
      ? namePinyin?.for === hanzi ? namePinyin.value : ''
      : result?.vocab[0]?.pinyin ?? result?.cedict[0]?.pinyin ?? '';

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-label="Word lookup"
      className="fixed inset-x-0 bottom-0 z-[60] mx-auto max-h-[55vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-b-0 border-cn-border bg-cn-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl dark:border-cn-border-dark dark:bg-cn-surface-dark"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-3xl font-bold text-cn-ink dark:text-cn-cream">{shown || '…'}</p>
          {pinyin && <p className="font-pinyin text-base text-cn-red dark:text-cn-red-light">{pinyin}</p>}
        </div>
        {hanzi && (
          <button
            onClick={async () => setNoAudio(!(await speak(hanzi)))}
            className="rounded-lg p-2 text-cn-muted transition-colors hover:text-cn-red dark:text-cn-muted-dark dark:hover:text-cn-red-light"
            title="Listen"
            aria-label="Listen"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M10.5 3.75a.75.75 0 0 0-1.264-.546L5.203 7H2.667a.75.75 0 0 0-.7.48A6.985 6.985 0 0 0 1.5 10c0 .887.165 1.737.468 2.52.111.29.39.48.7.48h2.535l4.033 3.796a.75.75 0 0 0 1.264-.546V3.75ZM16.45 5.05a.75.75 0 0 0-1.06 1.061 5.5 5.5 0 0 1 0 7.778.75.75 0 0 0 1.06 1.06 7 7 0 0 0 0-9.899Z" />
              <path d="M14.329 7.172a.75.75 0 0 0-1.061 1.06 2.5 2.5 0 0 1 0 3.536.75.75 0 0 0 1.06 1.06 4 4 0 0 0 0-5.656Z" />
            </svg>
          </button>
        )}
        <button
          onClick={onClose}
          className="rounded-lg p-2 text-cn-muted hover:text-cn-ink dark:text-cn-muted-dark dark:hover:text-cn-cream"
          aria-label="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>
      </div>

      {loading && !result && (
        <p className="py-3 text-sm text-cn-muted dark:text-cn-muted-dark">Loading dictionary…</p>
      )}
      {error && <p className="py-3 text-sm text-cn-red dark:text-cn-red-light">{error}</p>}
      {result && <LookupEntries result={result} onDrill={onDrill} />}

      {noAudio && <NoAudioModal onClose={() => setNoAudio(false)} />}
    </div>
  );
}
