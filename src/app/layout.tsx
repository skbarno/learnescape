import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: {
    default: "Learnescape - Interactive 3D Learning Platform",
    template: "%s | Learnescape",
  },
  description:
    "3D gamified educational platform pairing rigged character gameplay with NCTB syllabus missions, adaptive AI tutoring, and handwritten proof verification.",
  openGraph: {
    title: "Learnescape - Interactive 3D Learning Platform",
    description:
      "Master textbooks through 3D escape missions, adaptive AI tutoring, and handwritten verification.",
    type: "website",
    siteName: "Learnescape",
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-primary/25">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
