import { Trophy } from "lucide-react";
import type { Project } from "../data";
import { Letters } from "./Letters";
import { Screenshots } from "./Screenshots";

function ProjectArticle({ project }: { project: Project }) {
  const { slug, title, award, tag, year, summary, details, tech, url, liveUrl, discordUrl, downloadUrl } = project;

  return (
    <article id={slug} className="project" aria-labelledby={`${slug}-title`}>
      <header className="project-head">
        <h3 id={`${slug}-title`} aria-label={title} data-reveal><Letters text={title} /></h3>
        <p className="project-meta">{tag}, {year}</p>
      </header>

      <div className="project-main">
        <Screenshots project={project} />
        <div data-reveal className="rise">
          {award && (
            <p className="award">
              <Trophy size={22} strokeWidth={2} aria-hidden="true" />
              {award}
            </p>
          )}
          <p className="project-summary">{summary}</p>
          <p className="project-links">
            {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">Open the site</a>}
            {discordUrl && <a href={discordUrl} target="_blank" rel="noopener noreferrer">Add to a server</a>}
            {downloadUrl && <a href={downloadUrl} target="_blank" rel="noopener noreferrer">Download for Windows</a>}
            <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${title} code on GitHub`}>Code on GitHub</a>
          </p>
          {details.map(d => (
            <div key={d.label} className="detail">
              <h4>{d.label}</h4>
              <p>{d.text}</p>
            </div>
          ))}
          <p className="project-tech">Built with {tech.join(", ")}</p>
        </div>
      </div>
    </article>
  );
}

export function Projects({ projects }: { projects: readonly Project[] }) {
  return (
    <section id="projects" className="section section--projects">
      <h2 aria-label="Projects" data-reveal><Letters text="projects" /></h2>
      {projects.map(p => <ProjectArticle key={p.slug} project={p} />)}
    </section>
  );
}
