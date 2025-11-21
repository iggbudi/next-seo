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

const siteTitle = "AI SEO Analyzer Gratis | Analisis SEO Otomatis Berbasis OpenAI";
const siteDescription =
  "Analisis SEO gratis berbasis kecerdasan buatan yang menilai struktur konten, kata kunci, dan kesehatan teknis website Anda dalam hitungan detik.";

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s | AI SEO Analyzer Gratis",
  },
  description: siteDescription,
  keywords: [
    "AI SEO Analyzer",
    "analisis SEO gratis",
    "SEO tools Indonesia",
    "audit SEO otomatis",
    "OpenAI SEO",
    "analisis on-page",
    "optimasi website",
  ],
  applicationName: "AI SEO Analyzer",
  authors: [{ name: "AI SEO Analyzer" }],
  category: "technology",
  creator: "AI SEO Analyzer",
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "https://next-seo.vercel.app",
    siteName: "AI SEO Analyzer",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
