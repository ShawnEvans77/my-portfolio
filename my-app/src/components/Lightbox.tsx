import { useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Shot } from "../data";

type Props = {
  title: string;
  shots: readonly Shot[];
  /** The screenshot shown at full size, or null while the dialog is closed. */
  index: number | null;
  onStep: (index: number) => void;
  onClose: () => void;
};

/** Every screenshot of a project at full size. */
export function Lightbox({ title, shots, index, onStep, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const shot = index === null ? null : shots[index];

  useLayoutEffect(() => {
    const dialog = ref.current!;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
  }, [index]);

  const step = (dir: number) => onStep(((index ?? 0) + dir + shots.length) % shots.length);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  // A click that lands on the dialog itself, not its contents, is on the empty area around the image.
  const onClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={`${title} screenshots, full size`}
      onKeyDown={onKeyDown}
      onClick={onClick}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClose={() => { if (index !== null) onClose(); }}
    >
      {shot && (
        <>
          <img src={shot.src} alt={shot.alt} />
          <div className="lightbox-bar">
            <p aria-live="polite">{shot.caption}</p>
            <button type="button" onClick={() => step(-1)} aria-label="Previous screenshot"><ChevronLeft aria-hidden="true" /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next screenshot"><ChevronRight aria-hidden="true" /></button>
            <button type="button" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
          </div>
        </>
      )}
    </dialog>
  );
}
