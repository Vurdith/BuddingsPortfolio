'use client';

import { motion } from "framer-motion";
import { Check, DollarSign, Gamepad2 } from "lucide-react";
import SpotlightCard from "@/components/ui/SpotlightCard";
import CreativeButton from "@/components/ui/CreativeButton";

const DISCORD_LINK = 'https://discord.com/users/897856715473711184';

const plans = [
  {
    name: "USD",
    price: "$50",
    unit: "per frame",
    icon: DollarSign,
    features: [
      "Imported to Roblox Studio",
      "Professional UI Design",
      "Consistent Updates",
      "1 Free Revision",
    ],
  },
  {
    name: "Robux",
    price: "13,157",
    unit: "per frame",
    icon: Gamepad2,
    features: [
      "Imported to Roblox Studio",
      "Professional UI Design",
      "Consistent Updates",
      "1 Free Revision",
    ],
  },
];

export default function Prices() {
  const handleContact = () => {
    window.open(DISCORD_LINK, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="prices" className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-4 text-center text-4xl font-bold text-white md:text-5xl"
        >
          Pricing <span className="text-primary">Plans</span>
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-12 text-center text-white/60"
        >
          Choose your preferred payment method
        </motion.p>

        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
          {plans.map((plan, index) => (
            <div key={plan.name} className="relative">
              <SpotlightCard className="h-full">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative flex h-full flex-col p-8"
                >
                  <div className="mb-6 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                      <plan.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                    <div className="mt-4">
                      <span className="text-4xl font-bold text-primary">{plan.price}</span>
                      {plan.name === "Robux" && <span className="ml-1 text-lg text-primary/70">R$</span>}
                    </div>
                    <p className="mt-1 text-sm text-zinc-400">{plan.unit}</p>
                  </div>

                  <ul className="mb-8 flex-1 space-y-4">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center text-sm text-zinc-300">
                        <Check className="mr-3 h-4 w-4 shrink-0 text-accent" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <CreativeButton 
                    className="w-full rounded-xl py-3 text-sm font-bold"
                    onClick={handleContact}
                  >
                    Get Started
                  </CreativeButton>
                </motion.div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
