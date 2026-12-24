import type { ReactNode } from "react";
import "@fontsource/young-serif/latin-400.css";
import "@fontsource-variable/hanken-grotesk";
import "./styles/portfolio.css";
import { email, experience, navSections, projects, type SectionId } from "./data";
import { useActiveSection, usePausedOffscreen, useReveal, useSectionInAddress } from "./hooks";
import { letterPull } from "./letterPull";
import { Letters } from "./components/Letters";
import { CourseGraph } from "./components/CourseGraph";
import { Career } from "./components/Career";
import { Contact } from "./components/Contact";
import { Education } from "./components/Education";
import { ProfileLinks } from "./components/ProfileLinks";
import { Skills } from "./components/Skills";
import { Projects } from "./components/Projects";

const sectionIds = navSections.map(s => s.id);

function Nav() {
  const active = useActiveSection(sectionIds);
  return (
    <nav className="nav" aria-label="Main">
      <a href="#top" className="nav-name" aria-label="Shawn Evans, back to top">shawn evans</a>
      <div className="nav-links">
        {navSections.map(s => (
          <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}>{s.label.toLowerCase()}</a>
        ))}
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <header className="hero">
      <h1 aria-label="Shawn Evans" data-reveal {...letterPull}><Letters text="shawn evans" /></h1>
      <p className="hero-links hero-row">
        <ProfileLinks />
        <a href={`mailto:${email}`}>Email</a>
      </p>
      <CourseGraph />
    </header>
  );
}

/** A section with its name from the menu as its heading. */
function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const { label } = navSections.find(s => s.id === id)!;
  return (
    <section id={id} className="section">
      <h2 aria-label={label} data-reveal><Letters text={label.toLowerCase()} /></h2>
      {children}
    </section>
  );
}

export default function App() {
  useReveal();
  usePausedOffscreen();
  useSectionInAddress();
  return (
    <div id="top">
      <a href="#projects" className="skip">Skip to projects</a>
      <Nav />
      <Hero />
      {/* The threads are drawn for this order. A section that is moved or added needs its own route for them. */}
      <main>
        <Section id="education"><Education /></Section>
        <Projects projects={projects} />
        <Section id="experience"><Career jobs={experience} /></Section>
        <Section id="skills"><Skills /></Section>
      </main>
      <Contact />
    </div>
  );
}
