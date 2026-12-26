import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const bricolage = localFont({
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
});

export const metadata: Metadata = {
  title: "Ahsan Raza, Lead Engineer",
  description: "Lead Engineer, full-stack and AI. I bring AI into live products without breaking them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={bricolage.variable}>
      <body className="bg-white font-sans text-lg text-ink">{children}</body>
    </html>
  );
}
