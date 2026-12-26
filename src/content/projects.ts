import type { StaticImageData } from "next/image";
import loudship from "../../public/projects/loudship.jpg";

type Project = {
  name: string;
  pitch: string;
  image: StaticImageData;
  imageAlt: string;
  demo: string;
  repo: string;
};

/** Finished, public projects only, newest first. To add one, add an entry and its picture in public/projects. */
export const projects: Project[] = [
  {
    name: "Loudship",
    pitch: "Turns your shipped GitHub work into LinkedIn post drafts. Free, open source, and you bring your own AI key.",
    image: loudship,
    imageAlt: "Loudship’s home page, with a merged pull request turned into a post draft",
    demo: "https://loudship.vercel.app",
    repo: "https://github.com/AhsanCommits/loudship",
  },
];
