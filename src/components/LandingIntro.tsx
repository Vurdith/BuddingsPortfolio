'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';

export default function LandingIntro() {
  const prefersReducedMotion = useReducedMotion();
  const [active, setActive] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Only run if not reduced motion
    if (prefersReducedMotion) {
      setActive(false);
      return;
    }

    // Set a safe timeout to ensure it always closes
    const safetyTimer = window.setTimeout(() => {
       handleClose();
    }, 2800); // 2.8 seconds max load time

    return () => window.clearTimeout(safetyTimer);
  }, [prefersReducedMotion]);

  const handleClose = () => {
    setExiting(true);
    // Wait for exit animation to finish before removing from DOM
    window.setTimeout(() => setActive(false), 500);
  };

  const overlayVariants = useMemo(
    () => ({
      hidden: { opacity: 1 },
      exit: { opacity: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
    }),
    [],
  );

  if (!active) {
    return null;
  }

  return (
    <motion.div
      variants={overlayVariants}
      initial="hidden"
      animate={exiting ? 'exit' : 'hidden'}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black text-white"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.4),rgba(2,0,5,0.95))]" />
      <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-60">
        <div className="absolute inset-0 bg-[conic-gradient(from_0deg,_rgba(236,72,153,0.08),transparent_35%)] blur-xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.2),transparent_60%)]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], repeat: Infinity, repeatDelay: 1.2 }}
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,_rgba(168,85,247,0.45),transparent_65%)] blur-2xl"
          />
          <motion.div
            initial={{ rotate: -10, opacity: 0, scale: 0.95 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
            className="flex h-32 w-32 items-center justify-center rounded-[32px] border border-white/20 bg-white/5 p-4 shadow-[0_40px_80px_-60px_rgba(15,23,42,1)] backdrop-blur-2xl"
          >
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/15 bg-black/40">
              <Image
                src="https://ruiwlhljrrshychjpdaq.supabase.co/storage/v1/object/public/branding-assets/intro/Adobe%20Express%20-%20file%20(3).png"
                alt="BuddingAmethyst logomark"
                fill
                sizes="128px"
                priority
                className="object-cover"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="max-w-xl space-y-3"
        >
          <p className="text-xs uppercase tracking-[0.6em] text-white/40">BuddingAmethyst</p>
          <h2 className="text-3xl font-semibold text-white sm:text-4xl">Loading the orbit</h2>
          <p className="text-sm text-white/65">
            Assembling cinematic UI, deep-space typography, and glass gradients for liftoff.
          </p>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.9, duration: 1.8, ease: 'easeInOut' }}
          className="h-[2px] w-64 origin-left rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500"
        />
      </div>
    </motion.div>
  );
}
