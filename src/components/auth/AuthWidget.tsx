'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LogOut, Sparkles, Settings2, LayoutDashboard } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import { cn } from '@/lib/utils';
import { GlassCircleButton, GlassCircleLink } from '@/components/ui/GlassCircleControls';

export default function AuthWidget() {
  const { user, profile, loading, signOut } = useSession();
  const [open, setOpen] = useState(false);

  // Show a subtle loading skeleton instead of nothing
  if (loading) {
    return (
      <div className="fixed right-6 top-6 z-50">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 backdrop-blur-xl">
          <div className="h-4 w-4 animate-pulse rounded-full bg-white/20" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="fixed right-6 top-6 z-50">
        <GlassCircleLink href="/login" tooltip="Sign in" ariaLabel="Sign in">
          <Sparkles className="h-4 w-4" />
        </GlassCircleLink>
      </div>
    );
  }

  const initials = profile?.full_name?.split(' ').map((part) => part[0]).join('') || user.email?.[0] || '?';
  const avatarUrl = profile?.avatar_url ?? null;
  const roleLabel = profile?.role === 'admin' ? 'Admin' : 'Client';

  return (
    <div className="fixed right-6 top-6 z-50">
      <GlassCircleButton
        onClick={() => setOpen((prev) => !prev)}
        tooltip="Account menu"
        className={cn(open && 'border-white/40 bg-white/15')}
        aria-label="Account menu"
      >
        {avatarUrl ? (
          <span className="relative h-10 w-10 overflow-hidden rounded-full">
            <Image src={avatarUrl} alt={profile?.full_name ?? 'Profile avatar'} fill className="object-cover" />
          </span>
        ) : (
          <span className="text-base font-semibold uppercase tracking-tight">{initials.slice(0, 2)}</span>
        )}
      </GlassCircleButton>

      {open && (
        <div className="mt-3 rounded-3xl border border-white/15 bg-white/5/80 p-5 text-sm text-white shadow-[0_35px_80px_-45px_rgba(15,23,42,1)] backdrop-blur-3xl">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">Signed in as</p>
          <p className="mt-1 font-semibold">{profile?.full_name ?? user.email}</p>
          <p className="text-xs text-white/50">{roleLabel}</p>

          <div className="mt-4 flex flex-col gap-2">
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="group inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/70 group-hover:border-white/30 group-hover:text-white">
                <Settings2 className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-white">Profile Settings</p>
                <p className="text-xs text-white/50">Avatar & details</p>
              </div>
            </Link>
            {profile?.role === 'admin' && (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="group inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/70 group-hover:border-white/30 group-hover:text-white">
                  <LayoutDashboard className="h-4 w-4" />
                </span>
                <div className="text-left">
                  <p className="text-sm font-semibold text-white">Owner Panel</p>
                  <p className="text-xs text-white/50">Moderate & publish</p>
                </div>
              </Link>
            )}

            <button
              onClick={async () => {
                await signOut();
                setOpen(false);
              }}
              className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-left text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

