import Image from "next/image";
import type { Ref } from "react";
import { about, links } from "@/content/profile";
import { projects } from "@/content/projects";
import ahsan from "./ahsan.png";
import { spoken } from "./spoken";

const link = "underline underline-offset-4 hover:no-underline";

/** The end credits. They roll over the last picture. */
export function Credits({ ref }: { ref: Ref<HTMLElement> }) {
  return (
    <section ref={ref} aria-label="Credits" className="relative z-10 px-5 pt-[30svh] pb-6 md:px-10">
      <div className="grid gap-x-14 gap-y-16 md:grid-cols-[1fr_2fr] md:gap-y-24">
        <h2 className="text-3xl font-bold tracking-tight">Ahsan Raza</h2>
        <div className="grid max-w-[60ch] gap-5 text-lg leading-relaxed">
          <Image src={ahsan} alt="Ahsan Raza, smiling, in a navy jacket and a light blue shirt" sizes="230px" className="mb-4 w-[230px]" />
          {about.slice(0, 3).map((text) => <p key={text}>{text}</p>)}
        </div>
        <h2 className="text-3xl font-bold tracking-tight">Tools</h2>
        <p className="max-w-[60ch] text-lg leading-relaxed">{about[3]}</p>
        <h2 className="text-3xl font-bold tracking-tight">In public</h2>
        <div className="max-w-[60ch] text-lg leading-relaxed">
          {projects.map((p) => (
            <p key={p.name}>
              <a href={p.demo} className={`font-bold ${link}`}>{p.name}</a>. {p.pitch} <a href={p.repo} className={link}>Read the code</a>
            </p>
          ))}
        </div>
        <h2 className="text-3xl font-bold tracking-tight">Voice</h2>
        <div className="max-w-[60ch] text-lg leading-relaxed">
          <p>Mine, cloned with AI on my own laptop.</p>
          <details className="mt-2">
            <summary className={`cursor-pointer py-2 ${link}`}>Read what it says</summary>
            <div className="mt-3 grid gap-3">{spoken.map((s) => <p key={s}>{s}</p>)}</div>
          </details>
        </div>
        <h2 className="text-3xl font-bold tracking-tight">Find me</h2>
        <ul className="flex flex-wrap gap-x-8 text-2xl font-medium">
          {links.map((l) => <li key={l.name}><a href={l.href} className={`inline-block py-2 ${link}`}>{l.name}</a></li>)}
        </ul>
      </div>
      <p aria-hidden className="mt-[18svh] -ml-[0.04em] text-[calc((100vw-2.5rem)*0.163)] leading-[0.95] font-extrabold tracking-[-0.045em] whitespace-nowrap md:text-[calc((100vw-5rem)*0.163)]">ahsancommits</p>
    </section>
  );
}
