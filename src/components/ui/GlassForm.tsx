'use client';

import { FormHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import SpotlightCard from './SpotlightCard';

type GlassFormProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
} & FormHTMLAttributes<HTMLFormElement>;

export default function GlassForm({
  eyebrow,
  title,
  description,
  children,
  footer,
  className,
  ...formProps
}: GlassFormProps) {
  return (
    <SpotlightCard className={cn('mt-16', className)}>
      <form {...formProps} className="space-y-8 p-8">
        <div className="space-y-2 text-center md:text-left">
          {eyebrow && (
            <p className="text-xs uppercase tracking-[0.4em] text-white/40">
              {eyebrow}
            </p>
          )}
          <h3 className="text-3xl font-bold text-white drop-shadow-[0_5px_20px_rgba(59,7,112,0.35)]">
            {title}
          </h3>
          {description && <p className="text-base text-white/70">{description}</p>}
        </div>

        {children}

        {footer}
      </form>
    </SpotlightCard>
  );
}

