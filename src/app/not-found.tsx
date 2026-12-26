import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found, Ahsan Raza" };

export default function NotFound() {
  return (
    <main className="px-5 pt-20 pb-16 md:px-10 md:pt-32">
      <h1 className="text-[clamp(2.75rem,9vw,9rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
        Ahsan commits <span className="block text-accent">but not this page</span>
      </h1>
      <p className="mt-8 max-w-[44ch] text-xl leading-snug">There is nothing at this address.</p>
      <Link href="/" className="mt-6 inline-block bg-ink px-6 py-3 font-medium text-white hover:bg-accent">
        Go to the home page
      </Link>
    </main>
  );
}
