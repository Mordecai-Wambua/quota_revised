import ContactForm from "@/components/contact/ContactForm";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Reduce py-24 to py-12 on mobile so the header isn't pushed too far down */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">

          <div className="text-center mb-10 md:mb-16">
            <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4 md:mb-6">
              Contact <span className="text-muted-foreground">Quota</span>
            </h1>
            <div className="w-16 md:w-24 h-1 bg-muted-foreground mx-auto mb-6 md:mb-8"></div>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              We'd love to hear from you. Reach out with questions, suggestions, or partnership inquiries.
            </p>
          </div>

          {/* Grid: Stacks on mobile, 2 cols on MD+ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-start mb-16">

            <div className="space-y-8 md:space-y-10 order-2 md:order-1">
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-serif font-bold mb-4">Get In Touch</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed text-sm md:text-base">
                  <p>
                    Have feedback about the platform? Interested in writing for Quota?
                    Want to suggest a feature? We're all ears.
                  </p>
                  <p>Our team typically responds within 24-48 hours.</p>
                </div>
              </div>

              {/* Contact Method Icons: Center them on mobile for a cleaner look */}
              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-4">
                {[
                  { icon: Mail, title: "Email", detail: "hello@quota.example", href: "mailto:hello@quota.example", sub: "Support & Inquiries" },
                  { icon: Phone, title: "Phone", detail: "+254 712 345678", href: "tel:+254712345678", sub: "Mon-Fri, 9am-5pm" },
                  { icon: MapPin, title: "Office", detail: "Moi Avenue, Nairobi", sub: "Visit our HQ" }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="group relative p-5 rounded-2xl bg-card border border-border/50 hover:border-primary/30 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex flex-row md:flex-row items-center gap-4">
                      {/* Icon with a subtle glow on hover */}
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
                        <p className="text-sm text-muted-foreground mt-1 break-all">
                          {item.href ? (
                            <a href={item.href} className="hover:text-primary transition-colors stretch-link">
                              {item.detail}
                            </a>
                          ) : (
                            item.detail
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form: Ensure it comes first or second depending on priority. 
                Using order-1 on mobile makes the form the first thing they see. */}
            <div className="order-1 md:order-2">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}