import type { CSSProperties } from "react";

/** Splits text so each letter can rise into place. The parent heading or link needs an aria-label. */
export function Letters({ text }: { text: string }) {
  const words = text.split(" ");
  return words.map((word, w) => {
    const start = words.slice(0, w).join(" ").length;
    return (
      <span key={w} aria-hidden="true">
        {w > 0 && " "}
        <span className="word">
          {Array.from(word).map((ch, i) => (
            <span key={i} className="letter" style={{ "--i": start + i } as CSSProperties}>
              <span>{ch}</span>
            </span>
          ))}
        </span>
      </span>
    );
  });
}
