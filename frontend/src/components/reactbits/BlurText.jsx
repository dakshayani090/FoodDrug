import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

export default function BlurText({
  text = '',
  delay = 120,
  className = '',
  animateBy = 'words',
  direction = 'bottom',
  threshold = 0.15,
  rootMargin = '0px',
  onAnimationComplete,
  stepDuration = 0.5
}) {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('');
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(ref.current);
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  const initialVariant = {
    filter: 'blur(12px)',
    opacity: 0,
    y: direction === 'top' ? -20 : 20
  };

  const animateVariant = {
    filter: 'blur(0px)',
    opacity: 1,
    y: 0
  };

  return (
    <p ref={ref} className={`blur-text ${className} flex flex-wrap`}>
      {elements.map((segment, index) => {
        const spanTransition = {
          duration: stepDuration,
          delay: (index * delay) / 1000,
          ease: [0.25, 1, 0.5, 1]
        };

        return (
          <motion.span
            key={index}
            initial={initialVariant}
            animate={inView ? animateVariant : initialVariant}
            transition={spanTransition}
            onAnimationComplete={index === elements.length - 1 ? onAnimationComplete : undefined}
            className="inline-block will-change-[transform,filter,opacity]"
          >
            {segment === ' ' ? '\u00A0' : segment}
            {animateBy === 'words' && index < elements.length - 1 && '\u00A0'}
          </motion.span>
        );
      })}
    </p>
  );
}
