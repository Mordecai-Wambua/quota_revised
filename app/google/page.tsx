"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginWithGoogle, linkToGoogle } from "@/lib/api";
import { useUser } from "@/context/UserContext";

function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useUser();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");
    const stateParam = searchParams.get("state") || "";

    // Split the state to separate the action mode from the redirect URL
    const [mode, requestedRedirect] = stateParam.split("~");

    // Safely validate the redirect path to prevent open redirects
    const finalRedirect = requestedRedirect && requestedRedirect.startsWith("/")
      ? requestedRedirect
      : "/profile";

    if (errorParam) {
      // Use 'mode' instead of 'state' for the check
      const redirectPath = mode === "link" ? "/profile" : "/login";
      router.replace(`${redirectPath}?error=google&msg=${encodeURIComponent(errorParam)}`);
      return;
    }

    if (!code) {
      router.replace("/login");
      return;
    }

    const handleGoogleAuth = async () => {
      try {
        // Use 'mode' instead of 'state'
        if (mode === "link") {
          await linkToGoogle({ code });
          // Usually, if they are linking from settings, they should stay on the profile
          router.replace("/profile?action=linked");
        } else {
          const data = await loginWithGoogle({ code });
          setUser(data.user);
          // Redirect to their intended destination!
          router.replace(finalRedirect);
        }
      } catch (err: any) {
        console.error("Google auth failed", err);
        const redirectPath = mode === "link" ? "/profile" : "/login";
        router.replace(`${redirectPath}?error=google&msg=${encodeURIComponent(err.message || "Failed to authenticate with Google")}`);
      }
    };

    handleGoogleAuth();
  }, [searchParams, router, setUser]);

  if (error) {
    return <div className="min-h-screen flex items-center justify-center">Error: {error}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      <p className="text-muted-foreground">Authenticating with Google...</p>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <GoogleCallbackContent />
    </Suspense>
  );
}