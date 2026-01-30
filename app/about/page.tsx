import { Pen, BookOpen, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">

          {/* Header Section: Synced with Contact typography */}
          <div className="text-center mb-10 md:mb-16">
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4 md:text-5xl">
              Every idea needs a <span className="text-muted-foreground italic">medium.</span>
            </h1>
            <div className="w-16 md:w-24 h-1 bg-muted-foreground mx-auto mb-6 md:mb-8"></div>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Quota is a place where words matter. We believe that the best stories can come from anyone, anywhere.
            </p>
          </div>

          {/* Main Content Grid: Synced with Contact Grid layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-start mb-16">

            {/* Story Section */}
            <div className="space-y-8 md:space-y-10">
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-serif font-bold mb-4">Our Mission</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed text-sm md:text-base">
                  <p>
                    In a world of fleeting attention spans and algorithm-driven content, Quota stands for quality. We prioritize readability and thoughtful design to ensure your stories are heard.
                  </p>
                  <p>
                    Our mission is to build a platform that fosters depth, nuance, and meaningful connection through the written word.
                  </p>
                </div>
              </div>

              {/* Feature Cards: Synced with Contact Method Card design */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4">
                {[
                  {
                    icon: Pen,
                    title: "For Writers",
                    sub: "Creative Freedom",
                    detail: "Focus on your craft with a distraction-free editor and reach a global audience."
                  },
                  {
                    icon: BookOpen,
                    title: "For Readers",
                    sub: "Human Curation",
                    detail: "Discover fresh perspectives and deep dives curated by humans, not bots."
                  }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="group relative p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center flex-shrink-0 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                        <item.icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold mb-0.5">
                          {item.sub}
                        </p>
                        <h3 className="text-sm font-bold text-foreground">
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1 leading-snug">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual/Secondary Section: Matches the "Form" side of Contact */}
            <div className="bg-muted/30 border border-border rounded-xl p-8 flex flex-col items-center text-center justify-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center shadow-sm">
                <Sparkles className="w-8 h-8 text-primary animate-pulse" />
              </div>
              <h3 className="text-xl font-serif font-medium">Join the Community</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Whether you are here to write or to read, you are part of a community that values the craft of storytelling.
              </p>
              <button className="w-full py-3 px-4 bg-foreground text-background rounded-lg font-medium hover:opacity-90 transition-opacity">
                Create your account
              </button>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}