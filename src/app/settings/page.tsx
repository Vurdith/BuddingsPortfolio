'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import ProfileSettings from '@/components/dashboard/ProfileSettings';
import { useSession } from '@/hooks/useSession';
import { GlassCircleLink } from '@/components/ui/GlassCircleControls';

export default function SettingsPage() {
  const { user, loading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
        <p className="text-xs uppercase tracking-[0.4em] text-white/40">Loading profile…</p>
      </section>
    );
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div className="noise-overlay" />
      
      {/* Lightweight ambient background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0015] via-[#050010] to-black" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(120,20,255,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(147,51,234,0.1),transparent_50%)]" />
      </div>

      <section className="relative z-10 min-h-screen px-4 py-20 text-white">
        <div className="absolute left-6 top-6">
          <GlassCircleLink href="/" tooltip="Home" ariaLabel="Go home">
            <ArrowLeft className="h-4 w-4" />
          </GlassCircleLink>
        </div>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          <header>
            <p className="text-xs uppercase tracking-[0.4em] text-white/40">Settings</p>
            <h1 className="mt-2 text-4xl font-bold text-white">Personalize your profile</h1>
            <p className="mt-2 text-white/70">Upload a fresh avatar and keep your studio presence consistent everywhere.</p>
          </header>

          <ProfileSettings />
        </div>
      </section>
    </main>
  );
}
