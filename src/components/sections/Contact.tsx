'use client';

import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { SiDiscord } from "react-icons/si";
import SpotlightCard from "@/components/ui/SpotlightCard";
import CreativeButton from "@/components/ui/CreativeButton";
import HyperText from "@/components/ui/HyperText";

export default function Contact() {
  return (
    <section id="contact" className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center text-4xl font-bold text-white md:text-5xl"
        >
          Let's <span className="text-primary"><HyperText text="Talk" /></span>
        </motion.h2>

        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-center space-y-8"
          >
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Email</h3>
                <p className="text-zinc-400">hello@buddingportfolio.com</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary">
                <SiDiscord className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Discord</h3>
                <p className="text-zinc-400">buddingamethyst</p>
              </div>
            </div>
          </motion.div>

          {/* Form */}
          <SpotlightCard>
            <motion.form
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6 p-8"
              onSubmit={(e) => e.preventDefault()}
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">Name</label>
                <input 
                  type="text" 
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">Email</label>
                <input 
                  type="email" 
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">Message</label>
                <textarea 
                  rows={4}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="Tell us about your project..."
                />
              </div>
              <CreativeButton className="w-full rounded-lg py-3 font-bold">
                Send Message
              </CreativeButton>
            </motion.form>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
