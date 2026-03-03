"use client";

import { useCallback, useRef, useState } from "react";
import { getArticles } from "@/lib/api";
import type { ArticleList } from "@/components/constants";
import { applyDelay, mergeUniqueArticles } from "@/utils/articleHelpers";

export function useArticleLoader(initialCategory: string) {
  const [articles, setArticles] = useState<ArticleList[]>([]);
  const [nextPage, setNextPage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const delayRef = useRef<NodeJS.Timeout | null>(null);

  const loadArticles = useCallback(
    async (urlOrCategory?: string, isInitial = false) => {
      // If it's a pagination URL, we are fetching more. Otherwise, it's a refresh.
      const isNextPage = !!urlOrCategory?.includes("skip=");

      if (isInitial || !isNextPage) setIsRefreshing(true);
      else setIsFetchingMore(true);

      try {
        const data = await getArticles(urlOrCategory ?? initialCategory, isNextPage);

        applyDelay(() => {
          if (isInitial || !isNextPage) {
            setArticles(data.results);
          } else {
            setArticles((prev) => mergeUniqueArticles(prev, data.results));
          }
          setNextPage(data.next);
          setIsRefreshing(false);
          setIsFetchingMore(false);
        }, 300, delayRef);

      } catch (error) {
        setIsRefreshing(false);
        setIsFetchingMore(false);
      }
    },
    [initialCategory]
  );

  return { articles, nextPage, isRefreshing, isFetchingMore, loadArticles, clearDelays: () => delayRef.current && clearTimeout(delayRef.current) };
}
// "use client";
//
// import { useCallback, useRef, useState } from "react";
// import { getArticles } from "@/lib/api";
// import type { ArticleList } from "@/components/constants";
// import { applyDelay, mergeUniqueArticles } from "@/utils/articleHelpers";
//
// export function useArticleLoader(initialCategory: string) {
//   const [articles, setArticles] = useState<ArticleList[]>([]);
//   const [nextPage, setNextPage] = useState<string | null>(null);
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [isFetchingMore, setIsFetchingMore] = useState(false);
//
//   const refreshDelayRef = useRef<NodeJS.Timeout | null>(null);
//   const fetchMoreDelayRef = useRef<NodeJS.Timeout | null>(null);
//
//   const loadArticles = useCallback(
//     async (categoryOrUrlOverride?: string, isInitial = false) => {
//       // If it's a URL with skip parameters, it's definitely an infinite scroll fetch
//       const isActuallyFetchingMore = categoryOrUrlOverride?.includes('skip=');
//
//       if (isInitial || !isActuallyFetchingMore) {
//         setIsRefreshing(true);
//       } else {
//         setIsFetchingMore(true);
//       }
//
//       try {
//         const data = await getArticles(
//           categoryOrUrlOverride ?? (initialCategory === "All" ? "All" : initialCategory),
//           isActuallyFetchingMore
//         );
//
//         applyDelay(() => {
//           if (isInitial || !isActuallyFetchingMore) {
//             // "Silent Refresh": Overwrite current articles with the authenticated version
//             setArticles(data.results);
//           } else {
//             // Infinite Scroll: Append new page
//             setArticles((prev) => mergeUniqueArticles(prev, data.results));
//           }
//           setNextPage(data.next);
//           setIsRefreshing(false);
//           setIsFetchingMore(false);
//         }, 400, isInitial ? refreshDelayRef : fetchMoreDelayRef);
//
//       } catch (error) {
//         console.error("Error loading articles:", error);
//         setIsRefreshing(false);
//         setIsFetchingMore(false);
//       }
//     },
//     [initialCategory]
//   );
//
//   const clearDelays = () => {
//     if (refreshDelayRef.current) clearTimeout(refreshDelayRef.current);
//     if (fetchMoreDelayRef.current) clearTimeout(fetchMoreDelayRef.current);
//   };
//
//   return {
//     articles,
//     setArticles,
//     nextPage,
//     isRefreshing,
//     isFetchingMore,
//     loadArticles,
//     clearDelays,
//     setNextPage,
//   };
// }