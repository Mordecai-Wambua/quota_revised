"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { SlidersHorizontal, X } from "lucide-react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useArticleLoader } from "@/hooks/useArticleLoader";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import SkeletonArticle from "@/components/skeletons/SkeletonArticle";
import { categories } from "@/components/constants"
import { ArticleList } from "@/components/constants";

interface Props {
  initialArticles: ArticleList[];
  initialNextPage: string | null;
  initialCategory: string;
}

export default function ArticlePage({ initialArticles, initialNextPage, initialCategory }: Props) {
  const isFirstRender = useRef(true);
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [isBooting, setIsBooting] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  const {
    articles,
    setArticles,
    nextPage,
    isRefreshing,
    isFetchingMore,
    loadArticles,
    clearDelays,
    setNextPage
  } = useArticleLoader(selectedCategory);

  // Sync state with props when they change (navigation)
  useEffect(() => {
    setArticles(initialArticles);
    setNextPage(initialNextPage);
    setSelectedCategory(initialCategory);
  }, [initialArticles, initialNextPage, initialCategory, setArticles, setNextPage]);

  useEffect(() => clearDelays, [clearDelays]);

  const loaderRef = useInfiniteScroll({
    hasMore: !!nextPage,
    loading: isFetchingMore,
    onLoadMore: () => loadArticles(nextPage!),
    delay: 500,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">

          {/* Header Section: Synced with About/Contact typography */}
          <div className="text-center mb-10 md:mb-16">
            <div className="flex justify-between mb-4 md:mb-6 flex-wrap gap-4">
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-center md:text-left">
                {selectedCategory === "All" ? "All" : selectedCategory} <span className="text-muted-foreground">Articles</span>
              </h1>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCategories(!showCategories)}
                className="gap-2 h-9 rounded-full px-4 border-border/60 hover:border-primary/50 transition-all"
              >
                {showCategories ? <X className="h-4 w-4" /> : <SlidersHorizontal className="h-4 w-4" />}
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {showCategories ? "Close" : "Filter"}
                </span>
              </Button>
            </div>

            <div className="w-16 md:w-24 h-1 bg-muted-foreground mx-auto md:mx-0 mb-6"></div>

            {/* Category Filter Pills: Synced with the "Stat Pill" design */}
            {showCategories && (
              <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <Link
                  href="/articles"
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-tight transition-all border",
                    selectedCategory === "All"
                      ? "bg-foreground text-background border-foreground shadow-sm"
                      : "bg-muted/30 text-muted-foreground border-border/40 hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  All Topics
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category}
                    href={`/articles?category=${encodeURIComponent(category)}`}
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-tight transition-all border",
                      selectedCategory === category
                        ? "bg-foreground text-background border-foreground shadow-sm"
                        : "bg-muted/30 text-muted-foreground border-border/40 hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {category}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Posts Section */}
          <div className="space-y-0">
            <div className="flex flex-col divide-y divide-border/40">

              {/* Loader/Skeletons... */}

              {/* Articles */}
              {!isBooting && articles.length > 0 && articles.map((article) => (
                <article
                  key={article.slug}
                  className="group relative py-8 first:pt-0 border-border/40 transition-all"
                >
                  <div className="flex flex-col space-y-3">

                    {/* Meta Top: Minimal & Clean */}
                    <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest font-bold text-muted-foreground">
                      <span className="text-primary/80">{article.author.name}</span>
                      <span className="text-border">•</span>
                      <span>{article.readTime}</span>
                      <span className="text-border">•</span>
                      <span className="bg-primary/5 px-2 py-0.5 rounded text-primary/70">
                        {article.category}
                      </span>
                    </div>

                    {/* Content */}
                    <Link href={`/articles/${article.slug}`} className="block space-y-2">
                      <h2 className="font-serif text-xl md:text-2xl font-bold leading-tight group-hover:text-primary transition-colors">
                        {article.title}
                      </h2>
                      <p className="text-muted-foreground line-clamp-2 leading-relaxed text-sm md:text-base max-w-2xl">
                        {article.description}
                      </p>
                    </Link>

                    {/* Date Footer */}
                    {article.createdAt && (
                      <time className="text-xs text-muted-foreground/60 italic" dateTime={article.createdAt}>
                        Published on {format(new Date(article.createdAt), "MMMM d, yyyy")}
                      </time>
                    )}
                  </div>
                </article>
              ))}

              {/* Empty state: Synced with About/Contact card style */}
              {!isBooting && !isRefreshing && articles.length === 0 && (
                <div className="py-20 px-6 text-center bg-muted/20 border border-dashed border-border rounded-3xl">
                  <p className="text-muted-foreground font-serif text-lg italic">
                    The ink hasn't dried on this topic yet.
                  </p>
                  <Button variant="link" asChild className="mt-2 text-primary">
                    <Link href="/articles">View all articles</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Loader Trigger */}
            <div ref={loaderRef} className="py-12 flex justify-center">
              {nextPage && !isFetchingMore && (
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/50">
                  Scroll to discover more
                </span>
              )}
              {isFetchingMore && <Loader2 className="w-5 h-5 animate-spin text-primary/40" />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
