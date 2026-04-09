"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import EditProfileModal from "@/components/profile/EditProfileModal";
import { User } from "@/components/constants";
import { useAuthStore } from "@/store/useAuthStore";
import { useQueryClient } from "@tanstack/react-query";

export default function EditProfileButton({ user: initialUser }: { user: User }) {
  const [isOpen, setIsOpen] = useState(false);

  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  return (
    <>
      <Button
        variant="ghost"
        className="h-auto p-2 text-muted-foreground cursor-pointer"
        onClick={() => setIsOpen(true)}
      >
        Edit Profile
      </Button>

      <EditProfileModal
        user={initialUser}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onUserUpdated={(updatedUser) => {
          // 1. Update Zustand (Updates Navbar/UI immediately)
          setUser(updatedUser);

          // 2. Update React Query Cache (Keeps background fetches synced)
          queryClient.setQueryData(["authUser"], updatedUser);
        }}
      />
    </>
  );
}