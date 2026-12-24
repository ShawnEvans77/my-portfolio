import type { CSSProperties } from "react";
import type { Project } from "../data";
import { Window } from "./Window";

type Props = { project: Project; index: number; onPick: (index: number) => void; onOpen: (index: number) => void };

/** One large screenshot with thumbnails to switch it. They fade into each other. */
export function Screenshots({ project, index, onPick, onOpen }: Props) {
  const { shots, title, frameBg, windowLabel } = project;
  const current = shots[index];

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
                data-shown={i === index || undefined}
                loading="lazy"
                decoding="async"
              />
            ))}
          </button>
        </Window>
        <figcaption key={index} aria-live="polite">{current.caption}</figcaption>
      </figure>

      <div className="shot-thumbs" role="group" aria-label={`${title} screenshots`} style={{ "--thumbs": Math.max(6, shots.length), "--phone-columns": shots.length % 3 ? 4 : 3 } as CSSProperties}>
        {shots.map((shot, i) => (
          <button
            key={shot.src}
            type="button"
            className="shot-thumb"
            style={{ background: frameBg }}
            onClick={() => onPick(i)}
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
