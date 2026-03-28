"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { logout as apiLogout } from "@/lib/api";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import Image from "next/image";
import {
  Loader2, User, Settings, LogOut, FileText, Menu
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { name: "Articles", href: "/articles" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  // 1. Destructure isLoading from context
  const { user, isLoading, logout } = useUser();
  const scrollDirection = useScrollDirection();

  const handleLogout = async () => {
    try {
      await apiLogout();
      logout();
      router.push("/");
      router.refresh(); // Ensure all client states are cleared
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md transition-transform duration-300",
        scrollDirection === "down" ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="mx-auto flex py-4 max-w-screen-xl items-center px-4 sm:px-8">
        {/* LEFT — Logo */}
        <div className="flex flex-1 items-center">
          <Link href="/" className="flex items-center space-x-2">
                        <span className="font-serif text-2xl font-bold tracking-tight">
                            Quota
                        </span>
          </Link>
        </div>

        {/* CENTER — Navigation */}
        <nav className="hidden md:flex flex-1 justify-center items-center gap-4 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "transition-colors hover:text-foreground",
                pathname === link.href ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* RIGHT — Actions */}
        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="hidden md:flex items-center gap-3">

            {/* 2. HANDLE LOADING STATE */}
            {isLoading ? (
              <div className="flex items-center gap-4 animate-in fade-in duration-300">
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                <div className="h-4 w-20 bg-muted rounded animate-pulse" />
              </div>
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full border border-border/40 p-0 overflow-hidden">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt={user.first_name || "User"}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-accent text-accent-foreground">
                                                <span className="text-xs font-bold">
                                                    {(user.first_name?.[0] || user.email[0]).toUpperCase()}
                                                </span>
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground truncate">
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
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right-2 duration-300">
                <Button variant="ghost" asChild className="rounded-full px-4 text-muted-foreground hover:text-foreground">
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild className="rounded-full px-5 shadow-sm">
                  <Link href="/register">Get Started</Link>
                </Button>
              </div>
            )}

            <div className="pl-2 border-l border-border/50 ml-1">
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile Menu (Updated with same Loading/User logic) */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {isLoading ? (
                  <DropdownMenuItem disabled className="justify-center">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </DropdownMenuItem>
                ) : user ? (
                  <>
                    <DropdownMenuLabel className="font-normal opacity-70">
                      {user.email}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild><Link href="/write">Write</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/profile">Profile</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive">Log out</DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild><Link href="/login">Sign In</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/register">Get Started</Link></DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}