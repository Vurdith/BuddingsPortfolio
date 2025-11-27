'use client';

import { motion } from "framer-motion";
import { ClipboardList, Handshake, Sparkles, Rocket, type LucideIcon } from "lucide-react";
import HyperText from "@/components/ui/HyperText";
import SpotlightCard from "@/components/ui/SpotlightCard";

const steps: Array<{
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}> = [
  {
    number: "01",
    title: "Project Briefing",
    description: "Gather requirements, style references, deadlines, and expectations from the client.",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "Terms & Initial Payment",
    description: "Finalize deliverables, schedule, and receive 30% upfront payment (negotiable).",
    icon: Handshake,
  },
  {
    number: "03",
    title: "Creation Phase",
    description: "Develop the commissioned work while sharing progress previews and updates.",
    icon: Sparkles,
  },
  {
    number: "04",
    title: "Finalization & Delivery",
    description: "Deliver final assets and provide revisions within the estimated time period.",
    icon: Rocket,
  },
];

export default function Process() {
  return (
    <section id="process" className="relative z-10 py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <p className="text-xs uppercase tracking-[0.5em] text-white/40 mb-4">How it works</p>
          <h2 className="text-4xl font-bold text-white md:text-5xl">
            The <span className="text-primary"><HyperText text="Process" /></span>
          </h2>
          <p className="mt-4 text-lg text-white/60 max-w-xl mx-auto">
            A streamlined workflow designed to bring your vision to life
          </p>
        </motion.div>

        {/* Process cards */}
        <div className="mx-auto max-w-5xl space-y-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true, margin: "-50px" }}
            >
              <SpotlightCard className="rounded-3xl">
                <div className="relative flex items-start gap-6 p-6 md:p-8">
                  {/* Step number + Icon */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-primary/20 to-accent/10">
                      <step.icon className="h-7 w-7 text-primary" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/30">
                      {step.number}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 pt-1">
                    <h3 className="mb-2 text-xl font-semibold text-white md:text-2xl">
                      {step.title}
                    </h3>
                    <p className="text-base leading-relaxed text-white/50">
                      {step.description}
                    </p>
                  </div>

                  {/* Background number */}
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-8xl font-black text-white/[0.03] pointer-events-none select-none md:text-9xl">
                    {step.number}
                  </span>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
