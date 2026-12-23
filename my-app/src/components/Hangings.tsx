import { useState, type CSSProperties } from "react";
import type { Hanging, Shot } from "../data";
import { prefersStill } from "../threads";
import { Weave } from "./Weave";
import { Window } from "./Window";

type HungProps = { shot: Hanging; index: number; onOpen: () => void };

/** One large screenshot, woven in the first time it is seen. */
function Hung({ shot, index, onOpen }: HungProps) {
  const { src, alt, caption, width, height, label, hidden } = shot;
  const [woven, setWoven] = useState(false);
  const [revealed, setRevealed] = useState(!hidden);
  const [turn, setTurn] = useState(0);
  const shown = revealed ? src : hidden!.src;
  const other = revealed ? hidden?.src : src;

  const flip = () => {
    setRevealed(r => !r);
    if (prefersStill()) return;
    setTurn(t => t + 1);
    setWoven(false);
  };

  return (
    <figure className="hung" data-reveal>
      <Window label={label}>
        <button
          type="button"
          className="hung-stage"
          style={{ aspectRatio: `${width} / ${height}` }}
          onClick={hidden ? flip : onOpen}
          aria-label={hidden ? (revealed ? "Hide the Pokémon" : "Reveal the Pokémon") : `Enlarge screenshot: ${caption}`}
          data-flips={hidden ? "" : undefined}
        >
          {/* After the first weave, a flip covers the picture that was there before. */}
          {turn > 0 && !woven && other && <img src={other} alt="" width={width} height={height} className="hung-under" />}
          <img
            src={shown}
            alt={revealed ? alt : hidden!.alt}
            width={width}
            height={height}
            data-shot={index}
            data-woven={woven || undefined}
            className="hung-picture"
            loading="lazy"
            decoding="async"
          />
          {!woven && <Weave key={turn} src={shown} onDone={() => setWoven(true)} />}
        </button>
      </Window>
      <figcaption>
        {caption}
        {hidden && <button type="button" className="hung-flip" onClick={flip}>{revealed ? "Hide it again" : "Show the answer"}</button>}
      </figcaption>
    </figure>
  );
}

type Props = { hangings: readonly Hanging[]; everyShot: readonly Shot[]; onOpen: (index: number) => void };

/** Large screenshots below a project's text. The threads pass behind one that fills the page, or between two. */
export function Hangings({ hangings, everyShot, onOpen }: Props) {
  if (!hangings.length) return null;
  const ratio = hangings[0].width / hangings[0].height;
  return (
    <div className={hangings.length > 1 ? "hangings hangings--pair" : "hangings"} style={{ "--ratio": ratio.toFixed(3) } as CSSProperties}>
      {hangings.map(shot => {
        const index = everyShot.indexOf(shot);
        return <Hung key={shot.src} shot={shot} index={index} onOpen={() => onOpen(index)} />;
      })}
    </div>
  );
}
