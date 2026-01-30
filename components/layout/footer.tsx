import Link from "next/link";

export function Footer() {
    return (
        <footer className="border-t border-border/40 bg-background pt-4 pb-4">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">

                    {/* Brand/Intent: Synced with About hero font-serif */}
                    <div className="hidden md:flex flex-row gap-4 md:flex-col items-center md:items-start gap-1">
                        <Link href="/" className="font-serif text-xl font-bold tracking-tight">
                            Quota<span className="text-muted-foreground">.</span>
                        </Link>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60 font-bold">
                            Built with intent in Nairobi
                        </p>
                    </div>

                    {/* Navigation: Horizontal on all screens, centered on mobile */}
                    <nav className="hidden md:flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold uppercase tracking-widest text-muted-foreground/80">
                        <Link href="/articles" className="hover:text-primary transition-colors">Articles</Link>
                        <Link href="/about" className="hover:text-primary transition-colors">About</Link>
                        <Link href="/contact" className="hover:text-primary transition-colors">Contact</Link>
                    </nav>

                    {/* Copyright: Synced with Article meta text size */}
                    <div className="text-[11px] text-muted-foreground/50 font-medium">
                        &copy; {new Date().getFullYear()} Quota Platform.
                    </div>
                </div>


            </div>
        </footer>
    );
}