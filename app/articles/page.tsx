import ArticlePage from "@/components/articles/ArticlePage";

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const category = resolvedSearchParams?.category ?? "All";

  return <ArticlePage initialCategory={category} />;
}