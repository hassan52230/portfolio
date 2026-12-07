import { useEffect, useRef } from 'react';
import type { Bi } from '../data';
import { prefersReducedMotion } from '../hooks/motion';
import { Html } from '../i18n/LangContext';
import { mountTree } from '../scene/growTree';
import { useLightbox } from './Lightbox';

function Letter({ src, cap }: { src: string; cap: Bi }) {
  const open = useLightbox();
  return (
    <button className="doc" type="button" onClick={() => open(src, cap)}>
      <img src={src} alt={cap.en} />
      <Html k="e.letter" />
    </button>
  );
}

export function Experience() {
  const tl = useRef<HTMLDivElement>(null);
  useEffect(() => (tl.current ? mountTree(tl.current, prefersReducedMotion()) : undefined), []);
  return (
    <section id="experience" data-shape="3">
      <Html as="span" className="label rv" k="e.label" />
      <Html as="h2" className="serif rv" k="e.h" />
      <div className="tl" ref={tl}>
        <div className="tnode now rv"><Html as="b" k="e.now" /><Html k="e.nows" /></div>
        <article className="tnode uni rv">
          <div><b>TU Ilmenau</b><Html className="where" k="e.ilm" /></div>
          <div className="role"><strong>M.Sc. Computer &amp; Systems Engineering</strong><Html k="e.ms" /></div>
        </article>
        <article className="job rv">
          <Html as="div" className="when" k="e.sw" />
          <div>
            <div className="role"><strong>Senior Consultant, Process Automation</strong><Html k="e.sd" /></div>
            <Html as="p" k="e.sp" />
          </div>
          <Letter src="img/letter-systems.jpg" cap={{ en: 'Systems Limited experience letter', de: 'Arbeitszeugnis von Systems Limited' }} />
        </article>
        <article className="job rv">
          <Html as="div" className="when" k="e.tw" />
          <div>
            <div className="role"><strong>Senior Software Engineer</strong><Html k="e.td1" /></div>
            <div className="role"><strong>Software Engineer</strong><Html k="e.td2" /></div>
            <Html as="p" k="e.tp" />
          </div>
          <Letter src="img/letter-tenx.jpg" cap={{ en: 'TenX experience letter', de: 'Arbeitszeugnis von TenX' }} />
        </article>
        <div className="tnode root rv"><Html as="b" k="e.root" /><Html k="e.roots" /></div>
      </div>
    </section>
  );
}
