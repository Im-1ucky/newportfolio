'use client';

import { useEffect, useRef, useState } from 'react';
import { LEFT_HAND, RIGHT_HAND } from './asciiHands';
import GlitchOverlay from './GlitchOverlay';
import ContactCard from './ContactCard';

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [vp, setVp] = useState({ width: 1536, height: 864 });

  useEffect(() => {
    const updateVp = () => {
      setVp({ width: window.innerWidth, height: window.innerHeight });
    };
    updateVp();
    window.addEventListener('resize', updateVp);
    return () => window.removeEventListener('resize', updateVp);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;

      const p = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      setProgress(p);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isMobile = vp.width < 640;

  const touchEnd = isMobile ? 0.42 : 0.55;
  const glitchStart = isMobile ? 0.55 : 0.75;
  const glitchPeak = isMobile ? 0.70 : 0.93;
  const glitchEnd = isMobile ? 0.80 : 1.0;

  // Derived directly so reverse-scrolling mirrors the glitch + hands animation
  const showCard = progress >= glitchPeak;

  const handProgress = Math.min(progress / touchEnd, 1);

  let glitchIntensity = 0;
  if (progress >= glitchStart && progress <= glitchPeak) {
    glitchIntensity = (progress - glitchStart) / (glitchPeak - glitchStart);
  } else if (progress > glitchPeak && progress <= glitchEnd) {
    glitchIntensity = 1 - (progress - glitchPeak) / (glitchEnd - glitchPeak);
  }

  const jitterX = glitchIntensity > 0 ? Math.sin(progress * 140) * 18 * glitchIntensity : 0;
  const jitterY = glitchIntensity > 0 ? Math.cos(progress * 100) * 6 * glitchIntensity : 0;

  // Proportional hand travel: 14vh on 16:9 desktop, smoothly scaled down to 6vh on mobile
  const aspect = vp.width / Math.max(vp.height, 1);
  const yTravel = Math.min(14, Math.max(6, aspect * 8));

  const leftX = -10 + handProgress * 5;
  const rightX = 10 - handProgress * 5;
  const leftY = (1 - handProgress) * yTravel;
  const rightY = -(1 - handProgress) * yTravel;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative h-[350vh] w-full bg-bg-primary text-text-primary"
    >
      <div
        className={`sticky top-0 flex w-full justify-center lg:h-dvh lg:overflow-hidden ${showCard
            ? 'items-start py-4 lg:min-h-dvh lg:items-end lg:py-0 lg:pb-10'
            : 'h-dvh items-center overflow-hidden'
          }`}
      >
        <GlitchOverlay intensity={glitchIntensity} />

        {/* Edge-to-edge ASCII hands */}
        <div
          className={`absolute inset-0 overflow-hidden transition-opacity duration-200 ${showCard ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          style={{
            transform: `translate(${jitterX}px, ${jitterY}px)`,
          }}
        >
          <pre
            className="absolute left-0 top-1/2 whitespace-pre font-mono text-[clamp(3px,0.92vw,16px)] sm:text-[clamp(6px,1.05vw,16px)] leading-none text-text-primary will-change-transform"
            style={{
              transform: `translateX(${leftX}vw) translateY(calc(-56% + ${leftY}vh))`,
            }}
          >
            {LEFT_HAND}
          </pre>
          <pre
            className="absolute right-0 top-1/2 whitespace-pre font-mono text-[clamp(3px,0.92vw,16px)] sm:text-[clamp(6px,1.05vw,16px)] leading-none text-text-primary will-change-transform"
            style={{
              transform: `translateX(${rightX}vw) translateY(calc(-44% + ${rightY}vh))`,
            }}
          >
            {RIGHT_HAND}
          </pre>
        </div>

        {/* Contact card + form */}
        <ContactCard visible={showCard} />
      </div>
    </section >
  );
}
