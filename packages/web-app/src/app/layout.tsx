import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { AuthProvider } from "@/lib/auth";
import Nav from "@/components/Nav";
import Background from "@/components/Background";
import OnboardingGate from "@/components/onboarding/OnboardingGate";

export const metadata: Metadata = {
  title: "F Society - Learn to Hack the System - Legally",
  description: "We are F Society. Learn ethical hacking through realistic, legal browser-based simulations of real operating systems.",
  icons: {
    icon: [{ url: "/fsociety/fsociety-mask.png", type: "image/png" }],
    apple: [{ url: "/fsociety/apple-icon-180.png" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <Background />
            <Nav />
            <main style={{ position: "relative", zIndex: 1 }}>{children}</main>
            <OnboardingGate />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
