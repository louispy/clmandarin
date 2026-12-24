import { useCallback, useEffect, useRef } from 'react';

// Shared stack of things the system back button (Android, PWA, browser) undoes,
// so the topmost overlay claims it and inner UI-dismissals (e.g. closing
// NoAudioModal while FlashcardViewer is still open) don't pop the outer layer.
//
// Each stack item has one synthetic history entry that records its depth. On
// every history move the stack is trimmed to the depth we landed on, so moves
// we make ourselves (the stack is already trimmed) change nothing.
type Closer = () => void;
const stack: Closer[] = [];
let installed = false;
let base = 0; // depth left over in history from before a reload

const currentDepth = () => ((window.history.state?.depth as number | undefined) ?? 0) - base;

function install() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  base = window.history.state?.depth ?? 0;
  window.addEventListener('popstate', () => {
    const depth = currentDepth();
    // Forward, into something already closed: step back out.
    if (depth > stack.length) return window.history.back();
    while (stack.length > Math.max(depth, 0)) stack.pop()!();
  });
}

function push(closer: Closer) {
  install();
  stack.push(closer);
  window.history.pushState({ overlay: true, depth: base + stack.length }, '');
}

// Drop closers whose UI is already gone, along with their history entries.
function drop(closers: Closer[]) {
  let n = 0;
  for (const closer of closers) {
    const idx = stack.indexOf(closer);
    if (idx === -1) continue; // the back button already removed it
    stack.splice(idx, 1);
    n++;
  }
  // Only go back if the browser is actually still on one of our entries.
  // Otherwise we'd pop a real one, kicking the user out of the app.
  if (n > 0 && window.history.state?.overlay === true) window.history.go(-n);
}

/**
 * Intercepts the system back button while the calling component is mounted:
 * `onClose` runs when the user goes back. UI-driven dismiss paths just unmount
 * the component normally; the hook drops its history entry for them.
 */
export function useBackButton(onClose: () => void) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const closer: Closer = () => onCloseRef.current();
    push(closer);
    return () => drop([closer]);
  }, []);
}

/**
 * For moving between pages inside a screen: returns a function that records a
 * step, with how to undo it when the user goes back. Steps still recorded when
 * the screen unmounts are dropped.
 */
export function useBackSteps() {
  const steps = useRef<Closer[]>([]);
  useEffect(() => {
    const mine = steps.current;
    return () => drop(mine.splice(0));
  }, []);

  return useCallback((undo: () => void) => {
    // The screen puts its own scroll position back.
    window.history.scrollRestoration = 'manual';
    steps.current.push(undo);
    push(undo);
  }, []);
}
