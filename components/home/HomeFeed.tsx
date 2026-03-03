"use client";

import PostCard from "@/components/dashboard/PostCard";
import { useUser } from "@/context/UserContext";
import { ArticleList } from "@/components/constants";

interface HomeFeedProps {
  initialArticles: ArticleList[];
}

export default function HomeFeed({ initialArticles }: HomeFeedProps) {
  const { user } = useUser();

  return (
    <div className="flex flex-col">
      {initialArticles.map((article) => (
        <PostCard
          key={article.slug}
          post={article}
          variant="feed"
          currentUser={user}
        />
      ))}
    </div>
  );
}