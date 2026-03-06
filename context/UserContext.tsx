// context/UserContext.tsx
"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { User } from "@/components/constants";

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
  initialUser: User | null; // Accept the server-fetched user
}

export const UserProvider = ({ children, initialUser }: UserProviderProps) => {
  // Initialize state directly from the server. No loading spinners needed!
  const [user, setUser] = useState<User | null>(initialUser);

  const logout = () => {
    setUser(null);
    // Note: The actual call to api.logout() should happen in your UI component
    // (like the Navbar logout button) right before calling this context function.
  };

  return (
    <UserContext.Provider value={{ user, setUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
};