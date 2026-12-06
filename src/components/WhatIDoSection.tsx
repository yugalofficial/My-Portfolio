import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { WHAT_I_DO_PILLARS } from '../content/portfolioData';

interface WhatIDoSectionProps {
  onNavigateSection: (sectionId: string) => void;
}

export function WhatIDoSection({ onNavigateSection }: WhatIDoSectionProps) {
  return (
    <section
      id="services"
      className="border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <p className="editorial-label">What I do</p>

        <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10 lg:gap-14">
          {WHAT_I_DO_PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col justify-between border-t border-[hsl(0,0%,16%)] pt-7"
            >
              <div>
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-[hsl(8,92%,62%)] tabular-nums">
                  {pillar.index}
                </p>
                <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-[hsl(30,12%,94%)] sm:text-[28px]">
                  {pillar.title}
                </h2>
                <p className="mt-4 text-base font-light leading-[1.7] text-[hsl(30,4%,58%)] sm:text-[17px]">
                  {pillar.description}
                </p>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onNavigateSection(pillar.targetSection)}
                  className="group inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(30,12%,94%)] transition-colors hover:text-[hsl(8,92%,62%)]"
                >
                  <span>{pillar.linkLabel}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[hsl(8,92%,62%)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
