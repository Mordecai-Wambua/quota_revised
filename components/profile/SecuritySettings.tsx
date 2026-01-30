import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "react-hot-toast";
import { changePassword, logout } from "@/lib/api";
import { Session } from "@/components/constants";
import { Loader2, Laptop, Smartphone, Globe, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface SecuritySettingsProps {
    sessions: Session[];
    loading: boolean;
    onTerminateSession: (sessionId: string) => void;
}

export default function SecuritySettings({ sessions, loading: loadingSessions, onTerminateSession }: SecuritySettingsProps) {
    const router = useRouter();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [loadingPass, setLoadingPass] = useState(false);

    const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoadingPass(true);
        try {
            await changePassword(currentPassword, newPassword);
            toast.success("Password updated successfully");
            setCurrentPassword("");
            setNewPassword("");
        } catch (err: any) {
            toast.error(err.message || "Failed to update password");
        } finally {
            setLoadingPass(false);
        }
    };

    const handleTerminateClick = async (session: Session) => {
        if (session.isCurrent) {
            setIsLogoutDialogOpen(true);
            return;
        }

        try {
            onTerminateSession(session.id);
        } catch (err) {
            toast.error("Failed to terminate session");
        }
    };

    const handleConfirmLogout = async () => {
        setLoggingOut(true);
        try {
            await logout();
            router.push('/login');
            toast.success("Logged out successfully");
        } catch (err) {
            toast.error("Failed to log out");
            setLoggingOut(false);
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-xl md:text-2xl">Change Password</CardTitle>
                    <CardDescription>Update your password to keep your account secure.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
                        <div className="space-y-2">
                            <Label htmlFor="current">Current Password</Label>
                            <Input
                                id="current"
                                type="password"
                                value={currentPassword}
                                onChange={e => setCurrentPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new">New Password</Label>
                            <Input
                                id="new"
                                type="password"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                required
                            />
                        </div>
                        <Button type="submit" disabled={loadingPass}>
                            {loadingPass && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update Password
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-xl md:text-2xl">Active Sessions</CardTitle>
                    <CardDescription>Manage devices where you are currently logged in.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loadingSessions ? (
                        <div className="space-y-4">
                            {[1, 2].map((i) => (
                                <div key={i} className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-4">
                                        <Skeleton className="h-10 w-10 rounded-full" />
                                        <div className="space-y-2">
                                            <Skeleton className="h-4 w-40" />
                                            <Skeleton className="h-3 w-32" />
                                        </div>
                                    </div>
                                    <Skeleton className="h-8 w-20" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {sessions.map(session => (
                                <div key={session.id} className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-2 md:gap-4">
                                        <div className="p-2 bg-secondary rounded-full">
                                            {session.device.toLowerCase().includes("mobile") || session.device.toLowerCase().includes("phone") ? (
                                                <Smartphone className="h-5 w-5 text-muted-foreground" />
                                            ) : (
                                                <Laptop className="h-5 w-5 text-muted-foreground" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-4">
                                                <p className="text-sm md:text-base font-medium">{session.device} - {session.browser}</p>

                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {session.ip} • {session.isCurrent ? <span className="text-green-600 dark:text-green-500 font-medium">Active now</span> : `Last active ${new Date(session.lastActive).toLocaleDateString()}`}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        variant={session.isCurrent ? "destructive" : "outline"}
                                        size="sm"
                                        onClick={() => handleTerminateClick(session)}
                                        className="w-full sm:w-auto mt-2 sm:mt-0"
                                    >
                                        {session.isCurrent ? "Log Out" : "Terminate"}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Log out of this session?</DialogTitle>
                        <DialogDescription>
                            This is your current active session. Terminating it will log you out of the application immediately.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsLogoutDialogOpen(false)} disabled={loggingOut}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmLogout} disabled={loggingOut}>
                            {loggingOut && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Log Out
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
