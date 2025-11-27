'use client';

import { useCallback, useState } from 'react';
import { useSupabase } from '@/components/providers/SupabaseProvider';
import { useSession } from './useSession';

const AVATAR_BUCKET = 'avatars';

export function useAvatarUpload() {
  const supabase = useSupabase();
  const { user, refreshProfile } = useSession();
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const upload = useCallback(
    async (file: File) => {
      if (!user) {
        setStatus('Please sign in first.');
        return;
      }

      setUploading(true);
      setStatus(null);

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type,
      });

      if (uploadError) {
        setStatus(uploadError.message);
        setUploading(false);
        return;
      }

      const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
      const publicUrl = data.publicUrl;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) {
        setStatus(updateError.message);
      } else {
        setStatus('Avatar updated!');
        await refreshProfile();
      }

      setUploading(false);
    },
    [refreshProfile, supabase, user],
  );

  return { upload, uploading, status, setStatus };
}

