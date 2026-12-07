import { useEffect, useRef, useState } from 'react';
import { c360 } from '../data';
import { prefersReducedMotion } from '../hooks/motion';
import { useLang } from '../i18n/LangContext';
import { useLightbox } from './Lightbox';

const n = c360.length;
const mod = (p: number) => ((p % n) + n) % n;

/** 3D ring of Customer 360 screenshots. Auto-advances while visible, pauses on hover. */
export function C360Carousel() {
  const { lang } = useLang();
  const open = useLightbox();
  const [pos, setPos] = useState(0);
  const [radius, setRadius] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const state = useRef({ hover: false, seen: false });
  const [tick, setTick] = useState(0); // restarts the auto timer after user input
  const cur = mod(pos);

  const go = (d: number) => { setPos((p) => p + d); setTick((t) => t + 1); };

  useEffect(() => {
    const el = box.current, f = first.current;
    if (!el || !f) return;
    const layout = () => setRadius(Math.round(f.offsetWidth / 2 / Math.tan(Math.PI / n)) + 40);
    const ro = new ResizeObserver(layout);
    ro.observe(el);
    layout();
    const io = new IntersectionObserver((es) => { state.current.seen = es[0].isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => {
      const lbOpen = (document.getElementById('lb') as HTMLDialogElement | null)?.open;
      if (!state.current.hover && state.current.seen && !lbOpen) setPos((p) => p + 1);
    }, 3800);
    return () => clearInterval(id);
  }, [tick]);

  const sx = useRef<number | null>(null);

  return (
    <div
      className="c360" tabIndex={-1} ref={box}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
      onPointerEnter={() => { state.current.hover = true; }}
      onPointerLeave={() => { state.current.hover = false; }}
    >
      <div
        className="stage"
        onPointerDown={(e) => { sx.current = e.clientX; }}
        onPointerUp={(e) => {
          if (sx.current !== null && Math.abs(e.clientX - sx.current) > 40) go(e.clientX < sx.current ? 1 : -1);
          sx.current = null;
        }}
      >
        <div className="ring" style={{ transform: `translateZ(${-radius}px) rotateY(${(-pos * 360) / n}deg)` }}>
          {c360.map((c, k) => (
            <button
              key={c.src} ref={k === 0 ? first : undefined} type="button"
              className={`slide${k === cur ? ' on' : ''}`} tabIndex={k === cur ? 0 : -1} aria-label={c.cap[lang]}
              style={{ transform: `rotateY(${(k * 360) / n}deg) translateZ(${radius}px)` }}
              onClick={() => {
                if (k === cur) { open(c.src, c.cap); setTick((t) => t + 1); return; }
                let d = (k - cur + n) % n;
                if (d > n / 2) d -= n;
                go(d);
              }}
            >
              <img src={c.src} alt={c.cap[lang]} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <div className="cctl">
        <button type="button" className="cbtn" aria-label="Previous screen" onClick={() => go(-1)}>←</button>
        <p className="ccap" aria-live="polite">{c360[cur].cap[lang]}</p>
        <span className="cnum">{cur + 1} / {n}</span>
        <button type="button" className="cbtn" aria-label="Next screen" onClick={() => go(1)}>→</button>
      </div>
    </div>
  );
}
