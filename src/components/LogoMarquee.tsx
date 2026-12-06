import { MARQUEE_ENTITIES } from '../content/portfolioData';

/**
 * Effect 3 — Single-row credential & stack marquee scrolling right to left over 30s.
 * Muted at 55% opacity, rising to full opacity on hover, framed by hairline borders.
 */
export function LogoMarquee() {
  const repeated = [...MARQUEE_ENTITIES, ...MARQUEE_ENTITIES];

  return (
    <section
      aria-label="Affiliations, hackathons, and core engineering ecosystems"
      className="overflow-hidden border-y border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-6"
    >
      <div className="marquee-track items-center">
        {repeated.map((entity, index) => (
          <div
            key={`${entity}-${index}`}
            className="flex items-center whitespace-nowrap"
          >
            <span className="px-8 font-display text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(30,12%,94%)] opacity-55 transition-opacity duration-200 hover:opacity-100 sm:px-10 sm:text-base">
              {entity}
            </span>
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-[hsl(8,92%,62%)]/60"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
