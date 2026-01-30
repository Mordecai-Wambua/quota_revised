
import { User } from "@/components/constants";
import { Calendar, Users, BarChart3, BookOpen, MapPin, Link as LinkIcon } from "lucide-react";

interface AboutTabProps {
    user: User;
    postCount: number;
}

export default function AboutTab({ user, postCount }: AboutTabProps) {
    // Stats from user object or defaults
    const stats = [
        {
            label: "Followers",
            value: user.stats?.followers.toLocaleString() || "0",
            icon: Users,
        },
        {
            label: "Total Views",
            value: user.stats?.total_views.toLocaleString() || "0",
            icon: BarChart3,
        },
        {
            label: "Articles",
            value: postCount,
            icon: BookOpen,
        },
    ];

    return (
        <div className="py-6 space-y-8 animate-in fade-in duration-500">

            {/* Bio Section: Center text on mobile to match the header we did earlier */}
            <div className="prose dark:prose-invert max-w-none text-center md:text-left">
                <h3 className="font-serif font-bold text-xl mb-4 text-foreground">About Me</h3>
                <p className="text-muted-foreground leading-relaxed text-base md:text-lg">
                    {user.bio || "I'm a writer on Quota. I share my thoughts on technology, design, and everything in between."}
                </p>
            </div>

            {/* Stats Row */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 md:gap-6">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/40 hover:border-border transition-colors group"
                    >
                        <stat.icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary" />
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                                {stat.label}
                            </span>
                            <span className="text-sm font-bold font-serif text-foreground">
                                {stat.value}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center md:justify-start gap-4 md:gap-6 pt-6 border-t border-border">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">Joined {user.created_at ? new Date(user.created_at).getFullYear() : new Date().getFullYear()}</span>
                </div>

                {user.location && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{user.location}</span>
                    </div>
                )}

                {user.website && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <LinkIcon className="w-4 h-4" />
                        <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline truncate max-w-[200px]">
                            {user.website.replace(/^https?:\/\//, '')}
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}
