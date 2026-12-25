import type { Metadata } from "next";
import "./globals.css";
import "katex/dist/katex.min.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: {
    default: "Learnescape - অধ্যায়ভিত্তিক ৩ডি এস্কেপ লার্নিং",
    template: "%s | Learnescape",
  },
  description:
    "যেকোনো পাঠ্যবইয়ের অধ্যায়কে পরিণত করুন ৩ডি মাল্টিপ্লেয়ার এস্কেপ গেমে। অ্যাডাপ্টিভ এআই গাইড, গণিত ও রসায়ন যাচাই এবং সহপাঠী চ্যালেঞ্জ।",
  openGraph: {
    title: "Learnescape - ৩ডি মাল্টিপ্লেয়ার এস্কেপ লার্নিং",
    description:
      "ক্লাস ১ থেকে ১২ এর পাঠ্যবই থেকে তৈরি ৩ডি এস্কেপ গেম, বাংলা ভয়েস গাইড এবং খাতা যাচাই।",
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
    <html lang="bn" className="dark font-bangla" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col font-sans bg-background text-foreground selection:bg-primary/25">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
