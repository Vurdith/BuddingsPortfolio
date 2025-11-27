'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Shield } from 'lucide-react';
import SpotlightCard from '@/components/ui/SpotlightCard';
import { GlassCircleLink } from '@/components/ui/GlassCircleControls';

const SECTIONS = [
  {
    title: 'Payment Terms',
    copy:
      'A minimum of 30% upfront payment is required before any work begins. This deposit secures your slot and initiates the design process. Bulk orders may qualify for negotiated payment structures, reach out to discuss.',
  },
  {
    title: 'Style Consistency',
    copy:
      'Once a direction is locked in, sudden style pivots mid-project will incur additional fees. If you require the UI to shift to an entirely different aesthetic after work has begun, extra charges will apply to cover the additional effort.',
  },
  {
    title: 'Intellectual Property',
    copy:
      'All delivered work remains my intellectual property until full payment is received. You may not resell, redistribute, or claim my designs as your own under any circumstances. Resale or licensing rights require explicit written permission from me.',
  },
  {
    title: 'Right to Decline',
    copy:
      'I reserve the right to decline any commission request or revision, with or without providing a reason. This ensures I can maintain quality standards and take on projects that align with my creative direction.',
  },
  {
    title: 'Custom Icons',
    copy:
      "Custom-made icons are not included in my commission offerings. If your project requires bespoke iconography, you'll need to source those separately or discuss alternative arrangements.",
  },
  {
    title: 'Termination & Compensation',
    copy:
      'If a commission is terminated by either party before completion, I must be compensated proportionally based on the progress already delivered. Work completed = payment owed.',
  },
  {
    title: 'Cancellation Policy',
    copy:
      'Commissions may be cancelled if interactions become disrespectful, overly rushed, demonstrate poor communication, or if personal circumstances arise on my end. Mutual respect keeps the creative process smooth.',
  },
  {
    title: 'Robux Transactions',
    copy:
      'For commissions paid in Robux, the platform tax must be covered by the client. The amount I receive after fees should match the agreed-upon price, no exceptions.',
  },
];

export default function TermsOfService() {
  return (
    <main className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div className="noise-overlay" />
      
      {/* Lightweight ambient background instead of heavy 3D scene */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0015] via-[#050010] to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(120,20,255,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(147,51,234,0.1),transparent_50%)]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col px-4 py-16 md:px-8">
        <div className="absolute left-6 top-6">
          <GlassCircleLink href="/" tooltip="Back home" ariaLabel="Return to home">
            <ArrowLeft className="h-5 w-5" />
          </GlassCircleLink>
        </div>

        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            <p className="text-xs uppercase tracking-[0.5em] text-white/40">Commission Guidelines</p>
            <h1 className="mt-4 text-4xl font-semibold text-white md:text-5xl">Terms of Service</h1>
            <p className="mt-4 text-base text-white/70 md:text-lg">
              Clear expectations for working together. Read through before commissioning to ensure we're aligned.
            </p>
            <p className="mt-2 text-sm text-white/50">Last updated: November 2025</p>
          </motion.div>

          <SpotlightCard className="rounded-[34px] border-white/10 bg-white/5 p-[1px] backdrop-blur-3xl">
            <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-black/60 p-10">
              <div className="pointer-events-none absolute inset-0 opacity-70 mix-blend-screen">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(120,20,255,0.35),transparent_55%)] blur-3xl" />
                <div className="absolute inset-0 bg-[conic-gradient(from_45deg,_rgba(147,51,234,0.25),transparent_50%,rgba(59,130,246,0.2))] opacity-70 blur-2xl" />
              </div>

              <div className="relative flex flex-col gap-10">
                <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5/60 p-4 text-white/80">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-white/50">Before you commission</p>
                    <p className="text-sm text-white/70">
                      By commissioning my services, you agree to the terms outlined below. These protect both parties.
                    </p>
                  </div>
                </div>

              {SECTIONS.map((section, index) => (
                <motion.section
                  key={section.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.08 }}
                  className="rounded-3xl border border-white/5 bg-white/5 p-5 backdrop-blur-xl"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold uppercase tracking-[0.35em] text-primary/70">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="text-xl font-semibold text-white">{section.title}</h2>
                    </div>
                    <p className="text-sm leading-relaxed text-white/70">{section.copy}</p>
                  </div>
                </motion.section>
              ))}
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </main>
  );
}
