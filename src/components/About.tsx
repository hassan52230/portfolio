import { Html } from '../i18n/LangContext';

export function About() {
  return (
    <section id="about" data-shape="0">
      <Html as="span" className="label rv" k="a.label" />
      <div className="about">
        <figure className="portrait rv">
          <img src="img/portrait.jpg" alt="Portrait of Hassan Ghaffar" />
          <figcaption>Hassan Ghaffar<Html as="small" k="a.cap" /></figcaption>
        </figure>
        <div className="aboutcopy">
          <Html as="p" className="big serif rv" k="a.big" />
          <div className="panel rv">
            <Html as="p" k="a.p1" />
            <Html as="p" k="a.p2" />
            <Html as="p" k="a.p3" />
          </div>
        </div>
      </div>
    </section>
  );
}
