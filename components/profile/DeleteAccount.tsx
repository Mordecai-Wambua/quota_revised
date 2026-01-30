
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "react-hot-toast";
import { deleteAccount } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";

export default function DeleteAccount() {
    const [isOpen, setIsOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { user, logout } = useUser();

    const isSocialUser = user && !user.has_password;

    const handleDelete = async () => {
        setLoading(true);
        try {
            await deleteAccount(isSocialUser ? undefined : password);
            toast.success("Account deleted successfully");
            logout();
            router.push("/");
        } catch (err: any) {
            toast.error(err.message || "Failed to delete account");
            setLoading(false);
        }
    };

    return (
        <Card className="border-red-200 dark:border-red-900/50">
            <CardHeader>
                <CardTitle className="text-red-600 dark:text-red-500">Danger Zone</CardTitle>
                <CardDescription>
                    Once you delete your account, there is no going back. Please be certain.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex justify-end">
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button variant="destructive" className="w-full sm:w-auto">Delete Account</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Are you absolutely sure?</DialogTitle>
                                <DialogDescription>
                                    This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                {!isSocialUser && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="password">Confirm with Password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Enter your password"
                                        />
                                    </div>
                                )}
                                {isSocialUser && null}
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                                <Button
                                    variant="destructive"
                                    onClick={handleDelete}
                                    disabled={loading || (!isSocialUser && !password)}
                                >
                                    {loading ? "Deleting..." : "Delete Account"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardContent>
        </Card>
    );
}
