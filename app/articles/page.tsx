import { getArticles } from "@/lib/api";
import ArticlePage from "@/components/articles/ArticlePage";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ category?: string }>;
}

export default async function Page({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const category = resolvedSearchParams?.category ?? "All";

  // Fetch initial data on the server
  const data = await getArticles(category);

  return (
    <ArticlePage
      initialCategory={category}
      // Ensure data.results is passed correctly. If API returns empty, default to []
      initialArticles={data?.results || []}
      initialNextPage={data?.next || null}
    />
  );
}
