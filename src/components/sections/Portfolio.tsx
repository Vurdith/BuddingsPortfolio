'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SpotlightCard from "@/components/ui/SpotlightCard";
import HyperText from "@/components/ui/HyperText";
import { useSupabase } from "@/components/providers/SupabaseProvider";
import type { ProjectRecord } from "@/lib/supabase/types";

const PLACEHOLDER_PROJECTS: Array<Pick<ProjectRecord, "id" | "title" | "category" | "summary" | "image_url">> = [
  {
    id: "placeholder-1",
    title: "Neon Nexus",
    category: "Web Experience",
    summary: "A cyberpunk-inspired commerce flow with sensory motion cues.",
    image_url: "https://placehold.co/600x400/1e1e1e/a855f7?text=Neon+Nexus",
  },
  {
    id: "placeholder-2",
    title: "Aether Lens",
    category: "Product UI",
    summary: "Photographer portfolio with WebGL parallax and glass layouts.",
    image_url: "https://placehold.co/600x400/1e1e1e/d8b4fe?text=Aether+Lens",
  },
  {
    id: "placeholder-3",
    title: "Quantum Dash",
    category: "Game Dashboard",
    summary: "Sci-fi HUD for a futuristic racing sim with haptic cues.",
    image_url: "https://placehold.co/600x400/1e1e1e/7e22ce?text=Quantum+Dash",
  },
];

type PortfolioProps = {
  initialProjects?: ProjectRecord[];
};

export default function Portfolio({ initialProjects = [] }: PortfolioProps) {
  const supabase = useSupabase();
  const [projects, setProjects] = useState<ProjectRecord[]>(
    initialProjects.length ? initialProjects : [],
  );
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const [usingFallback, setUsingFallback] = useState(initialProjects.length === 0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const retryTimeout = useRef<NodeJS.Timeout | null>(null);
  const retryAttempts = useRef(0);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setStatusMessage(null);

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.warn("Failed to load portfolio projects from Supabase.", error);
      setStatusMessage("Unable to fetch live projects. Showing samples and retrying automatically.");
      setProjects(
        PLACEHOLDER_PROJECTS.map((project) => ({
          ...project,
          owner_id: "placeholder",
          description: null,
          live_url: null,
          dribbble_url: null,
          case_study_url: null,
          tags: null,
          featured: false,
          published: true,
          sort_order: 0,
          created_at: "",
          updated_at: "",
        })) as ProjectRecord[],
      );
      setUsingFallback(true);
      if (retryAttempts.current < 3 && !retryTimeout.current) {
        retryTimeout.current = setTimeout(() => {
          retryTimeout.current = null;
          retryAttempts.current += 1;
          loadProjects();
        }, 4000);
      }
    } else if (!data?.length) {
      setProjects(
        PLACEHOLDER_PROJECTS.map((project) => ({
          ...project,
          owner_id: "placeholder",
          description: null,
          live_url: null,
          dribbble_url: null,
          case_study_url: null,
          tags: null,
          featured: false,
          published: true,
          sort_order: 0,
          created_at: "",
          updated_at: "",
        })) as ProjectRecord[],
      );
      setUsingFallback(true);
    } else {
      setProjects(data as ProjectRecord[]);
      setUsingFallback(false);
      retryAttempts.current = 0;
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (initialProjects.length) {
      setProjects(initialProjects);
      setLoading(false);
      setUsingFallback(false);
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }
      return;
    }

    loadProjects();
    return () => {
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }
    };
  }, [initialProjects, loadProjects]);

  return (
    <section id="portfolio" className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center text-4xl font-bold text-white md:text-5xl"
        >
          Selected <span className="text-primary"><HyperText text="Works" /></span>
        </motion.h2>

        {statusMessage && <p className="mb-6 text-center text-sm text-white/60">{statusMessage}</p>}
        
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <SpotlightCard key={project.id} className="h-full">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group relative h-full overflow-hidden"
              >
                <div
                  className="aspect-video w-full overflow-hidden bg-zinc-800"
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveImage(project.image_url)}
                  onKeyDown={(event) => event.key === 'Enter' && setActiveImage(project.image_url)}
                >
                  <div 
                    className="h-full w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundImage: `url(${project.image_url})` }}
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </div>
                
                <div className="p-6">
                  <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-accent">
                    {project.category}
                  </span>
                  <h3 className="mb-2 text-xl font-bold text-white">{project.title}</h3>
                  <p className="text-sm text-zinc-400">{project.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold text-white/70">
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="transition hover:text-white"
                      >
                        Visit live experience →
                      </a>
                    )}
                    {project.case_study_url && (
                      <a
                        href={project.case_study_url}
                        target="_blank"
                        rel="noreferrer"
                        className="transition hover:text-white"
                      >
                        View case study →
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </SpotlightCard>
          ))}
        </div>

        {loading && (
          <p className="mt-10 text-center text-xs uppercase tracking-[0.4em] text-white/40">Loading live projects…</p>
        )}
        {!loading && usingFallback && (
          <p className="mt-10 text-center text-sm text-white/60">
            Replace the sample work by adding projects from the owner dashboard.
          </p>
        )}

        <AnimatePresence>
          {activeImage && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveImage(null)}
            >
              <div className="relative">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
                className="relative max-h-[80vh] max-w-5xl overflow-hidden rounded-3xl border border-white/20 bg-black/40 p-1"
                onClick={(event) => event.stopPropagation()}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={activeImage} alt="Expanded project" className="h-full w-full object-contain" />
              </motion.div>
              <button
                onClick={() => setActiveImage(null)}
                className="absolute -right-4 -top-4 rounded-full border border-white/30 bg-black/80 px-3 py-1 text-[10px] uppercase tracking-[0.4em] text-white/70 transition hover:border-white/60 hover:text-white"
              >
                Close
              </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
