import { useEffect, useState } from 'react';

// Live height of an element (or the first match of a selector), for stacking
// sticky bars. Pass the element from a callback ref so late mounts are seen.
export function useElementHeight(target: HTMLElement | null | string): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el); // fires once right away with the current size
    return () => ro.disconnect();
  }, [target]);
  return height;
}
