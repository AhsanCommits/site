import type { StaticImageData } from "next/image";
import erpCredit from "../../public/projects/erp-credit.png";
import erpLate from "../../public/projects/erp-late.png";
import erpPhone from "../../public/projects/erp-phone.png";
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

/** A case study, not a card: it is still being built and has no public code or demo. Every name and amount in its pictures is made up. */
export const erp = {
  name: "Distribution ERP",
  pitch: "A distributor sells to many small shops on credit. This keeps track of who owes what, and how late they are.",
  story: [
    "When a shop with an unpaid bill asks for more on credit, the app stops the new bill until an admin allows it and writes down why.",
    "That check runs in the same transaction that saves the bill, and locks the shop’s row first. Two bills at the same moment cannot both pass.",
    "Built with Next.js, TypeScript, PostgreSQL and Drizzle. The data in these pictures is made up.",
  ],
  credit: { src: erpCredit, alt: "A new bill, stopped with a red notice: this shop still owes Rs. 398,068, with its five unpaid bills and a box for the reason to allow it" },
  late: { src: erpLate, alt: "A list of shops with late bills, showing how much each owes, how many days late it is and how it usually pays" },
  phone: { src: erpPhone, alt: "The same list of late shops on a phone" },
};
