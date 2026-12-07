import { skills } from '../data';
import { Html, useLang } from '../i18n/LangContext';

export function Skills() {
  const { lang } = useLang();
  return (
    <section id="skills" data-shape="3">
      <Html as="span" className="label rv" k="k.label" />
      <Html as="h2" className="serif rv" k="k.h" />
      <div className="skills" id="skillgrid">
        {skills.map((s) => (
          <div key={s.title.en} className="panel rv">
            <h3>{s.title[lang]}</h3>
            <div className="chips">
              {s.tools.map(([name, icon]) => (
                <span key={name}>
                  <img src={`img/icons/${icon}.svg`} alt="" width={16} height={16} loading="lazy" />
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="two edu">
        <div className="panel rv">
          <Html as="h3" k="k.edu" />
          <div className="li">
            <div>M.Sc. Computer &amp; Systems Engineering<Html as="small" k="e.ilm2" /></div>
            <Html as="em" k="k.ma" />
          </div>
          <div className="li">
            <Html as="div" k="k.bsc" />
            <Html as="em" k="k.ba" />
          </div>
        </div>
      </div>
    </section>
  );
}
