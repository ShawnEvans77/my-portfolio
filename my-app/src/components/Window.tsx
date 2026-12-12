import type { ReactNode } from "react";

/** App window with three dots. The label is left off at small sizes. */
export function Window({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <span className={label ? "window" : "window window--small"}>
      <span className="window-bar" aria-hidden="true">
        <span className="window-dots"><i /><i /><i /></span>
        {label && <span className="window-label">{label}</span>}
      </span>
      {children}
    </span>
  );
}
