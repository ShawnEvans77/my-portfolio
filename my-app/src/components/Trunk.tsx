import { useEffect, useRef, useState } from "react";
import { MAP_PAD, THREADS, besideHeading, braid, crossings, followLight, hubOf, isWide, moveLight, sweep, tiedTo, type Point } from "../threads";
import { Threads } from "./Threads";

type Route = { from: Point; land: number; hub: Point; to: Point };

/** Leaves the last course on the map, passes through the college, and ends beside the projects heading. */
export function Trunk({ onReach }: { onReach: (reached: boolean) => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const [route, setRoute] = useState<Route | null>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let now: Route | null = null;
    let hubY = Infinity;

    const measure = () => {
      const map = tiedTo(".graph-map")?.getBoundingClientRect();
      const fan = tiedTo(".edu-threads", svg.parentElement!);
      const projects = tiedTo("#projects");
      const to = projects && besideHeading(projects);
      now = null;
      if (fan) {
        const box = svg.parentElement!.getBoundingClientRect();
        const local = (x: number, y: number) => ({ x: x - box.left, y: y - box.top });
        const corner = fan.getBoundingClientRect();
        // Worked out from the fan's box, because Education has not redrawn the dot yet when this runs.
        const dot = hubOf(fan.clientWidth, fan.clientHeight);
        const at = local(corner.left + dot.x, corner.top + dot.y);
        hubY = at.y;
        // Phones have no room for the trunk, but the light still has to reach the hub.
        if (map && to && isWide()) {
          now = {
            from: local(map.right - MAP_PAD, map.top + map.height / 2),
            land: Math.min(0, at.y - 220),
            hub: at,
            to: local(to.x, to.y),
          };
        }
      }
      setRoute(now);
    };
    const paint = (y: number) => {
      if (now) moveLight(svg, now.from.y, y, now.to.y);
      onReach(y >= hubY);
    };
    return followLight(svg.parentElement!, measure, paint);
  }, [onReach]);

  const path = ({ from, land, hub, to }: Route, swing: number) =>
    `M${from.x} ${from.y}${sweep(from, { x: hub.x, y: land }, swing)}${braid(hub.x, [land, ...crossings(land, hub.y, 260)], swing * 14)}${sweep(hub, to, swing * 0.6)}`;

  return (
    <svg ref={ref} className="trunk" aria-hidden="true">
      {route && <Threads id="trunk" paths={THREADS.map(t => path(route, t.swing))} />}
    </svg>
  );
}
