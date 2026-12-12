import { useEffect, useState } from "react";
import "@fontsource/young-serif/latin-400.css";
import "@fontsource-variable/hanken-grotesk";
import "./styles/portfolio.css";
import { email, experience, navSections, profileLinks, projects, skills } from "./data";
import { useActiveSection, useReveal } from "./hooks";
import { letterPull } from "./letterPull";
import { Letters } from "./components/Letters";
import { CourseGraph } from "./components/CourseGraph";
import { Career } from "./components/Career";
import { Education } from "./components/Education";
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

function ProfileLinks() {
  return profileLinks.map(l => (
    <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
  ));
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

function ExperienceSection() {
  return (
    <section id="experience" className="section">
      <h2 aria-label="Experience" data-reveal><Letters text="experience" /></h2>
      <Career jobs={experience} />
    </section>
  );
}

function EducationSection() {
  return (
    <section id="education" className="section">
      <h2 aria-label="Education" data-reveal><Letters text="education" /></h2>
      <Education />
    </section>
  );
}

function SkillsSection() {
  return (
    <section id="skills" className="section">
      <h2 aria-label="Skills" data-reveal><Letters text="skills" /></h2>
      <dl>
        {skills.map(group => (
          <div key={group.label} className="row" data-reveal>
            <dt>{group.label}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <footer id="contact" className="contact">
      <h2 aria-label="Let’s work together" data-reveal {...letterPull}><Letters text="let’s work together" /></h2>
      <div className="contact-email">
        <a href={`mailto:${email}`}>{email}</a>
        <button type="button" onClick={copy}>
          <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
        </button>
      </div>
      <div className="contact-bottom">
        <span>Shawn Anthony Evans, 2026</span>
        <p className="hero-links"><ProfileLinks /></p>
      </div>
    </footer>
  );
}

export default function App() {
  useReveal();
  return (
    <div id="top">
      <Nav />
      <Hero />
      <main>
        <Projects projects={projects} />
        <ExperienceSection />
        <EducationSection />
        <SkillsSection />
      </main>
      <Contact />
    </div>
  );
}
