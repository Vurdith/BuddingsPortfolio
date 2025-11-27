'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { ReactNode, ButtonHTMLAttributes } from 'react';

const baseCircleClasses =
  'group relative flex h-12 w-12 items-center justify-center overflow-visible rounded-full border border-white/25 bg-white/5 text-white/80 shadow-[0_25px_55px_-25px_rgba(15,23,42,1)] transition-all duration-300 hover:scale-[1.05] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60';

const flatCircleClasses =
  'group relative flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 backdrop-blur-md transition-colors duration-200 hover:border-white/35 hover:bg-white/15 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60';

function GlassLayers({ tooltip, flat = false }: { tooltip?: string; flat?: boolean }) {
  if (flat) {
    return tooltip ? (
      <span className="pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-1 group-hover:opacity-100">
        {tooltip}
      </span>
    ) : null;
  }

  return (
    <>
      <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/50 via-white/10 to-transparent opacity-40 transition-opacity duration-500 group-hover:opacity-85" />
      <span className="pointer-events-none absolute inset-0 rounded-full border border-white/15" />
      <span className="pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.4),transparent)] opacity-60 blur-lg transition-opacity duration-500 group-hover:opacity-90" />
      <span className="pointer-events-none absolute inset-1 rounded-full bg-[conic-gradient(from_180deg_at_50%_50%,rgba(129,140,248,0.95),rgba(236,72,153,0.85),rgba(129,140,248,0.95))] opacity-0 transition-opacity duration-300 group-hover:opacity-80" />
      <span className="pointer-events-none absolute inset-x-3 bottom-1 h-[2px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 transition-transform duration-300 group-hover:scale-x-100" />
      {tooltip && (
        <span className="pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 rounded-md bg-black/80 px-2 py-1 text-xs font-semibold text-white opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-1 group-hover:opacity-100">
          {tooltip}
        </span>
      )}
    </>
  );
}

type GlassCircleLinkProps = {
  href: string;
  children: ReactNode;
  tooltip?: string;
  className?: string;
  ariaLabel?: string;
};

export function GlassCircleLink({ href, tooltip, className, children, ariaLabel }: GlassCircleLinkProps) {
  return (
    <Link href={href} aria-label={ariaLabel ?? tooltip} className={cn(baseCircleClasses, className)}>
      <GlassLayers tooltip={tooltip} />
      <span className="relative z-10 flex items-center justify-center">{children}</span>
    </Link>
  );
}

type GlassCircleButtonProps = {
  children: ReactNode;
  tooltip?: string;
  className?: string;
  flat?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function GlassCircleButton({ tooltip, className, children, flat = true, ...rest }: GlassCircleButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        flat ? flatCircleClasses : baseCircleClasses,
        !flat && 'bg-white/10 text-white/90 hover:text-white',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      aria-label={rest['aria-label'] ?? tooltip}
    >
      <GlassLayers tooltip={tooltip} flat={flat} />
      <span className="relative z-10 flex items-center justify-center">{children}</span>
    </button>
  );
}

