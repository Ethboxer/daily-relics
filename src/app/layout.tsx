import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import { Navigation } from "@/components/Navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Relics - Idle RPG",
  description: "An onchain idle RPG mini-game on Base. Check in daily, complete quests, craft relics, and climb the leaderboard.",
  openGraph: {
    title: "Daily Relics - Idle RPG",
    description: "Onchain idle RPG on Base",
  },
  other: {
    "base:app_id": "698b9cb578b9509772ee00ce",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#101113",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-dark-900">
        <Providers>
          <main className="mx-auto max-w-md min-h-screen pb-20">
            {children}
          </main>
          <Navigation />
        </Providers>
      </body>
    </html>
  );
}
