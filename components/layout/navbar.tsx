"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { logout as apiLogout } from "@/lib/api";
import { useScrollDirection } from "@/hooks/use-scroll-direction";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { User, Settings, LogOut, FileText, Menu } from "lucide-react";

const navLinks = [
    { name: "Articles", href: "/articles" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },

];

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useUser();
    const scrollDirection = useScrollDirection(); // Use the hook

    const handleLogout = async () => {
        await apiLogout();
        logout();
        router.push("/");
    };



    return (
        <header
            className={cn(
                "sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md transition-transform duration-300",
                scrollDirection === "down" ? "-translate-y-full" : "translate-y-0"
            )}
        >
            {/* ... rest of the component */}
            <div className="mx-auto flex py-4 max-w-screen-xl items-center px-4 sm:px-8">

                {/* LEFT — Logo Section (Flex-1) */}
                <div className="flex flex-1 items-center">
                    <Link href="/" className="flex items-center space-x-2">
                        <span className="font-serif text-2xl font-bold tracking-tight">
                            Quota
                        </span>
                    </Link>
                </div>

                {/* CENTER — Navigation (Hidden on mobile) */}
                <nav className="hidden md:flex flex-1 justify-center items-center gap-4 text-sm font-medium">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                                "transition-colors hover:text-foreground",
                                pathname === link.href
                                    ? "text-foreground"
                                    : "text-muted-foreground"
                            )}
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                {/* RIGHT — Actions Section (Flex-1) */}
                <div className="flex flex-1 items-center justify-end gap-3">

                    {/* Desktop User Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        {user ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                        <div className="flex h-full w-full items-center justify-center rounded-full bg-muted">
                                            {user.first_name ? <span className="text-xs font-semibold">{user.first_name[0].toUpperCase()}</span> : <User className="h-4 w-4" />}
                                        </div>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56" align="end" forceMount>
                                    <DropdownMenuLabel className="font-normal">
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-medium leading-none">{user.first_name} {user.last_name}</p>
                                            <p className="text-xs leading-none text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link href="/write" className="cursor-pointer">
                                            <FileText className="mr-2 h-4 w-4" />
                                            <span>Write</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/profile" className="cursor-pointer">
                                            <User className="mr-2 h-4 w-4" />
                                            <span>Profile</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/profile?tab=settings" className="cursor-pointer">
                                            <Settings className="mr-2 h-4 w-4" />
                                            <span>Settings</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        <span>Log out</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="hidden sm:inline-flex whitespace-nowrap h-9 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-accent"
                                >
                                    Sign In
                                </Link>

                                <Link
                                    href="/register"
                                    className="hidden sm:inline-flex whitespace-nowrap h-9 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 shadow-sm"
                                >
                                    Get Started
                                </Link>

                                <div className="pl-2 border-l border-border/50 ml-1">
                                    <ThemeToggle />
                                </div>
                            </>
                        )}
                    </div>

                    {/* Mobile Hamburger Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="md:hidden">
                                <Menu className="h-5 w-5" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuLabel className="text-center">Navigation</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {navLinks.map((link) => (
                                <DropdownMenuItem key={link.href} asChild>
                                    <Link href={link.href} className="cursor-pointer">
                                        {link.name}
                                    </Link>
                                </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            {user ? (
                                <>
                                    <DropdownMenuItem asChild>
                                        <Link href="/write" className="cursor-pointer w-full flex items-center">
                                            <FileText className="mr-2 h-4 w-4" />
                                            <span>Write</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/profile" className="cursor-pointer w-full flex items-center">
                                            <User className="mr-2 h-4 w-4" />
                                            <span>Profile</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/profile?tab=settings" className="cursor-pointer w-full flex items-center">
                                            <Settings className="mr-2 h-4 w-4" />
                                            <span>Settings</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600 w-full flex items-center">
                                        <LogOut className="mr-2 h-4 w-4" />
                                        <span>Log out</span>
                                    </DropdownMenuItem>
                                </>
                            ) : (
                                <>
                                    <DropdownMenuItem asChild>
                                        <Link href="/login" className="cursor-pointer">
                                            Sign In
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/register" className="cursor-pointer">
                                            Get Started
                                        </Link>
                                    </DropdownMenuItem>
                                </>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
