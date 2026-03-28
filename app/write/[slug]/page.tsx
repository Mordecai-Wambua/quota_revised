"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

import { getArticle } from "@/lib/api";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

const ArticleEditor = dynamic(
  () => import("@/components/write/ArticleEditor").then((mod) => mod.ArticleEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
  }
);

export default function EditArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      setIsLoading(true);
      getArticle(slug as string)
        .then((data) => setPost(data))
        .catch((error) => toast.error(error.message))
        .finally(() => setIsLoading(false));
    }
  }, [slug]);

  if (isLoading || !post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-background">
        <ArticleEditor
          initialContent={post.content && typeof post.content === 'string' ? JSON.parse(post.content) : post.content}
          slug={slug as string}
          initialCategory={typeof post.category === 'object' ? post.category?.name : post.category}
          initialFeatured={post.featured}
        />
      </main>
    </ProtectedRoute>
  );
}