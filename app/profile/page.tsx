"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import EditProfileButton from "@/components/profile/EditProfileButton";
import ProfileClient from "@/app/profile/ProfileClient";
import { useAuth } from "@/hooks/useAuth"; // Updated import
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import Image from "next/image";

export default function ProfilePage() {
  const { user } = useAuth(); // Using React Query / Zustand

  return (
    <ProtectedRoute>
      <div className="container max-w-screen-md mx-auto py-8 md:py-12 px-4 space-y-8 md:space-y-12 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start justify-between border-b border-border pb-8 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-accent flex items-center justify-center text-2xl font-bold text-accent-foreground overflow-hidden shadow-sm relative">
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={user.first_name || user.email.charAt(0)}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-muted flex items-center justify-center">
                  <span className="text-xl uppercase font-serif">{user?.email?.charAt(0)}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center md:items-start">
              <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
                {user?.first_name || user?.last_name ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "User"}
              </h1>
              <p className="text-muted-foreground">{user?.email}</p>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
                <span className="text-sm text-green-600 dark:text-green-500 font-medium bg-green-500/10 px-2 py-0.5 rounded-full">
                  Verified Writer
                </span>
                {user && <EditProfileButton user={user} />}
              </div>
            </div>
          </div>

          <Button asChild className="w-full md:w-auto max-w-[200px] shadow-sm">
            <Link href="/write">Write an Article</Link>
          </Button>
        </div>

        {/* Pass user down safely */}
        {user && <ProfileClient initialUser={user} />}
      </div>
    </ProtectedRoute>
  );
}