"use client";
import {FcGoogle} from "react-icons/fc"; // Google icon

export default function GoogleLoginButton() {
  const handleLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!;
    const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_GOOGLE;
    if (!redirectUri) {
      console.error("Missing NEXT_PUBLIC_GOOGLE_CLIENT_ID");
      return;
    }
    const scope = "openid email profile";

    const mode = "login";

    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&response_type=code` +
      `&scope=${encodeURIComponent(scope)}` +
      `&access_type=offline&prompt=consent` +
      `&state=${mode}`;
  };

  return (
    <button
    type="button"
    onClick={handleLogin}
    className="w-full flex items-center justify-center gap-2 border border-gray-700 bg-[#2a2a2a] hover:bg-[#333] text-white py-2 px-4 rounded-md transition duration-200"
  >
    <FcGoogle className="text-xl" />
    Continue with Google
  </button>
  );
}
