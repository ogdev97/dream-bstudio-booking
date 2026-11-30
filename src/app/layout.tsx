import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { APP_NAME } from "@/lib/config";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: "Book a one-hour visit to Dream.B Studio.",
  applicationName: APP_NAME,
  openGraph: {
    title: APP_NAME,
    description: "Pick a day and time to visit Dream.B Studio. Open daily 12:00 to 21:00.",
    siteName: APP_NAME,
    type: "website",
    locale: "en_MY",
  },
};

export const viewport: Viewport = { themeColor: "#e0f0fe" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
