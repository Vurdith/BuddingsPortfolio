'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import type { ProfileRecord } from '@/lib/supabase/types';
import { useSupabase } from './SupabaseProvider';

type SessionContextValue = {
  session: Session | null;
  user: User | null;
  profile: ProfileRecord | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

const OWNER_EMAIL = (() => {
  const raw = process.env.NEXT_PUBLIC_OWNER_EMAIL;
  return raw ? raw.trim().toLowerCase() : null;
})();

export function SessionProvider({ children }: { children: ReactNode }) {
  const supabase = useSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const syncProfile = useCallback(
    async (currentUser: User | null) => {
      if (!currentUser) {
        setProfile(null);
        return;
      }

      const normalizedEmail = currentUser.email?.trim().toLowerCase() ?? '';
      const isOwner = OWNER_EMAIL ? normalizedEmail === OWNER_EMAIL : false;
      const desiredRole = isOwner ? 'admin' : 'client';

      const { data: rawData, error } = await supabase.from('profiles').select('*').eq('id', currentUser.id).single();
      const data = rawData as ProfileRecord | null;

      if (error && error.code !== 'PGRST116') {
        console.error('Unable to sync profile', error);
        return;
      }

      if (!data) {
        const { data: inserted, error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: currentUser.id,
            email: currentUser.email,
            full_name: currentUser.user_metadata?.full_name ?? currentUser.email,
            role: desiredRole,
            avatar_url: currentUser.user_metadata?.avatar_url ?? null,
          })
          .select('*')
          .single();

        if (insertError) {
          console.error('Unable to create profile', insertError);
          return;
        }

        setProfile(inserted as ProfileRecord);
        return;
      }

      let nextProfile = data as ProfileRecord;

      // Sync role based on OWNER_EMAIL — promote or demote as needed
      if (data.role !== desiredRole) {
        const { data: updated, error: roleError } = await supabase
          .from('profiles')
          .update({ role: desiredRole })
          .eq('id', currentUser.id)
          .select('*')
          .single();

        if (!roleError && updated) {
          nextProfile = updated as ProfileRecord;
        }
      }

      const metadataAvatar = currentUser.user_metadata?.avatar_url;
      if (metadataAvatar && metadataAvatar !== nextProfile.avatar_url) {
        const { data: updated, error: avatarError } = await supabase
          .from('profiles')
          .update({ avatar_url: metadataAvatar })
          .eq('id', currentUser.id)
          .select('*')
          .single();

        if (!avatarError && updated) {
          nextProfile = updated as ProfileRecord;
        }
      }

      setProfile(nextProfile);
    },
    [supabase],
  );

  const refreshProfile = useCallback(async () => {
    await syncProfile(user);
  }, [syncProfile, user]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, [supabase]);

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      setLoading(true);
      
      try {
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;

        const nextSession = data.session ?? null;
        setSession(nextSession);
        setUser(nextSession?.user ?? null);

        // Profile sync with timeout - don't block loading forever
        if (nextSession?.user) {
          const profilePromise = syncProfile(nextSession.user);
          const timeoutPromise = new Promise<void>((resolve) => setTimeout(resolve, 5000));
          
          await Promise.race([profilePromise, timeoutPromise]);
        }
      } catch (error) {
        console.error('Session hydration error:', error);
      }
      
      if (!cancelled) setLoading(false);
    };

    hydrate();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event: AuthChangeEvent, nextSession: Session | null) => {
      if (cancelled) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      
      // Don't block on profile sync for auth state changes
      // Set loading false immediately, sync profile in background
      setLoading(false);
      
      if (nextSession?.user) {
        syncProfile(nextSession.user).catch((err) => {
          console.error('Background profile sync failed:', err);
        });
      } else {
        setProfile(null);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [supabase, syncProfile]);

  const value = useMemo(
    () => ({
      session,
      user,
      profile,
      loading,
      refreshProfile,
      signOut,
    }),
    [session, user, profile, loading, refreshProfile, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSessionContext() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within <SessionProvider>.');
  }

  return context;
}
