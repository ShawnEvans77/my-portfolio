import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Experience } from "../data";
import { letterPull } from "../letterPull";
import { THREADS, braid, crossings, followLight, isWide, moveLight, railOf, sweep, tiedTo, type Point } from "../threads";
import { Letters } from "./Letters";
import { Stop, Threads } from "./Threads";

/** `from` is where the last project's threads end, or null where there is no room for them. */
type Shape = { width: number; from: Point | null; stops: number[]; end: number };

/** Text with its **marked** phrases brighter than the rest. */
function Marked({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** Jobs along the threads that come down from the projects. The light switches on each job, then each of its paragraphs. */
export function Career({ jobs }: { jobs: readonly Experience[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [shape, setShape] = useState<Shape>({ width: 0, from: null, stops: [], end: 0 });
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
      const wide = isWide();
      // Each stop sits beside the first line of its job: the role, or the dates where those come first.
      stops = Array.from(list.querySelectorAll("article"), job => {
        const line = job.querySelector(wide ? "h3" : ".job-period")!;
        return job.offsetTop + parseFloat(getComputedStyle(line).lineHeight) / 2;
      });
      lines = Array.from(list.querySelectorAll<HTMLElement>(".bullets li"), li => li.offsetTop + 14); // the middle of its first line
      // The threads carry on from where the last project's end.
      const last = wide ? tiedTo(".project") : null;
      const from = last && {
        x: last.getBoundingClientRect().left + railOf(last) - svg.getBoundingClientRect().left,
        y: tiedTo("#projects")!.getBoundingClientRect().bottom - list.getBoundingClientRect().top,
      };
      start = from?.y ?? stops[0] ?? 0;
      end = wide ? list.offsetHeight : stops.at(-1) ?? 0;
      setShape({ width: svg.clientWidth, from, stops, end });
    };
    const paint = (y: number) => {
      moveLight(svg, start, y, end);
      setReached(stops.filter(s => s <= y + 1).length);
      setRead(lines.filter(l => l <= y).length);
    };
    return followLight(list, measure, paint);
  }, []);

  const { width, from, stops, end } = shape;
  const x = width / 2;
  const line = [...stops, ...crossings(stops.at(-1) ?? 0, end)];
  const path = (swing: number) => {
    if (!stops.length) return "";
    if (!from) return `M${x} ${line[0]}${braid(x, line, swing * width * 0.24)}`;
    // With an even number of projects the last rail is directly above this one. With an odd number the threads cross over to it.
    return Math.abs(from.x - x) < 2
      ? `M${x} ${from.y}${braid(x, [from.y, ...line], swing * width * 0.24)}`
      : `M${from.x} ${from.y}${sweep(from, { x, y: line[0] }, swing)}${braid(x, line, swing * width * 0.24)}`;
  };
  const before = jobs.map((_, i) => jobs.slice(0, i).reduce((sum, job) => sum + job.bullets.length, 0));

  return (
    <div ref={listRef} className="career">
      <svg ref={svgRef} className="career-threads" height={end + 1} aria-hidden="true">
        <Threads id="career" paths={THREADS.map(t => path(t.swing))} />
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
