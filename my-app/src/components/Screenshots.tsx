import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Project } from "../data";
import { Window } from "./Window";

/** One large screenshot, thumbnails to switch it, and a full-size view in a dialog. */
export function Screenshots({ project }: { project: Project }) {
  const { shots, title, frameBg, windowLabel } = project;
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const current = shots[index];

  const step = (dir: number) => setIndex(i => (i + dir + shots.length) % shots.length);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  // A click that lands on the dialog itself, not its contents, is on the empty area around the image.
  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  };

  return (
    <div className="shots" data-reveal>
      <figure>
        <Window label={windowLabel}>
          <button
            type="button"
            className="shot-stage"
            style={{ background: frameBg }}
            onClick={() => dialogRef.current?.showModal()}
            aria-label={`Enlarge screenshot: ${current.caption}`}
          >
            {/* All of them stay mounted so one can fade into the next. The thumbnails load the same files. */}
            {shots.map((shot, i) => (
              <img
                key={shot.src}
                src={shot.src}
                alt={i === index ? shot.alt : ""}
                data-shown={i === index || undefined}
                loading="lazy"
                decoding="async"
              />
            ))}
          </button>
        </Window>
        <figcaption key={index} aria-live="polite">{current.caption}</figcaption>
      </figure>

      <div className="shot-thumbs" role="group" aria-label={`${title} screenshots`}>
        {shots.map((shot, i) => (
          <button
            key={shot.src}
            type="button"
            className="shot-thumb"
            style={{ background: frameBg }}
            onClick={() => setIndex(i)}
            aria-label={shot.caption}
            aria-pressed={i === index}
          >
            <img src={shot.src} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={`${title} screenshots, full size`}
        onKeyDown={onKeyDown}
        onClick={onDialogClick}
      >
        <img src={current.src} alt={current.alt} loading="lazy" />
        <div className="lightbox-bar">
          <p>{current.caption}</p>
          <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => step(1)} aria-label="Next screenshot"><ChevronRight aria-hidden="true" /></button>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close"><X aria-hidden="true" /></button>
        </div>
      </dialog>
    </div>
  );
}
