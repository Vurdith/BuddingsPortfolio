'use client';

import { ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import { Loader2, UploadCloud } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import { useAvatarUpload } from '@/hooks/useAvatarUpload';
import CreativeButton from '@/components/ui/CreativeButton';

export default function ProfileSettings() {
  const { user, profile } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { upload, uploading, status } = useAvatarUpload();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    await upload(file);
  };

  const avatar = profile?.avatar_url;
  const initials =
    profile?.full_name
      ?.split(' ')
      .map((chunk) => chunk[0])
      .join('')
      .slice(0, 2) ?? profile?.email?.[0] ?? '?';

  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-950/60 p-8 backdrop-blur-3xl">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            {avatar ? (
              <Image src={avatar} alt={profile?.full_name ?? 'Profile avatar'} fill className="object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-xl font-semibold text-white/70">
                {initials.toUpperCase()}
              </span>
            )}
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-white/40">Profile</p>
            <h2 className="text-2xl font-semibold text-white">{profile?.full_name ?? 'Unnamed designer'}</h2>
            <p className="text-sm text-white/50">{profile?.email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:w-auto">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <CreativeButton
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-3 text-sm font-semibold"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" />
                Upload new avatar
              </>
            )}
          </CreativeButton>
          <p className="text-xs text-white/40">Recommended: square PNG/JPG, 512px or larger.</p>
          {status && <p className="text-sm text-white/70">{status}</p>}
        </div>
      </div>
    </section>
  );
}

