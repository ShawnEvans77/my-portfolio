import type { PointerEvent } from "react";

const REACH = 1.1; // how far the pointer's pull extends, in em

/** Lifts and colors the letters nearest the mouse. Spread onto the heading that holds <Letters>. */
export const letterPull = {
  onPointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const reach = parseFloat(getComputedStyle(e.currentTarget).fontSize) * REACH;
    for (const el of e.currentTarget.querySelectorAll<HTMLElement>(".letter")) {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      el.style.setProperty("--pull", Math.max(0, 1 - d / reach).toFixed(3));
    }
  },
  onPointerLeave(e: PointerEvent<HTMLElement>) {
    for (const el of e.currentTarget.querySelectorAll<HTMLElement>(".letter")) el.style.setProperty("--pull", "0");
  },
};
