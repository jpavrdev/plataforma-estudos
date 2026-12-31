import { useCallback, useLayoutEffect, useRef, type RefCallback } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

// FLIP for the task cards that change column. A card that moves is unmounted
// from one column and mounted in another, so the hook keys elements by task
// id: the board snapshots every card on screen right before the move and the
// layout effect after the DOM update inverts each card onto its old spot and
// plays it back before paint. Web Animations keep inline styles clean, so the
// press (:active transform) still works once the move is over. Reduced motion
// swaps the slide for a short fade.
const FALLBACK_MS = 360;
const FALLBACK_EASING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
const FADE_MS = 100;

type Spot = { left: number; top: number };

function token(el: HTMLElement, name: string, fallback: string): string {
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  return value || fallback;
}

export function useFlip() {
  const nodes = useRef(new Map<string, HTMLElement>());
  const setters = useRef(new Map<string, RefCallback<HTMLElement>>());
  const before = useRef<Map<string, Spot> | null>(null);
  const reduced = usePrefersReducedMotion();

  // One stable callback per id: React calls it with null when the card leaves
  // a column and with the element when it enters the next one.
  const nodeRef = useCallback((id: string) => {
    let set = setters.current.get(id);
    if (!set) {
      set = (el) => {
        if (el) nodes.current.set(id, el);
        else nodes.current.delete(id);
      };
      setters.current.set(id, set);
    }
    return set;
  }, []);

  const measure = useCallback(() => {
    const spots = new Map<string, Spot>();
    for (const [id, el] of nodes.current) {
      const { left, top } = el.getBoundingClientRect();
      spots.set(id, { left, top });
    }
    before.current = spots;
  }, []);

  useLayoutEffect(() => {
    const spots = before.current;
    before.current = null;
    if (!spots) return;
    const moved: Array<{ el: HTMLElement; dx: number; dy: number }> = [];
    for (const [id, el] of nodes.current) {
      const was = spots.get(id);
      if (!was) continue;
      const { left, top } = el.getBoundingClientRect();
      const dx = was.left - left;
      const dy = was.top - top;
      if (dx || dy) moved.push({ el, dx, dy });
    }
    if (!moved.length) return;
    const ms = Number.parseFloat(token(moved[0].el, '--g-d-4', '')) || FALLBACK_MS;
    const easing = token(moved[0].el, '--g-spring', FALLBACK_EASING);
    for (const { el, dx, dy } of moved) {
      if (reduced) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease-out' });
        continue;
      }
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: ms, easing },
      );
    }
  });

  return { nodeRef, measure };
}
