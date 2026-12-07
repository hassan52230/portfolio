import { useEffect, useRef, type RefObject } from 'react';
import { prefersReducedMotion } from './motion';

/**
 * Endless certificate row: drifts slowly, slows to a stop on hover/focus,
 * arrows ease one card left or right, and the strip can be dragged or swiped.
 * The strip must contain the `count` cards three times (original + two clones).
 * Returns `step(dir)` for the arrow buttons and `dragged` to suppress clicks after a drag.
 */
export function useGlideRow(
  box: RefObject<HTMLElement | null>,
  track: RefObject<HTMLElement | null>,
  strip: RefObject<HTMLElement | null>,
  count: number,
) {
  const dragged = useRef(false);
  const stepRef = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const bx = box.current, tr = track.current, st = strip.current;
    if (!bx || !tr || !st || count < 2) return;
    const speed = prefersReducedMotion() ? 0 : 26;
    let x = 0, v = 0, tgt: number | null = null, setW = 1, step = 1, hover = false, seen = false, last = 0, raf = 0;
    let d: { x0: number; s: number } | null = null;

    const measure = () => {
      const c = st.children as HTMLCollectionOf<HTMLElement>;
      setW = c[count].offsetLeft - c[0].offsetLeft;
      step = c[1].offsetLeft - c[0].offsetLeft;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    measure();

    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      if (d) {
        /* finger or mouse is moving the strip */
      } else if (tgt !== null) {
        x += (tgt - x) * (1 - Math.exp(-dt * 7));
        if (Math.abs(tgt - x) < 0.3) { x = tgt; tgt = null; }
      } else {
        v += ((hover ? 0 : speed) - v) * (1 - Math.exp(-dt * 3));
        x += v * dt;
      }
      if (x >= setW) { x -= setW; if (tgt !== null) tgt -= setW; }
      if (x < 0) { x += setW; if (tgt !== null) tgt += setW; }
      st.style.transform = `translate3d(${-x}px,0,0)`;
      if (seen) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver((es) => {
      const was = seen;
      seen = es[0].isIntersecting;
      if (seen && !was) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(bx);

    stepRef.current = (dir) => { const from = tgt ?? x; tgt = Math.round(from / step + dir) * step; v = 0; };

    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') hover = true; };
    const leave = () => { hover = false; };
    const fin = () => { hover = true; };
    const down = (e: PointerEvent) => { d = { x0: e.clientX, s: x }; dragged.current = false; tgt = null; v = 0; };
    const move = (e: PointerEvent) => {
      if (!d) return;
      const dx = e.clientX - d.x0;
      if (Math.abs(dx) > 6 && !dragged.current) { dragged.current = true; tr.setPointerCapture(e.pointerId); }
      if (dragged.current) x = d.s - dx;
    };
    const up = () => {
      if (!d) return;
      d = null;
      if (dragged.current) { tgt = Math.round(x / step) * step; setTimeout(() => { dragged.current = false; }, 0); }
    };
    bx.addEventListener('pointerenter', enter);
    bx.addEventListener('pointerleave', leave);
    bx.addEventListener('focusin', fin);
    bx.addEventListener('focusout', leave);
    tr.addEventListener('pointerdown', down);
    tr.addEventListener('pointermove', move);
    tr.addEventListener('pointerup', up);
    tr.addEventListener('pointercancel', up);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      bx.removeEventListener('pointerenter', enter);
      bx.removeEventListener('pointerleave', leave);
      bx.removeEventListener('focusin', fin);
      bx.removeEventListener('focusout', leave);
      tr.removeEventListener('pointerdown', down);
      tr.removeEventListener('pointermove', move);
      tr.removeEventListener('pointerup', up);
      tr.removeEventListener('pointercancel', up);
    };
  }, [box, track, strip, count]);

  return { step: (d: number) => stepRef.current(d), dragged };
}
