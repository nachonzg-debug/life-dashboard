import type { Metadata, Viewport } from "next";
import { Cinzel, Inter } from "next/font/google";
import { BottomNav } from "@/components/BottomNav";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { PalmSilhouette } from "@/components/PalmSilhouette";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["500", "700", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vice Life",
  description: "Your personal life dashboard — calendar, school, CFA prep, kitchen.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Vice Life",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col overflow-x-hidden">
        <PalmSilhouette className="palm-watermark -bottom-4 -left-6 h-56 w-44 text-[var(--color-gold)]" />
        <PalmSilhouette className="palm-watermark -top-10 -right-10 h-64 w-48 scale-x-[-1] text-[var(--color-cyan)]" />
        <RegisterServiceWorker />
        <main className="relative z-10 flex-1 pb-24">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
