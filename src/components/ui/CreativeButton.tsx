'use client';

import { useState } from 'react';

interface CreativeButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function CreativeButton({ children, className = '', ...rest }: CreativeButtonProps) {
  const [hovered, setHovered] = useState(false);

  const enableHover = () => setHovered(true);
  const disableHover = () => setHovered(false);

  return (
    <button
      {...rest}
      onMouseEnter={enableHover}
      onMouseLeave={disableHover}
      onFocus={enableHover}
      onBlur={disableHover}
      className={`relative inline-flex w-full items-center justify-center overflow-hidden rounded-3xl border border-white/20 bg-white/5 px-9 py-4 font-semibold text-white/85 shadow-[0_35px_120px_-45px_rgba(15,23,42,1)] backdrop-blur-3xl transition-all duration-500 hover:scale-[1.03] hover:border-white/40 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {/* Orbiting spectral halo */}
      <span
        className={`pointer-events-none absolute -inset-[120%] rounded-full bg-[conic-gradient(from_0deg,rgba(99,102,241,0.35),rgba(236,72,153,0.4),rgba(168,85,247,0.45),rgba(99,102,241,0.35))] blur-3xl transition duration-1000 [animation:spin_8s_linear_infinite] ${
          hovered ? 'opacity-70' : 'opacity-30'
        }`}
      />

      {/* Inner frosted shell */}
      <span className="pointer-events-none absolute inset-[2px] rounded-[28px] border border-white/15 bg-gradient-to-r from-white/15 via-white/5 to-white/0" />

      {/* Top glass highlight */}
      <span
        className={`pointer-events-none absolute inset-x-8 -top-10 h-24 rounded-full bg-white/40 blur-3xl transition duration-500 ${
          hovered ? 'opacity-70' : 'opacity-35'
        }`}
      />

      {/* Bottom aurora glow */}
      <span
        className={`pointer-events-none absolute inset-x-8 bottom-[-55%] h-40 rounded-full bg-[radial-gradient(circle,rgba(147,51,234,0.65),rgba(59,7,100,0))] blur-[120px] transition duration-500 ${
          hovered ? 'opacity-80' : 'opacity-40'
        }`}
      />

      {/* Animated sweep highlight */}
      <span
        className={`pointer-events-none absolute -inset-y-6 -left-1/2 h-[160%] w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition duration-700 ${
          hovered ? 'translate-x-[220%] opacity-70' : 'opacity-0'
        }`}
      />

      {/* Spark accents */}
      <span
        className={`pointer-events-none absolute left-8 top-4 h-1 w-14 rounded-full bg-white/80 blur-sm transition duration-500 ${
          hovered ? 'opacity-90' : 'opacity-40'
        }`}
      />
      <span
        className={`pointer-events-none absolute right-10 bottom-5 h-2 w-16 rounded-full bg-gradient-to-r from-fuchsia-400 via-indigo-300 to-white blur-sm transition duration-500 ${
          hovered ? 'opacity-90 -translate-y-[6%]' : 'opacity-40'
        }`}
      />

      {/* Particle shimmer */}
      <span
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(255,255,255,0.2),transparent_50%),radial-gradient(circle_at_40%_80%,rgba(255,255,255,0.1),transparent_55%)] transition duration-700 ${
          hovered ? 'opacity-80' : 'opacity-40'
        }`}
      />

      {/* Spectrum underline */}
      <span
        className={`pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-indigo-500 transition duration-500 ${
          hovered ? 'scale-x-100' : 'scale-x-0'
        }`}
      />

      {/* Button content */}
      <span className="relative z-10 flex items-center justify-center gap-2 text-lg tracking-wide drop-shadow-[0_5px_18px_rgba(15,23,42,0.75)]">
        {children}
      </span>
    </button>
  );
}
