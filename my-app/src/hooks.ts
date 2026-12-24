import { useEffect, useState } from "react";

/** Id of the section currently crossing the middle of the viewport, or null above the first one. The last one also counts once all of it shows. */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const inBand = new Set<string>();
    const obs = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id);
          else inBand.delete(entry.target.id);
        }
        setActive(ids.filter(id => inBand.has(id)).at(-1) ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    // On a tall screen the page ends before the last section gets to the middle.
    const end = new IntersectionObserver(entries => setAtEnd(entries.at(-1)!.intersectionRatio >= 0.99), { threshold: 0.99 });
    ids.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      obs.observe(el);
      if (i === ids.length - 1) end.observe(el);
    });
    return () => {
      obs.disconnect();
      end.disconnect();
    };
  }, [ids]);

  return atEnd ? ids.at(-1)! : active;
}

/** Goes to the section named in the address. The browser looks for it before React has drawn it, so it finds nothing by itself. */
export function useSectionInAddress() {
  useEffect(() => {
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (!location.hash || visit?.type !== "navigate") return; // after a reload or going back, the reader keeps their place
    const jump = () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    jump();
    const landed = scrollY;
    document.fonts.ready.then(() => { if (scrollY === landed) jump(); }); // the real fonts change every height above it
  }, []);
}

/** Marks [data-pause] elements with data-away while they are off screen, so animations that never end can stop. */
export function usePausedOffscreen() {
  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.toggleAttribute("data-away", !entry.isIntersecting);
    }, { rootMargin: "100px" }); // the threads reach a little past the elements they belong to
    document.querySelectorAll("[data-pause]").forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

/** Marks every [data-reveal] element with data-in the first time it scrolls into view. It looks for them once, at the start. */
export function useReveal() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.in = "";
          obs.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}
