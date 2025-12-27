import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agentic Opportunity Navigator",
  description:
    "AI agent that researches YouTube and the web to validate low-investment business ideas, flag risks, and build a launch-ready roadmap.",
  openGraph: {
    title: "Agentic Opportunity Navigator",
    description:
      "Validate any idea, confirm legality, and get a monetization roadmap powered by live market research.",
  },
  keywords: [
    "AI agent",
    "business idea validation",
    "side hustle",
    "roadmap generator",
    "zero investment business",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
