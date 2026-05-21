import type { Metadata } from "next";
import { Cormorant_Garamond, Space_Grotesk } from "next/font/google";
import { SpotlightCursor } from "@/components/ui/SpotlightCursor";
import { FloatingOrbs } from "@/components/ui/FloatingOrbs";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gavel - AI-Powered Live Auctions",
  description:
    "Experience auctions like never before. AI storytelling, live bidding, real-time voice interaction.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${spaceGrotesk.variable} h-full antialiased dark`}>
      <body className="grain min-h-full flex flex-col bg-[var(--color-surface)]">
        <FloatingOrbs />
        <SpotlightCursor />
        <Navbar />
        <main className="flex-1 pt-24 relative z-10">{children}</main>
      </body>
    </html>
  );
}
