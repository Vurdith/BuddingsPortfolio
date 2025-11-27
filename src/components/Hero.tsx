'use client';

import MagneticButton from '@/components/ui/MagneticButton';
import CreativeButton from '@/components/ui/CreativeButton';
import RealityText from '@/components/ui/RealityText';
import { motion } from 'framer-motion';
import { ArrowRight, MessageCircle } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden z-10">
      
      <div className="z-10 flex flex-col items-center justify-center w-full text-center">
        
        {/* 3D Liquid Glass Text */}
        <div className="w-full h-[400px] sm:h-[500px] flex items-center justify-center -mb-10 sm:-mb-20">
          <RealityText />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
          className="max-w-lg text-lg text-zinc-400 sm:text-xl relative z-20"
        >
          Crafting digital experiences that defy expectations.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <MagneticButton>
            <CreativeButton
              className="rounded-full"
              onClick={() => document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' })}
            >
              View Work <ArrowRight className="h-4 w-4" />
            </CreativeButton>
          </MagneticButton>
          <MagneticButton>
            <CreativeButton
              className="w-full md:w-auto rounded-full border border-white/20 bg-linear-to-r from-fuchsia-500/30 via-indigo-500/30 to-fuchsia-500/30 px-10 py-4 text-white/90 shadow-[0_25px_60px_-30px_rgba(217,70,239,0.9)] hover:border-white/40 hover:bg-linear-to-r hover:from-fuchsia-500/50 hover:via-indigo-500/50 hover:to-fuchsia-500/50"
              onClick={() => window.open('https://discord.com/users/897856715473711184', '_blank', 'noopener,noreferrer')}
            >
              Let's Talk <MessageCircle className="h-4 w-4" />
            </CreativeButton>
          </MagneticButton>
        </motion.div>
      </div>
      
      {/* Scroll indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs uppercase tracking-widest text-zinc-500">Scroll</span>
          <div className="h-10 w-[1px] bg-gradient-to-b from-zinc-500 to-transparent"></div>
        </div>
      </motion.div>
    </section>
  );
}
