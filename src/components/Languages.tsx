import { ieltsCap } from '../data';
import { Html } from '../i18n/LangContext';
import type { Key } from '../i18n/strings';
import { useLightbox } from './Lightbox';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function LangCard({ name, level, text, children }: { name: Key; level: string; text: Key; children?: React.ReactNode }) {
  const reached = LEVELS.indexOf(level);
  return (
    <div className="panel lang rv">
      <div className="lhead"><Html as="h3" k={name} /><b>{level}</b></div>
      <div className="cefr" aria-hidden="true">
        {LEVELS.map((l, i) => <i key={l} className={i <= reached ? 'on' : undefined}>{l}</i>)}
      </div>
      <Html as="p" k={text} />
      {children}
    </div>
  );
}

export function Languages() {
  const open = useLightbox();
  return (
    <section id="languages" data-shape="3">
      <Html as="span" className="label rv" k="l.label" />
      <Html as="h2" className="serif rv" k="l.h" />
      <div className="langs">
        <LangCard name="l.en" level="C1" text="l.enp">
          <button className="btn lcert" type="button" onClick={() => open('img/cert-ielts.jpg', ieltsCap)}>
            <Html k="l.ielts" />
          </button>
        </LangCard>
        <LangCard name="l.de" level="A2" text="l.dep" />
      </div>
    </section>
  );
}
