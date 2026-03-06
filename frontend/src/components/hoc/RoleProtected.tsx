"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { UserRole } from "@/types";
import { Loader2 } from "lucide-react";

interface RoleProtectedProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallbackPath?: string;
}

export function RoleProtected({
  children,
  allowedRoles,
  fallbackPath = "/auth/signin",
}: RoleProtectedProps) {
  const router = useRouter();
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();

  useEffect(() => {
    // Don't do anything until Zustand has rehydrated from localStorage
    if (!_hasHydrated) return;

    if (!isAuthenticated) {
      router.replace(fallbackPath);
      return;
    }

    if (user && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [_hasHydrated, isAuthenticated, user, allowedRoles, router, fallbackPath]);

  // Show loading spinner until Zustand has rehydrated AND auth is confirmed
  if (
    !_hasHydrated ||
    !isAuthenticated ||
    !user ||
    !allowedRoles.includes(user.role)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
