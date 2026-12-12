import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Experience } from "../data";
import { letterPull } from "../letterPull";
import { Letters } from "./Letters";

const THREADS = [
  { color: "var(--thread-cisc)", swing: 1 },
  { color: "var(--thread-math)", swing: -1 },
  { color: "var(--thread-other)", swing: 0.4 },
];
const READING_LINE = 0.62; // how far down the screen the light sits
const SPARK = 46;

type Shape = { width: number; stops: number[] };

/** A thread that swings out between jobs and meets the others at each one. */
function braid({ width, stops }: Shape, swing: number) {
  const x = width / 2;
  let from = stops[0] ?? 0;
  return stops.slice(1).reduce((d, y, i) => {
    const side = x + swing * (i % 2 ? -1 : 1) * width * 0.5;
    const bend = (y - from) * 0.36;
    const next = `${d} C${side} ${from + bend} ${side} ${y - bend} ${x} ${y}`;
    from = y;
    return next;
  }, `M${x} ${from}`);
}

/** Jobs along braided threads. Light runs down the threads with the reader and switches each job on. */
export function Career({ jobs }: { jobs: readonly Experience[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const litRef = useRef<SVGRectElement>(null);
  const sparkRef = useRef<SVGRectElement>(null);
  const [shape, setShape] = useState<Shape>({ width: 0, stops: [] });
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    const svg = svgRef.current;
    if (!list || !svg) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stops: number[] = [];
    let raf = 0, y = 0, last = 0;

    const paint = () => {
      litRef.current?.setAttribute("height", String(Math.max(0, y)));
      sparkRef.current?.setAttribute("y", String(y - SPARK));
      setReached(stops.filter(s => s <= y + 1).length);
    };
    const frame = (now: number) => {
      const end = stops.at(-1) ?? 0;
      const target = Math.min(end, Math.max(0, innerHeight * READING_LINE - list.getBoundingClientRect().top));
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      y += (target - y) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target - y) < 0.5) y = target;
      paint();
      raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      stops = Array.from(list.querySelectorAll("h3"), title =>
        title.offsetTop + parseFloat(getComputedStyle(title).lineHeight) / 2);
      setShape({ width: svg.clientWidth, stops });
      if (still) {
        y = stops.at(-1) ?? 0;
        paint();
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting || still) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });
    io.observe(list);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const end = shape.stops.at(-1) ?? 0;
  const paths = THREADS.map(t => ({ ...t, d: braid(shape, t.swing) }));

  return (
    <div ref={listRef} className="career">
      <svg ref={svgRef} className="career-threads" height={end + 30} aria-hidden="true">
        <defs>
          <clipPath id="career-lit"><rect ref={litRef} x="-50%" width="200%" height="0" /></clipPath>
          <clipPath id="career-spark"><rect ref={sparkRef} x="-50%" y={-SPARK} width="200%" height={SPARK} /></clipPath>
        </defs>
        {paths.map(p => <path key={p.color} d={p.d} stroke={p.color} className="thread" />)}
        <g clipPath="url(#career-lit)">
          {paths.map(p => <path key={p.color} d={p.d} stroke={p.color} className="thread thread--lit" />)}
          {paths.map((p, i) => <path key={p.color} d={p.d} className="thread-pulse" style={{ "--i": i } as CSSProperties} />)}
        </g>
        {reached < shape.stops.length && (
          <g clipPath="url(#career-spark)">
            {paths.map(p => <path key={p.color} d={p.d} className="thread-head" />)}
          </g>
        )}
        {shape.stops.map((y, i) => (
          <g key={i} className="stop" data-on={i < reached || undefined} transform={`translate(${shape.width / 2} ${y})`}>
            <circle className="stop-ring" r="7" />
            <circle className="stop-dot" r="7" />
          </g>
        ))}
      </svg>

      {jobs.map((job, i) => (
        <article key={`${job.role}-${job.period}`} data-on={i < reached || undefined}>
          <div>
            <h3 aria-label={job.role} data-reveal {...letterPull}><Letters text={job.role} /></h3>
            <p className="row-org">{job.org}, {job.location}</p>
            <p className="row-period">{job.period}</p>
          </div>
          <ul className="bullets" data-reveal>
            {job.bullets.map((b, j) => <li key={b} style={{ "--i": j } as CSSProperties}>{b}</li>)}
          </ul>
        </article>
      ))}
    </div>
  );
}
