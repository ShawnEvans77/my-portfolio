import { useEffect, useRef, useState, type CSSProperties } from "react";
import { skills } from "../data";
import { THREADS, WIDE, braid, crossings, followLight, moveLight, prefersStill, sweep, type Point } from "../threads";
import { Stop, Threads } from "./Threads";

const COLORS = ["var(--thread-cisc)", "var(--thread-math)", "var(--thread-other)"];
const MID = 30; // the string's resting height inside its svg
const MAX_PULL = 26;

type RowProps = { label: string; items: readonly string[]; order: number; reached: boolean };

/** One group of skills under a string that can be plucked. It also twangs when the light reaches it. */
function SkillRow({ label, items, order, reached }: RowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pluckRef = useRef<(x: number, strength: number) => void>(undefined);

  useEffect(() => {
    const row = rowRef.current;
    const svg = svgRef.current;
    if (!row || !svg) return;
    const still = prefersStill();
    const paths = svg.querySelectorAll("path");
    let width = 0, at = 0, pull = 0, started = 0, raf = 0;

    // On wide screens the string is tied to the threads at its right end, so it is drawn from there.
    const fromRight = window.matchMedia(WIDE).matches;

    const draw = (bend: number) => {
      const y = MID + bend;
      const right = width - at;
      const d = fromRight
        ? `M${width} ${MID} C${at + right * 0.5} ${MID} ${at + right * 0.25} ${y} ${at} ${y} C${at * 0.75} ${y} ${at * 0.5} ${MID} 0 ${MID}`
        : `M0 ${MID} C${at * 0.5} ${MID} ${at * 0.75} ${y} ${at} ${y} C${at + right * 0.25} ${y} ${at + right * 0.5} ${MID} ${width} ${MID}`;
      paths.forEach(p => p.setAttribute("d", d));
    };
    const frame = (now: number) => {
      const t = Math.max(0, now - started) / 1000;
      const size = pull * Math.exp(-t * 2.6);
      const done = Math.abs(size) < 0.15;
      draw(done ? 0 : size * Math.cos(t * 34));
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    const pluck = (x: number, strength: number) => {
      if (still) return;
      at = Math.min(width * 0.95, Math.max(width * 0.05, x));
      pull = Math.min(MAX_PULL, Math.max(-MAX_PULL, strength));
      started = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    pluckRef.current = (x, strength) => pluck(width * x, strength);

    let lastY: number | null = null;
    const move = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      const y = e.clientY - box.top - MID;
      // The string twangs when the pointer passes through it, harder for a faster pass.
      if (lastY !== null && lastY * y <= 0 && lastY !== y) {
        pluck(e.clientX - box.left, Math.sign(y - lastY) * (10 + Math.abs(y - lastY) * 0.6));
      }
      lastY = y;
    };
    const list = row.parentElement;
    const leave = () => { lastY = null; };

    const ro = new ResizeObserver(() => {
      width = svg.clientWidth;
      at ||= width / 2;
      draw(0);
    });
    ro.observe(svg);
    list?.addEventListener("pointermove", move);
    list?.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      list?.removeEventListener("pointermove", move);
      list?.removeEventListener("pointerleave", leave);
    };
  }, []);

  useEffect(() => {
    if (reached) pluckRef.current?.(0.86 - order * 0.1, 22);
  }, [reached, order]);

  return (
    <div ref={rowRef} className="skill" data-reveal style={{ "--thread": COLORS[order % COLORS.length], "--order": order } as CSSProperties}>
      <dt>{label}</dt>
      <dd>
        <svg ref={svgRef} className="string" aria-hidden="true">
          <path className="string-line" pathLength={100} />
          <path className="string-pulse" pathLength={100} />
          <circle cx="5" cy={MID} r="5" />
        </svg>
        <ul>
          {items.map((item, i) => <li key={item} style={{ "--i": i } as CSSProperties}><span>{item}</span></li>)}
        </ul>
      </dd>
    </div>
  );
}

type Route = { from: Point; rail: number; land: number; stops: number[]; end: number };

/** Skills hung from strings, each tied to the threads that come over from the last job and go on to the end of the page. */
export function Skills() {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const svg = svgRef.current;
    if (!el || !svg) return;
    let now: Route | null = null;
    let stops: number[] = [];

    const measure = () => {
      const box = el.getBoundingClientRect();
      const rail = document.querySelector(".career-threads")?.getBoundingClientRect();
      const career = document.querySelector(".career")?.getBoundingClientRect();
      const contact = document.getElementById("contact")?.getBoundingClientRect();
      stops = Array.from(el.querySelectorAll<HTMLElement>(".skill"), row => row.offsetTop);
      now = rail && career && contact && window.matchMedia(WIDE).matches
        ? {
            from: { x: rail.left + rail.width / 2 - box.left, y: career.bottom - box.top },
            rail: box.width,
            land: -40,
            stops,
            end: contact.top - box.top,
          }
        : null;
      setRoute(now);
    };
    const paint = (y: number) => {
      if (now) moveLight(svg, now.from.y, y, now.end);
      setReached(stops.filter(s => s <= y + 1).length);
    };
    return followLight(el, measure, paint);
  }, []);

  const path = ({ from, rail, land, stops, end }: Route, swing: number) =>
    `M${from.x} ${from.y}${sweep(from, { x: rail, y: land }, swing)}${braid(rail, [land, ...stops, ...crossings(stops.at(-1)!, end, 220)], swing * 9)}`;

  return (
    <div ref={ref} className="skills">
      <svg ref={svgRef} className="skills-threads" aria-hidden="true">
        {route && <Threads id="skills" paths={THREADS.map(t => path(route, t.swing))} />}
      </svg>
      <dl>
        {skills.map((group, i) => <SkillRow key={group.label} label={group.label} items={group.items} order={i} reached={i < reached} />)}
      </dl>
      <svg className="skills-threads" aria-hidden="true">
        {route?.stops.map((y, i) => <Stop key={i} x={route.rail} y={y} on={i < reached} />)}
      </svg>
    </div>
  );
}
