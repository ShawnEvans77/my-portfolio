/**
 * A picture drawn twice, each copy masked to every other strip. The two halves slide in from
 * opposite sides and close up like cloth on a loom. The parent decides when they start.
 */
export function Weave({ src, background, onDone }: { src: string; background?: string; onDone?: () => void }) {
  return (
    <span className="weave" aria-hidden="true" onAnimationEnd={e => { if (e.animationName === "weave-right") onDone?.(); }}>
      <span className="weft weft--left" style={{ background }}><img src={src} alt="" /></span>
      <span className="weft weft--right" style={{ background }}><img src={src} alt="" /></span>
    </span>
  );
}
