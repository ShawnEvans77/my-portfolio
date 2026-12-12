import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import "@fontsource/young-serif/latin-400.css";
import "@fontsource-variable/hanken-grotesk";
import "./styles/portfolio.css";
import { activities, bio, courses, education, email, experience, navSections, profileLinks, projects, skills } from "./data";
import { useActiveSection, useReveal } from "./hooks";
import { useTheme } from "./theme";
import { letterPull } from "./letterPull";
import { Letters } from "./components/Letters";
import { CourseGraph } from "./components/CourseGraph";
import { Projects } from "./components/Projects";

const sectionIds = navSections.map(s => s.id);

function Nav() {
  const active = useActiveSection(sectionIds);
  const { theme, toggle } = useTheme();
  const Icon = theme === "light" ? Moon : Sun;
  return (
    <nav className="nav" aria-label="Main">
      <a href="#top" className="nav-name">Shawn Evans</a>
      <div className="nav-links">
        {navSections.map(s => (
          <a key={s.id} href={`#${s.id}`} data-section={s.id} aria-current={active === s.id ? "true" : undefined}>{s.label}</a>
        ))}
      </div>
      <button
        type="button"
        className="theme-toggle"
        onClick={e => toggle(e.currentTarget)}
        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      >
        <Icon key={theme} size={20} strokeWidth={1.8} aria-hidden="true" />
      </button>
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
      <h1 aria-label="Shawn Evans" data-reveal {...letterPull}><Letters text="Shawn Evans" /></h1>
      <div className="hero-row">
        <p className="hero-bio">{bio}</p>
        <p className="hero-links">
          <ProfileLinks />
          <a href={`mailto:${email}`}>Email</a>
        </p>
      </div>
      <CourseGraph />
    </header>
  );
}

function ExperienceSection() {
  return (
    <section id="experience" className="section">
      <h2 aria-label="Experience" data-reveal><Letters text="Experience" /></h2>
      {experience.map(job => (
        <article key={`${job.role}-${job.period}`} className="row" data-reveal>
          <div>
            <h3>{job.role}</h3>
            <p className="row-org">{job.org}, {job.location}</p>
            <p className="row-period">{job.period}</p>
          </div>
          <ul className="bullets">
            {job.bullets.map(b => <li key={b}>{b}</li>)}
          </ul>
        </article>
      ))}
    </section>
  );
}

function EducationSection() {
  return (
    <section id="education" className="section">
      <h2 aria-label="Education" data-reveal><Letters text="Education" /></h2>
      <div className="row" data-reveal>
        <div>
          <h3>{education.school}</h3>
          <p className="row-org">{education.location}</p>
          <p className="row-period">{education.period}</p>
        </div>
        <dl className="facts">
          <div><dt>Degree</dt><dd>{education.degree}</dd></div>
          <div><dt>GPA</dt><dd>{education.gpa}</dd></div>
          <div><dt>Coursework</dt><dd>{courses.join(", ")}</dd></div>
          <div><dt>Activities</dt><dd>{activities.join(", ")}</dd></div>
        </dl>
      </div>
    </section>
  );
}

function SkillsSection() {
  return (
    <section id="skills" className="section">
      <h2 aria-label="Skills" data-reveal><Letters text="Skills" /></h2>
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
      <h2 aria-label="Let’s work together" data-reveal {...letterPull}><Letters text="Let’s work together" /></h2>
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
