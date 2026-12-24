import { useEffect, useRef, useState, type CSSProperties } from "react";
import { activities, courses, education } from "../data";
import { letterPull } from "../letterPull";
import { hubOf, prefersStill } from "../threads";
import { Letters } from "./Letters";
import { Stop } from "./Threads";
import { Trunk } from "./Trunk";

const COUNT_MS = 1600;

// Same colors as the course map: gold for computer science, blue for math, green for everything else.
const items = [
  ...courses.map(({ name, subject }) => ({ name, group: "Coursework", color: `var(--thread-${subject})` })),
  ...activities.map(name => ({ name, group: "Activities", color: "var(--thread-other)" })),
];

/** Counts up to the GPA the first time it is seen. */
function Gpa({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersStill()) return;
    const places = value.split(".")[1]?.length ?? 0;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
        el.textContent = t === 1 ? value : (Number(value) * (1 - (1 - t) ** 4)).toFixed(places);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value]);

  return (
    <p className="gpa" aria-label={`GPA ${value}`}>
      <span ref={ref} className="gpa-value">{value}</span> GPA
    </p>
  );
}

/** The college with a thread running to each course and club. They stay dark until the light comes down to the hub. */
export function Education() {
  const listRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [fan, setFan] = useState<{ width: number; height: number; ys: number[] }>({ width: 0, height: 0, ys: [] });
  const [active, setActive] = useState<number | null>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    const svg = svgRef.current;
    if (!list || !svg) return;
    const measure = () => setFan({
      width: svg.clientWidth,
      height: svg.clientHeight,
      ys: Array.from(list.querySelectorAll<HTMLElement>("li"), li => li.offsetTop + li.offsetHeight / 2),
    });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  const { width: w, height, ys } = fan;
  const narrow = w < 60; // below 900px, where portfolio.css makes the strip 32px wide
  const hub = hubOf(w, height);
  const end = w - (narrow ? 8 : 16);
  const curve = (y: number) => narrow
    ? `M${hub.x} ${hub.y} C${hub.x} ${y} ${hub.x} ${y} ${end} ${y}`
    : `M${hub.x} ${hub.y} C${w * 0.5} ${hub.y} ${w * 0.5} ${y} ${end} ${y}`;

  // The light spreads from the hub, so the nearest courses come on first.
  const furthest = Math.max(1, ...ys.map(y => Math.abs(y - hub.y)));
  const order = (i: number) => (Math.abs((ys[i] ?? hub.y) - hub.y) / furthest).toFixed(3);
  const varsOf = (i: number) => ({ "--i": i, "--order": order(i), "--thread": items[i].color }) as CSSProperties;

  const group = (name: string) => (
    <>
      <h4>{name}</h4>
      <ul>
        {items.map((item, i) => item.group === name && (
          <li
            key={item.name}
            style={varsOf(i)}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
          >
            {item.name}
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <div className="edu">
      <Trunk onReach={setLit} />
      <div className="edu-school">
        <h3 aria-label={education.school} data-reveal {...letterPull}><Letters text={education.school} /></h3>
        <p>{education.degree}</p>
        <p className="edu-period">{education.location}, {education.period}</p>
        <Gpa value={education.gpa} />
      </div>
      <div ref={listRef} className="edu-list" data-reveal data-pause data-lit={lit || undefined} data-active={active !== null || undefined}>
        <svg ref={svgRef} className="edu-threads" aria-hidden="true">
          {ys.map((y, i) => (
            <g key={items[i].name} className="branch" data-on={active === i || undefined} style={varsOf(i)}>
              <path d={curve(y)} pathLength={100} className="branch-line" />
              <path d={curve(y)} pathLength={100} className="branch-lit" />
              <path d={curve(y)} pathLength={100} className="branch-pulse" />
              <circle cx={end} cy={y} r="4" />
            </g>
          ))}
          <Stop {...hub} on={lit} />
        </svg>
        {group("Coursework")}
        {group("Activities")}
      </div>
    </div>
  );
}
