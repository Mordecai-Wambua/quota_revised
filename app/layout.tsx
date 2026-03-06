import type { Metadata } from "next";
import React from "react";
import { Inter, Merriweather } from "next/font/google";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { UserProvider } from "@/context/UserContext";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";


const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const merriweather = Merriweather({
    subsets: ["latin"],
    weight: ["300", "400", "700", "900"],
    variable: "--font-serif",
});

export const metadata: Metadata = {
    title: "Quota",
    description: "Share your perspective.",
};

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
  const user = await getCurrentUser();
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} ${merriweather.variable} font-sans antialiased bg-background text-foreground`}>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                  <UserProvider initialUser={user}>
                        <div className="flex min-h-screen flex-col">
                            <Navbar />
                            <main className="flex-1 flex flex-col">
                                {children}
                            </main>
                            <Footer />
                        </div>
                        <Toaster position="bottom-center" />
                    </UserProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
