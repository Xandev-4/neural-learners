"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { PerformanceProvider } from "@/lib/performance-context";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    // Instant check on mount
    if (pathname === "/") {
      checkAuth();
    } else {
      setShouldRender(true);
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch("http://localhost:4000/api/auth/me", {
        credentials: "include",
      });

      if (response.ok) {
        // Authenticated - redirect WITHOUT showing home page
        router.replace("/dashboard"); // Use replace instead of push (no history entry)
      } else {
        // Not authenticated - show landing page
        setShouldRender(true);
      }
    } catch (error) {
      setShouldRender(true);
    }
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style>{`
          /* Prevent flash of unstyled content */
          body { 
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
          }
          body.ready {
            opacity: 1;
          }
        `}</style>
      </head>
      <body
        className={`${inter.className} ${shouldRender || pathname !== "/" ? "ready" : ""}`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <PerformanceProvider>
            {/* Only render if allowed */}
            {(shouldRender || pathname !== "/") && children}
          </PerformanceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
