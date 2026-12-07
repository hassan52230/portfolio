import { About } from './components/About';
import { Background } from './components/Background';
import { Certificates } from './components/Certificates';
import { Contact, Footer } from './components/Contact';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Languages } from './components/Languages';
import { LightboxProvider } from './components/Lightbox';
import { Rail, TopBar } from './components/Nav';
import { AiProjects, Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { useActiveSection } from './hooks/useActiveSection';
import { useReveal } from './hooks/useReveal';
import { LangProvider } from './i18n/LangContext';

function Page() {
  const { active, shape } = useActiveSection();
  useReveal();
  return (
    <>
      <Background shape={shape} />
      <Rail active={active} />
      <TopBar />
      <main>
        <Hero />
        <About />
        <Certificates />
        <Projects />
        <AiProjects />
        <Experience />
        <Skills />
        <Languages />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <LangProvider>
      <LightboxProvider>
        <Page />
      </LightboxProvider>
    </LangProvider>
  );
}
