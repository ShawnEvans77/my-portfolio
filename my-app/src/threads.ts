/** Three threads run the length of the page, in the course map's colors. */
export const THREADS = [
  { color: "var(--thread-cisc)", swing: 1 },
  { color: "var(--thread-math)", swing: -1 },
  { color: "var(--thread-other)", swing: 0.4 },
] as const;

/** Screens this wide have room for the threads between the columns. Keep in step with portfolio.css. */
const WIDE = "(min-width: 1024px)";
export const isWide = () => window.matchMedia(WIDE).matches;

/** How far the course map's first and last courses sit from its edges. The threads leave from the last one. */
export const MAP_PAD = 14;

export type Point = { x: number; y: number };

const SPARK = 110; // px of bright thread at the front of the light
export const SPARK_PEAK = 0.7; // its brightest point, which sits on the edge of the lit part

/** How far down the screen the light sits. It sits lower on short screens, so a jump from the nav still lights what it lands on. */
const readingLine = () => Math.max(innerHeight * 0.62, Math.min(innerHeight * 0.75, 560));

export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Paths ── */

/** Side-to-side curves down one vertical line, crossing at every stop. Continues a path that already ends at the first stop. */
export function braid(x: number, stops: readonly number[], swing: number) {
  return stops.slice(1).map((y, i) => {
    const from = stops[i];
    const side = x + swing * (i % 2 ? -1 : 1);
    const bend = (y - from) * 0.36;
    return ` C${side} ${from + bend} ${side} ${y - bend} ${x} ${y}`;
  }).join("");
}

/** Crosses from one vertical line to another, with the threads fanned apart in the middle. */
export function sweep(from: Point, to: Point, swing: number) {
  const drop = to.y - from.y;
  const fan = swing * drop * 0.2;
  return ` C${from.x} ${from.y + drop * 0.55 + fan} ${to.x} ${from.y + drop * 0.45 + fan} ${to.x} ${to.y}`;
}

/** Crossings every few hundred px, so a long run keeps braiding. Leaves out `from` and includes `to`. */
export function crossings(from: number, to: number, every = 380) {
  if (to <= from) return [];
  const n = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 1)) / n);
}

/* ── What the threads are tied to ── */

/** Finds the last match for something the threads are tied to. While developing, it reports a tie that a renamed class or id has broken. */
export function tiedTo(selector: string, root: ParentNode = document) {
  const found = root.querySelectorAll<HTMLElement>(selector);
  if (!found.length && import.meta.env.DEV) console.error(`Threads: nothing on the page matches "${selector}"`);
  return found.length ? found[found.length - 1] : null;
}

/** The point beside a section's heading where the threads tie on, in px from the top left of the window. */
export function besideHeading(section: Element): Point | null {
  const word = tiedTo("h2 .word", section)?.getBoundingClientRect();
  return word ? { x: word.right + 28, y: word.top + word.height * 0.56 } : null;
}

/** The college's dot, in px from the top left of the fan of threads. On small screens the fan is only a narrow strip. */
export const hubOf = (width: number, height: number): Point => (width < 60 ? { x: 8, y: 8 } : { x: 40, y: height / 2 });

/** The line between a project's screenshots and its text, in px from the left of its article. The threads run down it. */
export function railOf(article: HTMLElement) {
  const main = article.querySelector<HTMLElement>(".project-main")!;
  const shots = article.querySelector<HTMLElement>(".shots")!;
  const half = parseFloat(getComputedStyle(main).columnGap) / 2;
  return shots.offsetLeft < half ? shots.offsetLeft + shots.offsetWidth + half : shots.offsetLeft - half;
}

/* ── The light ── */

type Follower = { el: Element; top: number; measure: () => void; paint: (y: number) => void };

/** One light travels the whole page, so it passes from one section's threads to the next without a jump. */
const followers = new Set<Follower>();
let light = 0; // px from the top of the page
let last = 0;
let raf = 0;
let observer: ResizeObserver | undefined;

/** The light keeps to a line across the screen, which slides to the bottom as the page runs out. */
function target() {
  const left = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY);
  return scrollY + innerHeight - (innerHeight - readingLine()) * Math.min(1, left / innerHeight);
}

const paintAll = () => followers.forEach(f => f.paint(light - f.top));

function frame(now: number) {
  const to = target();
  const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
  last = now;
  // After a jump from the nav the light starts nearby and doesn't cross the whole page.
  if (Math.abs(to - light) > innerHeight) light = to - Math.sign(to - light) * innerHeight * 0.5;
  light += (to - light) * (1 - Math.exp(-dt * 7));
  if (Math.abs(to - light) < 0.5) light = to;
  paintAll();
  raf = light === to ? 0 : requestAnimationFrame(frame);
}

function wake() {
  // Without motion the light still marks the reader's place, but it moves only with the scroll.
  if (prefersStill()) {
    light = target();
    paintAll();
  } else if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
}

function remeasure() {
  followers.forEach(f => {
    f.measure();
    f.top = f.el.getBoundingClientRect().top + scrollY;
  });
  // Newly measured threads are on the page only after React renders them.
  requestAnimationFrame(paintAll);
  wake();
}

/**
 * Tells a section where the light is as the reader scrolls. `measure` runs whenever the layout changes,
 * and `paint` gets the light's distance from the top of the element. Returns a cleanup function.
 */
export function followLight(el: Element, measure: () => void, paint: (y: number) => void) {
  const follower: Follower = { el, top: 0, measure, paint };
  followers.add(follower);
  if (!observer) {
    observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    window.addEventListener("scroll", wake, { passive: true });
    document.fonts.ready.then(() => { if (observer) remeasure(); });
  }
  observer.observe(el);

  return () => {
    followers.delete(follower);
    observer?.unobserve(el);
    if (followers.size) return;
    observer?.disconnect();
    observer = undefined;
    window.removeEventListener("scroll", wake);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}

const set = (el: Element | null, name: string, value: number) => {
  const next = value.toFixed(1);
  if (el && el.getAttribute(name) !== next) el.setAttribute(name, next);
};

/** Lights an svg's <Threads> from `top` down to `y`, with a bright front that runs out past `end`. */
export function moveLight(svg: SVGSVGElement, top: number, y: number, end: number) {
  const at = Math.min(end, Math.max(top, y));
  const lit = svg.querySelector("[data-lit]");
  set(lit, "y", top - 4);
  set(lit, "height", at === top ? 0 : at - top + 4);
  const front = Math.min(end + SPARK * 2, Math.max(top - SPARK, y));
  const spark = svg.querySelector("[data-spark]");
  set(spark, "y1", front - SPARK * SPARK_PEAK);
  set(spark, "y2", front + SPARK * (1 - SPARK_PEAK));
}
