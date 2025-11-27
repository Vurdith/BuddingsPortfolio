'use client';

import { ChangeEvent, useRef } from 'react';
import { Camera } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import { useAvatarUpload } from '@/hooks/useAvatarUpload';

export default function InlineAvatarUploader() {
  const { profile } = useSession();
  const { upload, uploading, status } = useAvatarUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await upload(file);
    if (event.target) event.target.value = '';
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 p-4 text-sm text-white/80">
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12 overflow-hidden rounded-full border border-white/10 bg-white/5">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt={profile.full_name ?? 'Avatar preview'} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-white/60">
              {profile?.full_name
                ?.split(' ')
                .map((chunk) => chunk[0])
                .join('')
                .slice(0, 2)
                .toUpperCase() ?? profile?.email?.[0]?.toUpperCase() ?? '?'}
            </span>
          )}
        </div>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-[0.3em] text-white/50">Profile photo</p>
          <p className="text-white/80">Add a face to your testimonial.</p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs text-white transition hover:border-white/40 hover:bg-white/10 disabled:opacity-60"
          >
            <Camera className="h-4 w-4" />
            {uploading ? 'Uploading…' : 'Upload avatar'}
          </button>
        </div>
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleChange} className="hidden" />
      {status && <p className="mt-2 text-xs text-white/60">{status}</p>}
    </div>
  );
}

