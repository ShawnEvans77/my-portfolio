import { flushSync } from "react-dom";
import { prefersStill } from "./threads";

const onScreen = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};

/** Grows a picture on the page into its full-size view, or shrinks it back. Where that can't run, the view just switches. */
export function morph(picture: HTMLElement | null, opening: boolean, update: () => void) {
  if (!picture || !onScreen(picture) || prefersStill() || !document.startViewTransition) {
    flushSync(update);
    return;
  }
  // The full-size picture always carries the name, so the small one may only have it while the other is hidden.
  picture.style.viewTransitionName = opening ? "shot" : "";
  const transition = document.startViewTransition(() => {
    picture.style.viewTransitionName = opening ? "" : "shot";
    flushSync(update);
  });
  transition.ready.catch(() => {}); // turning a phone or resizing the window skips the animation
  transition.finished.finally(() => { picture.style.viewTransitionName = ""; });
}
