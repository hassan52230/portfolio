import { RESUME_URL } from '../data';
import { Html } from '../i18n/LangContext';

export function Contact() {
  return (
    <section className="contact" id="contact" data-shape="4">
      <Html as="span" className="label rv" k="ct.label" />
      <Html as="h2" className="serif rv" k="ct.h" />
      <div className="links rv">
        <a className="btn gold" href="mailto:hassanghaffar52230@gmail.com"><Html k="ct.mail" /></a>
        <a className="btn" href="https://www.linkedin.com/in/hassan-ghaffar-6598a2b5/">LinkedIn ↗</a>
        <a className="btn" href="https://github.com/hassan52230">GitHub ↗</a>
        <a className="btn" href="https://www.instagram.com/hassan.shelbywalk/">Instagram ↗</a>
        <a className="btn" href={RESUME_URL}><Html k="s.cv" /></a>
      </div>
      <p className="mail rv">hassanghaffar52230@gmail.com · <a href="tel:+4915567885748">+49 1556 7885748</a></p>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <span>© 2026 Hassan Ghaffar</span>
      <Html k="s.based" />
    </footer>
  );
}
