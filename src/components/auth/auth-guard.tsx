"use client";

import { fetchMe } from "@/lib/api";
import { getStoredToken, useAuthStore } from "@/store/useAuthStore";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const [checking, setChecking] = useState(!user);

  useEffect(() => {
    let active = true;

    async function verify() {
      const token = useAuthStore.getState().token ?? getStoredToken();
      if (!token) {
        clearSession();
        router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
        return;
      }

      if (useAuthStore.getState().user) {
        if (active) setChecking(false);
        return;
      }

      try {
        const res = await fetchMe();
        if (!active) return;
        setSession(token, res.user);
        setChecking(false);
      } catch {
        if (!active) return;
        clearSession();
        router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
      }
    }

    void verify();
    return () => {
      active = false;
    };
  }, [clearSession, pathname, router, setSession]);

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="flex w-full max-w-md flex-col gap-4">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
