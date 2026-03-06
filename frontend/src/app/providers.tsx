"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { authService } from "@/services/auth.service";

function AuthHydration() {
  const { token, setAuth, logout, _hasHydrated } = useAuthStore();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!token) {
      setVerified(true);
      return;
    }
    // Only verify on fresh page load (not after a login redirect)
    if (verified) return;

    // Verify the stored token is still valid on app load
    authService
      .me()
      .then((res) => {
        if (res.success && res.data?.user) {
          setAuth(res.data.user, token);
        } else {
          logout();
        }
      })
      .catch(() => {
        // Only logout if it's a 401 — network errors shouldn't wipe auth
        // The 401 interceptor in api.service.ts already handles this
      })
      .finally(() => {
        setVerified(true);
      });
  }, [_hasHydrated]); // Only run once on hydration, not on every state change

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthHydration />
      {children}
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
