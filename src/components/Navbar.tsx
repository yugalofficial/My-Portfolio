import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  activeView: 'home' | 'case-study' | 'admin';
  onNavigateHome: (sectionId?: string) => void;
}

const NAV_LINKS = [
  { label: 'Systems', id: 'systems' },
  { label: 'Work', id: 'work' },
  { label: 'Credentials', id: 'credentials' },
  { label: 'About', id: 'about' },
];

export function Navbar({ activeView, onNavigateHome }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleLinkClick = (sectionId?: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 h-[72px] transition-colors duration-200 ${
          scrolled
            ? 'bg-[hsl(0,0%,6%)]/90 backdrop-blur-md border-b border-[hsl(0,0%,16%)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
          {/* Left slot intentionally quiet on home for monumental editorial framing; back anchor on sub-views */}
          <div className="shrink-0">
            {activeView !== 'home' ? (
              <button
                type="button"
                onClick={() => handleLinkClick('top')}
                className="text-[11px] font-medium uppercase tracking-[0.24em] text-[hsl(30,12%,94%)] whitespace-nowrap transition-colors hover:text-[hsl(8,92%,62%)]"
              >
                ← Yugal
              </button>
            ) : (
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('top');
                }}
                aria-label="Yugal Home"
                className="sr-only focus:not-sr-only focus:text-xs focus:text-[hsl(30,12%,94%)]"
              >
                Yugal
              </a>
            )}
          </div>

          {/* Right-aligned Navigation Links + Coral Pill CTA */}
          <div className="flex items-center gap-8 shrink-0">
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-7"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className="text-[11px] font-medium uppercase tracking-[0.22em] text-[hsl(30,12%,94%)]/75 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[hsl(30,12%,94%)] hover:underline underline-offset-8 decoration-[hsl(8,92%,62%)]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[hsl(8,92%,62%)] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[hsl(0,0%,6%)] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-90"
            >
              Hire me
            </button>

            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-hidden={mobileOpen}
              tabIndex={mobileOpen ? -1 : 0}
              onClick={() => setMobileOpen(true)}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[hsl(0,0%,16%)] text-[hsl(30,12%,94%)] transition-colors hover:border-[hsl(8,92%,62%)] md:hidden ${
                mobileOpen ? 'invisible pointer-events-none' : ''
              }`}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Near-Black Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[hsl(0,0%,6%)] px-6 py-6 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation overlay"
          >
            <div className="flex h-[56px] items-center justify-between">
              <span className="editorial-label">YUGAL · NEW DELHI</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[hsl(0,0%,16%)] text-[hsl(30,12%,94%)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-5">
              {NAV_LINKS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className="flex items-baseline gap-4 text-left font-display text-4xl font-extrabold uppercase tracking-[-0.03em] text-[hsl(30,12%,94%)] transition-colors hover:text-[hsl(8,92%,62%)]"
                >
                  <span className="font-sans text-xs font-medium tracking-[0.2em] text-[hsl(8,92%,62%)] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleLinkClick('contact')}
                className="flex items-baseline gap-4 text-left font-display text-4xl font-extrabold uppercase tracking-[-0.03em] text-[hsl(8,92%,62%)]"
              >
                <span className="font-sans text-xs font-medium tracking-[0.2em] text-[hsl(30,4%,58%)] tabular-nums">
                  05
                </span>
                <span>Contact</span>
              </button>
            </nav>

            <div className="flex flex-col gap-3 border-t border-[hsl(0,0%,16%)] pt-6">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[hsl(8,92%,62%)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(0,0%,6%)]"
              >
                {PROFILE.email}
              </a>
              <a
                href={PROFILE.resumeUrl}
                download="Yugal_AI_Engineer_Resume.pdf"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full border border-[hsl(0,0%,16%)] px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(30,12%,94%)]"
              >
                Download Resume (PDF)
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
