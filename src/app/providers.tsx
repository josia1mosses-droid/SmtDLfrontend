'use client';

import { AuthProvider } from '@/contexts/AuthContext';
import { TranslationProvider } from '@/contexts/TranslationContext';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  // We wrap AuthProvider here; to react to the unauthorized event we create a small
  // internal component that subscribes to the custom event and performs a guarded redirect
  function UnauthorizedListener({ children }: { children: React.ReactNode }) {
    const { authChecked } = useAuth();

    useEffect(() => {
      function handler() {
        try {
          // only redirect if we've finished initial auth check and we're not already on /login
          if (!authChecked) return;
          if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
            window.location.href = '/login';
          }
        } catch (e) {
          // ignore
        }
      }

      window.addEventListener('smartdalali:auth:unauthorized', handler as EventListener);
      return () => window.removeEventListener('smartdalali:auth:unauthorized', handler as EventListener);
    }, [authChecked]);

    return <>{children}</>;
  }

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TranslationProvider>
        <AuthProvider>
          <UnauthorizedListener>
            {children}
            <Toaster />
          </UnauthorizedListener>
        </AuthProvider>
      </TranslationProvider>
    </ThemeProvider>
  );
}