import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Sentence } from "@/components/sentence";
import { about, links, posts } from "@/content/profile";
import { erp, projects } from "@/content/projects";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const heading = "text-[clamp(2.7rem,6vw,6rem)] leading-[0.95] font-bold tracking-[-0.035em] text-balance";
const lead = "text-[clamp(1.25rem,1.8vw,1.7rem)] leading-tight font-medium";
const link = "underline underline-offset-4 hover:no-underline";

export default function Home() {
  return (
    <>
      <header className="flex justify-between gap-5 px-5 pt-3 font-medium md:px-10">
        <span className="py-2">Ahsan Raza</span>
        <nav className="flex gap-5">
          {["Work", "About", "Contact"].map((name) => (
            <a key={name} href={`#${name.toLowerCase()}`} className="py-2 underline-offset-4 hover:underline">
              {name}
            </a>
          ))}
        </nav>
      </header>

      <main>
        <section className="px-5 pt-8 pb-16 md:px-10 md:pt-12 md:pb-20">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
            <p className={`max-w-[40ch] ${lead}`}>
              Lead Engineer, full-stack and AI. I bring AI into live products without breaking them.
            </p>
            {/* Hidden from anyone who asks for less motion, because the film is nothing but motion. */}
            <p className="flex items-center gap-4 font-medium whitespace-nowrap motion-reduce:hidden">
              <Link href="/story" className="bg-ink px-6 py-3 text-white hover:bg-accent">
                Watch my story
              </Link>
              2.5 min with sound
            </p>
          </div>
          <Sentence />
        </section>

        <section id="work" className="bg-tint px-5 py-16 md:px-10 md:py-24">
          <h2 className={heading}>Ahsan commits in public</h2>
          {projects.map((project) => (
            <article key={project.name} className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[2fr_1fr] lg:gap-14">
              <Image src={project.image} alt={project.imageAlt} sizes="(min-width: 1024px) 65vw, 100vw" className="w-full" />
              <div className="self-end">
                <h3 className="text-4xl font-bold tracking-tight">{project.name}</h3>
                <p className="mt-3 max-w-[36ch] text-xl leading-snug">{project.pitch}</p>
                <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-medium">
                  <a href={project.demo} className="bg-ink px-6 py-3 text-white hover:bg-accent">
                    Open {project.name}
                  </a>
                  <a href={project.repo} aria-label={`Read the code of ${project.name}`} className={`py-3 ${link}`}>
                    Read the code
                  </a>
                </p>
              </div>
            </article>
          ))}

          <h2 className={`mt-20 md:mt-32 ${heading}`}>And one still being built</h2>
          <article className="mt-10 md:mt-14">
            <div className="grid gap-8 lg:grid-cols-[2fr_1fr] lg:gap-14">
              <Image {...erp.credit} alt={erp.credit.alt} sizes="(min-width: 1024px) 65vw, 100vw" className="w-full" />
              <div className="self-end">
                <h3 className="text-4xl font-bold tracking-tight">{erp.name}</h3>
                <p className="mt-3 max-w-[36ch] text-xl leading-snug">{erp.pitch}</p>
                {erp.story.map((paragraph) => (
                  <p key={paragraph} className="mt-4 max-w-[48ch]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
            {/* Shares of the width that make both pictures equally tall. */}
            <div className="mt-8 grid gap-8 md:grid-cols-[1fr_0.289fr] lg:mt-14">
              <Image {...erp.late} alt={erp.late.alt} sizes="(min-width: 768px) 75vw, 100vw" className="w-full" />
              <Image {...erp.phone} alt={erp.phone.alt} sizes="(min-width: 768px) 22vw, 260px" className="w-full max-md:max-w-[260px]" />
            </div>
          </article>
        </section>

        {posts.length > 0 && (
          <section className="px-5 pt-16 md:px-10 md:pt-24">
            <h2 className={heading}>Writing</h2>
            <ul className={`mt-8 grid gap-2 ${lead}`}>
              {posts.map((post) => (
                <li key={post.href}>
                  <a href={post.href} className={`inline-block py-1 ${link}`}>
                    {post.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="about" className="grid gap-8 px-5 py-16 md:px-10 md:py-28 lg:grid-cols-2 lg:gap-14">
          <h2 className={heading}>First engineer, then lead</h2>
          <div className="grid max-w-[58ch] gap-5">
            {about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="overflow-hidden bg-accent px-5 pt-16 pb-6 text-white md:px-10 md:pt-24 md:pb-8">
        <h2 className={lead}>One name, everywhere</h2>
        <ul className={`mt-4 flex flex-wrap gap-x-8 ${lead}`}>
          {links.map(({ name, href }) => (
            <li key={name}>
              <a href={href} className={`inline-block min-w-6 py-2 ${link}`}>
                {name}
              </a>
            </li>
          ))}
        </ul>
        <p aria-hidden className="mt-10 -ml-[0.04em] text-[calc((100vw-2.5rem)*0.163)] leading-[0.95] font-extrabold tracking-[-0.045em] whitespace-nowrap md:text-[calc((100vw-5rem)*0.163)]">
          ahsancommits
        </p>
      </footer>
    </>
  );
}
