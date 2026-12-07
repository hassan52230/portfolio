import { useRef } from 'react';
import { learningCerts, msCerts, type Cert } from '../data';
import { useGlideRow } from '../hooks/useGlideRow';
import { Html, useLang } from '../i18n/LangContext';
import { useLightbox } from './Lightbox';

function CertCard({ c, clone, dragged }: { c: Cert; clone: boolean; dragged: React.RefObject<boolean> }) {
  const open = useLightbox();
  const { lang } = useLang();
  const tab = clone ? -1 : undefined;
  if (c.kind === 'course') {
    return (
      <div className="cert course" aria-hidden={clone || undefined}>
        <div className="ph"><i>✓</i>LinkedIn Learning</div>
        <div className="cmeta"><b>{c.title}</b><small>LinkedIn Learning</small></div>
      </div>
    );
  }
  if (c.kind === 'progress') {
    return (
      <div className="cert soon" aria-hidden={clone || undefined}>
        <Html as="div" className="ph" k="c.prog" />
        <div className="cmeta"><b>{c.title}</b><small>{c.org}</small></div>
      </div>
    );
  }
  return (
    <div className="cert" aria-hidden={clone || undefined}>
      <button
        className="thumb" type="button" tabIndex={tab} aria-label={c.cap[lang]}
        onClick={() => { if (!dragged.current) open(c.src, c.cap); }}
      >
        <img src={c.src} alt={c.alt} loading="lazy" style={c.top ? { objectPosition: 'center top' } : undefined} />
      </button>
      <div className="cmeta">
        <b>{c.title}</b><small>{c.org}</small>
        <a className="open" href={c.src} target="_blank" rel="noopener" tabIndex={tab}><Html k="c.open" /></a>
      </div>
    </div>
  );
}

function CertRow({ id, title, certs }: { id: string; title: string; certs: Cert[] }) {
  const box = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null);
  const { step, dragged } = useGlideRow(box, track, strip, certs.length);
  const copies = certs.length < 2 ? [0] : [0, 1, 2];
  return (
    <div className={`cshow rv${certs.length < 2 ? ' one' : ''}`} id={id} ref={box}>
      <div className="chead">
        <h3>{title}</h3>
        <button type="button" className="cbtn" aria-label="Previous" onClick={() => step(-1)}>←</button>
        <button type="button" className="cbtn" aria-label="Next" onClick={() => step(1)}>→</button>
      </div>
      <div className="ctrack" ref={track}>
        <div className="cstrip" ref={strip}>
          {copies.flatMap((copy) =>
            certs.map((c, i) => <CertCard key={`${copy}-${i}`} c={c} clone={copy > 0} dragged={dragged} />),
          )}
        </div>
      </div>
    </div>
  );
}

export function Certificates() {
  return (
    <section id="certs" data-shape="1">
      <Html as="span" className="label rv" k="c.label" />
      <Html as="h2" className="serif rv" k="c.h" />
      <Html as="p" className="lead rv" k="c.lead" />
      <CertRow id="ms" title="Microsoft" certs={msCerts} />
      <CertRow id="ll" title="LinkedIn Learning · IELTS" certs={learningCerts} />
    </section>
  );
}
