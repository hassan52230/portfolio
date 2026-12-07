import { aiProjects, work } from '../data';
import { Html, useLang } from '../i18n/LangContext';
import { C360Carousel } from './C360Carousel';

export function Projects() {
  const { lang } = useLang();
  return (
    <section id="work" data-shape="1">
      <Html as="span" className="label rv" k="w.label" />
      <Html as="h2" className="serif rv" k="w.h" />
      <div className="rows" id="rows">
        {work.map((w, i) => (
          <article key={w.title.en} className={`row rv${i ? '' : ' feat'}`}>
            <div className="who">{w.who[lang]}</div>
            <h3>{w.title[lang]}</h3>
            <div><p>{w.text[lang]}</p><span className="chip">{w.fact[lang]}</span></div>
            {i === 0 && <C360Carousel />}
          </article>
        ))}
      </div>
    </section>
  );
}

export function AiProjects() {
  const { lang } = useLang();
  return (
    <section id="ai" data-shape="2">
      <Html as="span" className="label rv" k="ai.label" />
      <Html as="h2" className="serif rv" k="ai.h" />
      <Html as="p" className="lead rv" k="ai.lead" />
      <div className="grid" id="aigrid">
        {aiProjects.map((w) => (
          <article key={w.title.en} className="card rv">
            <div className="who">{w.who[lang]}</div>
            <h3>{w.title[lang]}</h3>
            <p>{w.text[lang]}</p>
            <div className="fact">{w.fact[lang]}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
