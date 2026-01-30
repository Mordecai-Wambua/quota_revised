import { useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { deleteArticle } from "@/lib/api";
import { ArticleList } from "@/components/constants";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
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
  onDeleted?: (slug: string) => void;
}

export default function PostCard({ post, onDeleted }: PostCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteArticle(post.slug);
      toast.success("Post deleted successfully!");
      if (onDeleted) onDeleted(post.slug);
    } catch (err: any) {
      toast.error(err.message || "Failed to delete post");
      setIsDeleting(false);
    } finally {
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <div className="group flex flex-col sm:flex-row gap-4 sm:items-start justify-between py-6 border-b border-border">
        {/* Content Section */}
        <div className="space-y-2 flex-1 text-left">
          <Link
            href={`/articles/${post.slug}`}
            className="font-serif text-xl font-bold text-foreground hover:underline decoration-accent/50 underline-offset-4 block"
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
        {onDeleted && (
          <div className="flex items-center gap-2 mt-3 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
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
