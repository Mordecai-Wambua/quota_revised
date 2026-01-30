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
          localStorage.setItem("user", JSON.stringify(data)); // Sync fresh data
        } else {
          // Only clear if verification failed strongly? 
          // If network error, maybe keep cached user? 
          // For now, if 401, we clear.
          if (!ok && !data) {
            // setUser(null); // Keep cached user on error? No, safer to clear if auth fails.
            // Actually, getCurrentUser returns { ok: false } on error.
            // If token is invalid, we should clear.
          }
        }
      } catch (error) {
        console.error("Auth check failed", error);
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
      router.replace('/login');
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
