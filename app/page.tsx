import Link from "next/link";
import { getArticles } from "@/lib/api";
import HomeFeed from "@/components/home/HomeFeed";
import type { ArticleList } from "@/components/constants";

export const revalidate = 3600; // revalidate every hour

export default async function HomePage() {
  let articles: ArticleList[] = [];

  try {
    // Fetch articles from the backend
    const data = await getArticles("All");
    articles = data.results || [];
  } catch (error) {
    console.error("Failed to fetch articles for home page:", error);
  }

  // Filter for featured articles or fallback to latest 5
  const featuredArticles = articles.filter(a => a.featured).slice(0, 5);
  const displayArticles = featuredArticles.length > 0 ? featuredArticles : articles.slice(0, 5);

  return (
    <main className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">

        {/* Hero Section */}
        <header className="mb-12 md:mb-20 border-b border-border/40 pb-10 md:pb-16">
          <h1 className="font-serif text-4xl md:text-6xl font-bold tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-3 duration-700">
            Stay Curious.
          </h1>
          <p className="text-sm md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Discover stories, thinking, and expertise from writers on any topic.
            The ink is fresh, and the perspectives are yours to explore.
          </p>
        </header>

        {/* Section Label */}
        <div className="mb-8 flex items-center gap-4">
          <h2 className="font-bold text-base md:text-lg tracking-[0.2em] uppercase text-muted-foreground/80">
            Featured Articles
          </h2>
          {/*<div className="h-px flex-1 bg-border/40" />*/}
        </div>

        {/* The Feed: Hydrates client-side for "Save" functionality */}
        {displayArticles.length > 0 ? (
          <HomeFeed initialArticles={displayArticles} />
        ) : (
          <div className="py-20 text-center bg-muted/20 border border-dashed border-border rounded-3xl">
            <p className="text-muted-foreground font-serif text-lg italic">
              The ink hasn't dried on any stories yet.
            </p>
          </div>
        )}

        {/* View All Button */}
        <footer className="mt-20 text-center">
          <Link
            href="/articles"
            className="group inline-flex items-center gap-3 rounded-full border border-border bg-background px-10 py-4 text-sm font-bold uppercase tracking-widest transition-all hover:bg-foreground hover:text-background hover:border-foreground shadow-sm"
          >
            View all articles
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}