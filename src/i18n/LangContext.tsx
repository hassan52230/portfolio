import { createContext, createElement, useContext, useEffect, useState, type ElementType, type ReactNode } from 'react';
import { de, en, type Key, type Lang } from './strings';

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string };
const LangContext = createContext<Ctx | null>(null);

function initialLang(): Lang {
  try {
    return localStorage.getItem('lang') === 'de' ? 'de' : 'en';
  } catch {
    return 'en';
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* storage unavailable */
    }
  }, [lang]);
  const t = (k: Key) => (lang === 'de' ? de[k] : en[k]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const c = useContext(LangContext);
  if (!c) throw new Error('useLang must be used inside LangProvider');
  return c;
}

/** Picks the English or German value of a pair. */
export function usePick() {
  const { lang } = useLang();
  return <T,>(enVal: T, deVal: T) => (lang === 'de' ? deVal : enVal);
}

type HtmlProps = { k: Key; as?: ElementType; className?: string };

/** Renders a translated string that may contain inline markup from strings.ts (trusted, authored content). */
export function Html({ k, as = 'span', className }: HtmlProps) {
  const { t } = useLang();
  return createElement(as, { className, dangerouslySetInnerHTML: { __html: t(k) } });
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lsw" role="group" aria-label="Language / Sprache">
      {(['en', 'de'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
