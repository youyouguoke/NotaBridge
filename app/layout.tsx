import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { WebSiteJsonLd, OrganizationJsonLd } from "./JsonLd";
import Analytics from "./Analytics";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const siteUrl = "https://notabridge.app";
const siteTitle = "NotaBridge - The easiest bridge between numbered notation and staff notation";
const siteDescription = "Convert numbered notation into sheet music and learn how both systems represent the same melody.";
const ogImage = `${siteUrl}/images/logo.svg`;

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  metadataBase: new URL(siteUrl),
  icons: {
      // Only references to files that actually exist in public/ — the removed
      // favicon.ico / icon-*.png / apple-touch-icon.png entries 404'd on every
      // page (/, /convert, /bpm-finder and their zh variants).
      icon: [
        { url: "/images/logo.svg", type: "image/svg+xml" },
        { url: "/images/logo.jpg", type: "image/jpeg" },
      ],
    },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "NotaBridge",
    images: [
      {
        url: ogImage,
        width: 512,
        height: 512,
        alt: "NotaBridge logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      "en": `${siteUrl}`,
      "zh-CN": `${siteUrl}/zh`,
      "x-default": siteUrl,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <WebSiteJsonLd
          name="NotaBridge"
          url={siteUrl}
          description={siteDescription}
          inLanguage={["en", "zh-CN"]}
        />
        <OrganizationJsonLd
          name="NotaBridge"
          url={siteUrl}
          logo={ogImage}
        />
        <Analytics />
      </head>
      <body className="min-h-full flex flex-col pt-16">
        {children}
        {/* Removed: the Adsterra social-bar script (bauval.org) no longer
            resolves reliably and surfaced as 403/500 console errors on /,
            /convert and /bpm-finder. */}
      </body>
    </html>
  );
}
