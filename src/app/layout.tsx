import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SURVEY_TITLE } from "@/lib/survey-schema";

export const metadata: Metadata = {
  title: `${SURVEY_TITLE} | Consumer Survey`,
  description:
    "Academic research survey on consumer preferences, demand, and price sensitivity towards affordable healthy meals in Hyderabad.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Nunito:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#FFF9EF] text-[#292B27] antialiased">
        {children}
      </body>
    </html>
  );
}
