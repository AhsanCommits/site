import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const bricolage = localFont({
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
});

const title = "Ahsan Raza, Lead Engineer";
const description = "Lead Engineer, full-stack and AI. I bring AI into live products without breaking them.";

// Vercel sets this to the site's main address, so previews keep working when the domain changes.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: host ? new URL(`https://${host}`) : undefined,
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "Ahsan Raza", url: "/" },
  twitter: { card: "summary_large_image", creator: "@AhsanCommits" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={bricolage.variable}>
      <body className="bg-white font-sans text-lg text-ink">{children}</body>
    </html>
  );
}
