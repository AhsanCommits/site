import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ahsan Raza, Lead Engineer",
  description: "Lead Engineer, full-stack and AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
