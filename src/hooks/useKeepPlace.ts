import { useLayoutEffect, useRef, type RefObject } from 'react';

// Toggling pinyin or English changes every line's height. Call `hold` just
// before the change to keep the line at the top of the screen (below `offset`)
// where it was once `changed` updates. For a tall block (a passage paragraph)
// that keeps the same point inside it, not just its top edge. Falls back to the
// line's text block when the line itself is re-created (a passage switching
// between paragraph and line-by-line). Lines are marked with `data-anchor`.
export function useKeepPlace(container: RefObject<HTMLElement | null>, offset: number, changed: unknown) {
  const anchors = useRef<{ el: HTMLElement; top: number; frac: number }[] | null>(null);

  const hold = () => {
    const lines = [...(container.current?.querySelectorAll<HTMLElement>('[data-anchor]') ?? [])];
    const line = lines.find((el) => el.getBoundingClientRect().bottom > offset);
    if (!line) return;
    const block = line.closest<HTMLElement>('section, article');
    anchors.current = [line, ...(block ? [block] : [])].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, top: r.top, frac: r.height ? Math.max(0, (offset - r.top) / r.height) : 0 };
    });
  };

  useLayoutEffect(() => {
    const a = anchors.current?.find((c) => c.el.isConnected);
    anchors.current = null;
    if (!a) return;
    const r = a.el.getBoundingClientRect();
    // Where its top should be so the same fraction of it sits at the offset.
    const want = a.frac > 0 ? offset - a.frac * r.height : a.top;
    window.scrollBy({ top: r.top - want, behavior: 'instant' });
  }, [changed]); // eslint-disable-line react-hooks/exhaustive-deps -- runs once per change

  return hold;
}
