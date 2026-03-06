"use client";

import { useCallback, useRef, useState } from "react";
import { getArticles } from "@/lib/api";
import type { ArticleList } from "@/components/constants";
import { applyDelay } from "@/utils/articleHelpers";

export function useArticleLoader(initialCategory: string) {
  const [articles, setArticles] = useState<ArticleList[]>([]);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [previousPage, setPreviousPage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const delayRef = useRef<NodeJS.Timeout | null>(null);

  const loadArticles = useCallback(
    async (urlOrCategory?: string, isPagination = false) => {
      // If it's a pagination URL, we are fetching another page.
      // Now it can be either next or previous.
      const isActualPagination = isPagination || (!!urlOrCategory && (urlOrCategory.includes("skip=") || urlOrCategory.includes("limit=")));

      if (!isActualPagination) setIsRefreshing(true);
      else setIsFetchingMore(true);

      try {
        // console.log(`[useArticleLoader] Fetching: ${urlOrCategory ?? initialCategory}, isPagination: ${isActualPagination}`);
        const data = await getArticles(urlOrCategory ?? initialCategory, isActualPagination);
        // console.log(`[useArticleLoader] Response:`, data);

        if (!isActualPagination) {
          setArticles(data.results);
          setNextPage(data.next);
          setPreviousPage(data.previous);
          setIsRefreshing(false);
          setIsFetchingMore(false);
        } else {
          // Add a slight delay for pagination to show the skeletons smoothly
          applyDelay(() => {
            // For buttons, we replace instead of merging (infinite scroll used merging)
            setArticles(data.results);
            setNextPage(data.next);
            setPreviousPage(data.previous);
            setIsRefreshing(false);
            setIsFetchingMore(false);
            // Scroll to top when page changes
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 600, delayRef);
        }

      } catch (error) {
        console.error(`[useArticleLoader] Error Error:`, error);
        setIsRefreshing(false);
        setIsFetchingMore(false);
      }
    },
    [initialCategory]
  );

  return { articles, nextPage, previousPage, isRefreshing, isFetchingMore, loadArticles, clearDelays: () => delayRef.current && clearTimeout(delayRef.current) };
}
