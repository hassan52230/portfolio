import { useEffect, useRef, type RefObject } from 'react';
import { prefersReducedMotion } from '../hooks/motion';

/** Full-screen WebGL point cloud behind the page, plus the first-visit "Hallo!" bubble. */
export function Background({ shape }: { shape: RefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hallo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cleanup: (() => void) | undefined, cancelled = false;
    // Three.js is loaded in its own chunk so the page text appears before the 3D scene is ready.
    import('../scene/headScene')
      .then(({ mountHeadScene }) => {
        if (cancelled || !canvas.current || !hallo.current) return;
        cleanup = mountHeadScene({ canvas: canvas.current, hallo: hallo.current, target: shape, reduce: prefersReducedMotion() });
      })
      .catch(() => document.body.classList.add('nogl')); // no WebGL: CSS shows a soft gradient instead
    return () => { cancelled = true; cleanup?.(); };
  }, [shape]);
  return (
    <>
      <canvas id="gl" ref={canvas} aria-hidden="true" />
      <div id="hallo" ref={hallo} aria-hidden="true"><span>Hallo!</span></div>
      <div className="vignette" />
    </>
  );
}
