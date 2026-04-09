import { useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteArticle, unsaveArticle } from "@/lib/api";
import { ArticleList } from "@/components/constants";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import SaveButton from "@/components/articles/SaveButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PostCardProps {
  post: ArticleList;
  variant?: "feed" | "dashboard";
  dashboardMode?: "author" | "saved";
}

export default function PostCard({
                                   post,
                                   variant = "dashboard",
                                   dashboardMode = "author",
                                 }: PostCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const queryClient = useQueryClient();

  // React Query Mutation for Deleting
  const deleteMutation = useMutation({
    mutationFn: () => deleteArticle(post.slug),
    onSuccess: () => {
      toast.success("Post deleted successfully!");
      setShowDeleteDialog(false);
      // This tells React Query to refetch any lists containing articles
      queryClient.invalidateQueries({ queryKey: ["ownArticles"] });
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete post");
    },
  });

  // React Query Mutation for Unsaving (Dashboard view)
  const unsaveMutation = useMutation({
    mutationFn: () => unsaveArticle(post.slug),
    onSuccess: () => {
      toast.success("Removed from saved articles");
      // Invalidate both saved full list and the string array used by the button
      queryClient.invalidateQueries({ queryKey: ["savedArticles"] });
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to unsave post");
    },
  });

  // --- FEED VARIANT (Articles Page & Homepage) ---
  if (variant === "feed") {
    return (
      <article className="group relative py-8 first:pt-0 border-b border-border/40 transition-all">
        <div className="flex flex-col space-y-3">
          {/* Meta Top */}
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest text-muted-foreground">
            <span className="text-primary/80">{post.author?.name || "Unknown"}</span>
            <span className="text-border">•</span>
            <span>{post.readTime}</span>
            <span className="text-border">•</span>
            <span className="bg-primary/5 px-2 py-0.5 rounded text-primary/70">
              {post.category}
            </span>
          </div>

          {/* Content */}
          <Link href={`/articles/${post.slug}`} className="block space-y-2">
            <h2 className="font-serif text-xl md:text-2xl font-bold leading-tight hover:underline decoration-foreground/30 underline-offset-4 block">
              {post.title}
            </h2>
            <p className="text-muted-foreground line-clamp-2 leading-relaxed text-sm md:text-base max-w-2xl">
              {post.description}
            </p>
          </Link>

          {/* Footer & Save Button */}
          <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
            {post.createdAt && (
              <time className="text-xs text-muted-foreground/60 italic" dateTime={post.createdAt}>
                Published on {format(new Date(post.createdAt), "MMMM d, yyyy")}
              </time>
            )}

            <SaveButton slug={post.slug} />
          </div>
        </div>
      </article>
    );
  }

  // --- DASHBOARD VARIANT (Profile Page) ---
  return (
    <>
      <div className="group flex flex-col sm:flex-row gap-4 sm:items-start justify-between py-6 border-b border-border">
        {/* Content Section */}
        <div className="space-y-2 flex-1 text-left">
          <Link
            href={`/articles/${post.slug}`}
            className="font-serif text-xl font-bold text-foreground hover:underline decoration-foreground/30 underline-offset-4 block"
          >
            {post.title}
          </Link>
          <p className="text-muted-foreground text-sm line-clamp-2 max-w-xl">
            {post.description}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
            <time dateTime={post.createdAt}>
              {format(new Date(post.createdAt), "MMM d, yyyy")}
            </time>
            <span>•</span>
            <span>{post.readTime}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-3 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">

          {/* Render ONLY for Author's Own Articles */}
          {dashboardMode === "author" && (
            <>
              <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none max-w-[200px]">
                <Link href={`/write/${post.slug}`}>Edit</Link>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="flex-1 sm:flex-none max-w-[200px]"
                onClick={() => setShowDeleteDialog(true)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </Button>
            </>
          )}

          {/* Render ONLY for Saved Articles */}
          {dashboardMode === "saved" && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 sm:flex-none max-w-[200px]"
              onClick={() => unsaveMutation.mutate()}
              disabled={unsaveMutation.isPending}
            >
              {unsaveMutation.isPending ? "Removing..." : "Remove"}
            </Button>
          )}

        </div>
      </div>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Article</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{post.title}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}