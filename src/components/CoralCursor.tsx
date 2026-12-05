import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

/**
 * Effect 2 — Electric coral cursor dot.
 * 10px coral dot following pointer with a smooth spring, expanding to 64px with "View"
 * when hovering any element marked with [data-cursor="view"].
 * Strictly disabled on touch / coarse-pointer devices and when prefers-reduced-motion is active.
 */
export function CoralCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.45 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };
    syncEnabled();

    finePointer.addEventListener('change', syncEnabled);
    reducedMotion.addEventListener('change', syncEnabled);

    return () => {
      finePointer.removeEventListener('change', syncEnabled);
      reducedMotion.removeEventListener('change', syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target as HTMLElement | null;
      const viewTrigger = target?.closest('[data-cursor="view"]');
      setCursorLabel(viewTrigger ? 'View' : null);
    };

    const handleLeave = () => {
      setVisible(false);
      setCursorLabel(null);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, rawX, rawY, visible]);

  if (!enabled || !visible) return null;

  const isExpanded = Boolean(cursorLabel);

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x,
        y,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: isExpanded ? 64 : 10,
        height: isExpanded ? 64 : 10,
        opacity: visible ? 1 : 0,
      }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed top-0 left-0 z-50 flex items-center justify-center rounded-full bg-[hsl(8,92%,62%)] text-[11px] font-medium tracking-[0.12em] uppercase text-[hsl(0,0%,6%)]"
    >
      {isExpanded && <span>{cursorLabel}</span>}
    </motion.div>
  );
}
