/** Threads shared by the projects and experience sections, in the course map's colors. */
export const THREADS = [
  { color: "var(--thread-cisc)", swing: 1 },
  { color: "var(--thread-math)", swing: -1 },
  { color: "var(--thread-other)", swing: 0.4 },
] as const;

const SPARK = 110; // px of bright thread at the front of the light
const READING_LINE = 0.62; // how far down the screen the light sits

/** Side-to-side curves down one vertical line, crossing at every stop. Continues a path that already ends at the first stop. */
export function braid(x: number, stops: readonly number[], swing: number) {
  return stops.slice(1).map((y, i) => {
    const from = stops[i];
    const side = x + swing * (i % 2 ? -1 : 1);
    const bend = (y - from) * 0.36;
    return ` C${side} ${from + bend} ${side} ${y - bend} ${x} ${y}`;
  }).join("");
}

/**
 * Runs a light down an element as the reader scrolls. `measure` returns where the light may travel,
 * in px from the top of the element, and `paint` draws it. Returns a cleanup function.
 */
export function followReader(
  el: HTMLElement,
  measure: () => { start: number; end: number },
  paint: (y: number) => void,
) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let start = 0, end = 0, y = -Infinity, last = 0, raf = 0;

  const target = () => Math.min(end, Math.max(start, innerHeight * READING_LINE - el.getBoundingClientRect().top));
  const frame = (now: number) => {
    const to = target();
    const from = y;
    const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    // After a jump from the nav the light starts nearby and doesn't cross the whole page.
    if (Math.abs(to - y) > innerHeight) y = to - Math.sign(to - y) * innerHeight * 0.5;
    y += (to - y) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to - y) < 0.5) y = to;
    if (y !== from) paint(y);
    raf = requestAnimationFrame(frame);
  };
  const remeasure = () => {
    ({ start, end } = measure());
    y = still ? target() : Math.min(end, Math.max(start, y));
    paint(y);
  };

  remeasure();
  const ro = new ResizeObserver(remeasure);
  ro.observe(el);
  document.fonts.ready.then(() => { if (el.isConnected) remeasure(); });
  const io = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    if (!entry.isIntersecting || still) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  });
  io.observe(el);
  // Without motion the light still marks the reader's place, but it moves only with the scroll.
  const onScroll = () => { y = target(); paint(y); };
  if (still) window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("scroll", onScroll);
  };
}

/** Lights an svg's <Threads> from `top` down to `y`, with a bright front that runs out past `end`. */
export function moveLight(svg: SVGSVGElement, top: number, y: number, end: number) {
  const at = Math.min(end, Math.max(top, y));
  const lit = svg.querySelector("[data-lit]");
  lit?.setAttribute("y", String(top - 4));
  lit?.setAttribute("height", String(at === top ? 0 : at - top + 4));
  // The light follows the reader into the next set of threads, so each set keeps drawing its own part of it.
  const front = y >= end + SPARK ? end + SPARK * 2 : y;
  const spark = svg.querySelector("[data-spark]");
  spark?.setAttribute("y1", String(front - SPARK * 0.7));
  spark?.setAttribute("y2", String(front + SPARK * 0.3));
}
