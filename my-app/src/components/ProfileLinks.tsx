import { profileLinks } from "../data";

/** Resume, GitHub and LinkedIn, for the top and the bottom of the page. */
export function ProfileLinks() {
  return profileLinks.map(l => (
    <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
  ));
}
