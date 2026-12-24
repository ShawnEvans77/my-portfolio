import courses from "./courseGraph.json";

// What the hero's map knows about the courses. CourseGraph.tsx draws it.

export { courses };
export type ThreadColor = "cisc" | "math" | "other";
export type Curve = readonly [number, number, number, number, number, number, number, number];

export const LEVELS = Math.max(...courses.map(c => c.level)) + 1;
/** Which of the thread colors a course is drawn in. */
export const threadOf = courses.map((c): ThreadColor => {
  const subject = c.code.split(" ")[0];
  return subject === "CISC" ? "cisc" : subject === "MATH" ? "math" : "other";
});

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
export const before = courses.map((_, i) => reach(i, j => courses[j].needs));
export const after = courses.map((_, i) => reach(i, j => leadsTo[j]));

/** Courses in each level, ordered so linked courses sit near each other and fewer lines cross. */
export const columns = (() => {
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
export const LAST = columns.at(-1)![0];

/** Courses shown in turn while nobody is pointing: the ones with a long road in and out. */
export const tour = courses
  .map((_, i) => i)
  .filter(i => before[i].size >= 4)
  .sort((a, b) => before[b].size + after[b].size - before[a].size - after[a].size)
  .slice(0, 12)
  .sort((a, b) => ((a * 7) % 12) - ((b * 7) % 12));

/** How many links each course is from the active one, going back through prerequisites and on to later courses. */
export function hopsFrom(start: number) {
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

export function pointOn([x0, y0, x1, y1, x2, y2, x3, y3]: Curve, t: number) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3] as const;
}

export function curveLength(curve: Curve) {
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
