import { useEffect, useRef, useState } from "react";
import { MAP_PAD, THREADS, WIDE, besideHeading, braid, crossings, followLight, moveLight, sweep, type Point } from "../threads";
import { Stop, Threads } from "./Threads";

type Route = { from: Point; land: number; hub: Point; to: Point };

/** Leaves the last course on the map, passes through the college, and ends beside the projects heading. */
export function Trunk() {
  const ref = useRef<SVGSVGElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let now: Route | null = null;

    const measure = () => {
      const map = document.querySelector(".graph-map")?.getBoundingClientRect();
      const hub = svg.parentElement!.querySelector(".edu-hub")?.getBoundingClientRect();
      const projects = document.getElementById("projects");
      now = null;
      if (map && hub && projects && window.matchMedia(WIDE).matches) {
        const box = svg.getBoundingClientRect();
        const local = (x: number, y: number) => ({ x: x - box.left, y: y - box.top });
        const to = besideHeading(projects);
        const at = local(hub.left + hub.width / 2, hub.top + hub.height / 2);
        now = {
          from: local(map.right - MAP_PAD, map.top + map.height / 2),
          land: Math.min(0, at.y - 220),
          hub: at,
          to: local(to.x, to.y),
        };
      }
      setRoute(now);
    };
    const paint = (y: number) => {
      if (!now) return;
      moveLight(svg, now.from.y, y, now.to.y);
      setReached(y >= now.hub.y);
    };
    return followLight(svg.parentElement!, measure, paint);
  }, []);

  const path = ({ from, land, hub, to }: Route, swing: number) =>
    `M${from.x} ${from.y}${sweep(from, { x: hub.x, y: land }, swing)}${braid(hub.x, [land, ...crossings(land, hub.y, 260)], swing * 14)}${sweep(hub, to, swing * 0.6)}`;

  return (
    <svg ref={ref} className="trunk" aria-hidden="true">
      {route && (
        <>
          <Threads id="trunk" paths={THREADS.map(t => path(route, t.swing))} />
          <Stop {...route.hub} on={reached} />
        </>
      )}
    </svg>
  );
}
