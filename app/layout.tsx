import type { Metadata } from "next";
import React from "react";
import { Inter, Merriweather } from "next/font/google";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-serif",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://quota.blog";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Quota",
    template: "%s | Quota",
  },
  description: "Share your perspective on the modern blog platform.",
  keywords: ["blog", "writing", "articles", "perspective", "quota"],
  authors: [{ name: "Quota Team" }],
  creator: "Quota Team",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: APP_URL,
    siteName: "Quota",
    title: "Quota",
    description: "Share your perspective on the modern blog platform.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Quota",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quota",
    description: "Share your perspective on the modern blog platform.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
                                     children,
                                   }: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
    <body className={`${inter.variable} ${merriweather.variable} font-sans antialiased bg-background text-foreground`}>
    <QueryProvider>
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <Footer />
        </div>
        <Toaster position="bottom-center" />
    </ThemeProvider>
    </QueryProvider>
    </body>
    </html>
  );
}
