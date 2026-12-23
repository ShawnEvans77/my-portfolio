import { useState, type CSSProperties } from "react";
import type { Project } from "../data";
import { prefersStill } from "../threads";
import { Weave } from "./Weave";
import { Window } from "./Window";

type Props = { project: Project; index: number; onPick: (index: number) => void; onOpen: (index: number) => void };

/** One large screenshot with thumbnails to switch it. A new pick is woven in over the last one. */
export function Screenshots({ project, index, onPick, onOpen }: Props) {
  const { shots, title, frameBg, windowLabel } = project;
  /** The screenshot being covered while a new one weaves in. `turn` restarts the weave on every pick. */
  const [under, setUnder] = useState<{ shot: number; turn: number } | null>(null);
  const current = shots[index];

  const pick = (i: number) => {
    if (i === index) return;
    if (!prefersStill()) setUnder(u => ({ shot: index, turn: (u?.turn ?? 0) + 1 }));
    onPick(i);
  };

  return (
    <div className="shots" data-reveal>
      <figure>
        <Window label={windowLabel}>
          <button
            type="button"
            className="shot-stage"
            style={{ background: frameBg }}
            onClick={() => onOpen(index)}
            aria-label={`Enlarge screenshot: ${current.caption}`}
          >
            {/* All of them stay mounted, so a pick is never waiting for its picture. The thumbnails load the same files. */}
            {shots.map((shot, i) => (
              <img
                key={shot.src}
                src={shot.src}
                alt={i === index ? shot.alt : ""}
                data-shot={i}
                data-shown={i === (under?.shot ?? index) || undefined}
                loading="lazy"
                decoding="async"
              />
            ))}
            {under && <Weave key={under.turn} src={current.src} background={frameBg} onDone={() => setUnder(null)} />}
          </button>
        </Window>
        <figcaption key={index} aria-live="polite">{current.caption}</figcaption>
      </figure>

      <div className="shot-thumbs" role="group" aria-label={`${title} screenshots`} style={{ "--columns": shots.length % 3 ? 4 : 3 } as CSSProperties}>
        {shots.map((shot, i) => (
          <button
            key={shot.src}
            type="button"
            className="shot-thumb"
            style={{ background: frameBg }}
            onClick={() => pick(i)}
            aria-label={shot.caption}
            aria-pressed={i === index}
          >
            <img src={shot.src} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </div>
  );
}
