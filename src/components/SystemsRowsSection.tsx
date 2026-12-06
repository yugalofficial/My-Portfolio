import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { CORE_SYSTEM_ROWS, type SystemRowItem } from '../content/portfolioData';

interface SystemsRowsSectionProps {
  onOpenCaseStudy: (slug: string) => void;
}

/**
 * Replicates Section 5 ("Talks") — four large interactive editorial rows with a coral arrow
 * that slides 10px right on hover, row text shifting 6px right, and a floating preview thumbnail
 * near the pointer on fine-pointer desktop devices (disabled on mobile/touch).
 */
export function SystemsRowsSection({ onOpenCaseStudy }: SystemsRowsSectionProps) {
  const [hoveredItem, setHoveredItem] = useState<SystemRowItem | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [allowHoverPreview, setAllowHoverPreview] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const desktop = window.matchMedia('(min-width: 768px)');
    const sync = () => setAllowHoverPreview(fine.matches && desktop.matches);
    sync();
    fine.addEventListener('change', sync);
    desktop.addEventListener('change', sync);
    return () => {
      fine.removeEventListener('change', sync);
      desktop.removeEventListener('change', sync);
    };
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (!allowHoverPreview || e.pointerType !== 'mouse') return;
    setPointer({ x: e.clientX, y: e.clientY });
  }

  return (
    <section
      id="systems"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHoveredItem(null)}
      className="relative border-b border-[hsl(0,0%,16%)] bg-[hsl(0,0%,6%)] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <p className="editorial-label">Core Engineering Systems</p>
        <h2 className="mt-4 font-display text-[clamp(30px,4vw,60px)] font-semibold leading-[1.06] tracking-[-0.02em] text-[hsl(30,12%,94%)]">
          What I engineer.
        </h2>

        <div className="mt-14 divide-y divide-[hsl(0,0%,16%)] border-y border-[hsl(0,0%,16%)]">
          {CORE_SYSTEM_ROWS.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => onOpenCaseStudy(item.slug)}
              onMouseEnter={() => {
                if (allowHoverPreview) setHoveredItem(item);
              }}
              onMouseLeave={() => setHoveredItem(null)}
              onFocus={() => setHoveredItem(null)}
              className="group flex w-full flex-col justify-between gap-4 py-8 text-left transition-colors md:flex-row md:items-center md:gap-8 md:py-10"
            >
              <div className="transition-transform duration-200 ease-out group-hover:translate-x-[6px]">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[hsl(30,12%,94%)] transition-colors group-hover:text-white sm:text-3xl lg:text-[34px]">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-2xl text-base font-light leading-[1.65] text-[hsl(30,4%,58%)] sm:text-[17px]">
                  {item.description}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-6 md:justify-end">
                <span className="text-xs font-normal italic text-[hsl(30,4%,58%)] sm:text-sm">
                  {item.venue}
                </span>
                <ArrowRight
                  className="h-5 w-5 shrink-0 text-[hsl(8,92%,62%)] transition-transform duration-200 ease-out group-hover:translate-x-[10px]"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Pointer-Following Thumbnail Preview */}
      <AnimatePresence>
        {allowHoverPreview && hoveredItem && (
          <motion.div
            key={hoveredItem.slug}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: Math.min(pointer.x + 28, window.innerWidth - 290),
              top: Math.max(24, Math.min(pointer.y - 90, window.innerHeight - 200)),
            }}
            className="pointer-events-none fixed z-30 hidden w-[260px] overflow-hidden border border-[hsl(0,0%,16%)] bg-[hsl(0,0%,9%)] shadow-2xl md:block"
          >
            <img
              src={hoveredItem.thumbnail}
              alt=""
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
