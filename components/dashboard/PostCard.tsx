import { useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { deleteArticle, unsaveArticle } from "@/lib/api";
import { ArticleList, User } from "@/components/constants";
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
  variant?: "feed" | "dashboard"; // To control layout
  currentUser?: User | null;      // Needed for the feed variant to show the Save button
  onDeleted?: (slug: string) => void;
  onUnsaved?: (slug: string) => void;
}

export default function PostCard({
                                   post,
                                   variant = "dashboard",
                                   currentUser,
                                   onDeleted,
                                   onUnsaved
                                 }: PostCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUnsaving, setIsUnsaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteArticle(post.slug);
      toast.success("Post deleted successfully!");
      if (onDeleted) onDeleted(post.slug);
    } catch (err: any) {
      toast.error(err instanceof Error ? err.message : "Failed to delete post");
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleUnsave = async () => {
    setIsUnsaving(true);
    try {
      await unsaveArticle(post.slug);
      toast.success("Removed from saved articles");
      if (onUnsaved) onUnsaved(post.slug);
    } catch (err: any) {
      toast.error(err instanceof Error ? err.message : "Failed to unsave post");
      setIsUnsaving(false);
    }
  };

  // --- FEED VARIANT (Articles Page) ---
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

            {currentUser && (
              <SaveButton
                slug={post.slug}
                initiallySaved={post.isSaved} // Hook up the new property!
              />
            )}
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
        {(onDeleted || onUnsaved) && (
          <div className="flex items-center gap-2 mt-3 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            {onDeleted && (
              <>
                <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-none max-w-[200px]">
                  <Link href={`/write/${post.slug}`}>Edit</Link>
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex-1 sm:flex-none max-w-[200px]"
                  onClick={() => setShowDeleteDialog(true)}
                  disabled={isDeleting}
                >
                  Delete
                </Button>
              </>
            )}

            {onUnsaved && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none max-w-[200px]"
                onClick={handleUnsave}
                disabled={isUnsaving}
              >
                {isUnsaving ? "Removing..." : "Remove"}
              </Button>
            )}
          </div>
        )}
      </div>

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
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}