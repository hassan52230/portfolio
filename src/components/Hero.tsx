import { Html } from '../i18n/LangContext';

export function Hero() {
  return (
    <section className="hero" id="top" data-shape="0">
      <div>
        <Html as="span" className="label rv" k="h.label" />
        <Html as="h1" className="serif rv" k="h.h1" />
        <Html as="p" className="lead rv" k="h.lead" />
        <div className="ctas rv">
          <a className="btn gold" href="#work"><Html k="h.cta1" /></a>
          <a className="btn" href="#contact"><Html k="h.cta2" /></a>
        </div>
      </div>
      <div className="hero-foot rv">
        <div className="stats">
          <Html as="div" k="h.s1" />
          <Html as="div" k="h.s3" />
        </div>
      </div>
    </section>
  );
}
