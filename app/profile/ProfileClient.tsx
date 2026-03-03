"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ownArticles, getSavedArticles } from "@/lib/api";
import { User, ArticleList } from "@/components/constants";
import PostCard from "@/components/dashboard/PostCard";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AboutTab from "@/components/profile/AboutTab";
import EditProfileModal from "@/components/profile/EditProfileModal";
import SettingsTab from "@/components/profile/SettingsTab";
import { useUser } from "@/context/UserContext";
import { useSearchParams, usePathname } from "next/navigation";
import { Session, SocialAccount } from "@/components/constants";
import { getSessions, socialAccounts, terminateSession, unlinkSocial } from "@/lib/api";
import { toast } from "react-hot-toast";

export default function ProfileClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { user, setUser } = useUser();

  const initialTab = searchParams.get("tab") || "articles";
  const [activeTab, setActiveTab] = useState(initialTab);

  const [posts, setPosts] = useState<ArticleList[]>([]);
  const [savedPosts, setSavedPosts] = useState<ArticleList[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);

  // Lifted state for Settings tab to avoid refetching
  const [sessions, setSessions] = useState<Session[]>([]);
  const [socialAccountsData, setSocialAccountsData] = useState<SocialAccount[]>([]);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const [isEditOpen, setIsEditOpen] = useState(false);

  // Extract a primitive value to use as the dependency
  const userId = user?.id || user?.email;

  useEffect(() => {
    async function fetchData() {
      if (!userId) return;

      try {
        const [articleData, savedData, sessionsData, socialData] = await Promise.all([
          ownArticles(),
          getSavedArticles(),
          getSessions(),
          socialAccounts()
        ]);

        setPosts(articleData || []);
        setSavedPosts(savedData || []);
        setSessions(sessionsData || []);
        setSocialAccountsData(socialData || []);
      } catch (err: any) {
        console.error("Failed to fetch profile data", err);
      } finally {
        setLoadingArticles(false);
        setLoadingSettings(false);
      }
    }

    if (userId) {
      fetchData();
    }
    // Use the primitive userId here instead of the full user object
  }, [userId]);
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    // Update URL without full refresh
    const params = new URLSearchParams(searchParams);
    params.set("tab", value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTerminateSession = async (sessionId: string) => {
    try {
      await terminateSession(sessionId);
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      toast.success("Session terminated");
    } catch (err) {
      toast.error("Failed to terminate session");
    }
  };

  const handleUnlinkSocial = async (id: number) => {
    try {
      await unlinkSocial(id);
      setSocialAccountsData(prev => prev.filter(a => a.id !== id));
      toast.success("Account disconnected");
    } catch (err) {
      toast.error("Failed to disconnect account");
      throw err; // Re-throw so child can handle loading state if needed, though we handle optimistic update here
    }
  };

  if (!user) {
    // If context is still loading, show loading. If context is done and no user, probably redirecting.
    return <div className="py-20 text-center text-muted-foreground">Loading profile...</div>;
  }

  if (loadingArticles) {
    return <div className="py-20 text-center text-muted-foreground">Loading profile...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container max-w-screen-md mx-auto py-8 md:py-12 px-4 space-y-8 md:space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 items-center md:items-start justify-between border-b border-border pb-8 text-center md:text-left">

        {/* Profile Section: Avatar + Name */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-accent flex items-center justify-center text-2xl font-bold text-accent-foreground overflow-hidden">
            {user.image ? (
              <img src={user.image} alt={user.first_name || user.email.charAt(0)} className="h-full w-full object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-full bg-muted overflow-hidden">
                <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix" alt="User" />
              </div>
            )}
          </div>

          <div className="flex flex-col items-center md:items-start">
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
              {user.first_name || user.last_name ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "User"}
            </h1>
            <p className="text-muted-foreground">
              {user.email}
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2 mt-2">
              <span className="text-sm text-green-600 dark:text-green-500 font-medium">Verified Writer</span>
              <Button variant="link" className="h-auto p-0 text-muted-foreground" onClick={() => setIsEditOpen(true)}>
                Edit Profile
              </Button>
            </div>
          </div>
        </div>

        {/* Button Section */}
        <Button asChild className="w-full md:w-auto max-w-[200px]">
          <Link href="/write">Write an Article</Link>
        </Button>
      </div>

      {/* Tabs Layout */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-[500px]">
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="articles" className="space-y-6 mt-6">
          <h2 className="sr-only">Your Articles</h2>
          {posts.length > 0 ? (
            /* Added a bit of margin-top for mobile separation and responsive horizontal padding */
            <div className="space-y-4 mt-6 md:mt-0">
              {posts.map((post) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  onDeleted={(slug) => {
                    setPosts((prev) => prev.filter((p) => p.slug !== slug));
                  }}
                />
              ))}
            </div>
          ) : (
            /* Balanced padding: py-12 (top/bottom) and px-6 (left/right) so text doesn't hit the edges */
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
          <AboutTab user={user} postCount={posts.length} />
        </TabsContent>

        <TabsContent value="saved" className="mt-6 flex-1 space-y-6">
          <h2 className="sr-only">Saved Articles</h2>
          {savedPosts.length > 0 ? (
            <div className="space-y-2">
              {savedPosts.map((post) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  // Added this prop to handle the UI removal
                  onUnsaved={(slug) => {
                    setSavedPosts((prev) => prev.filter((p) => p.slug !== slug));
                  }}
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
            onTerminateSession={handleTerminateSession}
            onUnlinkSocial={handleUnlinkSocial}
          />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <EditProfileModal
        user={user}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUserUpdated={setUser}
      />
    </div>
  );
}
