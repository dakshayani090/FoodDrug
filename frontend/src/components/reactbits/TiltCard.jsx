import { useCallback, useRef } from 'react';

/**
 * TiltCard — restrained pointer-tracked 3D tilt for instrument panels.
 * Transform-only (compositor thread), rAF-throttled, mouse-only, and fully
 * disabled under prefers-reduced-motion. Keep maxTilt small (4–6deg);
 * physicality should read as machined metal, not a toy.
 */
export default function TiltCard({ children, className = '', maxTilt = 5 }) {
  const ref = useRef(null);
  const raf = useRef(0);
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const reset = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
  }, []);

  const onMove = useCallback(
    (e) => {
      if (reduceMotion) return;
      const el = ref.current;
      if (!el) return;
      cancelAnimationFrame(raf.current);
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      raf.current = requestAnimationFrame(() => {
        if (!ref.current) return;
        ref.current.style.transition = 'transform 0.08s linear';
        ref.current.style.transform =
          `perspective(1200px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg)`;
      });
    },
    [maxTilt, reduceMotion]
  );

  return (
    <div
      ref={ref}
      className={`tilt-card ${className}`}
      onMouseMove={onMove}
      onMouseLeave={reset}
    >
      {children}
      <div className="tilt-edge" aria-hidden="true" />
    </div>
  );
}
