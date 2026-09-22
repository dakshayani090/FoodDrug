import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';

export default function SplitText({
  text = '',
  className = '',
  delay = 40,
  duration = 1.1,
  ease = 'power3.out',
  splitType = 'chars',
  tag = 'h1',
  textAlign = 'left',
  onLetterAnimationComplete
}) {
  const containerRef = useRef(null);
  const [fontsReady, setFontsReady] = useState(false);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (document.fonts) {
      document.fonts.ready.then(() => setFontsReady(true));
    } else {
      setFontsReady(true);
    }
  }, []);

  useEffect(() => {
    if (!fontsReady || !containerRef.current || animatedRef.current) return;

    const targets = containerRef.current.querySelectorAll('.split-char');
    if (!targets.length) return;

    animatedRef.current = true;

    gsap.fromTo(
      targets,
      {
        opacity: 0,
        y: 40,
        rotateX: -35,
      },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration,
        ease,
        stagger: delay / 1000,
        onComplete: () => {
          onLetterAnimationComplete?.();
        }
      }
    );
  }, [fontsReady, delay, duration, ease, onLetterAnimationComplete]);

  const words = text.split(' ');
  const Tag = tag;

  return (
    <Tag
      ref={containerRef}
      style={{ textAlign }}
      className={`split-parent inline-block ${className}`}
      aria-label={text}
    >
      {words.map((word, wordIdx) => (
        <span key={wordIdx} className="inline-block whitespace-nowrap">
          {splitType === 'chars' ? (
            word.split('').map((char, charIdx) => (
              <span
                key={charIdx}
                className="split-char inline-block will-change-transform"
                style={{ display: 'inline-block', opacity: 0 }}
              >
                {char}
              </span>
            ))
          ) : (
            <span
              className="split-char inline-block will-change-transform"
              style={{ display: 'inline-block', opacity: 0 }}
            >
              {word}
            </span>
          )}
          {wordIdx < words.length - 1 && (
            <span className="inline-block">&nbsp;</span>
          )}
        </span>
      ))}
    </Tag>
  );
}
