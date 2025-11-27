'use client';

import type { ReactNode } from 'react';
import { SupabaseProvider } from './SupabaseProvider';
import { SessionProvider } from './SessionProvider';
import AuthWidget from '@/components/auth/AuthWidget';
import CustomCursor from '@/components/ui/CustomCursor';

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SupabaseProvider>
      <SessionProvider>
        {children}
        <AuthWidget />
        <CustomCursor />
      </SessionProvider>
    </SupabaseProvider>
  );
}
