"use client";

import { useState, useRef } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

import { categories } from "@/components/constants";
import PostCard from "@/components/dashboard/PostCard";
import { getArticles } from "@/lib/api";

export default function ArticlePage({ initialCategory }: { initialCategory: string }) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [showCategories, setShowCategories] = useState(false);

  // 1. Create a reference to the top of our content
  const topRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["articles", "list", selectedCategory, currentUrl],
    queryFn: () => getArticles(currentUrl || selectedCategory, !!currentUrl),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 5,
  });

  const articles = data?.results || [];
  const nextPage = data?.next;
  const previousPage = data?.previous;

  // 2. Create a bulletproof scroll helper
  const scrollToTop = () => {
    setTimeout(() => {
      if (topRef.current) {
        // -100px offsets the scroll so your sticky Navbar doesn't cover the title
        const yOffset = -100;
        const y = topRef.current.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 10); // Pushes the scroll to the end of the execution stack
  };

  // Handle changing categories (resets pagination)
  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentUrl(null);
    scrollToTop(); // Scroll up when changing categories too!
  };

  // Handle pagination clicks
  const handlePaginate = (url: string | null) => {
    if (url) {
      setCurrentUrl(url);
      scrollToTop(); // Scroll up when changing pages
    }
  };

  const showSkeletons = isLoading && !articles.length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-12">
        {/* 3. Attach the ref to the top wrapper */}
        <div className="max-w-4xl mx-auto" ref={topRef}>

          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <h1 className="text-3xl md:text-4xl font-serif font-bold transition-opacity">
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

          {/* Categories */}
          {showCategories && (
            <div className="flex flex-wrap gap-2 mb-8 animate-in fade-in slide-in-from-top-2">
              {["All", ...categories].map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "secondary"}
                  size="sm"
                  className="rounded-full"
                  onClick={() => handleCategorySelect(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          )}

          {/* Feed */}
          <div className="space-y-0 relative">
            {showSkeletons ? (
              <div className="flex flex-col space-y-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse space-y-4 py-8 border-b border-border/40">
                    <div className="h-4 w-1/4 bg-muted rounded" />
                    <div className="h-8 w-3/4 bg-muted rounded" />
                    <div className="h-4 w-full bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : (
              <div className={`flex flex-col divide-y divide-border/40 transition-opacity duration-300 ${isFetching ? "opacity-50" : "opacity-100"}`}>
                {articles.map((article: any) => (
                  <PostCard
                    key={article.slug}
                    post={article}
                    variant="feed"
                  />
                ))}

                {articles.length === 0 && (
                  <div className="py-20 text-center text-muted-foreground italic">
                    No articles found in this category.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pagination */}
          {(previousPage || nextPage) && (
            <div className="py-12 flex justify-center items-center gap-4">
              <Button
                variant="outline"
                onClick={() => handlePaginate(previousPage)}
                disabled={!previousPage || isFetching}
                className="rounded-full"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() => handlePaginate(nextPage)}
                disabled={!nextPage || isFetching}
                className="rounded-full"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}