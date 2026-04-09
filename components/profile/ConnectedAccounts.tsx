"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "react-hot-toast";
import { linkToGoogle } from "@/lib/api";
import { SocialAccount } from "@/components/constants";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { FcGoogle } from "react-icons/fc";
import { Skeleton } from "@/components/ui/skeleton";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface ConnectedAccountsProps {
    accounts: SocialAccount[];
    loading: boolean;
    onUnlink: (id: number) => void;
}

function ConnectedAccountsInner({ accounts, loading, onUnlink }: ConnectedAccountsProps) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [processing, setProcessing] = useState<string | null>(null);

    const isConnected = (provider: string) => accounts.some(a => a.provider === provider);
    const isSafeToDisconnect = (user?.has_password || accounts.length > 1);

    // 1. Mutation to link the account in the backend
    const linkGoogleMutation = useMutation({
        mutationFn: (code: string) => linkToGoogle({ code }),
        onSuccess: () => {
            toast.success("Google account linked successfully!");
            // Instantly update the UI without reloading the page
            queryClient.invalidateQueries({ queryKey: ["socialAccounts"] });
        },
        onError: (err: any) => {
            toast.error(err.message || "Failed to link Google account");
        },
        onSettled: () => setProcessing(null)
    });

    // 2. The Google Popup Trigger
    const handleGoogleLink = useGoogleLogin({
        flow: "auth-code",
        onSuccess: (codeResponse) => {
            setProcessing("google");
            linkGoogleMutation.mutate(codeResponse.code);
        },
        onError: () => {
            toast.error("Google linking popup was closed or failed.");
            setProcessing(null);
        },
    });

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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDisconnect("google")}
                          disabled={processing === "google" || !isSafeToDisconnect}
                          className="w-full sm:w-auto"
                        >
                            {processing === "google" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Disconnect
                        </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleGoogleLink()}
                      disabled={processing === "google"}
                      className="w-full sm:w-auto"
                    >
                        {processing === "google" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Connect
                    </Button>
                  )}
              </div>
          </CardContent>
      </Card>
    );
}

// 3. Wrap it in the provider so it doesn't crash
export default function ConnectedAccounts(props: ConnectedAccountsProps) {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId) {
        console.error("Missing NEXT_PUBLIC_GOOGLE_CLIENT_ID");
        return null;
    }

    return (
      <GoogleOAuthProvider clientId={clientId}>
          <ConnectedAccountsInner {...props} />
      </GoogleOAuthProvider>
    );
}