import { useEffect, useRef, useState, type CSSProperties } from "react";
import { email } from "../data";
import { letterPull } from "../letterPull";
import { THREADS, followLight, isWide, type Point } from "../threads";
import { Letters } from "./Letters";
import { ProfileLinks } from "./ProfileLinks";
import { Stop } from "./Threads";

const FRONT = 0.06; // length of the bright front, as a share of the whole thread

type Route = { from: Point; turn: number; to: Point };

/** Comes down the right side of the page, clear of the heading, then turns in to the email address. */
function routePath({ from, turn, to }: Route, swing: number) {
  const side = from.x + swing * 9;
  const deep = to.y - turn;
  const across = from.x - to.x;
  const fan = swing * 24 + 14; // opens mostly downward, away from the heading
  return `M${from.x} ${from.y}`
    + ` C${side} ${turn * 0.36} ${side} ${turn * 0.64} ${from.x} ${turn}`
    + ` C${from.x - swing * 9} ${turn + deep * 0.7 + fan} ${from.x - across * 0.22} ${to.y + fan} ${to.x + across * 0.5} ${to.y + fan * 0.55}`
    + ` S${to.x + across * 0.12} ${to.y} ${to.x} ${to.y}`;
}

/**
 * The end of the page, where the threads stop at the email address. They turn sideways here, and <Threads> only
 * lights from top to bottom, so these are lit along their length instead.
 */
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [arrived, setArrived] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const footer = ref.current;
    const row = rowRef.current;
    const svg = svgRef.current;
    if (!footer || !row || !svg) return;
    let turn = 0, end = 1, down = 0.5;

    const measure = () => {
      const box = footer.getBoundingClientRect();
      const rowBox = row.getBoundingClientRect();
      const button = row.querySelector("button")!.getBoundingClientRect();
      const right = box.width - parseFloat(getComputedStyle(footer).paddingRight);
      const to = { x: button.right - box.left + 36, y: rowBox.top + rowBox.height / 2 - box.top };
      turn = to.y * 0.55;
      // The light runs along the bottom stretch while the reader covers the rest of the page.
      end = to.y + (box.height - to.y) * 0.7;
      down = turn / (turn + (to.y - turn) * 0.6 + right - to.x);
      setRoute(isWide() ? { from: { x: right, y: 0 }, turn, to } : null);
    };
    const paint = (y: number) => {
      const t = y < turn ? (y / turn) * down : down + ((y - turn) / (end - turn)) * (1 - down);
      const at = Math.min(1 + FRONT, Math.max(0, t));
      svg.style.setProperty("--at", at.toFixed(4));
      setArrived(at >= 1);
    };
    return followLight(footer, measure, paint);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <footer ref={ref} id="contact" className="contact">
      <svg ref={svgRef} className="contact-threads" style={{ "--front": FRONT } as CSSProperties} aria-hidden="true">
        {route && THREADS.map(t => {
          const d = routePath(route, t.swing);
          return (
            <g key={t.color}>
              <path d={d} stroke={t.color} className="thread" />
              <path d={d} stroke={t.color} pathLength={1} className="thread thread--lit" />
              <path d={d} stroke="var(--spark)" pathLength={1} className="thread-head" />
            </g>
          );
        })}
        {route && <Stop {...route.to} on={arrived} />}
      </svg>
      <h2 aria-label="Let’s work together" data-reveal {...letterPull}><Letters text="let’s work together" /></h2>
      <div ref={rowRef} className="contact-email" data-on={arrived || undefined}>
        <a href={`mailto:${email}`}>{email}</a>
        <button type="button" onClick={copy}>
          <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
        </button>
      </div>
      <div className="contact-bottom">
        <span>Shawn Anthony Evans, 2026</span>
        <p className="hero-links">
          <ProfileLinks />
        </p>
      </div>
    </footer>
  );
}
