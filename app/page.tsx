import Link from "next/link";
import { getArticles } from "@/lib/api";
import { format } from "date-fns";
import type { ArticleList } from "@/components/constants";

export const dynamic = "force-dynamic";


export default async function HomePage() {
  // Fetch articles. We'll take the first 5 as "Featured" for now.
  // The API response is already mapped to our UI schema by getArticles
  let articles: ArticleList[] = [];

  try {
    const data = await getArticles("All");
    articles = data.results || [];
  } catch (error) {
    console.error("Failed to fetch articles for home page:", error);
    // Fallback to empty array is already handled by initialization
  }

  const featuredArticles = articles.filter(a => a.featured).slice(0, 5);
  // Fallback if no featured articles found
  const displayArticles = featuredArticles.length > 0 ? featuredArticles : articles.slice(0, 5);

  return (
    <main className="mx-auto max-w-screen-md px-4 py-8 md:py-12 sm:px-8">
      {/* Welcome Section */}
      <div className="mb-8 md:mb-14 border-b border-border/40 pb-6 md:pb-10">
        <h1 className="font-serif text-2xl md:text-5xl font-bold tracking-tight mb-2 md:mb-4">
          Stay curious.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground">
          Discover stories, thinking, and expertise from writers on any topic.
        </p>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <h2 className="font-bold text-lg md:text-xl tracking-tight uppercase text-muted-foreground">Featured Stories</h2>
      </div>

      {/* Featured Feed */}
      <div className="flex flex-col divide-y divide-border/40">
        {displayArticles.map((article) => (
          <article
            key={article.slug}
            className="group relative py-6 md:py-10 first:pt-0 last:pb-0"
          >
            <div className="flex flex-col gap-3">
              {/* Meta Top */}
              <div className="flex items-center gap-2 text-[10px] md:text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 md:h-6 md:w-6 rounded-full bg-accent flex items-center justify-center text-[9px] md:text-[10px] font-bold text-accent-foreground">
                    {article.author.name.charAt(0)}
                  </div>
                  <span className="font-medium text-foreground">{article.author.name}</span>
                </div>
                <span>•</span>
                <time dateTime={article.createdAt}>
                  {format(new Date(article.createdAt), "MMM d, yyyy")}
                </time>
              </div>

              {/* Content */}
              <Link href={`/articles/${article.slug}`} className="group">
                <h2 className="font-serif text-lg md:text-2xl font-bold leading-tight decoration-accent/30 decoration-2 underline-offset-4 group-hover:underline transition-all">
                  {article.title}
                </h2>
                <p className="mt-3 text-muted-foreground line-clamp-2 leading-relaxed text-sm sm:text-base">
                  {article.description}
                </p>
              </Link>

              {/* Bottom Actions */}
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center rounded-full border border-border/60 px-2.5 py-0.5 font-medium">
                    {article.readTime}
                  </span>
                  <button className="hover:text-foreground transition-colors font-medium">
                    Save for later
                  </button>
                </div>

                {/* Visual Arrow */}
                <div className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-muted-foreground">
                  <span className="text-sm font-bold">Read more →</span>
                </div>
              </div>
            </div>
          </article>
        ))}

        {displayArticles.length === 0 && (
          <p className="py-10 text-muted-foreground">No featured stories found.</p>
        )}
      </div>

      {/* View All Button */}
      <div className="mt-16 text-center">
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-8 py-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground hover:border-accent"
        >
          View all articles
          <span>→</span>
        </Link>
      </div>
    </main>
  );
}