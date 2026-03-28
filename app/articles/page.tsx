import ArticlePage from "@/components/articles/ArticlePage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Articles",
  description: "Browse all articles and perspectives on Quota.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const category = resolvedSearchParams?.category ?? "All";

  return <ArticlePage initialCategory={category} />;
}