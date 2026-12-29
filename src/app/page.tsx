import type { Metadata } from "next";
import { Film } from "@/film/film";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return <Film />;
}
