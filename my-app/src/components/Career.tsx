import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Experience } from "../data";
import { letterPull } from "../letterPull";
import { THREADS, braid, followReader, moveLight } from "../threads";
import { Letters } from "./Letters";
import { Stop, Threads } from "./Threads";

const WIDE = "(min-width: 1024px)"; // keep in step with portfolio.css

type Shape = { width: number; start: number; stops: number[] };

/** Text with its **marked** phrases brighter than the rest. */
function Marked({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** Jobs along the threads that come down from the projects. The light switches each job on. */
export function Career({ jobs }: { jobs: readonly Experience[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [shape, setShape] = useState<Shape>({ width: 0, start: 0, stops: [] });
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    const svg = svgRef.current;
    if (!list || !svg) return;
    let start = 0;
    let stops: number[] = [];

    const paint = (y: number) => {
      moveLight(svg, start, y, stops.at(-1) ?? 0);
      setReached(stops.filter(s => s <= y + 1).length);
    };
    const measure = () => {
      const wide = window.matchMedia(WIDE).matches;
      // Each stop sits beside the first line of its job: the role, or the dates where those come first.
      stops = Array.from(list.querySelectorAll("article"), job => {
        const line = job.querySelector(wide ? "h3" : ".job-period")!;
        return job.offsetTop + parseFloat(getComputedStyle(line).lineHeight) / 2;
      });
      // The last project's rail is directly above this one, so the threads carry on from where the projects end.
      const above = document.getElementById("projects");
      start = above && wide
        ? above.getBoundingClientRect().bottom - list.getBoundingClientRect().top
        : stops[0] ?? 0;
      setShape({ width: svg.clientWidth, start, stops });
      return { start, end: stops.at(-1) ?? 0 };
    };
    return followReader(list, measure, paint);
  }, []);

  const { width, start, stops } = shape;
  const x = width / 2;
  const line = start < (stops[0] ?? 0) ? [start, ...stops] : stops;

  return (
    <div ref={listRef} className="career">
      <svg ref={svgRef} className="career-threads" height={(stops.at(-1) ?? 0) + 30} aria-hidden="true">
        <Threads id="career" paths={THREADS.map(t => (line.length ? `M${x} ${line[0]}${braid(x, line, t.swing * width * 0.24)}` : ""))} />
        {stops.map((y, i) => <Stop key={i} x={x} y={y} on={i < reached} />)}
      </svg>

      {jobs.map((job, i) => (
        <article key={`${job.role}-${job.period}`} data-on={i < reached || undefined}>
          <div data-reveal className="job-when rise">
            <p className="job-period">{job.period}</p>
            <p className="job-org">{job.org}</p>
            <p className="job-place">{job.location}</p>
          </div>
          <div>
            <h3 aria-label={job.role} data-reveal {...letterPull}><Letters text={job.role} /></h3>
            <ul className="bullets" data-reveal>
              {job.bullets.map((b, j) => <li key={b} style={{ "--i": j } as CSSProperties}><Marked text={b} /></li>)}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
