import { useEffect, useState, type RefObject } from 'react';

// Which lesson (by `data-lesson` on its <article>) sits under the sticky bars,
// and whether the page is scrolled far enough to offer "back to top".
export function useLessonScrollSpy(container: RefObject<HTMLElement | null>, offset: number, deps: unknown) {
  const [current, setCurrent] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 400);
      const articles = container.current?.querySelectorAll<HTMLElement>('article[data-lesson]') ?? [];
      let found: number | null = null;
      for (const a of articles) {
        if (a.getBoundingClientRect().top - offset > 48) break;
        found = Number(a.dataset.lesson);
      }
      setCurrent(found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [container, offset, deps]);

  return { current, scrolled };
}
