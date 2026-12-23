import { useEffect, useRef, useState, type CSSProperties } from "react";
import { activities, courses, education } from "../data";
import { letterPull } from "../letterPull";
import { Letters } from "./Letters";
import { Trunk } from "./Trunk";

const COUNT_MS = 1600;

// Same colors as the course map: gold for computer science, blue for math, green for everything else.
const items = [
  ...courses.map(name => ({ name, group: "Coursework", color: name === "Calculus" ? "var(--thread-math)" : "var(--thread-cisc)" })),
  ...activities.map(name => ({ name, group: "Activities", color: "var(--thread-other)" })),
];

/** Counts up to the GPA the first time it is seen. */
function Gpa({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

/** The college with a thread running to each course and club. */
export function Education() {
  const listRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [fan, setFan] = useState<{ width: number; height: number; ys: number[] }>({ width: 0, height: 0, ys: [] });
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => setFan({
      width: svgRef.current?.clientWidth ?? 0,
      height: list.offsetHeight,
      ys: Array.from(list.querySelectorAll<HTMLElement>("li"), li => li.offsetTop + li.offsetHeight / 2),
    });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  const { width: w, height, ys } = fan;
  const narrow = w < 60;
  const hub = narrow ? { x: 8, y: 8 } : { x: 40, y: height / 2 };
  const end = w - (narrow ? 8 : 16);
  const curve = (y: number) => narrow
    ? `M${hub.x} ${hub.y} C${hub.x} ${y} ${hub.x} ${y} ${end} ${y}`
    : `M${hub.x} ${hub.y} C${w * 0.5} ${hub.y} ${w * 0.5} ${y} ${end} ${y}`;

  const group = (name: string) => (
    <>
      <h4>{name}</h4>
      <ul>
        {items.map((item, i) => item.group === name && (
          <li
            key={item.name}
            style={{ "--i": i, "--thread": item.color } as CSSProperties}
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
      <Trunk />
      <div className="edu-school">
        <h3 aria-label={education.school} data-reveal {...letterPull}><Letters text={education.school} /></h3>
        <p className="row-org">{education.degree}</p>
        <p className="row-period">{education.location}, {education.period}</p>
        <Gpa value={education.gpa} />
      </div>
      <div ref={listRef} className="edu-list" data-reveal data-active={active !== null || undefined}>
        <svg ref={svgRef} className="edu-threads" aria-hidden="true">
          {ys.map((y, i) => (
            <g key={items[i].name} className="branch" data-on={active === i || undefined} style={{ "--i": i, "--thread": items[i].color } as CSSProperties}>
              <path d={curve(y)} pathLength={100} className="branch-line" />
              <path d={curve(y)} pathLength={100} className="branch-pulse" />
              <circle cx={end} cy={y} r="4" />
            </g>
          ))}
          <circle className="edu-hub" cx={hub.x} cy={hub.y} r="7" />
        </svg>
        {group("Coursework")}
        {group("Activities")}
      </div>
    </div>
  );
}
