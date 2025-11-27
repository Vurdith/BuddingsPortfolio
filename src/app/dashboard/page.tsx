'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import ProjectManager from '@/components/dashboard/ProjectManager';
import ReviewManager from '@/components/dashboard/ReviewManager';
import { useSession } from '@/hooks/useSession';
import Scene from '@/components/Scene';
import { GlassCircleLink } from '@/components/ui/GlassCircleControls';

export default function DashboardPage() {
  const { user, profile, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (profile?.role !== 'admin') {
      router.replace('/');
    }
  }, [user, profile, loading, router]);

  if (loading || !user || profile?.role !== 'admin') {
    return (
      <section className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
        <p className="text-sm uppercase tracking-[0.4em] text-white/50">Checking credentials…</p>
      </section>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div className="noise-overlay" />
      <Scene />

      <div className="relative z-10 min-h-screen px-4 py-20">
        <div className="absolute left-6 top-6">
          <GlassCircleLink href="/" tooltip="Home" ariaLabel="Go home">
            <ArrowLeft className="h-4 w-4" />
          </GlassCircleLink>
        </div>

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
          <header>
            <p className="text-xs uppercase tracking-[0.4em] text-white/40">Owner dashboard</p>
            <h1 className="mt-2 text-4xl font-bold text-white">Curate your work & elevate social proof</h1>
            <p className="mt-2 text-white/70">
              Add portfolio work, keep showcases fresh, and moderate client testimonials from a single control center.
            </p>
          </header>

          <ProjectManager />
          <ReviewManager />
        </div>
      </div>
    </main>
  );
}
