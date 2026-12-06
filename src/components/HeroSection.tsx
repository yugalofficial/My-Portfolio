import { useState } from 'react';
import { motion } from 'motion/react';
import { PROFILE } from '../content/portfolioData';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[hsl(0,0%,6%)] px-5 pt-24 pb-12 sm:px-8 md:pt-28 md:pb-14 lg:px-10"
    >
      {/* Top Centered Coral Label */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        className="text-center"
      >
        <p className="editorial-label">
          AI Engineer · Product Builder · Full-Stack Developer
        </p>
      </motion.div>

      {/* Center Monumental Name + Overlapping Studio Portrait (Effect 1) */}
      <div className="relative mx-auto my-auto flex w-full max-w-[1400px] flex-col items-center justify-center py-6 md:py-4">
        {/* Mobile (<768px): Stacked monumental two-line name above portrait */}
        <div className="flex w-full flex-col items-center md:hidden">
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.95, ease: EASE_OUT_EXPO }}
              className="text-center font-display text-[56px] font-extrabold uppercase leading-[0.84] tracking-[-0.04em] text-[hsl(30,12%,94%)]"
            >
              YUGAL
            </motion.h1>
          </div>
          <div className="mt-1 overflow-hidden">
            <motion.p
              aria-hidden="true"
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.95, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="text-center font-display text-[42px] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-[hsl(30,12%,94%)]"
            >
              ENGINEER
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.28, ease: EASE_OUT_EXPO }}
            className="mt-5 w-full max-w-[310px] overflow-hidden mix-blend-lighten"
          >
            {!imgError ? (
              <img
                src={PROFILE.heroPortrait}
                alt="Portrait of Yugal, AI Software Engineer"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="hero-portrait-mask mx-auto aspect-[3/4] w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-[320px] items-center justify-center border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)]">
                <span className="font-display text-2xl font-extrabold uppercase text-[hsl(8,92%,62%)]">
                  YUGAL
                </span>
              </div>
            )}
          </motion.div>
        </div>

        {/* Tablet & Desktop (>=768px): Monumental Edge-to-Edge Name Framing Original Studio Portrait */}
        <div className="relative hidden w-full flex-col items-center justify-center md:flex">
          {/* Layer 1 (z-0): First monumental line */}
          <div className="relative z-0 w-full overflow-hidden px-2">
            <motion.h1
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              transition={{ duration: 1, ease: EASE_OUT_EXPO }}
              className="select-none text-center font-display text-[clamp(76px,14.5vw,230px)] font-extrabold uppercase leading-[0.82] tracking-[-0.04em] text-[hsl(30,12%,94%)]"
            >
              YUGAL
              <span className="sr-only"> — AI Software Engineer</span>
            </motion.h1>
          </div>

          {/* Layer 2 (z-10): Original Studio Portrait seamlessly blended into near-black canvas */}
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.15, delay: 0.25, ease: EASE_OUT_EXPO }}
            className="pointer-events-none relative z-10 mt-1 flex justify-center mix-blend-lighten"
          >
            {!imgError ? (
              <div className="hero-portrait-mask h-[48vh] max-h-[540px] min-h-[340px] w-[310px] overflow-hidden md:w-[350px] lg:h-[55vh] lg:w-[400px]">
                <img
                  src={PROFILE.heroPortrait}
                  alt="Portrait of Yugal, AI Software Engineer"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="h-[46vh] w-[320px] bg-[hsl(0,0%,9%)]" />
            )}
          </motion.div>

          {/* Layer 3 (z-20): Second line runs boldly across the folded arms/chest in front of the portrait */}
          <div className="pointer-events-none relative z-20 -mt-[8.6vw] lg:-mt-[7.6vw] w-full overflow-hidden px-2">
            <motion.p
              aria-hidden="true"
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              transition={{ duration: 1, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="select-none text-center font-display text-[clamp(42px,8.6vw,136px)] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-[hsl(30,12%,94%)] drop-shadow-[0_12px_32px_rgba(0,0,0,0.75)]"
            >
              ENGINEER
            </motion.p>
          </div>
        </div>
      </div>

      {/* Bottom Positioning Statement */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.45, ease: EASE_OUT_EXPO }}
        className="mx-auto mt-4 max-w-2xl text-center"
      >
        <p className="text-base font-light leading-[1.7] text-[hsl(30,12%,94%)]/85 sm:text-[18px]">
          I engineer grounded LLM systems, RAG pipelines, and full-stack software that turn complex
          ideas into fast, real-world products.
        </p>
      </motion.div>
    </section>
  );
}
