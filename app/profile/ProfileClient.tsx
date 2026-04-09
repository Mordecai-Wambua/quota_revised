"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ownArticles, getSavedArticles, getSessions, socialAccounts, terminateSession, unlinkSocial } from "@/lib/api";
import { User } from "@/components/constants";
import PostCard from "@/components/dashboard/PostCard";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import AboutTab from "@/components/profile/AboutTab";
import SettingsTab from "@/components/profile/SettingsTab";
import { toast } from "react-hot-toast";

interface ProfileClientProps {
  initialUser: User;
}

export default function ProfileClient({ initialUser }: ProfileClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const user = initialUser;
  const initialTab = searchParams.get("tab") || "articles";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync URL params to local state if the user uses Browser Back/Forward buttons
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tab !== activeTab) setActiveTab(tab);
  }, [searchParams]);

  // --- REACT QUERY DATA FETCHING ---
  // The 'enabled' property guarantees lazy-loading. It only fetches if the tab is active.

  const { data: posts = [], isLoading: loadingArticles } = useQuery({
    queryKey: ["ownArticles", user.id],
    queryFn: ownArticles,
    enabled: activeTab === "articles",
  });

  const { data: savedPosts = [], isLoading: loadingSaved } = useQuery({
    // We use a "full" sub-key so it doesn't collide with the string[] array used by the SaveButton
    queryKey: ["savedArticles", "full", user.id],
    queryFn: getSavedArticles,
    enabled: activeTab === "saved",
  });

  const { data: sessions = [], isLoading: loadingSessions } = useQuery({
    queryKey: ["sessions", user.id],
    queryFn: getSessions,
    enabled: activeTab === "settings",
  });

  const { data: socialAccountsData = [], isLoading: loadingSocial } = useQuery({
    queryKey: ["socialAccounts", user.id],
    queryFn: socialAccounts,
    enabled: activeTab === "settings",
  });

  const loadingSettings = loadingSessions || loadingSocial;

  // --- MUTATIONS ---
  const terminateMutation = useMutation({
    mutationFn: terminateSession,
    onSuccess: () => {
      toast.success("Session terminated");
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
    },
    onError: () => toast.error("Failed to terminate session"),
  });

  const unlinkMutation = useMutation({
    mutationFn: unlinkSocial,
    onSuccess: () => {
      toast.success("Account disconnected");
      queryClient.invalidateQueries({ queryKey: ["socialAccounts"] });
    },
    onError: () => toast.error("Failed to disconnect account"),
  });

  // --- SILENT URL UPDATE ---
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", value);
      window.history.replaceState(null, "", url.toString());
    }
  };

  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-[500px]">
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="articles" className="space-y-6 mt-6">
          {loadingArticles ? (
            <div className="py-12 text-center text-muted-foreground">Loading articles...</div>
          ) : posts.length > 0 ? (
            <div className="space-y-4 mt-6 md:mt-0">
              {posts.map((post) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  dashboardMode="author" // Explicitly declare this is the Author view
                />
              ))}
            </div>
          ) : (
            <div className="py-12 px-6 text-center bg-muted/30 rounded-lg border border-dashed border-border mt-6">
              <p className="text-muted-foreground mb-4 text-sm md:text-base">
                You haven't published any articles yet.
              </p>
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/write">Start Writing</Link>
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="about" className="mt-6 flex-1">
          <AboutTab user={user} />
        </TabsContent>

        <TabsContent value="saved" className="mt-6 flex-1 space-y-6">
          {loadingSaved ? (
            <div className="py-12 text-center text-muted-foreground">Loading saved articles...</div>
          ) : savedPosts.length > 0 ? (
            <div className="space-y-2">
              {savedPosts.map((post) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  dashboardMode="saved" // Explicitly declare this is the Saved view
                />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center bg-muted/30 rounded-lg">
              <p className="text-muted-foreground mb-4">You haven't saved any articles yet.</p>
              <Button variant="outline" asChild>
                <Link href="/articles">Browse Articles</Link>
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <SettingsTab
            sessions={sessions}
            socialAccounts={socialAccountsData}
            loading={loadingSettings}
            onTerminateSession={(id) => terminateMutation.mutate(id)}
            onUnlinkSocial={(id) => unlinkMutation.mutate(id)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}