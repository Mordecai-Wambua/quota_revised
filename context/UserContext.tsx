"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getCurrentUser } from '@/lib/api';
import { User } from "@/components/constants";
import { usePathname, useRouter } from "next/navigation";

// Define routes that require authentication
const PROTECTED_ROUTES = ["/profile", "/write"];

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  // Check auth status on mount
  useEffect(() => {
    const initAuth = async () => {
      if (typeof window === "undefined") return;

      const token = localStorage.getItem("accessToken");
      const savedUser = localStorage.getItem("user");

      // Optimistically set user if available
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          console.error("Failed to parse saved user", e);
        }
      }

      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const { ok, data } = await getCurrentUser();

        if (ok && data) {
          setUser(data);
          localStorage.setItem("user", JSON.stringify(data));
        } else {
          // A strict failure (e.g., both access AND refresh tokens are expired)
          // We MUST clear the state so the protected route logic kicks them to /login
          setUser(null);
          localStorage.removeItem("user");
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
        }
      } catch (error) {
        console.error("Auth check failed", error);
        // It's up to you if you want to log them out on a pure network error (e.g., server offline).
        // Usually, we only clear on explicit 401s, which your apiRequest -> getCurrentUser logic handles.
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  // Sync state changes to localStorage (e.g. after profile edit)
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }
    // We don't remove on null here to avoid wiping during initial load before hydration,
    // explicitly handle logout/clear in specific actions if needed, 
    // or rely on the fact that logout() calls removeItem.
  }, [user]);

  // Protect routes
  useEffect(() => {
    if (isLoading) return;

    const isProtected = PROTECTED_ROUTES.some(route =>
      pathname === route || pathname.startsWith(`${route}/`)
    );

    if (isProtected && !user) {
      // Append the current path so your login page can redirect them back here
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [pathname, user, isLoading, router]);


  const logout = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, isLoading, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
};
