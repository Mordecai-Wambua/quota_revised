"use client";

import { useState } from "react";
import { saveArticle, unsaveArticle } from "@/lib/api";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "react-hot-toast";

interface SaveButtonProps {
  slug: string;
  // If your backend article list returns an 'isSaved' boolean, pass it here.
  // Otherwise, it defaults to false.
  initiallySaved?: boolean;
}

export default function SaveButton({ slug, initiallySaved = false }: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(initiallySaved);
  const [isLoading, setIsLoading] = useState(false);

  // console.log("SaveButton rendered with slug:", slug);
  // console.log("SaveButton initiallySaved:", initiallySaved);

  const handleToggleSave = async () => {
    if (isLoading) return;

    // 1. Optimistic Update (change UI instantly)
    const previousState = isSaved;
    setIsSaved(!isSaved);
    setIsLoading(true);

    try {
      // 2. Perform API Call
      if (previousState) {
        await unsaveArticle(slug);
        toast.success("Removed from saved articles");
      } else {
        await saveArticle(slug);
        toast.success("Article saved for later");
      }
    } catch (error) {
      // 3. Revert UI if the API call fails
      setIsSaved(previousState);
      toast.error("Failed to update saved status");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggleSave}
      disabled={isLoading}
      className={`flex items-center gap-1.5 transition-colors rounded-full border px-2.5 py-0.5 font-medium text-xs
        ${isSaved
        ? "border-primary text-primary bg-primary/5 hover:bg-primary/10"
        : "border-border/60 text-muted-foreground hover:text-foreground hover:border-border"
      }
        ${isLoading ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      {isSaved ? (
        <>
          <BookmarkCheck className="w-3.5 h-3.5" />
          Saved
        </>
      ) : (
        <>
          <Bookmark className="w-3.5 h-3.5" />
          Save for later
        </>
      )}
    </button>
  );
}