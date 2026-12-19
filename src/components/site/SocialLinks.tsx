import { SOCIAL_LINKS } from "@/lib/env";

/** Simple brand marks (the icon library doesn't include social logos). */
const ICONS: Record<string, React.ReactNode> = {
  Facebook: <path d="M14 8.5h2.5V5H14c-2.5 0-4 1.6-4 4v2H7.5v3.5H10V22h3.6v-7.5h2.6l.5-3.5h-3.1V9.3c0-.5.2-.8.4-.8Z" fill="currentColor" />,
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.9">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r=".6" fill="currentColor" />
    </g>
  ),
  TikTok: <path d="M13 3h3.2c.2 2.2 1.6 3.7 3.8 3.9v3.2c-1.4 0-2.7-.4-3.8-1.1v6.3a5.7 5.7 0 1 1-5.7-5.7l.9.1v3.3a2.5 2.5 0 1 0 1.6 2.3V3Z" fill="currentColor" />,
};

/** Footer contact rows for each social page set in src/lib/env.ts. */
export function SocialLinks() {
  return SOCIAL_LINKS.map(({ site, name, url }) => (
    <li key={site} className="flex items-center gap-2">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 text-gold">{ICONS[site]}</svg>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${site}: ${name}`} className="hover:text-gold">{name}</a>
    </li>
  ));
}
