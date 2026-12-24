import { memo, useEffect, useRef, useState } from "react";
import { Trophy } from "lucide-react";
import type { Project, Shot } from "../data";
import { letterPull } from "../letterPull";
import { morph } from "../morph";
import { THREADS, besideHeading, braid, crossings, followLight, isWide, moveLight, railOf, sweep, type Point } from "../threads";
import { Hangings } from "./Hangings";
import { Letters } from "./Letters";
import { Lightbox } from "./Lightbox";
import { Screenshots } from "./Screenshots";
import { Stop, Threads } from "./Threads";

const SWING = 15;

/** Where one project's threads run, in px from the top left of its article. */
type Route = {
  /** Where the threads come in: the section heading, or the bottom of the project above. */
  from: Point;
  rail: number;
  /** Where the threads finish crossing the page and start down the rail. */
  land: number;
  /** One stop beside each paragraph's label. */
  stops: number[];
  end: number;
};

/** Reports a project name long enough to touch the threads. There is less room in even places, where they run further left. */
function checkName(article: HTMLElement, rail: number) {
  const right = Math.max(...Array.from(article.querySelectorAll("h3 .word"), word => word.getBoundingClientRect().right));
  if (right > rail - SWING) console.error(`Threads: the name of "${article.id}" runs into them. Move the project to an odd place or shorten its name.`);
}

function measureRoutes(section: HTMLElement): Route[] {
  const wide = isWide();
  let previousRail = 0;

  return Array.from(section.querySelectorAll<HTMLElement>(".project"), (article, i) => {
    const stops = Array.from(article.querySelectorAll<HTMLElement>(".chapter h4"), label =>
      label.offsetTop + parseFloat(getComputedStyle(label).lineHeight) / 2);
    const end = article.offsetHeight + 1; // overlaps the next project, so rounding never leaves a gap
    if (!wide) return { from: { x: 8, y: stops[0] }, rail: 8, land: stops[0], stops, end: stops.at(-1)! };

    const rail = railOf(article);
    const land = parseFloat(getComputedStyle(article).paddingTop);
    const box = article.getBoundingClientRect();
    if (import.meta.env.DEV) checkName(article, box.left + rail);

    const heading = i === 0 ? besideHeading(section) : null;
    const from = heading ? { x: heading.x - box.left, y: heading.y - box.top } : { x: previousRail, y: 0 };
    previousRail = rail;
    return { from, rail, land, stops, end };
  });
}

/** Crosses the page in one sweep, then braids down the rail and on past the large screenshots. */
function routePath({ from, rail, land, stops, end }: Route, swing: number, first: boolean) {
  const drop = land - from.y;
  const fan = Math.max(0, swing * drop * 0.2);
  const across = first
    ? ` C${from.x + (rail - from.x) * 0.6} ${from.y + fan} ${rail + swing * SWING} ${from.y + drop * 0.3} ${rail} ${land}`
    : sweep(from, { x: rail, y: land }, swing);
  const lastStop = stops.at(-1)!;
  const run = [land, ...stops.filter(y => y > land), ...crossings(lastStop, end)];
  return `M${from.x} ${from.y}${across}${braid(rail, run, swing * SWING)}`;
}

type ArticleProps = { project: Project; route?: Route; first: boolean; reached: number };

/** Kept as it is unless its own light moves, because the page passes a paragraph far more often than an article. */
const ProjectArticle = memo(function ProjectArticle({ project, route, first, reached }: ArticleProps) {
  const { slug, title, award, tag, year, summary, details, tech, url, liveUrl, downloadUrl, shots, hangings } = project;
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const everyShot: readonly Shot[] = [...shots, ...hangings];
  const active = reached - 1;
  const chapters = details.map((d, i) => (
    <div key={d.label} className="chapter" data-on={i === active || undefined}>
      <h4>{d.label}</h4>
      <p>{d.text}</p>
    </div>
  ));

  const pictureOf = (i: number) => ref.current?.querySelector<HTMLElement>(`[data-shot="${i}"]`) ?? null;
  const enlarge = (i: number) => morph(pictureOf(i), true, () => setOpen(i));
  const close = () => { if (open !== null) morph(pictureOf(open), false, () => setOpen(null)); };
  const step = (i: number) => {
    setOpen(i);
    if (i < shots.length) setShown(i); // so the page shows the same screenshot when the dialog closes
  };

  return (
    <article ref={ref} id={slug} className="project" aria-labelledby={`${slug}-title`}>
      <svg className="project-threads" aria-hidden="true">
        {route && (
          <>
            <Threads id={slug} paths={THREADS.map(t => routePath(route, t.swing, first))} />
            {first && route.from.y < route.land && <Stop {...route.from} on />}
            {route.stops.map((y, i) => <Stop key={i} x={route.rail} y={y} on={i < reached} />)}
          </>
        )}
      </svg>

      <header className="project-head">
        <h3 id={`${slug}-title`} data-reveal {...letterPull}>
          <a href={liveUrl ?? downloadUrl ?? url} target="_blank" rel="noopener noreferrer" aria-label={title}><Letters text={title} /></a>
        </h3>
        <p className="project-meta">{tag}, {year}</p>
      </header>

      <div className="project-main">
        <Screenshots project={project} index={shown} onPick={setShown} onOpen={enlarge} />
        <div className="project-text">
          <div data-reveal className="rise">
            <p className="project-summary">{summary}</p>
            {award && (
              <p className="award">
                <Trophy size={26} strokeWidth={1.75} aria-hidden="true" />
                {award}
              </p>
            )}
            <p className="project-links">
              {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer">Open the site</a>}
              {downloadUrl && <a href={downloadUrl} target="_blank" rel="noopener noreferrer">Download for Windows</a>}
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${title} code on GitHub`}>Code on GitHub</a>
            </p>
          </div>
          {chapters.slice(0, -1)}
          {/* As tall as the window, which keeps the window pinned until this paragraph has risen level with it. */}
          <div className="project-last">
            {chapters.at(-1)}
            <p className="project-tech">Built with {tech.join(", ")}</p>
          </div>
        </div>
      </div>

      <Hangings hangings={hangings} firstIndex={shots.length} onOpen={enlarge} />
      <Lightbox title={title} shots={everyShot} index={open} onStep={step} onClose={close} />
    </article>
  );
});

/** One set of threads runs through every project. Its light follows the reader and brightens the paragraph it has reached. */
export function Projects({ projects }: { projects: readonly Project[] }) {
  const ref = useRef<HTMLElement>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [reached, setReached] = useState<readonly number[]>([]);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const svgs = section.querySelectorAll<SVGSVGElement>(".project-threads");
    let now: Route[] = [];
    let tops: number[] = [];

    const measure = () => {
      now = measureRoutes(section);
      const top = section.getBoundingClientRect().top;
      tops = Array.from(section.querySelectorAll(".project"), a => a.getBoundingClientRect().top - top);
      setRoutes(now);
    };
    const paint = (y: number) => {
      now.forEach((r, i) => moveLight(svgs[i], r.from.y, y - tops[i], r.end));
      const next = now.map((r, i) => r.stops.filter(s => s <= y - tops[i] + 1).length);
      setReached(prev => (prev.length === next.length && prev.every((n, i) => n === next[i]) ? prev : next));
    };
    return followLight(section, measure, paint);
  }, []);

  return (
    <section id="projects" ref={ref} className="section section--projects">
      <h2 aria-label="Projects" data-reveal><Letters text="projects" /></h2>
      {projects.map((p, i) => <ProjectArticle key={p.slug} project={p} route={routes[i]} first={i === 0} reached={reached[i] ?? 0} />)}
    </section>
  );
}
