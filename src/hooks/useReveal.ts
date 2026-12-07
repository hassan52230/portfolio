import { useEffect } from 'react';

/** Fades in every `.rv` element the first time it scrolls into view. */
export function useReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          obs.unobserve(e.target);
        }
      }),
      { threshold: 0.12 },
    );
    document.querySelectorAll<HTMLElement>('.rv').forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);
}
