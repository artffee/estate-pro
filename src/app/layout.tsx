import type { Metadata } from "next";
import { Inter, Fraunces, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Estate Pro — AI Real Estate Platform for US Agents",
  description:
    "From uploaded photos to a professional, editorial-grade property portfolio in under 60 seconds. AI vision, copy, PDF, email, social, and a live market news hub — all in one app.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "Estate Pro",
    description:
      "AI-native portfolio generation, market intelligence, and client delivery for US real estate agents.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  const body = (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-ink-900 text-cream-100">{children}</body>
    </html>
  );

  // If Clerk is configured, wrap with provider; otherwise render bare so the
  // landing/preview pages still load without keys.
  if (!clerkKey) return body;

  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#c49a3c",
          colorBackground: "#141210",
          colorInputBackground: "#1c1916",
          colorText: "#f4f0e6",
          colorTextOnPrimaryBackground: "#0d0c0a",
        },
      }}
    >
      {body}
    </ClerkProvider>
  );
}
