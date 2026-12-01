import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface AnimatedPercentProps {
  value: number;
  className?: string;
  testId?: string;
}

/**
 * Smoothly counts from 0 to target percentage on mount via requestAnimationFrame.
 */
export function AnimatedPercent({
  value,
  className = '',
  testId,
}: AnimatedPercentProps) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState<number>(() =>
    prefersReducedMotion ? value : 0
  );
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setDisplay(value);
      return;
    }

    const durationMs = 620;
    let startTime: number | null = null;

    function step(now: number) {
      if (startTime === null) {
        startTime = now;
      }
      const elapsed = Math.max(0, now - startTime);
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      }
    }

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [prefersReducedMotion, value]);

  return (
    <span data-testid={testId} className={className}>
      {display}%
    </span>
  );
}
