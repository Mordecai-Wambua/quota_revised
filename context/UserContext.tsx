"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User } from "@/components/constants";
import { getCurrentUser } from "@/lib/api"; // Import your Axios fetcher

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  isLoading: boolean; // Add this to prevent UI flashing
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider = ({ children }: UserProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch the user on initial client mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const response = await getCurrentUser();

        // Use the safe response structure you built in api.ts
        if (response.ok && response.data) {
          setUser(response.data);
        }
      } catch (error) {
        console.error("Failed to initialize auth:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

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