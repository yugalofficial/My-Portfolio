import { motion } from 'motion/react';
import {
  CERTIFICATIONS,
  IMPACT_NUMBERS,
  SKILL_GROUPS,
} from '../content/portfolioData';

export function CredentialsAndNumbers() {
  const flatStackHighlights = SKILL_GROUPS.slice(0, 5)
    .flatMap((group) => group.items.slice(0, 4))
    .slice(0, 14);

  return (
    <>
      {/* Section 7: Plain Editorial List — Certifications & Technical Credentials (Zero Images) */}
      <section
        id="credentials"
        className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <p className="editorial-label">Selected Credentials &amp; Certifications</p>

          <ul className="mt-10 divide-y divide-[hsl(0,0%,16%)] border-y border-[hsl(0,0%,16%)]">
            {CERTIFICATIONS.map((cert) => (
              <li
                key={cert.title}
                className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-baseline sm:gap-8"
              >
                <span className="font-display text-lg font-semibold tracking-[-0.01em] text-[hsl(30,12%,94%)] sm:text-xl">
                  {cert.title}
                </span>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm font-light text-[hsl(30,4%,58%)] sm:justify-end">
                  <span>{cert.issuer}</span>
                  <span aria-hidden="true" className="text-[hsl(0,0%,26%)]">
                    ·
                  </span>
                  <span className="font-mono text-xs text-[hsl(30,12%,94%)]/80">
                    {cert.detail}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {/* Clean Unboxed Core Stack Line */}
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
            <span className="editorial-label">Core Stack</span>
            <p className="max-w-3xl font-mono text-xs leading-relaxed text-[hsl(30,4%,58%)] sm:text-right">
              {flatStackHighlights.join(' · ')}
            </p>
          </div>
        </div>
      </section>

      {/* Section 8: Four Large Coral Figures (Fade Up, No Counting Animation) */}
      <section
        aria-label="Verified engineering and outreach metrics"
        className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
            {IMPACT_NUMBERS.map((metric, idx) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="font-display text-[clamp(44px,6vw,84px)] font-extrabold leading-none tracking-[-0.04em] text-[hsl(8,92%,62%)] tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-4 max-w-[200px] text-sm font-light leading-relaxed text-[hsl(30,4%,58%)] sm:text-base">
                  {metric.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Oversized Monumental Editorial Statement in Syne 600 */}
      <section
        aria-label="Engineering philosophy statement"
        className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-36"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <motion.blockquote
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-display text-[clamp(26px,3.8vw,54px)] font-semibold leading-[1.15] tracking-[-0.02em] text-[hsl(30,12%,94%)]">
              &ldquo;AI is only useful when it solves a grounded operational problem—clearly
              architected, honestly scoped, and shipped into real hands.&rdquo;
            </p>
            <footer className="mt-8 text-sm font-light italic text-[hsl(30,4%,58%)] sm:text-base">
              Yugal · B.Sc. Computer Science, University of Delhi · Smart India Hackathon Grand
              Finalist
            </footer>
          </motion.blockquote>
        </div>
      </section>
    </>
  );
}
