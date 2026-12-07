import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import { GoogleAnalytics } from "@next/third-parties/google";

import JsonLd from "@/components/JsonLd";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  "https://riga-dance-academy-rust.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RIGA Dance Troupe and Academy | Battaramulla, Sri Lanka",
    template: "%s | RIGA Dance Troupe and Academy",
  },
  description:
    "RIGA Dance Troupe and Academy in Battaramulla, Sri Lanka. Book our elite performance troupe for weddings, corporate events, concerts & music videos, or explore upcoming dance programs.",
  keywords: [
    "RIGA Dance Troupe and Academy",
    "RIGA Dance Troupe",
    "RIGA Dance Academy",
    "Dance Troupe Sri Lanka",
    "Dance Academy Sri Lanka",
    "Dance Studio Battaramulla",
    "Wedding Dance Choreography Sri Lanka",
    "Traditional Kandyan Fusion",
    "Hip Hop Dance Sri Lanka",
    "Contemporary Dance Sri Lanka",
    "RIGA Crew",
  ],
  authors: [{ name: "RIGA Dance Troupe and Academy", url: "https://rigadance.com" }],
  creator: "RIGA Dance Troupe and Academy",
  publisher: "RIGA Dance Troupe and Academy",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "RIGA Dance Troupe and Academy | Battaramulla, Sri Lanka",
    description:
      "Premier Sri Lankan dance troupe and training studio in Battaramulla. Live stage performances, custom choreography, costume rentals, and dance education.",
    url: "/",
    siteName: "RIGA Dance Troupe and Academy",
    images: [
      {
        url: "/images/riga-transparent.png",
        width: 1200,
        height: 630,
        alt: "RIGA Dance Troupe and Academy - Battaramulla, Sri Lanka",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RIGA Dance Troupe and Academy | Battaramulla, Sri Lanka",
    description:
      "Premier Sri Lankan dance troupe and training studio in Battaramulla. Live stage performances, custom choreography, and dance education.",
    images: ["/images/riga-transparent.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "ok0KXaoVMXOIndsGqUlKCvCjyRhqfjj3k9PPvyemDv4",
  },
  icons: {
    icon: [
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased bg-academy-black text-academy-white selection:bg-academy-gold selection:text-black min-h-screen flex flex-col`}>
        <ScrollProgress />
        <JsonLd />
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}

