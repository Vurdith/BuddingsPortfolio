'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import CreativeButton from '@/components/ui/CreativeButton';
import { useSupabase } from '@/components/providers/SupabaseProvider';
import { useSession } from '@/hooks/useSession';
import GlassForm from '@/components/ui/GlassForm';

export default function LoginPage() {
  const supabase = useSupabase();
  const router = useRouter();
  const { user, loading } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setFormMessage(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setFormMessage(error.message);
      setSubmitting(false);
      return;
    }

    setFormMessage('Welcome back! Redirecting you to the dashboard…');
    setTimeout(() => router.replace('/dashboard'), 800);
  };

  return (
    <main className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div className="noise-overlay" />
      
      {/* Lightweight ambient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0015] via-[#050010] to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(120,20,255,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(147,51,234,0.1),transparent_50%)]" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-20">
        <div className="absolute left-6 top-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white/70 transition hover:border-white/50 hover:text-white"
          >
            ← Home
          </Link>
        </div>

        <GlassForm
          eyebrow="Client access"
          title="Welcome back"
          description="Sign in to leave reviews, track in-progress work, and stay in sync with BuddingAmethyst."
          onSubmit={handleSubmit}
          footer={
            <div className="space-y-2 text-center text-sm text-white/60">
              {formMessage && <p className="text-amber-300">{formMessage}</p>}
              <p>
                Need an account?{" "}
                <Link className="text-white underline hover:text-primary" href="/signup">
                  Sign up
                </Link>
              </p>
            </div>
          }
        >
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="you@studio.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="••••••••"
              />
            </div>
          </div>

          <CreativeButton type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </CreativeButton>
        </GlassForm>
      </div>
    </main>
  );
}
