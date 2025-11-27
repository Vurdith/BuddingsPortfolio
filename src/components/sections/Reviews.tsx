'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Star, ChevronDown, Quote } from "lucide-react";
import HyperText from "@/components/ui/HyperText";
import { useSupabase } from "@/components/providers/SupabaseProvider";
import { useSession } from "@/hooks/useSession";
import CreativeButton from "@/components/ui/CreativeButton";
import GlassForm from "@/components/ui/GlassForm";
import type { ReviewRecord } from "@/lib/supabase/types";

const CARD_WIDTH = 340;
const CARD_GAP = 24;
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

const PLACEHOLDER_REVIEWS: Array<Pick<ReviewRecord, "id" | "author_name" | "author_role" | "body" | "rating" | "author_avatar_url">> = [
  {
    id: "placeholder-review-1",
    author_name: "Alex Rivera",
    author_role: "CEO · TechNova",
    body: "Absolutely mind-blowing work. The motion logic and storytelling elevated our launch campaign.",
    rating: 5,
    author_avatar_url: null,
  },
  {
    id: "placeholder-review-2",
    author_name: "Sarah Jenkins",
    author_role: "Creative Director · Loom",
    body: "They translated sketchbook ideas into a cinematic brand OS. Collaboration was seamless.",
    rating: 5,
    author_avatar_url: null,
  },
  {
    id: "placeholder-review-3",
    author_name: "Marcus Chen",
    author_role: "Founder · StartUp Inc",
    body: "Professional, timely, and incredibly talented. Our conversion rate doubled post redesign.",
    rating: 5,
    author_avatar_url: null,
  },
  {
    id: "placeholder-review-4",
    author_name: "Nova Bot",
    author_role: "AI Research Assistant",
    body: "Running endless QA passes and still grinning—every pixel responds like it can read my mind. Orbit achieved.",
    rating: 5,
    author_avatar_url: null,
  },
];

export default function Reviews() {
  const supabase = useSupabase();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const offsetRef = useRef(0);
  const retryCountRef = useRef(0);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const loadReviews = useCallback(async (isRetry = false) => {
    if (!isRetry) setLoading(true);
    
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Unable to fetch reviews", error);
      
      // Retry logic
      if (retryCountRef.current < MAX_RETRIES) {
        retryCountRef.current += 1;
        retryTimeoutRef.current = setTimeout(() => {
          loadReviews(true);
        }, RETRY_DELAY * retryCountRef.current);
        return;
      }
      
      // Fall back to placeholders after max retries
      setReviews(
        PLACEHOLDER_REVIEWS.map((review) => ({
          ...review,
          user_id: "placeholder",
          project_id: null,
          company: null,
          author_avatar_url: null,
          headline: null,
          status: "approved",
          created_at: "",
          updated_at: "",
        })) as ReviewRecord[],
      );
      setUsingFallback(true);
      setLoading(false);
      return;
    }

    // Success - reset retry count
    retryCountRef.current = 0;
    
    if (!data?.length) {
      setReviews(
        PLACEHOLDER_REVIEWS.map((review) => ({
          ...review,
          user_id: "placeholder",
          project_id: null,
          company: null,
          author_avatar_url: null,
          headline: null,
          status: "approved",
          created_at: "",
          updated_at: "",
        })) as ReviewRecord[],
      );
      setUsingFallback(true);
    } else {
      setReviews(data as ReviewRecord[]);
      setUsingFallback(false);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadReviews();
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [loadReviews]);

  // Calculate total width of one set of cards
  const setWidth = reviews.length * (CARD_WIDTH + CARD_GAP);
  
  // Pixels per second (adjust for desired speed)
  const speed = 50;

  // requestAnimationFrame-based animation for perfectly seamless looping
  useEffect(() => {
    if (prefersReducedMotion || reviews.length === 0) return;

    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      if (!trackRef.current) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const delta = currentTime - lastTime;
      lastTime = currentTime;

      if (!isPaused) {
        offsetRef.current -= (speed * delta) / 1000;
        
        // Reset when we've scrolled one full set
        if (offsetRef.current <= -setWidth) {
          offsetRef.current += setWidth;
        }
        
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [prefersReducedMotion, reviews.length, setWidth, isPaused, speed]);

  return (
    <section id="reviews" className="relative z-10 py-20">
      <div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center text-4xl font-bold text-white md:text-5xl"
        >
          Client <span className="text-primary"><HyperText text="Reviews" /></span>
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[40px] border border-white/10 bg-gradient-to-br from-white/10 via-transparent to-black/40 p-8 shadow-[0_60px_120px_-60px_rgba(59,7,99,0.9)]"
        >
          <div className="relative z-20 flex flex-col gap-2 text-center md:text-left">
            <p className="text-xs uppercase tracking-[0.5em] text-white/40">Voices from the orbit</p>
            <h3 className="text-3xl font-semibold text-white">What Clients Felt Working With BuddingAmethyst</h3>
            <p className="text-sm text-white/60">The orbit streams real, audited testimonials from founders, product leads, and creative partners.</p>
          </div>

          {/* Marquee container */}
          <div 
            className="relative mt-10 overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Edge fades */}
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#0a0612] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#0a0612] to-transparent" />
            
            {reviews.length > 0 && (
              <div
                ref={trackRef}
                className="flex py-4"
                style={{ 
                  willChange: 'transform',
                  gap: `${CARD_GAP}px`,
                }}
              >
                {/* Render 3 sets to ensure seamless coverage */}
                {[0, 1, 2].map((setIndex) => (
                  reviews.map((review) => (
                    <ReviewCard key={`${setIndex}-${review.id}`} review={review} />
                  ))
                )).flat()}
              </div>
            )}
          </div>
        </motion.div>

        {loading && (
          <p className="mt-8 text-center text-xs uppercase tracking-[0.4em] text-white/40">Loading testimonials…</p>
        )}
        {!loading && usingFallback && (
          <p className="mt-8 text-center text-sm text-white/60">
            Approved reviews will appear here after Clients submit them.
          </p>
        )}

        <LeaveReviewPanel />
      </div>
    </section>
  );
}

function ReviewCard({ review }: { review: ReviewRecord }) {
  const rating = Math.min(5, Math.max(1, review.rating ?? 5));
  const snippet = review.body.length > 260 ? `${review.body.slice(0, 257)}…` : review.body;

  return (
    <article 
      className="relative flex h-[280px] flex-shrink-0 flex-col rounded-[28px] border border-white/10 bg-gradient-to-br from-white/10 via-[#09051f]/80 to-[#050312] p-6 text-white"
      style={{ width: `${CARD_WIDTH}px` }}
    >
      <Quote className="absolute right-5 top-5 h-8 w-8 text-white/10" />

      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        {/* Left: Company, Name, Role */}
        <div className="flex flex-col">
          <span className="text-[10px] font-medium uppercase tracking-[0.5em] text-white/40">
            {review.company ?? "Independent"}
          </span>
          <span className="mt-1.5 text-base font-semibold leading-tight text-white">
            {review.author_name}
          </span>
          <span className="mt-0.5 text-xs text-white/50">
            {review.author_role ?? "Client Partner"}
          </span>
        </div>

        {/* Right: Rating + Stars */}
        <div className="flex flex-col items-end">
          <span className="text-xl font-bold text-white">{rating.toFixed(1)}</span>
          <div className="mt-1 flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${rating >= i + 1 ? "text-amber-400" : "text-white/20"}`}
                fill={rating >= i + 1 ? "currentColor" : "none"}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Body - flex-grow to push footer down */}
      <p className="mt-5 flex-grow text-[15px] leading-relaxed text-white/85">"{snippet}"</p>

      {/* Footer - always at bottom */}
      <div className="flex items-baseline justify-between pt-4 text-[10px] uppercase tracking-[0.35em] text-white/40">
        <span>{review.project_id ? "Project Partner" : "Client Voice"}</span>
        <span>
          {new Date(review.created_at ?? Date.now()).toLocaleDateString(undefined, { month: "short", year: "numeric" }).toUpperCase()}
        </span>
      </div>
    </article>
  );
}



function LeaveReviewPanel() {
  const supabase = useSupabase();
  const { user, profile } = useSession();
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchProjects = async () => {
      const { data } = await supabase
        .from("projects")
        .select("id,title")
        .eq("published", true)
        .order("title");
      if (mounted && data) {
        setProjects(data as Array<{ id: string; title: string }>);
      }
    };
    fetchProjects();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  const projectOptions = useMemo(() => projects, [projects]);

  if (!user) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="mt-16 text-center text-white/70"
      >
        <p className="text-sm">Have we collaborated? Log in to leave a verified review.</p>
        <motion.a 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          className="mt-4 inline-flex items-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium transition-colors hover:border-white/40 hover:bg-white/10" 
          href="/login"
        >
          Sign in to review
        </motion.a>
      </motion.div>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const { error } = await supabase.from("reviews").insert({
      user_id: user.id,
      project_id: projectId,
      author_name: profile?.full_name ?? user.email ?? "Anonymous",
      author_role: role || profile?.role || null,
      author_avatar_url: profile?.avatar_url ?? null,
      company: company || null,
      body,
      rating,
      status: "pending",
    });

    if (error) {
      setStatus(error.message);
    } else {
      setStatus("Thanks for the love! Your review will appear after approval.");
      setBody("");
      setRole("");
      setCompany("");
      setProjectId(null);
      setRating(5);
    }
    setSubmitting(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="mt-16"
    >
      <motion.button
        type="button"
        onClick={() => setPanelOpen((prev) => !prev)}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className={`group flex w-full items-center justify-between rounded-3xl border px-6 py-5 text-left text-white transition-all duration-300 ${
          panelOpen 
            ? 'border-primary/40 bg-primary/10 shadow-[0_0_40px_-15px_rgba(168,85,247,0.4)]' 
            : 'border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10'
        }`}
      >
        <div className="flex items-center gap-5">
          <motion.div 
            animate={{ rotate: panelOpen ? 45 : 0 }}
            transition={{ duration: 0.3 }}
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-300 ${
              panelOpen 
                ? 'border-primary/30 bg-primary/20' 
                : 'border-white/10 bg-white/5 group-hover:border-white/20'
            }`}
          >
            <Star className={`h-6 w-6 transition-colors duration-300 ${panelOpen ? 'text-primary' : 'text-white/60'}`} />
          </motion.div>
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-white/50">Testimonials</p>
            <p className="text-xl font-semibold md:text-2xl">Leave a Review</p>
            <p className="text-sm text-white/50">Share your experience working with us.</p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: panelOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <ChevronDown className="h-6 w-6 text-white/50" />
        </motion.div>
      </motion.button>

      <AnimatePresence initial={false}>
        {panelOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <GlassForm
              eyebrow="Testimonials"
              title="Leave a review"
              description="Signed-in Clients can drop love notes. We’ll review them before they go live to keep the vibe curated."
              onSubmit={handleSubmit}
              footer={status && <p className="text-sm text-white/70">{status}</p>}
            >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
            Role / Title (optional)
          </label>
          <input
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder="Product Lead, Nova"
            className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
            Company (optional)
          </label>
          <input
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Nova Labs"
            className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
            Project (optional)
          </label>
          <select
            value={projectId ?? ""}
            onChange={(event) => setProjectId(event.target.value || null)}
            className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
          >
            <option value="">General collaboration</option>
            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">Rating</label>
          <div className="flex w-full min-h-[52px] items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4">
            {Array.from({ length: 5 }).map((_, index) => {
              const value = index + 1;
              const active = rating >= value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className={`rounded-full p-2 transition ${
                    active ? "text-amber-300 drop-shadow-[0_5px_15px_rgba(245,158,11,0.35)]" : "text-white/30"
                  }`}
                  aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                >
                  <Star className="h-5 w-5" fill={active ? "currentColor" : "none"} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-semibold uppercase tracking-[0.25em] text-white/60">Review</label>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={4}
            required
            className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-white outline-none transition focus:border-white/30 focus:bg-white/20"
            placeholder="Tell us how the collaboration felt—highlights, surprises, impact."
          />
        </div>
      </div>

      <CreativeButton type="submit" disabled={submitting}>
        {submitting ? "Submitting…" : "Submit review"}
      </CreativeButton>
            </GlassForm>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
