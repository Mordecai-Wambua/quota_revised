"use client";

import { useState, useEffect } from "react";
import { SlidersHorizontal, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useArticleLoader } from "@/hooks/useArticleLoader";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { categories } from "@/components/constants";
import { useUser } from "@/context/UserContext";
import PostCard from "@/components/dashboard/PostCard";

export default function ArticlePage({ initialCategory }: { initialCategory: string }) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [showCategories, setShowCategories] = useState(false);

  const { user, isLoading: isUserLoading } = useUser();
  const {
    articles,
    nextPage,
    isRefreshing,
    isFetchingMore,
    loadArticles,
    clearDelays,
  } = useArticleLoader(selectedCategory);

  useEffect(() => {
    // Fix for "Promise returned from loadArticles is ignored"
    // We wrap the async call in a self-executing function or just call it
    // and explicitly handle the promise.
    const fetchData = async () => {
      if (!isUserLoading) {
        await loadArticles(undefined, true);
      }
    };

    fetchData();
  }, [selectedCategory, isUserLoading, loadArticles]);

  useEffect(() => {
    return () => {
      clearDelays();
    };
  }, [clearDelays]);

  const loaderRef = useInfiniteScroll({
    hasMore: !!nextPage,
    loading: isFetchingMore,
    onLoadMore: () => {
      void loadArticles(nextPage!);
    },
    delay: 500,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-10">
            <h1 className="text-3xl md:text-4xl font-serif font-bold">
              {selectedCategory} <span className="text-muted-foreground">Articles</span>
            </h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCategories(!showCategories)}
              className="rounded-full"
            >
              {showCategories ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
              <span className="ml-2">Filter</span>
            </Button>
          </div>

          {showCategories && (
            <div className="flex flex-wrap gap-2 mb-8 animate-in fade-in slide-in-from-top-2">
              {["All", ...categories].map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "secondary"}
                  size="sm"
                  className="rounded-full"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          )}

          <div className="space-y-0 relative">
            {isRefreshing ? (
              <div className="flex flex-col space-y-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse space-y-4 py-8 border-b">
                    <div className="h-4 w-1/4 bg-muted rounded" />
                    <div className="h-8 w-3/4 bg-muted rounded" />
                    <div className="h-4 w-full bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-border/40">
                {articles.map((article) => (
                  <PostCard
                    key={article.slug}
                    post={article}
                    variant="feed"
                    currentUser={user}
                  />
                ))}

                {articles.length === 0 && (
                  <div className="py-20 text-center text-muted-foreground italic">
                    No articles found in this category.
                  </div>
                )}
              </div>
            )}

            <div ref={loaderRef} className="py-12 flex justify-center">
              {isFetchingMore && <Loader2 className="w-6 h-6 animate-spin text-primary/40" />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}