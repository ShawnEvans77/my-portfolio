import { THREADS } from "../threads";

/** Three threads: a dim set, and a lit set shown down to wherever moveLight last put the light. */
export function Threads({ id, paths }: { id: string; paths: readonly string[] }) {
  return (
    <>
      <defs>
        <clipPath id={`${id}-lit`}><rect data-lit x="-3000" width="6000" height="0" /></clipPath>
        {/* Soft at both ends, so the front of the light is never cut off square. */}
        <linearGradient id={`${id}-spark`} data-spark gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-200" y2="-100">
          <stop offset="0" stopColor="var(--spark)" stopOpacity="0" />
          <stop offset="0.7" stopColor="var(--spark)" />
          <stop offset="1" stopColor="var(--spark)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {paths.map((d, i) => <path key={i} d={d} stroke={THREADS[i].color} className="thread" />)}
      <g clipPath={`url(#${id}-lit)`}>
        {paths.map((d, i) => <path key={i} d={d} stroke={THREADS[i].color} className="thread thread--lit" />)}
      </g>
      {paths.map((d, i) => <path key={i} d={d} stroke={`url(#${id}-spark)`} className="thread-head" />)}
    </>
  );
}

/** A point on the threads that turns on once the light reaches it. */
export function Stop({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g className="stop" data-on={on || undefined} transform={`translate(${x} ${y})`}>
      <circle className="stop-ring" r="7" />
      <circle className="stop-dot" r="7" />
    </g>
  );
}
