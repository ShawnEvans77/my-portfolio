import { useEffect, useRef, useState, type CSSProperties } from "react";
import { skills } from "../data";
import { THREADS, braid, crossings, followLight, isWide, moveLight, prefersStill, sweep, tiedTo, type Point } from "../threads";
import { Stop, Threads } from "./Threads";

const MID = 60; // the middle of the string's svg, where its two ends are tied
const MAX_PULL = 26;
const STEP = 12; // px between the points a strand is drawn through

/** Three strands a third of a turn apart. The thinner ones look further away. */
const STRANDS = [
  { turn: 0, swing: 1, strokeWidth: 1.6, opacity: 0.95 },
  { turn: 1 / 3, swing: 1, strokeWidth: 1.4, opacity: 0.75 },
  { turn: 2 / 3, swing: 0.55, strokeWidth: 1.2, opacity: 0.55 },
];

/** Goes smoothly from 0 to 1. */
const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/**
 * The string's shape at rest, in px from its middle. `s` is the distance from the end where the light comes in.
 * It is twisted tightly there and unwinds toward the other end, along a line that sways once up and once down.
 * No row looks like the one above it. The strands stay within 32px, which keeps them off the text.
 */
function stringShape(width: number, order: number) {
  const size = Math.min(1.15, 0.6 + width / 3300);
  const firstTurn = Math.min(95, 60 + width / 25); // px
  const slack = 0.27; // how much longer each turn is than the one before
  const sway = (s: number) =>
    (order % 2 ? 11 : -11) * size * Math.sin(2 * Math.PI * (s / width) ** (1.1 - order * 0.1)) * ease(s / 90) * ease((width - s) / 80);
  const strand = (s: number, { turn, swing }: (typeof STRANDS)[number]) => {
    const turns = Math.log(1 + (slack * s) / firstTurn) / slack + turn + order * 0.15;
    const reach = (8 + 9 * ease(s / (width * 0.45))) * swing * size;
    return sway(s) + reach * Math.sin(2 * Math.PI * turns) * ease(s / 46) * ease((width - s) / (width * 0.34));
  };
  return { sway, strand };
}

/** A smooth curve through points that are evenly spaced from left to right. */
function curveThrough(xs: readonly number[], ys: readonly number[]) {
  let d = `M${xs[0].toFixed(1)} ${ys[0].toFixed(1)}`;
  for (let i = 0; i < xs.length - 1; i++) {
    const third = (xs[i + 1] - xs[i]) / 3;
    const slope = (k: number) => ((ys[k + 1] ?? ys[k]) - (ys[k - 1] ?? ys[k])) / 6;
    d += `C${(xs[i] + third).toFixed(1)} ${(ys[i] + slope(i)).toFixed(1)} ${(xs[i + 1] - third).toFixed(1)} ${(ys[i + 1] - slope(i + 1)).toFixed(1)} ${xs[i + 1].toFixed(1)} ${ys[i + 1].toFixed(1)}`;
  }
  return d;
}

type RowProps = { label: string; items: readonly string[]; order: number; reached: boolean };

/** One group of skills under a string that can be plucked. The row is dark until the light reaches it, which twangs the string and runs along it. */
function SkillRow({ label, items, order, reached }: RowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pluckRef = useRef<(share: number, strength: number) => void>(undefined);
  const id = `string-${order}`;

  useEffect(() => {
    const row = rowRef.current;
    const svg = svgRef.current;
    if (!row || !svg) return;
    const still = prefersStill();
    const paths = svg.querySelectorAll("path");
    const words = row.querySelectorAll("li");
    let width = 0, at = 0, pull = 0, started = 0, raf = 0;
    let fromRight = false;
    let xs: number[] = [];
    let rest: number[][] = []; // each strand's height at every x while nothing pulls on it
    let sway: (s: number) => number = () => 0;

    /** `bend` is how far the string is pushed aside at the plucked point, and `tight` is how far its strands are drawn together, from 0 to 1. */
    const draw = (bend: number, tight: number) => {
      const near = xs.map(x => ease(x < at ? x / at : (width - x) / (width - at))); // 1 at the plucked point, 0 at both ends
      paths.forEach((p, k) => {
        p.setAttribute("d", curveThrough(xs, rest[k].map((y, i) => MID + y * (1 - tight * near[i]) + bend * near[i])));
      });
    };
    const frame = (now: number) => {
      const t = Math.max(0, now - started) / 1000;
      const size = pull * Math.exp(-t * 2.6);
      const done = Math.abs(size) < 0.15;
      if (done) draw(0, 0);
      else draw(size * Math.sin(t * 34), (0.75 * Math.abs(size) * ease(t / 0.05)) / MAX_PULL);
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    const pluck = (x: number, strength: number) => {
      if (still || !width) return;
      at = Math.min(width * 0.95, Math.max(width * 0.05, x));
      pull = Math.min(MAX_PULL, Math.max(-MAX_PULL, strength));
      started = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    // `share` is how far along the string to pluck it, from the end where the light comes in.
    pluckRef.current = (share, strength) => pluck(width * (fromRight ? 1 - share : share), strength);

    let lastY: number | null = null;
    const move = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top - MID - sway(Math.min(width, Math.max(0, fromRight ? width - x : x)));
      // The string twangs when the pointer passes through it, harder for a faster pass.
      if (lastY !== null && lastY * y <= 0 && lastY !== y) {
        pluck(x, Math.sign(y - lastY) * (10 + Math.abs(y - lastY) * 0.6));
      }
      lastY = y;
    };
    const area = row.closest("section"); // wider than the list, so the first string can be plucked from above
    const leave = () => { lastY = null; };

    const ro = new ResizeObserver(() => {
      width = svg.clientWidth;
      if (!width) return;
      // On wide screens the string is tied to the threads at its right end, so the light comes in there.
      fromRight = isWide();
      const shape = stringShape(width, order);
      const points = Math.round(width / STEP);
      const along = Array.from({ length: points + 1 }, (_, i) => (i / points) * width);
      sway = shape.sway;
      xs = fromRight ? along.map(s => width - s) : along;
      rest = STRANDS.map(strand => along.map(s => shape.strand(s, strand)));
      at ||= width / 2;
      if (!raf) draw(0, 0);
      // Where each word starts and how wide it is, as shares of the string, so it fills while the light passes over it.
      words.forEach(li => {
        li.style.setProperty("--x", (li.offsetLeft / width).toFixed(4));
        li.style.setProperty("--w", (li.offsetWidth / width).toFixed(4));
      });
    });
    ro.observe(svg);
    words.forEach(li => ro.observe(li)); // their widths change when the font loads
    area?.addEventListener("pointermove", move);
    area?.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      area?.removeEventListener("pointermove", move);
      area?.removeEventListener("pointerleave", leave);
    };
  }, [order]);

  useEffect(() => {
    if (reached) pluckRef.current?.(0.14 + order * 0.1, 22);
  }, [reached, order]);

  return (
    <div ref={rowRef} className="skill" data-reveal data-pause data-lit={reached || undefined} style={{ "--thread": THREADS[order % THREADS.length].color, "--order": order } as CSSProperties}>
      <dt>{label}</dt>
      <dd>
        {/* The strands are drawn once and shown three times: dim, lit as far as the light has come, and bright where it is now. */}
        <svg ref={svgRef} className="string" aria-hidden="true">
          <g className="string-dim">
            <g id={id}>
              {STRANDS.map(({ turn, strokeWidth, opacity }) => <path key={turn} pathLength={100} strokeWidth={strokeWidth} opacity={opacity} />)}
            </g>
          </g>
          <circle cx="5" cy={MID} r="5" />
        </svg>
        <svg className="string string-lit" aria-hidden="true"><use href={`#${id}`} /></svg>
        <svg className="string string-spark" aria-hidden="true"><use href={`#${id}`} /></svg>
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
      const rail = tiedTo(".career-threads")?.getBoundingClientRect();
      const career = tiedTo(".career")?.getBoundingClientRect();
      const contact = tiedTo("#contact")?.getBoundingClientRect();
      stops = Array.from(el.querySelectorAll<HTMLElement>(".skill"), row => row.offsetTop);
      now = rail && career && contact && isWide()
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
