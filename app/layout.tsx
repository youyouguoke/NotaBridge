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
const ogImage = `${siteUrl}/images/logo-new.png`;

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/images/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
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
        <script
          src="https://feedback-hub.youyouguoke.workers.dev/widget.js"
          data-site-id="notabridge"
          defer
        />
        {/* Adsterra popunder — right before </head> per dashboard instructions; native tag so it renders into SSR HTML */}
        <script
          data-cfasync="false"
          src="https://abscloud.org/1/fb638c6169ba9b3c15e0a5ea4a52520b"
        ></script>
      </head>
      <body className="min-h-full flex flex-col pt-16">
        {children}
        {/* Adsterra social bar — right above </body> per dashboard instructions */}
        <script
          data-cfasync="false"
          src="https://bauval.org/14/3aaad35cd0438f9400a5b9f5685abf1b"
        ></script>
      </body>
    </html>
  );
}
