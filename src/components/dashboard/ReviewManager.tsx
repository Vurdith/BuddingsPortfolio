'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useSupabase } from '@/components/providers/SupabaseProvider';
import { useSession } from '@/hooks/useSession';
import type { ReviewRecord } from '@/lib/supabase/types';

export default function ReviewManager() {
  const supabase = useSupabase();
  const { user, loading: sessionLoading } = useSession();
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const retryTimeout = useRef<NodeJS.Timeout | null>(null);
  const retryAttempts = useRef(0);
  const hasFetched = useRef(false);

  const loadReviews = useCallback(async () => {
    if (!user) {
      setReviews([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setStatusMessage(null);

    const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });

    if (error) {
      console.error('Unable to fetch reviews', error);
      setStatusMessage('Error fetching reviews. Retrying automatically…');
      setReviews([]);
      if (!retryTimeout.current) {
        const delay = Math.min(4000 * (retryAttempts.current + 1), 20000);
        retryTimeout.current = setTimeout(() => {
          retryTimeout.current = null;
          retryAttempts.current += 1;
          loadReviews();
        }, delay);
      }
    } else {
      setReviews((data as ReviewRecord[]) ?? []);
      retryAttempts.current = 0;
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }
    }

    setLoading(false);
  }, [supabase, user]);

  // Wait for session to be ready before fetching
  useEffect(() => {
    if (sessionLoading) return;
    if (hasFetched.current && !user) return;
    
    hasFetched.current = true;
    loadReviews();
    
    return () => {
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }
    };
  }, [sessionLoading, user, loadReviews]);

  const pending = useMemo(() => reviews.filter((review) => review.status === 'pending'), [reviews]);
  const approved = useMemo(() => reviews.filter((review) => review.status === 'approved'), [reviews]);

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    const { error } = await supabase.from('reviews').update({ status }).eq('id', id);
    if (error) {
      setStatusMessage(error.message);
      return;
    }
    setReviews((prev) => prev.map((review) => (review.id === id ? { ...review, status } : review)));
    setStatusMessage(status === 'approved' ? 'Review approved.' : 'Review removed.');
  };

  const deleteReview = async (id: string) => {
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) {
      setStatusMessage(error.message);
      return;
    }
    setReviews((prev) => prev.filter((review) => review.id !== id));
    setStatusMessage('Review removed.');
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-950/60 p-8 backdrop-blur-3xl">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-white/40">Reviews</p>
          <h2 className="text-2xl font-semibold text-white">Moderate testimonials</h2>
          <p className="text-sm text-white/60">Approve authentic praise and keep trolls off your UI designer portfolio.</p>
        </div>
      </div>

      {statusMessage && <p className="mt-4 text-sm text-white/70">{statusMessage}</p>}

      {loading ? (
        <div className="mt-6 flex items-center gap-2 text-white/70">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading reviews…
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <ReviewColumn
            title={`Pending (${pending.length})`}
            reviews={pending}
            actionLabel="Approve"
            rejectLabel="Reject"
            onAction={(id) => updateStatus(id, 'approved')}
            onRemove={(id) => updateStatus(id, 'rejected')}
          />
          <ReviewColumn
            title={`Approved (${approved.length})`}
            reviews={approved}
            actionLabel="Remove"
            showSecondary={false}
            onAction={(id) => deleteReview(id)}
            onRemove={deleteReview}
          />
        </div>
      )}
    </section>
  );
}

type ReviewColumnProps = {
  title: string;
  reviews: ReviewRecord[];
  actionLabel: string;
  showSecondary?: boolean;
  onAction: (id: string) => void;
  onRemove: (id: string) => void;
  rejectLabel?: string;
};

function ReviewColumn({
  title,
  reviews,
  actionLabel,
  showSecondary = true,
  onAction,
  onRemove,
  rejectLabel,
}: ReviewColumnProps) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/5 p-5">
      <p className="text-sm font-semibold text-white">{title}</p>
      <div className="mt-4 space-y-4">
        {reviews.map((review) => {
          const snippet = review.body.length > 160 ? `${review.body.slice(0, 157)}…` : review.body;
          return (
            <article key={review.id} className="rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white/80">
              <p className="text-xs uppercase tracking-[0.3em] text-white/50">{review.company ?? 'Independent'}</p>
              <p className="mt-2 italic text-white/70">"{snippet}"</p>
              <p className="mt-3 text-xs text-white/50">
                {review.author_name} · {review.author_role ?? 'Client'}
              </p>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => onAction(review.id)}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition ${
                    actionLabel === 'Approve'
                      ? 'border-emerald-400/40 text-emerald-300 hover:bg-emerald-400/10'
                      : 'border-rose-400/40 text-rose-300 hover:bg-rose-400/10'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {actionLabel}
                </button>
                {showSecondary && (
                  <button
                    onClick={() => onRemove(review.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 px-3 py-1 text-xs text-rose-300 transition hover:bg-rose-400/10"
                  >
                    <XCircle className="h-4 w-4" />
                    {rejectLabel ?? 'Remove'}
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {!reviews.length && (
          <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-white/60">No reviews in this state.</div>
        )}
      </div>
    </div>
  );
}

