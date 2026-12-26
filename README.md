# ahsancommits.com

The personal site of Ahsan Raza, Lead Engineer working on full-stack and AI. It will live at ahsancommits.com (with ahsancommits.vercel.app as a fallback).

**Status:** not built yet. This README is the brief: it holds the content and the design rules, so whoever builds the site (me, or an AI coding session) starts from the same facts.

## About me (source of truth for the site's copy)

Use only the facts below. Don't add numbers, employers, clients or claims that aren't written here.

- **Now:** Lead Engineer (Head of MVP) at [FiXiFi.Ai](https://fixifi.ai), an AI-powered property maintenance company for the UK rental sector. Remote from Lahore, Pakistan, since June 2025.
- **How I got there:** I joined in June 2025 as the first and only engineer, covering front end, back end, design and DevOps. I was promoted to Lead Engineer in November 2025 as the team grew, and I now lead three engineers in Lahore.
- **What I'm known for:** bringing AI into live products without breaking them. AI features start behind a flag that's off by default; the model only proposes, plain code validates, and the non-AI path keeps working if the AI fails.
- **Work highlights:**
  - 1,300+ merged pull requests across 10+ repositories since 2025, and 250+ reviews of my team's pull requests.
  - A one-click rollback page that took rollbacks from about 30 minutes by hand to about a minute.
  - Migrated an AI assistant from OpenAI's Assistants API to the Responses API, with a regression suite that proved the port before it shipped.
  - Lead and build a property-certification product on Next.js, React, TypeScript and PostgreSQL, with row-level security keeping each agency's data apart. Describe it only in these generic words: no product, client or domain names.
  - The bridge between a legacy PHP platform and a new AI-first platform team: written specs, edge-case walkthroughs and design reviews.
- **Before:** Associate Software Engineer at Coding Cops (2024-2025: JavaScript, Next.js, Ruby on Rails and Vue, then React, Python and AWS Lambda microservices). Freelance web work during my degree, after a web-development bootcamp and internship at Tech Step (2020).
- **Education:** B.S. Computer Science, COMSATS University Islamabad (2020-2024).
- **Stack I use daily:** TypeScript, Next.js, React, Node.js, PostgreSQL, Drizzle, PHP, Tailwind, Docker, GitHub Actions, and the OpenAI and Anthropic APIs.
- **Links:** [GitHub](https://github.com/AhsanCommits) · [LinkedIn](https://www.linkedin.com/in/ahsancommits) · [X](https://x.com/AhsanCommits) · ahsancommits@gmail.com

## Projects to feature

Add each project when it ships, with a one-line pitch, a screenshot or short clip, and demo and repo links. Show only finished or clearly labelled in-progress work.

| Project | Repo | One-line pitch |
|---|---|---|
| Loudship | [loudship](https://github.com/AhsanCommits/loudship) | Turns your shipped GitHub work into LinkedIn post drafts. Free, open source, bring your own AI key. Live at loudship.vercel.app |
| Distribution ERP | distribution-erp (private until ready) | A small ERP for distribution businesses: invoicing, credit control, stock and route sales |
| LLM Eval Harness | [llm-eval-harness](https://github.com/AhsanCommits/llm-eval-harness) | A noise-aware CI gate for LLM apps, with a RAG pipeline as the worked example |
| PG Job Queue | [pg-job-queue](https://github.com/AhsanCommits/pg-job-queue) | Background jobs on plain Postgres, chaos-tested and benchmarked |
| Collab Editor | [collab-editor](https://github.com/AhsanCommits/collab-editor) | A real-time, offline-first collaborative editor with measured sync latency |

## Site structure

1. **Hero:** name, "Lead Engineer, full-stack and AI", and one line on bringing AI into live products safely.
2. **Selected work:** the project cards above, plus the FiXiFi role described as in "About me".
3. **Writing:** links to my build-in-public posts on LinkedIn and X.
4. **About:** a short version of the story above.
5. **Contact:** GitHub, LinkedIn, X and email.

## Design rules

- Original design: minimal, light and fast, one accent colour, good typography, subtle hover effects. Inspiration for feel only (leerob.com, brittanychiang.com); don't copy a layout.
- Fast on a phone; no 3D scenes or heavy animation.
- Free assets only: open-source icons (Lucide, Simple Icons) and fonts. No paid icon or font files in the repo.
- Page title, description and an Open Graph image so links preview well on LinkedIn and X.

## Content rules

- No phone number, home address or resume PDF on the site.
- No "open to work", "hire me" or job-search wording.
- No client, product or domain names from my day job beyond what "About me" allows, and no internal numbers.
- Only real projects and real numbers from this README or the project repos.

## Tech

Next.js, TypeScript and Tailwind, deployed on Vercel.
