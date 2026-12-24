import type { CSSProperties } from "react";
import type { Hanging } from "../data";
import { Window } from "./Window";

type Props = {
  hangings: readonly Hanging[];
  /** The first one's place among all of the project's screenshots, which the full-size view steps through. */
  firstIndex: number;
  onOpen: (index: number) => void;
};

/** Large screenshots below a project's text. The threads pass behind one that fills the page, or between two. */
export function Hangings({ hangings, firstIndex, onOpen }: Props) {
  if (!hangings.length) return null;
  const ratio = hangings[0].width / hangings[0].height;
  return (
    <div className={`hangings hangings--${hangings.length > 1 ? "pair" : "single"}`} style={{ "--ratio": ratio.toFixed(3) } as CSSProperties}>
      {hangings.map(({ src, alt, caption, width, height, label }, i) => {
        const index = firstIndex + i;
        return (
          <figure key={src} className="hung" data-reveal>
            <Window label={label}>
              <button type="button" className="hung-stage" onClick={() => onOpen(index)} aria-label={`Enlarge screenshot: ${caption}`}>
                <img src={src} alt={alt} width={width} height={height} data-shot={index} loading="lazy" decoding="async" />
              </button>
            </Window>
            <figcaption>{caption}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
