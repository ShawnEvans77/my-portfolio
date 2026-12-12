import { useEffect, useState, type CSSProperties } from "react";
import { Trophy } from "lucide-react";
import type { Project } from "../data";
import { Letters } from "./Letters";
import { Screenshots } from "./Screenshots";
import { Window } from "./Window";

const VISIBLE_BULLETS = 3;
const FLIP_MS = 900;

/** Thumbnail that flips through the project's screenshots while the mouse is over it. */
function IndexCard({ project, order }: { project: Project; order: number }) {
  const { slug, title, blurb, frameBg, shots } = project;
  const [hovered, setHovered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex(i => (i + 1) % shots.length), FLIP_MS);
    return () => clearInterval(id);
  }, [hovered, shots.length]);

  return (
    <li data-reveal style={{ "--order": order } as CSSProperties}>
      <a
        href={`#${slug}`}
        className="index-link"
        onPointerEnter={e => { if (e.pointerType === "mouse") { setLoaded(true); setHovered(true); } }}
        onPointerLeave={() => { setHovered(false); setIndex(0); }}
      >
        <Window>
          <span className="index-thumb" style={{ background: frameBg }}>
            {/* The other screenshots only download once the card is hovered. */}
            {(loaded ? shots : shots.slice(0, 1)).map((s, i) => (
              <img key={s.src} src={s.src} alt="" decoding="async" data-shown={i === index || undefined} />
            ))}
          </span>
        </Window>
        <span className="index-title">{title}</span>
        <span className="index-blurb">{blurb}</span>
      </a>
    </li>
  );
}

function ProjectIndex({ projects }: { projects: readonly Project[] }) {
  return (
    <ul className="index">
      {projects.map((p, i) => <IndexCard key={p.slug} project={p} order={i} />)}
    </ul>
  );
}

function ProjectArticle({ project }: { project: Project }) {
  const { slug, title, award, tag, year, summary, bullets, tech, url, liveUrl, discordUrl } = project;
  const more = bullets.slice(VISIBLE_BULLETS);

  return (
    <article id={slug} className="project" aria-labelledby={`${slug}-title`}>
      <header className="project-head">
        <div>
          <h3 id={`${slug}-title`} aria-label={title} data-reveal><Letters text={title} /></h3>
          <p className="project-meta">{tag}, {year}</p>
          {award && (
            <p className="award">
              <Trophy size={22} strokeWidth={2} aria-hidden="true" />
              {award}
            </p>
          )}
        </div>
        <div data-reveal className="rise">
          <p className="project-summary">{summary}</p>
          <p className="project-links">
            {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">Open the site</a>}
            {discordUrl && <a href={discordUrl} target="_blank" rel="noopener noreferrer">Add to a server</a>}
            <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${title} code on GitHub`}>Code on GitHub</a>
          </p>
        </div>
      </header>

      <div className="project-main">
        <Screenshots project={project} />
        <div data-reveal className="rise">
          <ul className="bullets">
            {bullets.slice(0, VISIBLE_BULLETS).map(b => <li key={b}>{b}</li>)}
          </ul>
          {more.length > 0 && (
            <details className="more">
              <summary>{more.length} more highlight{more.length === 1 ? "" : "s"}</summary>
              <ul className="bullets">
                {more.map(b => <li key={b}>{b}</li>)}
              </ul>
            </details>
          )}
          <p className="project-tech">Built with {tech.join(", ")}</p>
        </div>
      </div>
    </article>
  );
}

export function Projects({ projects }: { projects: readonly Project[] }) {
  return (
    <section id="projects" className="section section--projects">
      <h2 aria-label="Projects" data-reveal><Letters text="Projects" /></h2>
      <ProjectIndex projects={projects} />
      {projects.map(p => <ProjectArticle key={p.slug} project={p} />)}
    </section>
  );
}
