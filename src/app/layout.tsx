import type { Metadata, Viewport } from "next";
import { Anton, Barlow } from "next/font/google";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const barlow = Barlow({ weight: ["400", "500", "600", "700", "800"], subsets: ["latin"], variable: "--font-barlow" });

export const metadata: Metadata = {
  title: { default: "KUSH GO | Drinks delivery in Juba", template: "%s | KUSH GO" },
  description: "Juba's alcohol delivery service. Whisky, vodka, gin, beer, wine and soft drinks delivered to your door. Order on WhatsApp.",
};

export const viewport: Viewport = { themeColor: "#f5f0ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${barlow.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
