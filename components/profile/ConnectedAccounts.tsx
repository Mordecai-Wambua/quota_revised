
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "react-hot-toast";
import { linkToGoogle } from "@/lib/api";
import { SocialAccount } from "@/components/constants";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { FcGoogle } from "react-icons/fc"; // Google icon

import { Skeleton } from "@/components/ui/skeleton";

interface ConnectedAccountsProps {
    accounts: SocialAccount[];
    loading: boolean;
    onUnlink: (id: number) => void;
}

export default function ConnectedAccounts({ accounts, loading, onUnlink }: ConnectedAccountsProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user } = useUser();
    const [processing, setProcessing] = useState<string | null>(null);

    useEffect(() => {
        const action = searchParams.get("action");
        const error = searchParams.get("error");
        const msg = searchParams.get("msg");

        if (action === "linked") {
            toast.success("Google account linked successfully");
            router.replace("/profile");
        }
        if (error === "google") {
            toast.error(msg || "Failed to link Google account");
            router.replace("/profile");
        }
    }, [searchParams, router]);

    const isConnected = (provider: string) => accounts.some(a => a.provider === provider);

    const handleConnect = async (provider: string) => {
        if (provider === "google") {
            const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
            const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_GOOGLE;

            if (!clientId || !redirectUri) {
                toast.error("Google configuration missing");
                return;
            }

            const scope = "openid email profile";
            const mode = "link";

            window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?` +
                `client_id=${clientId}` +
                `&redirect_uri=${encodeURIComponent(redirectUri)}` +
                `&response_type=code` +
                `&scope=${encodeURIComponent(scope)}` +
                `&access_type=offline&prompt=consent` +
                `&state=${mode}`;
            return;
        }

        setProcessing(provider);
        try {
            // Mock logic for others
            // setAccounts(prev => [...prev]); // State is now lifted, would need onLink prop
            toast.success(`Connected ${provider} account`);
        } catch (err) {
            toast.error("Failed to connect account");
        } finally {
            setProcessing(null);
        }
    };

    const handleDisconnect = async (provider: string) => {
        setProcessing(provider);
        try {
            const account = accounts.find(a => a.provider === provider);
            if (account) {
                onUnlink(account.id);
            }
        } catch (err) {
            toast.error("Failed to disconnect account");
        } finally {
            setProcessing(null);
        }
    };

    const isSafeToDisconnect = (user?.has_password || accounts.length > 1);

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connected Accounts</CardTitle>
                    <CardDescription>Connect your accounts to log in faster.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {[1, 2].map(i => (
                        <div key={i} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="grid gap-1">
                                    <Skeleton className="h-4 w-16" />
                                    <Skeleton className="h-3 w-40" />
                                </div>
                            </div>
                            <Skeleton className="h-8 w-20" />
                        </div>
                    ))}
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Connected Accounts</CardTitle>
                <CardDescription>Connect your accounts to log in faster.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Google */}
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <div className="flex py-2 px-2 rounded-md items-center justify-center">
                            <FcGoogle className="h-5 w-5" />
                        </div>
                        <div className="grid gap-1">
                            <p className="text-sm font-medium leading-none">Google</p>
                            <p className="text-xs text-muted-foreground">
                                {isConnected("google")
                                    ? "Your Google account is linked to your profile."
                                    : "Connect your Google account to enable one-click login."}
                            </p>
                        </div>
                    </div>
                    {isConnected("google") ? (
                        <div title={!isSafeToDisconnect ? "You cannot remove your only login method. Please set a password first." : ""}>
                            <Button variant="outline" size="sm" onClick={() => handleDisconnect("google")} disabled={processing === "google" || !isSafeToDisconnect} className="w-full sm:w-auto">
                                {processing === "google" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Disconnect
                            </Button>
                        </div>
                    ) : (
                        <Button variant="outline" size="sm" onClick={() => handleConnect("google")} disabled={processing === "google"} className="w-full sm:w-auto">
                            {processing === "google" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Connect
                        </Button>
                    )}
                </div>

            </CardContent>
        </Card>
    );
}
