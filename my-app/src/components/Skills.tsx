import { useEffect, useRef, type CSSProperties } from "react";
import { skills } from "../data";

const COLORS = ["var(--thread-cisc)", "var(--thread-math)", "var(--thread-other)"];
const MID = 30; // the string's resting height inside its svg
const MAX_PULL = 26;

/** One group of skills under a string that can be plucked. */
function SkillRow({ label, items, order }: { label: string; items: readonly string[]; order: number }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const svg = svgRef.current;
    if (!row || !svg) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paths = svg.querySelectorAll("path");
    let width = 0, at = 0, pull = 0, started = 0, raf = 0;

    const draw = (bend: number) => {
      const y = MID + bend;
      const right = width - at;
      const d = `M0 ${MID} C${at * 0.5} ${MID} ${at * 0.75} ${y} ${at} ${y} C${at + right * 0.25} ${y} ${at + right * 0.5} ${MID} ${width} ${MID}`;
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
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      pluck(width * (0.3 + order * 0.14), 20);
    }, { threshold: 0.6 });
    io.observe(row);
    list?.addEventListener("pointermove", move);
    list?.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      list?.removeEventListener("pointermove", move);
      list?.removeEventListener("pointerleave", leave);
    };
  }, [order]);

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

/** Skills hung from strings in the course map's colors. */
export function Skills() {
  return (
    <dl>
      {skills.map((group, i) => <SkillRow key={group.label} label={group.label} items={group.items} order={i} />)}
    </dl>
  );
}
