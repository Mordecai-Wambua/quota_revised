"use client";

import { useQuery } from "@tanstack/react-query";
import PostCard from "@/components/dashboard/PostCard";
import { getArticles } from "@/lib/api";
import { ArticleList } from "@/components/constants";

interface HomeFeedProps {
  initialArticles: ArticleList[];
}

export default function HomeFeed({ initialArticles }: HomeFeedProps) {
  const { data: articles } = useQuery({
    queryKey: ["articles", "featured"], // Removed user dependency
    queryFn: () => getArticles("All"),
    initialData: {
      count: initialArticles.length,
      next: null,
      previous: null,
      results: initialArticles,
    },
    staleTime: 1000 * 60 * 5,
  });

  const displayArticles = articles?.results || initialArticles;

  return (
    <div className="flex flex-col">
      {displayArticles.map((article: ArticleList) => (
        <PostCard
          key={article.slug}
          post={article}
          variant="feed"
        />
      ))}
    </div>
  );
}


// "use client";
//
// import PostCard from "@/components/dashboard/PostCard";
// import { ArticleList } from "@/components/constants";
// import { useAuth } from "@/hooks/useAuth";
//
// interface HomeFeedProps {
//   initialArticles: ArticleList[];
// }
//
// export default function HomeFeed({ initialArticles }: HomeFeedProps) {
//   const { user } = useAuth();
//
//   return (
//     <div className="flex flex-col">
//       {initialArticles.map((article) => (
//         <PostCard
//           key={article.slug}
//           post={article}
//           variant="feed"
//           currentUser={user}
//         />
//       ))}
//     </div>
//   );
// }