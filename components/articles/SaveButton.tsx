"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saveArticle, unsaveArticle, getSavedArticles } from "@/lib/api";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function SaveButton({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const { user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  // 1. Fetch ONLY the saved items for this specific user
  const { data: savedSlugs, isLoading: isSavedLoading } = useQuery({
    queryKey: ["savedArticles", user?.id],
    queryFn: async () => {
      const articles = await getSavedArticles();
      return articles.map((a: any) => a.slug);
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 30,
  });

  const isSaved = savedSlugs?.includes(slug) || false;
  const isLoading = isAuthLoading || (!!user && isSavedLoading);

  // 2. The Mutation
  const toggleSaveMutation = useMutation({
    mutationFn: () => (isSaved ? unsaveArticle(slug) : saveArticle(slug)),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["savedArticles", user?.id] });
      const previousSaved = queryClient.getQueryData<string[]>(["savedArticles", user?.id]);

      queryClient.setQueryData(["savedArticles", user?.id], (old: string[] = []) => {
        return isSaved ? old.filter((s) => s !== slug) : [...old, slug];
      });

      return { previousSaved };
    },
    onError: (err, variables, context) => {
      if (context?.previousSaved) {
        queryClient.setQueryData(["savedArticles", user?.id], context.previousSaved);
      }
      toast.error("Failed to update saved status");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["savedArticles", user?.id] });
    },
    onSuccess: () => {
      toast.success(isSaved ? "Removed from saved articles" : "Article saved for later");
    }
  });

  // 3. Render States
  if (isLoading) {
    return <div className="h-6 w-28 rounded-full bg-muted animate-pulse" />;
  }

  // 4. Intercept the click for unauthenticated users
  const handleAction = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please sign in to save articles.");
      router.push("/login");
      return;
    }

    toggleSaveMutation.mutate();
  };

  return (
    <button
      onClick={handleAction}
      disabled={toggleSaveMutation.isPending}
      className={`flex items-center gap-1.5 transition-colors rounded-full border px-2.5 py-0.5 font-medium text-xs
        ${isSaved
        ? "border-primary text-primary bg-primary/5 hover:bg-primary/10"
        : "border-border/60 text-muted-foreground hover:text-foreground hover:border-border"
      }
        ${toggleSaveMutation.isPending ? "opacity-50 cursor-not-allowed" : ""}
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