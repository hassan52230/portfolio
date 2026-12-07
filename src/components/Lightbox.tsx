import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import type { Bi } from '../data';
import { Html, useLang } from '../i18n/LangContext';

type Open = (src: string, cap: Bi) => void;
const LightboxContext = createContext<Open>(() => {});

export const useLightbox = () => useContext(LightboxContext);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const [item, setItem] = useState<{ src: string; cap: Bi } | null>(null);

  const open = useCallback<Open>((src, cap) => {
    setItem({ src, cap });
    const d = ref.current;
    if (!d || d.open) return;
    try {
      d.showModal();
    } catch {
      d.setAttribute('open', '');
    }
  }, []);

  const cap = item ? item.cap[lang] : '';
  return (
    <LightboxContext.Provider value={open}>
      {children}
      <dialog id="lb" ref={ref} onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <button className="x" type="button" aria-label="Close" onClick={() => ref.current?.close()}>
          <Html k="lb.x" />
        </button>
        {item && <img src={item.src} alt={cap} />}
        <p>{cap}</p>
      </dialog>
    </LightboxContext.Provider>
  );
}
