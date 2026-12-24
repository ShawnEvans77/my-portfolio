import type { ReactNode } from "react";

/** App window with three dots and a name in its title bar. */
export function Window({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="window">
      <span className="window-bar" aria-hidden="true">
        <span className="window-dots"><i /><i /><i /></span>
        <span className="window-label">{label}</span>
      </span>
      {children}
    </span>
  );
}
