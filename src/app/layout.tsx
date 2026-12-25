import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "PlaceMe — Your AI Career Assistant",
  description: "Build your portfolio, generate tailored resumes, and land your dream job with AI-powered tools.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "PlaceMe — Your AI Career Assistant",
    description: "Four AI-powered tools in one platform: portfolio builder, resume generator, application tracker, and cold email drafter.",
    type: "website",
    siteName: "PlaceMe",
  },
  twitter: {
    card: "summary_large_image",
    title: "PlaceMe — Your AI Career Assistant",
    description: "Build your portfolio, generate tailored resumes, and land your dream job with AI.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
