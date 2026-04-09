import { getArticle } from "@/lib/api";
import { cn } from "@/lib/utils";
import { notFound } from "next/navigation";
import { generateHTML } from "@/lib/tiptap-html";
import Image from "next/image";
import "@/components/write/article-nodes.scss";
import { Metadata } from "next";

// 1. Import your new decoupled SaveButton
import SaveButton from "@/components/articles/SaveButton";

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const article = await getArticle(slug);
    if (!article) return { title: "Article Not Found" };

    const title = article.title;
    const description = article.description || `Read ${article.title} by ${article.author.name} on Quota.`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "article",
        publishedTime: article.createdAt,
        authors: [article.author.name],
        images: article.coverImage ? [{ url: article.coverImage }] : [],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: article.coverImage ? [article.coverImage] : [],
      },
    };
  } catch (error) {
    return { title: "Article" };
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;

  let article;
  try {
    article = await getArticle(slug);
  } catch (error) {
    console.error("Failed to load article", error);
    notFound();
  }

  if (!article) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 flex flex-col flex-1">
      {/* Content */}
      <div
        className={cn(
          "tiptap ProseMirror prose prose-base md:prose-lg dark:prose-invert max-w-none",
          "prose-headings:font-serif prose-headings:font-bold prose-h1:text-2xl md:prose-h1:text-4xl prose-h1:text-foreground",
          "prose-p:font-serif prose-p:text-base md:prose-p:text-lg prose-p:leading-7 md:prose-p:leading-8 prose-p:text-foreground/90",
          "prose-a:text-accent prose-a:no-underline hover:prose-a:underline",
          "prose-blockquote:border-l-accent prose-blockquote:italic prose-blockquote:text-muted-foreground",
          "prose-img:rounded-lg"
        )}
        dangerouslySetInnerHTML={{
          __html: typeof article.content === 'string'
            ? generateHTML(JSON.parse(article.content))
            : generateHTML(article.content)
        }}
      />

      {/* Footer Metadata */}
      <footer className="mt-auto pt-4 md:pt-6 border-t border-border/40">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-accent flex items-center justify-center text-xs md:text-sm font-bold text-accent-foreground overflow-hidden relative">
              {article.author.image ? (
                <Image
                  src={article.author.image}
                  alt={article.author.name}
                  fill
                  className="object-cover"
                />
              ) : (
                article.author.name.charAt(0)
              )}
            </div>
            <div>
              <span className="block font-medium text-foreground text-sm md:text-base">{article.author.name}</span>
              <div className="flex items-center gap-2 text-[10px] md:text-xs">
                <time dateTime={article.createdAt}>
                  {new Date(article.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </time>
                <span>•</span>
                <span>{article.readTime} read</span>
              </div>
            </div>
          </div>

          {/* 2. Drop the SaveButton into the UI! */}
          <SaveButton slug={article.slug} />

        </div>
      </footer>
    </article>
  );
}