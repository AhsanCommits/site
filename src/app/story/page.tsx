import type { Metadata } from "next";
import { Film } from "@/film/film";

const title = "The long night, a film by Ahsan Raza";
const description = "How I became a Lead Engineer, in two and a half minutes.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/story" },
  openGraph: { title, description, type: "website", siteName: "Ahsan Raza", url: "/story", images: "/opengraph-image.png" },
};

export default function Story() {
  return <Film />;
}
