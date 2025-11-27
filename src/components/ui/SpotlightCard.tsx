'use client';

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import React, { useRef, memo, useCallback } from 'react';
import { usePerformance } from '@/hooks/usePerformance';

const SpotlightCard = memo(function SpotlightCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const config = usePerformance();
  
  const ref = useRef<HTMLDivElement>(null);

  // 3D Tilt Values
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Smooth out the tilt
  const xSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const ySpring = useSpring(y, { stiffness: 300, damping: 30 });
  
  // Map tilt range (reduced for low-end devices)
  const tiltAmount = config.tier === 'high' ? 10 : config.tier === 'medium' ? 5 : 0;
  const rotateX = useTransform(ySpring, [-0.5, 0.5], [`${tiltAmount}deg`, `-${tiltAmount}deg`]);
  const rotateY = useTransform(xSpring, [-0.5, 0.5], [`-${tiltAmount}deg`, `${tiltAmount}deg`]);

  // IMPORTANT: Call all hooks at the top level, before any conditional returns
  const spotlightBg = useMotionTemplate`
    radial-gradient(
      600px circle at ${mouseX}px ${mouseY}px,
      rgba(168, 85, 247, 0.1),
      transparent 80%
    )
  `;
  
  const glowBg = useMotionTemplate`
    radial-gradient(
      600px circle at ${mouseX}px ${mouseY}px,
      rgba(168, 85, 247, 0.3),
      transparent 80%
    )
  `;

  const handleMouseMove = useCallback(({ currentTarget, clientX, clientY }: React.MouseEvent) => {
    if (!config.enableComplexAnimations) return;
    
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const xPos = clientX - left;
    const yPos = clientY - top;
    
    mouseX.set(xPos);
    mouseY.set(yPos);

    const normalizedX = (xPos / width) - 0.5;
    const normalizedY = (yPos / height) - 0.5;
    
    x.set(normalizedX);
    y.set(normalizedY);
  }, [config.enableComplexAnimations, mouseX, mouseY, x, y]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  // Simplified version for low-end devices
  if (!config.enableComplexAnimations) {
    return (
      <div className={`group relative border border-white/5 bg-black/40 rounded-xl overflow-hidden ${className}`}>
        <div className="relative h-full z-20">
          {children}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={{
        transformStyle: "preserve-3d",
        rotateX,
        rotateY,
      }}
      className={`group relative border border-white/5 bg-black/40 rounded-xl overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Spotlight effect - only on high/medium tier */}
      {config.tier !== 'low' && (
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100 z-10"
          style={{ background: spotlightBg }}
        />
      )}
      
      <div className="relative h-full z-20">
        {children}
      </div>

      {/* Border glow - only on high tier */}
      {config.tier === 'high' && (
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition duration-300 group-hover:opacity-100 z-10"
          style={{ background: glowBg }}
          aria-hidden="true"
        />
      )}
    </motion.div>
  );
});

export default SpotlightCard;
