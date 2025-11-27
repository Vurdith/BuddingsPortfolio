'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import CreativeButton from '@/components/ui/CreativeButton';
import { useSupabase } from '@/components/providers/SupabaseProvider';
import { useSession } from '@/hooks/useSession';
import GlassForm from '@/components/ui/GlassForm';
import { GlassCircleLink } from '@/components/ui/GlassCircleControls';

export default function SignupPage() {
  const supabase = useSupabase();
  const router = useRouter();
  const { user, loading } = useSession();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setMessage("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    setMessage(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (error) {
      setMessage(error.message);
      setSubmitting(false);
      return;
    }

    setMessage('Check your inbox to confirm your account. You can close this tab once verified.');
    setTimeout(() => setSubmitting(false), 1200);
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
          <GlassCircleLink href="/" tooltip="Home" ariaLabel="Go home">
            <ArrowLeft className="h-4 w-4" />
          </GlassCircleLink>
        </div>

        <GlassForm
          eyebrow="Client access"
          title="Create your account"
          description="Clients can set up an account to leave verified reviews and follow along with collaborations."
          onSubmit={handleSubmit}
          footer={
            <div className="space-y-2 text-center text-sm text-white/60">
              {message && <p className="text-amber-300">{message}</p>}
              <p>
                Already have an account?{" "}
                <Link className="text-white underline hover:text-primary" href="/login">
                  Sign in here
                </Link>
              </p>
            </div>
          }
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-zinc-300" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="Ari Jensen"
              />
            </div>

            <div className="md:col-span-2">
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
                placeholder="client@studio.com"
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
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300" htmlFor="confirmPassword">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="••••••••"
              />
            </div>
          </div>

          <CreativeButton type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </CreativeButton>
        </GlassForm>
      </div>
    </main>
  );
}
