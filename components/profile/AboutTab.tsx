import { User } from "@/components/constants";
import { MapPin, Link as LinkIcon, CalendarDays, Mail } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface AboutTabProps {
  user: User;
}

export default function AboutTab({ user }: AboutTabProps) {
  // Format the date if your backend returns created_at
  const joinedDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })
    : "Recently";

  return (
    <div className="space-y-6">
      <Card className="shadow-none border-border">
        <CardContent className="pt-6 space-y-6">

          {/* Bio Section */}
          <div>
            <h3 className="text-lg font-semibold mb-2 font-serif">About Me</h3>
            {user.bio ? (
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {user.bio}
              </p>
            ) : (
              <p className="text-muted-foreground italic">
                You haven't added a bio yet.
              </p>
            )}
          </div>

          <hr className="border-border" />

          {/* Details Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center text-muted-foreground">
              <Mail className="w-4 h-4 mr-2" />
              <span>{user.email}</span>
            </div>

            {user.location && (
              <div className="flex items-center text-muted-foreground">
                <MapPin className="w-4 h-4 mr-2" />
                <span>{user.location}</span>
              </div>
            )}

            {user.website && (
              <div className="flex items-center text-muted-foreground">
                <LinkIcon className="w-4 h-4 mr-2" />
                <a
                  href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary hover:underline transition-colors"
                >
                  {/* Clean up the display URL so it doesn't show https:// */}
                  {user.website.replace(/^https?:\/\//, '')}
                </a>
              </div>
            )}

            <div className="flex items-center text-muted-foreground">
              <CalendarDays className="w-4 h-4 mr-2" />
              <span>Joined {joinedDate}</span>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}