import type { StaticImageData } from "next/image";
import erpLate from "../../public/projects/erp-late.png";
import erpPhone from "../../public/projects/erp-phone.png";
import loudship from "../../public/projects/loudship.jpg";

type Project = {
  name: string;
  pitch: string;
  /** Shown on the wall in the film. */
  image: StaticImageData;
  clip: { src: string; poster: string; width: number; height: number; label: string };
  demo: string;
  repo: string;
};

/** Finished, public projects only, newest first. To add one, add an entry, and its picture and clip in public/projects. */
export const projects: Project[] = [
  {
    name: "Loudship",
    pitch: "Turns your shipped GitHub work into LinkedIn post drafts. Free, open source, and you bring your own AI key.",
    image: loudship,
    clip: {
      src: "/projects/loudship.mp4",
      poster: "/projects/loudship.webp",
      width: 1440,
      height: 900,
      label: "The sample on Loudship’s page: a release is picked, its post draft appears, the tone changes to story-led, and the draft is copied",
    },
    demo: "https://loudship.vercel.app",
    repo: "https://github.com/AhsanCommits/loudship",
  },
];

/** A case study without links. Every name and amount shown is made up. */
export const erp = {
  name: "Distribution ERP",
  pitch: "A distributor sells to many small shops on credit. This keeps track of who owes what, and how late they are.",
  story: [
    "When a shop with an unpaid bill asks for more on credit, the app stops the new bill until an admin allows it and writes down why.",
    "That check runs in the same transaction that saves the bill, and locks the shop’s row first. Two bills at the same moment cannot both pass.",
    "Built with Next.js, TypeScript, PostgreSQL and Drizzle. All the data shown here is made up.",
  ],
  clip: {
    src: "/projects/erp.mp4",
    poster: "/projects/erp.webp",
    width: 1140,
    height: 900,
    label: "The ERP at work: a new bill is stopped by a red notice of what the shop still owes, a reason is typed, and the bill is allowed with that reason saved",
  },
  late: { src: erpLate, alt: "A list of shops with late bills, showing how much each owes, how many days late it is and how it usually pays" },
  phone: { src: erpPhone, alt: "The same list of late shops on a phone" },
};
