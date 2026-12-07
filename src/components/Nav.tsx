import { navItems, RESUME_URL } from '../data';
import { Html, LangSwitch } from '../i18n/LangContext';

const Mark = ({ children }: { children: React.ReactNode }) => (
  <a className="mark" href="#top">
    <img src="img/portrait.jpg" alt="" />
    <span>Hassan Ghaffar{children}</span>
  </a>
);

/** Fixed left rail on wide screens. */
export function Rail({ active }: { active: string }) {
  return (
    <aside className="rail">
      <Mark><Html as="small" k="r.sub" /></Mark>
      <LangSwitch />
      <nav id="nav">
        {navItems.map((n) => (
          <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'on' : undefined}>
            <Html k={n.k} />
          </a>
        ))}
      </nav>
      <div className="status">
        <div><span className="dot" /><Html k="s.open" /></div>
        <Html as="div" k="s.based" />
        <a className="btn" href={RESUME_URL}><Html k="s.cv" /></a>
      </div>
    </aside>
  );
}

/** Top bar on narrow screens. */
export function TopBar() {
  return (
    <header className="top">
      <Mark>{null}</Mark>
      <nav>
        {navItems.map((n) => n.top && (
          <a key={n.id} href={`#${n.id}`}><Html k={n.top} /></a>
        ))}
      </nav>
      <LangSwitch />
    </header>
  );
}
