"use client";

import { useUser } from "@/context/UserContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Only redirect once loading is finished and we confirm there is no user
    if (!isLoading && !user) {
      // Store the intended destination in a query param to redirect back after login
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, user, router, pathname]);

  // Case 1: Still checking the session via getCurrentUser()
  if (isLoading) {
    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Case 2: Check failed, redirecting to login (render nothing to prevent UI leaks)
  if (!user) {
    return null;
  }

  // Case 3: User is authenticated
  return <>{children}</>;
}