import { WIDE } from "./threads";

const STEP = 7; // px between the points of a thread
const TOUCH = 26; // how close the pointer has to pass to pluck a thread
const WAVE = 900; // px per second that a pluck travels along a thread
const COMET = 60; // px of bright thread behind each moving light
const FLOW = 170; // px per second the lights move
const GAP = 540; // px between one light and the next
const SVG = "http://www.w3.org/2000/svg";

type Letter = { left: number; right: number; top: number; bottom: number };
type Options = { still: boolean; onArrive: (arrived: boolean) => void };

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/**
 * Draws three threads through the letters of a heading on two canvases, one behind the text and one in front.
 * Each thread goes over every other letter. A pointer that crosses a thread plucks it, and the wave runs along it.
 */
export function weaveThrough(footer: HTMLElement, behind: HTMLCanvasElement, front: HTMLCanvasElement, { still, onArrive }: Options) {
  const back = behind.getContext("2d")!;
  const over = front.getContext("2d")!;
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(name).trim();
  const colors = [color("--thread-cisc"), color("--thread-math"), color("--thread-other")];
  const ink = color("--ink"), spark = color("--spark");

  let width = 0, height = 0, n = 0, length = 0, line = 2, edge = 3.4;
  let xs = new Float32Array(), ys = new Float32Array(), nx = new Float32Array(), ny = new Float32Array(), amp = new Float32Array();
  let bend: Float32Array[] = [], speed: Float32Array[] = [], px: Float32Array[] = [], py: Float32Array[] = [];
  let turnRate = 0; // how fast the threads wind around each other, per px
  let clips: Path2D[] = [];
  let stops: { y: number; s: number }[] = []; // how far along the threads the light is, for each height on the page
  let lightY = -Infinity, raf = 0, last = 0;
  let pointer: { x: number; y: number } | null = null;

  const measure = () => {
    const box = footer.getBoundingClientRect();
    const wide = window.matchMedia(WIDE).matches;
    const heading = footer.querySelector("h2")!;
    const size = parseFloat(getComputedStyle(heading).fontSize);
    const letters: Letter[] = Array.from(heading.querySelectorAll(".letter"), el => {
      const r = el.getBoundingClientRect();
      return { left: r.left - box.left, right: r.right - box.left, top: r.top - box.top, bottom: r.bottom - box.top };
    });
    const rows: Letter[][] = [];
    for (const l of letters) {
      const row = rows.at(-1);
      if (row && Math.abs(row[0].top - l.top) < size * 0.5) row.push(l);
      else rows.push([l]);
    }
    const dot = footer.querySelector(".contact-stop")!.getBoundingClientRect();
    const end = { x: dot.left + dot.width / 2 - box.left, y: dot.top + dot.height / 2 - box.top };
    const gutter = parseFloat(getComputedStyle(footer).paddingLeft);

    width = box.width;
    height = box.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [behind, front]) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    line = Math.min(2.2, Math.max(1.3, size * 0.016));
    // Small letters would lose too much of themselves, so there only one thread goes over each, with a thinner edge.
    const small = size < 90;
    edge = small ? 2.6 : 3.4;

    // The rows are read back and forth, always leaving the last one on the left, where the email address starts.
    const mid = (row: Letter[]) => (row[0].top + row[0].bottom) / 2 + size * 0.09; // the middle of the small letters
    let leftward = rows.length % 2 === 1;
    const startX = wide || leftward ? width - gutter : gutter * 0.5;
    const first = mid(rows[0]);
    const turn = Math.min(gutter, 60);
    let d = `M${startX} 0 L${startX} ${first * 0.4}`;
    const side = (row: Letter[], entering: boolean) => (leftward === entering ? row.at(-1)!.right : row[0].left);
    d += ` C${startX} ${first} ${startX} ${first} ${side(rows[0], true)} ${first}`;
    rows.forEach((row, i) => {
      const y = mid(row), out = leftward ? -1 : 1;
      const x = side(row, false);
      d += ` L${x} ${y}`;
      const next = rows[i + 1];
      if (next) {
        leftward = !leftward;
        const x2 = side(next, true);
        const bulge = out < 0 ? Math.min(x, x2) - turn : Math.max(x, x2) + turn;
        d += ` C${bulge} ${y} ${bulge} ${mid(next)} ${x2} ${mid(next)}`;
      } else {
        d += ` C${x - turn * 1.1} ${y} ${end.x} ${y + (end.y - y) * 0.3} ${end.x} ${end.y}`;
      }
    });

    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    length = path.getTotalLength();
    n = Math.max(8, Math.round(length / STEP));
    [xs, ys, nx, ny, amp] = Array.from({ length: 5 }, () => new Float32Array(n + 1));
    [bend, speed, px, py] = Array.from({ length: 4 }, () => colors.map(() => new Float32Array(n + 1)));
    turnRate = (Math.PI * 2) / Math.max(90, size * 1.9);
    const top = first - size * 0.5, bottom = mid(rows.at(-1)!) + size * 0.5;
    const from = rows[0][0].left, to = Math.max(...rows.map(r => r.at(-1)!.right));
    for (let i = 0; i <= n; i++) {
      const p = path.getPointAtLength((i / n) * length);
      xs[i] = p.x;
      ys[i] = p.y;
    }
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n, i + 1);
      const dx = xs[b] - xs[a], dy = ys[b] - ys[a], d = Math.hypot(dx, dy) || 1;
      nx[i] = -dy / d;
      ny[i] = dx / d;
      // Wide swings among the letters, narrow ones outside, and all three together at both ends.
      const inside = ys[i] > top && ys[i] < bottom ? smooth(Math.min(xs[i] - from, to - xs[i]) / (size * 0.6) + 0.5) : 0;
      const s = (i / n) * length;
      amp[i] = (8 + (size * 0.15 - 8) * inside) * smooth(s / 90) * smooth((length - s) / 90);
    }

    clips = colors.map((_, t) => {
      const clip = new Path2D();
      letters.forEach((l, i) => {
        if (small ? i % 3 === t : (i + t) % 2 === 0) clip.rect(l.left, l.top, l.right - l.left, l.bottom - l.top);
      });
      return clip;
    });
    const lead = first * 0.75;
    stops = [{ y: 0, s: 0 }, { y: lead, s: Math.min(length, first) }, { y: end.y, s: length }];
    draw(performance.now());
  };

  /** How far along the threads the light has come, from how far down the page it is. */
  const progress = () => {
    if (lightY <= 0 || !stops.length) return 0;
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1], b = stops[i];
      if (lightY < b.y) return a.s + ((b.s - a.s) * (lightY - a.y)) / (b.y - a.y);
    }
    return length;
  };

  const stroke = (ctx: CanvasRenderingContext2D, t: number, from: number, to: number) => {
    const x = px[t], y = py[t];
    const a = Math.max(0, Math.floor(from)), b = Math.min(n, Math.ceil(to));
    if (b <= a) return;
    ctx.beginPath();
    ctx.moveTo(x[a], y[a]);
    for (let i = a + 1; i < b; i++) ctx.quadraticCurveTo(x[i], y[i], (x[i] + x[i + 1]) / 2, (y[i] + y[i + 1]) / 2);
    ctx.lineTo(x[b], y[b]);
    ctx.stroke();
  };

  const draw = (now: number) => {
    if (!n) return;
    const drift = still ? 0 : now * 0.0006;
    for (let t = 0; t < colors.length; t++) {
      const phase = (t * Math.PI * 2) / 3;
      for (let i = 0; i <= n; i++) {
        const off = amp[i] * Math.sin(((i / n) * length) * turnRate + phase - drift) + bend[t][i];
        px[t][i] = xs[i] + nx[i] * off;
        py[t][i] = ys[i] + ny[i] * off;
      }
    }
    const lit = (progress() / length) * n;
    const perPx = n / length;

    for (const ctx of [back, over]) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = ctx.lineJoin = "round";
    }
    colors.forEach((c, t) => {
      const lights = (ctx: CanvasRenderingContext2D) => {
        if (still) return;
        ctx.strokeStyle = spark;
        ctx.lineWidth = line * 1.3;
        for (let s = ((now * FLOW) / 1000 + t * 190) % GAP; s < length + COMET; s += GAP) {
          for (let k = 0; k < 4; k++) {
            const head = Math.min(lit, (s - (k * COMET) / 4) * perPx);
            ctx.globalAlpha = (1 - k / 4) ** 1.5;
            stroke(ctx, t, (s - ((k + 1) * COMET) / 4) * perPx, head);
          }
        }
        ctx.globalAlpha = 1;
      };
      back.strokeStyle = c;
      back.globalAlpha = 0.2;
      back.lineWidth = 1;
      stroke(back, t, 0, n);
      back.globalAlpha = 0.9;
      back.lineWidth = line;
      stroke(back, t, 0, lit);
      back.globalAlpha = 1;
      lights(back);

      // Over a letter, a dark edge on both sides of the thread lifts it off the text.
      over.save();
      over.clip(clips[t]);
      over.lineCap = "butt";
      over.strokeStyle = ink;
      over.lineWidth = line * edge;
      stroke(over, t, 0, lit);
      over.strokeStyle = c;
      over.lineWidth = line * 1.15;
      stroke(over, t, 0, lit);
      lights(over);
      over.restore();
    });
  };

  /** Moves the plucks along the threads. Small fixed steps keep the waves stable. */
  const ripple = (dt: number) => {
    const steps = Math.max(1, Math.ceil(dt / 0.004));
    const h = dt / steps;
    const pull = (WAVE / (length / n)) ** 2;
    for (let k = 0; k < steps; k++) {
      for (let t = 0; t < colors.length; t++) {
        const u = bend[t], v = speed[t];
        for (let i = 1; i < n; i++) v[i] += (pull * (u[i - 1] - 2 * u[i] + u[i + 1]) - 30 * u[i] - 2.4 * v[i]) * h;
        for (let i = 1; i < n; i++) u[i] += v[i] * h;
      }
    }
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    ripple(dt);
    draw(now);
    raf = requestAnimationFrame(frame);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const box = footer.getBoundingClientRect();
    const at = { x: e.clientX - box.left, y: e.clientY - box.top };
    const was = pointer ?? at;
    pointer = at;
    const dx = at.x - was.x, dy = at.y - was.y, moved = dx * dx + dy * dy;
    if (!moved) return;
    for (let t = 0; t < colors.length; t++) {
      for (let i = 1; i < n; i++) {
        // Distance to the whole stretch the pointer crossed, so a fast pass doesn't skip a thread.
        const k = Math.min(1, Math.max(0, ((px[t][i] - was.x) * dx + (py[t][i] - was.y) * dy) / moved));
        const d = Math.hypot(px[t][i] - was.x - dx * k, py[t][i] - was.y - dy * k);
        if (d >= TOUCH) continue;
        const push = (dx * nx[i] + dy * ny[i]) * 16 * (1 - d / TOUCH);
        speed[t][i] = Math.min(700, Math.max(-700, speed[t][i] + push));
      }
    }
  };
  const onLeave = () => { pointer = null; };

  const io = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (!entry.isIntersecting || still) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  });
  io.observe(footer);
  if (!still) {
    footer.addEventListener("pointermove", onMove);
    footer.addEventListener("pointerleave", onLeave);
  }

  return {
    measure,
    light: (y: number) => {
      lightY = y;
      onArrive(progress() >= length - 1);
      if (still) draw(0);
    },
    stop: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      footer.removeEventListener("pointermove", onMove);
      footer.removeEventListener("pointerleave", onLeave);
    },
  };
}
