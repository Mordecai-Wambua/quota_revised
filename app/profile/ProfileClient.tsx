"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ownArticles, getSavedArticles, getSessions, socialAccounts, terminateSession, unlinkSocial } from "@/lib/api";
import { ArticleList, Session, SocialAccount, User } from "@/components/constants";
import PostCard from "@/components/dashboard/PostCard";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import AboutTab from "@/components/profile/AboutTab";
import SettingsTab from "@/components/profile/SettingsTab";
import { toast } from "react-hot-toast";
import { useUser } from "@/context/UserContext";

interface ProfileClientProps {
  initialUser: User;
}

export default function ProfileClient({ initialUser }: ProfileClientProps) {
  const searchParams = useSearchParams();
  // Read from context, but fallback to initialUser just in case it hasn't hydrated yet
  const { user: contextUser } = useUser();
  const user = contextUser || initialUser;

  const initialTab = searchParams.get("tab") || "articles";
  const [activeTab, setActiveTab] = useState(initialTab);

  // --- DATA STATES ---
  const [posts, setPosts] = useState<ArticleList[]>([]);
  const [savedPosts, setSavedPosts] = useState<ArticleList[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [socialAccountsData, setSocialAccountsData] = useState<SocialAccount[]>([]);

  // --- LOADING STATES ---
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [loadingSaved, setLoadingSaved] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);

  // --- CACHE TRACKER ---
  const fetchedTabs = useRef({
    articles: false,
    saved: false,
    settings: false,
  });

  // Sync URL params to local state if the user uses Browser Back/Forward buttons
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Lazy Load Data based on the Active Tab
  useEffect(() => {
    if (!user.id) return;

    const loadData = async () => {
      try {
        if (activeTab === "articles" && !fetchedTabs.current.articles) {
          setLoadingArticles(true);
          const articleData = await ownArticles();
          setPosts(articleData || []);
          fetchedTabs.current.articles = true;
          setLoadingArticles(false);
        }

        else if (activeTab === "saved" && !fetchedTabs.current.saved) {
          setLoadingSaved(true);
          const savedData = await getSavedArticles();
          setSavedPosts(savedData || []);
          fetchedTabs.current.saved = true;
          setLoadingSaved(false);
        }

        else if (activeTab === "settings" && !fetchedTabs.current.settings) {
          setLoadingSettings(true);
          const [sessionsData, socialData] = await Promise.all([
            getSessions(),
            socialAccounts()
          ]);
          setSessions(sessionsData || []);
          setSocialAccountsData(socialData || []);
          fetchedTabs.current.settings = true;
          setLoadingSettings(false);
        }
      } catch (err) {
        console.error(`Failed to fetch data for ${activeTab} tab`, err);
        toast.error("Failed to load profile data");
      }
    };

    loadData();
  }, [activeTab, user.id]);

  // --- SILENT URL UPDATE ---
  const handleTabChange = (value: string) => {
    setActiveTab(value);

    // Use native browser API to update URL visually without triggering Next.js server fetches
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", value);
      window.history.replaceState(null, "", url.toString());
    }
  };

  // --- ACTION HANDLERS ---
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
      throw err;
    }
  };

  return (
    <div className="w-full">
      {/* --- TABS --- */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-[500px]">
          <TabsTrigger value="articles">Articles</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="saved">Saved</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* ARTICLES TAB */}
        <TabsContent value="articles" className="space-y-6 mt-6">
          {loadingArticles ? (
            <div className="py-12 text-center text-muted-foreground">Loading articles...</div>
          ) : posts.length > 0 ? (
            <div className="space-y-4 mt-6 md:mt-0">
              {posts.map((post) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  onDeleted={(slug) => setPosts((prev) => prev.filter((p) => p.slug !== slug))}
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

        {/* ABOUT TAB */}
        <TabsContent value="about" className="mt-6 flex-1">
          <AboutTab user={user} />
        </TabsContent>

        {/* SAVED TAB */}
        <TabsContent value="saved" className="mt-6 flex-1 space-y-6">
          {loadingSaved ? (
            <div className="py-12 text-center text-muted-foreground">Loading saved articles...</div>
          ) : savedPosts.length > 0 ? (
            <div className="space-y-2">
              {savedPosts.map((post) => (
                <PostCard
                  key={post.slug}
                  post={post}
                  onUnsaved={(slug) => setSavedPosts((prev) => prev.filter((p) => p.slug !== slug))}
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

        {/* SETTINGS TAB */}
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
    </div>
  );
}