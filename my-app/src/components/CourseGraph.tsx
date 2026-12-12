import { useEffect, useMemo, useRef, useState } from "react";
import courses from "../courseGraph.json";

type Point = { x: number; y: number };
type Edge = { from: number; to: number; color: string; path: Path2D; length: number; glow: number };

const CYCLE_MS = 3400;
const INTRO_MS = 2200;
const REACH = 70; // px from the pointer to the nearest course
const LEVELS = Math.max(...courses.map(c => c.level)) + 1;
const COLORS: Record<string, string> = { CISC: "#c8b98a", MATH: "#7eb8d4" };
const OTHER_COLOR = "#a8d4a8";
const colorOf = (i: number) => COLORS[courses[i].code.split(" ")[0]] ?? OTHER_COLOR;

const leadsTo: number[][] = courses.map(() => []);
courses.forEach((c, i) => c.needs.forEach(n => leadsTo[n].push(i)));

function reach(start: number, next: (i: number) => readonly number[]) {
  const seen = new Set<number>();
  const queue = [...next(start)];
  while (queue.length) {
    const i = queue.pop()!;
    if (seen.has(i)) continue;
    seen.add(i);
    queue.push(...next(i));
  }
  return seen;
}
const before = courses.map((_, i) => reach(i, j => courses[j].needs));
const after = courses.map((_, i) => reach(i, j => leadsTo[j]));

/** Courses in each level, ordered so linked courses sit near each other and fewer lines cross. */
const columns = (() => {
  const cols = Array.from({ length: LEVELS }, (_, l) => courses.flatMap((c, i) => (c.level === l ? [i] : [])));
  const at = new Map<number, number>();
  const place = () => cols.forEach(col => col.forEach((i, k) => at.set(i, (k + 0.5) / col.length)));
  place();
  for (let pass = 0; pass < 12; pass++) {
    const near = pass % 2 ? (i: number) => leadsTo[i] : (i: number) => courses[i].needs;
    const score = (i: number) => {
      const n = near(i);
      return n.length ? n.reduce((sum, j) => sum + at.get(j)!, 0) / n.length : at.get(i)!;
    };
    cols.forEach(col => {
      const scores = new Map(col.map(i => [i, score(i)]));
      col.sort((a, b) => scores.get(a)! - scores.get(b)!);
    });
    place();
  }
  return cols;
})();

// Courses shown in turn while nobody is pointing: the ones with a long road in and out.
const tour = courses
  .map((_, i) => i)
  .filter(i => before[i].size >= 4)
  .sort((a, b) => before[b].size + after[b].size - before[a].size - after[a].size)
  .slice(0, 12)
  .sort((a, b) => ((a * 7) % 12) - ((b * 7) % 12));

const plural = (n: number) => `${n} course${n === 1 ? "" : "s"}`;

function describe(i: number) {
  const a = before[i].size;
  const b = after[i].size;
  if (a && b) return `${plural(a)} can lead here, and it leads to ${b} more`;
  return a ? `${plural(a)} can lead here` : `Leads to ${plural(b)}`;
}

/** Brooklyn College's CS prerequisites from Future-Study, drawn as threads that light up around one course. */
export function CourseGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(tour[0]);
  const activeRef = useRef(active);
  const course = courses[active];
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0, h = 0, raf = 0, pointing = false, onScreen = false;
    let introStart = 0, lastSwitch = 0, step = 0;
    let points: Point[] = [];
    let edges: Edge[] = [];
    const glow = courses.map(() => 0);
    const font = getComputedStyle(canvas).fontFamily;

    const layout = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const tall = w < 600; // phones read it top to bottom
      const main = tall ? h : w;
      const cross = tall ? w : h;
      const pad = 14;
      points = [];
      columns.forEach((col, l) => col.forEach((i, k) => {
        const t = (k + 0.5) / col.length;
        const spread = Math.min(1, 0.35 + col.length / 14); // short columns stay near the middle
        const c = cross / 2 + (t - 0.5) * (cross - pad * 2) * spread;
        const bulge = Math.cos((t - 0.5) * Math.PI) * main * 0.035;
        const m = pad + (l / (LEVELS - 1)) * (main - pad * 2 - main * 0.035) + bulge;
        points[i] = tall ? { x: c, y: m } : { x: m, y: c };
      }));

      const old = new Map(edges.map(e => [`${e.from}-${e.to}`, e.glow]));
      edges = courses.flatMap((c, to) => c.needs.map(from => {
        const a = points[from], b = points[to];
        const path = new Path2D();
        path.moveTo(a.x, a.y);
        if (tall) path.bezierCurveTo(a.x, (a.y + b.y) / 2, b.x, (a.y + b.y) / 2, b.x, b.y);
        else path.bezierCurveTo((a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y);
        return { from, to, path, color: colorOf(from), length: Math.hypot(a.x - b.x, a.y - b.y) * 1.1, glow: old.get(`${from}-${to}`) ?? 0 };
      }));
    };

    const draw = (now: number) => {
      const i = activeRef.current;
      const inLine = (j: number) => j === i || before[i].has(j) || after[i].has(j);
      // An edge lights up only if it is on a path through the active course.
      const edgeOn = (e: Edge) =>
        (before[i].has(e.from) && (e.to === i || before[i].has(e.to))) ||
        (after[i].has(e.to) && (e.from === i || after[i].has(e.from)));
      const ease = reduced ? 1 : 0.09;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      const p = reduced ? 1 : Math.min(1, (now - introStart) / INTRO_MS);
      if (p < 1) {
        const shown = 1 - Math.pow(1 - p, 3);
        ctx.beginPath();
        ctx.rect(0, 0, w < 600 ? w : w * shown, w < 600 ? h * shown : h);
        ctx.clip();
      }

      for (const e of edges) {
        e.glow += ((edgeOn(e) ? 1 : 0) - e.glow) * ease;
        ctx.strokeStyle = e.color;
        ctx.globalAlpha = 0.2 + e.glow * 0.5;
        ctx.lineWidth = 1 + e.glow * 0.4;
        ctx.stroke(e.path);
        if (e.glow > 0.2 && !reduced) {
          // A short bright dash travels along each lit thread, from a course to the one it unlocks.
          ctx.globalAlpha = e.glow;
          ctx.strokeStyle = "#f7f2e4";
          ctx.lineWidth = 1.8;
          ctx.setLineDash([14, e.length + 60]);
          ctx.lineDashOffset = -((now * 0.11 + e.from * 37) % (e.length + 74));
          ctx.stroke(e.path);
          ctx.setLineDash([]);
        }
      }

      courses.forEach((_, j) => {
        glow[j] += ((inLine(j) ? 1 : 0) - glow[j]) * ease;
        ctx.globalAlpha = 0.6 + glow[j] * 0.4;
        ctx.fillStyle = colorOf(j);
        ctx.beginPath();
        ctx.arc(points[j].x, points[j].y, j === i ? 6 : 2 + glow[j] * 1.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Name the active course on the graph itself.
      const { x, y } = points[i];
      ctx.globalAlpha = 1;
      ctx.font = `600 16px ${font}`;
      ctx.textBaseline = "middle";
      const label = courses[i].code;
      const width = ctx.measureText(label).width;
      const lx = x + 14 + width > w ? x - 14 - width : x + 14;
      const ly = Math.min(h - 12, Math.max(12, y));
      ctx.fillStyle = "#0d0c0b";
      ctx.fillRect(lx - 5, ly - 12, width + 10, 24);
      ctx.fillStyle = "#f0ede6";
      ctx.fillText(label, lx, ly + 1);
      ctx.restore();
    };

    const select = (i: number) => {
      if (i === activeRef.current) return;
      activeRef.current = i;
      setActive(i);
      if (reduced) draw(0);
    };

    const frame = (now: number) => {
      if (!introStart) introStart = lastSwitch = now;
      if (!pointing && now - lastSwitch > CYCLE_MS) {
        lastSwitch = now;
        step = (step + 1) % tour.length;
        select(tour[step]);
      }
      draw(now);
      raf = requestAnimationFrame(frame);
    };

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      let best = -1, bestD = REACH;
      points.forEach((pt, i) => {
        const d = Math.hypot(pt.x - (e.clientX - r.left), pt.y - (e.clientY - r.top));
        if (d < bestD) { best = i; bestD = d; }
      });
      pointing = true;
      if (best >= 0) select(best);
    };
    const onLeave = () => {
      pointing = false;
      lastSwitch = performance.now();
    };

    layout();
    if (reduced) draw(0);
    const ro = new ResizeObserver(() => { layout(); if (reduced) draw(0); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === onScreen) return;
      onScreen = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (onScreen && !reduced) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerdown", onPointer);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return (
    <figure className="graph">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Map of ${courses.length} Brooklyn College courses with a line from each prerequisite to the courses it leads to`}
      />
      <figcaption>
        <p className="graph-course" key={active}>
          <strong>{course.title || course.code}</strong>
          <span>{describe(active)}</span>
        </p>
        <p className="graph-source">
          Brooklyn College computer science prerequisites, from <a href="#future-study">Future-Study</a>. Pick any course to trace it.
        </p>
      </figcaption>
    </figure>
  );
}
