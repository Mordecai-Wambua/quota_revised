"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import EditProfileModal from "@/components/profile/EditProfileModal";
import { User } from "@/components/constants";
import { useUser } from "@/context/UserContext";

export default function EditProfileButton({ user: initialUser }: { user: User }) {
  const [isOpen, setIsOpen] = useState(false);
  const { setUser } = useUser(); // Update global context if they save edits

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
          setUser(updatedUser);
          // Optional: You can call router.refresh() here to force the Server
          // Component header to re-fetch the updated name/avatar from the backend.
        }}
      />
    </>
  );
}