// apps/web/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "../styles/globals.css";

import { ClerkProvider } from "@clerk/nextjs";
import Providers from "./providers";
import DevUserSwitcher from "@/components/dev-user-switcher";
import { Navbar } from "@/components/layout/navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sadaqah Hours - Professional Help, Given with Heart",
  description:
    "Connect with skilled professionals who offer their expertise as sadaqah, or find someone who needs your help.",
  keywords: ["sadaqah", "help", "professional", "volunteer", "service", "islamic"],
  authors: [{ name: "Sadaqah Hours" }],
  openGraph: {
    title: "Sadaqah Hours",
    description: "Professional Help, Given with Heart",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          {/* Dev helper (shows only on localhost) */}
          <DevUserSwitcher />

          {/* Navbar needs Clerk, so keep it inside ClerkProvider */}
          <Navbar />

          {/* App-wide client providers (React Query, Toaster, etc.) */}
          <Providers>{children}</Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}







