import { useEffect, useMemo, useRef, useState } from "react";
import courses from "../courseGraph.json";
import { MAP_PAD } from "../threads";

type Course = { x: number; y: number; vx: number; vy: number; homeX: number; homeY: number; glow: number };
type Edge = { from: number; to: number; color: ThreadColor; glow: number; grow: number };
type ThreadColor = "cisc" | "math" | "other";
type Curve = readonly [number, number, number, number, number, number, number, number];

const CYCLE_MS = 3400;
const INTRO_MS = 1500;
const HOP_MS = 130; // light moves outward one prerequisite at a time
const COMET = 44; // px of tail behind each moving light
const LENS = 130; // px around the pointer where crowded courses spread apart
const REACH = 70; // px from the pointer to the nearest course
const LEVELS = Math.max(...courses.map(c => c.level)) + 1;
const colorOf = (i: number): ThreadColor => {
  const subject = courses[i].code.split(" ")[0];
  return subject === "CISC" ? "cisc" : subject === "MATH" ? "math" : "other";
};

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

/** The page's threads are tied to the course at the end of the map, so it never drifts. */
const LAST = columns.at(-1)![0];

// Courses shown in turn while nobody is pointing: the ones with a long road in and out.
const tour = courses
  .map((_, i) => i)
  .filter(i => before[i].size >= 4)
  .sort((a, b) => before[b].size + after[b].size - before[a].size - after[a].size)
  .slice(0, 12)
  .sort((a, b) => ((a * 7) % 12) - ((b * 7) % 12));

/** How many links each course is from the active one, going back through prerequisites and on to later courses. */
function hopsFrom(start: number) {
  const hops = new Map([[start, 0]]);
  for (const next of [(i: number) => courses[i].needs, (i: number) => leadsTo[i]]) {
    let ring = [start];
    for (let d = 1; ring.length; d++) {
      ring = [...new Set(ring.flatMap(next))].filter(i => !hops.has(i));
      ring.forEach(i => hops.set(i, d));
    }
  }
  return hops;
}

function pointOn([x0, y0, x1, y1, x2, y2, x3, y3]: Curve, t: number) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3] as const;
}

function curveLength(curve: Curve) {
  let total = 0;
  let [px, py] = pointOn(curve, 0);
  for (let k = 1; k <= 10; k++) {
    const [x, y] = pointOn(curve, k / 10);
    total += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return total;
}

/** Brooklyn College's CS prerequisites, scraped for Future-Study and drawn as threads that light up around one course. */
export function CourseGraph() {
  const mapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(tour[0]);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const course = courses[active];

  useEffect(() => {
    const map = mapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!map || !canvas || !ctx) return;

    // w and h are the map itself. The canvas reaches past it by bleedX and bleedY so nothing is cut off at the map's edge.
    let w = 0, h = 0, bleedX = 0, bleedY = 0, dpr = 1, raf = 0, onScreen = false, tall = false;
    let introStart = 0, last = 0, lastSwitch = 0, step = 0;
    let current = tour[0], hops = hopsFrom(current), litFrom = 0;
    let pointer: { x: number; y: number } | null = null;
    let rings: { x: number; y: number; start: number; size: number }[] = [];
    let colors = { cisc: "", math: "", other: "", ink: "", text: "", spark: "", rest: 0.2 };
    const nodes: Course[] = courses.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, homeX: 0, homeY: 0, glow: 0 }));
    const edges: Edge[] = courses.flatMap((c, to) => c.needs.map(from => ({ from, to, color: colorOf(from), glow: 0, grow: 0 })));
    const font = getComputedStyle(canvas).fontFamily;

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      const get = (name: string) => css.getPropertyValue(name).trim();
      colors = {
        cisc: get("--thread-cisc"), math: get("--thread-math"), other: get("--thread-other"),
        ink: get("--ink"), text: get("--text"), spark: get("--spark"), rest: Number(get("--thread-rest")),
      };
    };

    const layout = () => {
      const r = map.getBoundingClientRect();
      const full = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      bleedX = r.left - full.left;
      bleedY = r.top - full.top;
      canvas.width = Math.round(full.width * dpr);
      canvas.height = Math.round(full.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, bleedX * dpr, bleedY * dpr);

      tall = w < 600; // phones read it top to bottom
      const main = tall ? h : w;
      const cross = tall ? w : h;
      const pad = MAP_PAD;
      columns.forEach((col, l) => col.forEach((i, k) => {
        const t = (k + 0.5) / col.length;
        const spread = Math.min(1, 0.35 + col.length / 14); // short columns stay near the middle
        const c = cross / 2 + (t - 0.5) * (cross - pad * 2) * spread;
        const bulge = Math.cos((t - 0.5) * Math.PI) * main * 0.035;
        const m = pad + (l / (LEVELS - 1)) * (main - pad * 2 - main * 0.035) + bulge;
        nodes[i].homeX = tall ? c : m;
        nodes[i].homeY = tall ? m : c;
      }));
      // Every course starts bundled at the first column and is flung out during the intro.
      if (!introStart || reduced) {
        for (const n of nodes) {
          n.x = reduced ? n.homeX : tall ? w / 2 : pad;
          n.y = reduced ? n.homeY : tall ? pad : h / 2;
        }
      }
    };

    /** Springs each course toward its place, with a slow drift and a lens that opens up around the pointer. */
    const move = (now: number, dt: number) => {
      nodes.forEach((n, i) => {
        if (now - introStart < courses[i].level * 110 + (i % 9) * 22) return;
        const drift = i === LAST ? 0 : 2.5;
        let tx = n.homeX + Math.sin(now * 0.0007 + i * 1.7) * drift;
        let ty = n.homeY + Math.cos(now * 0.0009 + i * 2.3) * drift;
        if (pointer && i !== LAST) {
          const dx = n.homeX - pointer.x, dy = n.homeY - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < LENS) {
            const push = 1.3 * (1 - d / LENS) ** 2;
            tx += dx * push;
            ty += dy * push;
          }
        }
        n.vx += ((tx - n.x) * 70 - n.vx * 10.5) * dt;
        n.vy += ((ty - n.y) * 70 - n.vy * 10.5) * dt;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
      });
    };

    const trace = ([x0, y0, x1, y1, x2, y2, x3, y3]: Curve) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
      ctx.stroke();
    };

    const draw = (now: number, dt: number) => {
      const i = current;
      const since = reduced ? Infinity : now - litFrom;
      const fade = reduced ? 1 : 1 - Math.exp(-dt * 7);
      const arrive = reduced ? 1 : Math.min(1, (now - introStart) / 900);
      ctx.clearRect(-bleedX, -bleedY, w + bleedX * 2, h + bleedY * 2);
      ctx.lineCap = "round";

      for (const e of edges) {
        const a = nodes[e.from], b = nodes[e.to];
        const curve: Curve = tall
          ? [a.x, a.y, a.x, (a.y + b.y) / 2, b.x, (a.y + b.y) / 2, b.x, b.y]
          : [a.x, a.y, (a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y];
        ctx.strokeStyle = colors[e.color];
        // Browsers draw lines under one device pixel wide far faster, which doubles the frame rate on sharp screens.
        // The extra opacity makes up for the thinner line.
        ctx.lineWidth = 0.99 / dpr;
        ctx.globalAlpha = Math.min(1, colors.rest * dpr) * arrive;
        trace(curve);

        // A thread is lit only if it is on a path through the active course.
        const back = before[i].has(e.from) && (e.to === i || before[i].has(e.to));
        const on = back || (after[i].has(e.to) && (e.from === i || after[i].has(e.from)));
        const wait = Math.min(hops.get(e.from) ?? 0, hops.get(e.to) ?? 0) * HOP_MS;
        if (on && since >= wait) {
          e.glow += (1 - e.glow) * Math.min(1, fade * 2);
          e.grow = reduced ? 1 : Math.min(1, e.grow + (dt * 1000) / (HOP_MS * 2.2));
        } else if (!on) {
          e.glow -= e.glow * fade;
          if (e.glow < 0.02) e.glow = e.grow = 0;
        }
        if (!e.glow) continue;

        const length = curveLength(curve);
        ctx.globalAlpha = e.glow * 0.75;
        ctx.lineWidth = 1.5;
        if (e.grow < 1) {
          // Grow away from the active course: backwards along prerequisites, forwards to later courses.
          ctx.setLineDash([length * e.grow, length * 3]);
          ctx.lineDashOffset = back ? -length * (1 - e.grow) : 0;
        }
        trace(curve);
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;

        if (on && e.grow === 1 && !reduced) {
          // A comet runs along each lit thread, from a course to the one it unlocks.
          // Only the short visible piece is drawn, in segments that get brighter toward the head.
          const head = (now * 0.16 + e.from * 37 + e.to * 11) % (length + COMET + 90);
          ctx.strokeStyle = colors.spark;
          for (let k = 1; k <= 5; k++) {
            const start = Math.max(0, head - COMET + ((k - 1) * COMET) / 5) / length;
            const end = Math.min(length, head - COMET + (k * COMET) / 5) / length;
            if (end <= start) continue;
            ctx.globalAlpha = (k / 5) ** 1.6 * e.glow;
            ctx.lineWidth = 1 + k * 0.32;
            ctx.beginPath();
            ctx.moveTo(...pointOn(curve, start));
            ctx.lineTo(...pointOn(curve, end));
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n, j) => {
        const hop = hops.get(j);
        const on = hop !== undefined && since >= hop * HOP_MS;
        n.glow += ((on ? 1 : 0) - n.glow) * Math.min(1, fade * 1.6);
        ctx.globalAlpha = (0.6 + n.glow * 0.4) * arrive;
        ctx.fillStyle = colors[colorOf(j)];
        ctx.beginPath();
        ctx.arc(n.x, n.y, j === i ? 3 + n.glow * 4 : 2 + n.glow * 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      rings = rings.filter(r => now - r.start < 900);
      ctx.strokeStyle = colors[colorOf(i)];
      ctx.lineWidth = 1.5;
      for (const r of rings) {
        const t = Math.max(0, (now - r.start) / 900);
        ctx.globalAlpha = (1 - t) * 0.7;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + (1 - (1 - t) ** 3) * r.size, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Name the active course on the graph itself.
      const { x, y, glow } = nodes[i];
      ctx.font = `600 16px ${font}`;
      ctx.textBaseline = "middle";
      const label = courses[i].code;
      const width = ctx.measureText(label).width;
      const lx = x + 16 + width > w ? x - 16 - width : x + 16;
      const ly = Math.min(h - 12, Math.max(12, y));
      // A dark outline around the letters keeps them readable without boxing out the threads behind.
      ctx.globalAlpha = glow;
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 7;
      ctx.lineJoin = "round";
      ctx.strokeText(label, lx, ly + 1);
      ctx.fillStyle = colors.text;
      ctx.fillText(label, lx, ly + 1);
      ctx.globalAlpha = 1;
    };

    const still = () => { if (reduced) draw(0, 0); };

    const select = (i: number) => {
      if (i === current) return;
      current = i;
      hops = hopsFrom(i);
      litFrom = performance.now();
      setActive(i);
      if (!reduced) rings.push({ x: nodes[i].x, y: nodes[i].y, start: litFrom, size: 34 });
      still();
    };

    const frame = (now: number) => {
      if (!introStart) {
        introStart = last = now;
        litFrom = lastSwitch = now + INTRO_MS;
      }
      // Small fixed steps keep the springs stable after a slow frame or a hidden tab.
      const elapsed = Math.min(1, Math.max(0, (now - last) / 1000));
      last = now;
      const steps = Math.max(1, Math.ceil(elapsed / 0.016));
      for (let s = 0; s < steps; s++) move(now, elapsed / steps);

      if (!pointer && now - lastSwitch > CYCLE_MS) {
        lastSwitch = now;
        step = (step + 1) % tour.length;
        select(tour[step]);
      }
      draw(now, elapsed);
      raf = requestAnimationFrame(frame);
    };

    const toLocal = (e: MouseEvent) => {
      const r = map.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onPointer = (e: PointerEvent) => {
      const at = toLocal(e);
      pointer = at;
      let best = -1, bestD = REACH;
      nodes.forEach((n, i) => {
        const d = Math.hypot(n.homeX - at.x, n.homeY - at.y);
        if (d < bestD) { best = i; bestD = d; }
      });
      if (best >= 0) select(best);
    };
    const onLeave = () => {
      pointer = null;
      lastSwitch = performance.now();
    };
    // A click sends a shockwave through the threads, which spring back.
    const onClick = (e: MouseEvent) => {
      if (reduced) return;
      const at = toLocal(e);
      nodes.forEach((n, i) => {
        if (i === LAST) return;
        const dx = n.x - at.x, dy = n.y - at.y;
        const d = Math.hypot(dx, dy) || 1;
        const force = 900 * Math.exp(-d / 170);
        n.vx += (dx / d) * force;
        n.vy += (dy / d) * force;
      });
      rings.push({ ...at, start: performance.now(), size: 220 });
    };

    readColors();
    layout();
    still();
    const ro = new ResizeObserver(() => { layout(); still(); });
    ro.observe(map);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === onScreen) return;
      onScreen = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (onScreen && !reduced) raf = requestAnimationFrame(frame);
    });
    io.observe(map);
    map.addEventListener("pointermove", onPointer);
    map.addEventListener("pointerdown", onPointer);
    map.addEventListener("pointerleave", onLeave);
    map.addEventListener("pointercancel", onLeave);
    map.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      map.removeEventListener("pointermove", onPointer);
      map.removeEventListener("pointerdown", onPointer);
      map.removeEventListener("pointerleave", onLeave);
      map.removeEventListener("pointercancel", onLeave);
      map.removeEventListener("click", onClick);
    };
  }, [reduced]);

  return (
    <figure className="graph">
      <div
        ref={mapRef}
        className="graph-map"
        role="img"
        aria-label={`Map of ${courses.length} Brooklyn College courses with a line from each prerequisite to the courses it leads to`}
      >
        <canvas ref={canvasRef} />
      </div>
      <figcaption key={active}>
        <strong>{course.title || course.code}</strong>
        {course.about && <p>{course.about}</p>}
      </figcaption>
    </figure>
  );
}
