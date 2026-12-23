import { useEffect, useRef, useState } from "react";
import { email, profileLinks } from "../data";
import { letterPull } from "../letterPull";
import { followLight, prefersStill } from "../threads";
import { weaveThrough } from "../weaveThrough";
import { Letters } from "./Letters";
import { Stop } from "./Threads";

/** The threads finish here: they pass over and under the letters of the heading and stop at the email address. */
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const behindRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const [arrived, setArrived] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const footer = ref.current;
    const behind = behindRef.current;
    const front = frontRef.current;
    if (!footer || !behind || !front) return;
    const cloth = weaveThrough(footer, behind, front, { still: prefersStill(), onArrive: setArrived });
    const stop = followLight(footer, cloth.measure, cloth.light);
    return () => {
      stop();
      cloth.stop();
    };
  }, []);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <footer ref={ref} id="contact" className="contact">
      <canvas ref={behindRef} className="cloth" aria-hidden="true" />
      <h2 aria-label="Let’s work together" data-reveal {...letterPull}><Letters text="let’s work together" /></h2>
      <canvas ref={frontRef} className="cloth cloth--front" aria-hidden="true" />
      <div className="contact-email" data-on={arrived || undefined}>
        <svg className="contact-stop" width="16" height="16" aria-hidden="true"><Stop x={8} y={8} on={arrived} /></svg>
        <a href={`mailto:${email}`}>{email}</a>
        <button type="button" onClick={copy}>
          <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
        </button>
      </div>
      <div className="contact-bottom">
        <span>Shawn Anthony Evans, 2026</span>
        <p className="hero-links">
          {profileLinks.map(l => <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
        </p>
      </div>
    </footer>
  );
}
