"use client";

import { useState } from "react";
import { useGoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { FcGoogle } from "react-icons/fc";
import { Loader2 } from "lucide-react";

import { loginWithGoogle } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";

interface GoogleLoginButtonProps {
  setError: (error: string | null) => void;
}

function GoogleButtonInner({ setError }: GoogleLoginButtonProps) {
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  const [isLoading, setIsLoading] = useState(false);

  const loginMutation = useMutation({
    // Make sure your payload matches the GooglePayload interface in constants.ts
    mutationFn: (code: string) => loginWithGoogle({ code }),
    onSuccess: (data: any) => {
      // If your API returns the user object upon successful login, update the cache instantly
      if (data?.user) {
        setUser(data.user);
        queryClient.setQueryData(["authUser"], data.user);
      }

      // Hard redirect ensures Next.js server components read the new HttpOnly cookies
      const destination = redirectUrl && redirectUrl.startsWith("/") ? redirectUrl : "/profile";
      window.location.href = destination;
    },
    onError: (err: any) => {
      setError(err.message || "Google authentication failed.");
      setIsLoading(false);
    }
  });

  const handleGoogleLogin = useGoogleLogin({
    flow: "auth-code",
    onSuccess: (codeResponse) => {
      setIsLoading(true);
      setError(null);
      loginMutation.mutate(codeResponse.code);
    },
    onError: () => {
      setError("Google authentication popup was closed or failed.");
      setIsLoading(false);
    },
  });

  return (
    <button
      type="button"
      onClick={() => handleGoogleLogin()}
      disabled={isLoading}
      className="w-full flex items-center justify-center gap-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground text-foreground py-2 px-4 rounded-md transition duration-200 shadow-sm cursor-pointer active:scale-95"
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <FcGoogle className="text-xl" />
      )}
      {isLoading ? "Signing in..." : "Continue with Google"}
    </button>
  );
}

export default function GoogleLoginButton(props: GoogleLoginButtonProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) {
    console.error("Missing NEXT_PUBLIC_GOOGLE_CLIENT_ID in environment variables");
    return null;
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleButtonInner {...props} />
    </GoogleOAuthProvider>
  );
}

// "use client";
//
// import { FcGoogle } from "react-icons/fc";
// import { useSearchParams } from "next/navigation";
//
// export default function GoogleLoginButton() {
//   const searchParams = useSearchParams();
//   const redirectUrl = searchParams.get("redirect");
//
//   const handleLogin = () => {
//     const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!;
//     const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_GOOGLE;
//
//     if (!redirectUri) {
//       console.error("Missing NEXT_PUBLIC_REDIRECT_GOOGLE");
//       return;
//     }
//
//     const scope = "openid email profile";
//
//     // Combine the mode and the redirect URL into the state parameter
//     // Example output: "login~/write" or just "login" if no redirect is present
//     const mode = "login";
//     const stateValue = redirectUrl ? `${mode}~${redirectUrl}` : mode;
//
//     window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?` +
//       `client_id=${clientId}` +
//       `&redirect_uri=${encodeURIComponent(redirectUri)}` +
//       `&response_type=code` +
//       `&scope=${encodeURIComponent(scope)}` +
//       `&access_type=offline&prompt=consent` +
//       `&state=${encodeURIComponent(stateValue)}`;
//   };
//
//   return (
//     <button
//       type="button"
//       onClick={handleLogin}
//       className="w-full flex items-center justify-center gap-2 border border-gray-700 bg-[#2a2a2a] hover:bg-[#333] text-white py-2 px-4 rounded-md transition duration-200"
//     >
//       <FcGoogle className="text-xl" />
//       Continue with Google
//     </button>
//   );
// }