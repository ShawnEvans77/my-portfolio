import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Experience } from "../data";
import { letterPull } from "../letterPull";
import { THREADS, WIDE, braid, crossings, followLight, moveLight } from "../threads";
import { Letters } from "./Letters";
import { Stop, Threads } from "./Threads";

type Shape = { width: number; start: number; stops: number[]; end: number };

/** Text with its **marked** phrases brighter than the rest. */
function Marked({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** Jobs along the threads that come down from the projects. The light switches on each job, then each of its paragraphs. */
export function Career({ jobs }: { jobs: readonly Experience[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [shape, setShape] = useState<Shape>({ width: 0, start: 0, stops: [], end: 0 });
  const [reached, setReached] = useState(0);
  const [read, setRead] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    const svg = svgRef.current;
    if (!list || !svg) return;
    let start = 0, end = 0;
    let stops: number[] = [];
    let lines: number[] = [];

    const measure = () => {
      const wide = window.matchMedia(WIDE).matches;
      // Each stop sits beside the first line of its job: the role, or the dates where those come first.
      stops = Array.from(list.querySelectorAll("article"), job => {
        const line = job.querySelector(wide ? "h3" : ".job-period")!;
        return job.offsetTop + parseFloat(getComputedStyle(line).lineHeight) / 2;
      });
      lines = Array.from(list.querySelectorAll<HTMLElement>(".bullets li"), li => li.offsetTop + 14);
      // The last project's rail is directly above this one, so the threads carry on from where the projects end.
      const above = document.getElementById("projects");
      start = above && wide
        ? above.getBoundingClientRect().bottom - list.getBoundingClientRect().top
        : stops[0] ?? 0;
      end = wide ? list.offsetHeight : stops.at(-1) ?? 0;
      setShape({ width: svg.clientWidth, start, stops, end });
    };
    const paint = (y: number) => {
      moveLight(svg, start, y, end);
      setReached(stops.filter(s => s <= y + 1).length);
      setRead(lines.filter(l => l <= y).length);
    };
    return followLight(list, measure, paint);
  }, []);

  const { width, start, stops, end } = shape;
  const x = width / 2;
  const lastStop = stops.at(-1) ?? 0;
  const line = [...(start < (stops[0] ?? 0) ? [start] : []), ...stops, ...(end > lastStop ? crossings(lastStop, end) : [])];
  const before = jobs.map((_, i) => jobs.slice(0, i).reduce((sum, job) => sum + job.bullets.length, 0));

  return (
    <div ref={listRef} className="career">
      <svg ref={svgRef} className="career-threads" height={end + 1} aria-hidden="true">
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
              {job.bullets.map((b, j) => (
                <li key={b} data-on={before[i] + j < read || undefined} style={{ "--i": j } as CSSProperties}><Marked text={b} /></li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
