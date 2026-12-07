import { useEffect, useRef, useState } from 'react';

/**
 * Tracks the section in the middle of the viewport.
 * Returns its id (for nav highlighting) and a ref holding its data-shape index (read every frame by the 3D scene).
 */
export function useActiveSection() {
  const [active, setActive] = useState('top');
  const shape = useRef(0);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        shape.current = Number(el.dataset.shape ?? 0);
        setActive(el.id);
      }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('section[data-shape]').forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);
  return { active, shape };
}
