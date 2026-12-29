# ahsancommits.com

The personal site of Ahsan Raza, Lead Engineer working on full-stack and AI. It will live at ahsancommits.com (with ahsancommits.vercel.app as a fallback).

This is the brief for the site: it holds the content and the design rules, so whoever builds the site (me, or an AI coding session) starts from the same facts.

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
- **The story, for the film:**
  - My parents hoped for a doctor, so I took biology at school, in 2016 and again in 2018. But I grew up playing Vice City, and a keyboard already felt natural. In 2020 I chose computer science.
  - COVID moved the first semester home. I used the time to learn web development at a bootcamp. PHP was the hardest part, because I came from biology and not from programming. For the rest of the degree I studied by day and taught myself web development at night.
  - I built FiXiFi's website as a freelancer over the December 2024 holidays, the only time I had. They hired me full time in June 2025, without a whiteboard round.
  - The rest of the team was five time zones away, and asleep for the first hours of my day.
- **Stack I use daily:** TypeScript, Next.js, React, Node.js, PostgreSQL, Drizzle, PHP, Tailwind, Docker, GitHub Actions, and the OpenAI and Anthropic APIs.
- **Links:** [GitHub](https://github.com/AhsanCommits) · [LinkedIn](https://www.linkedin.com/in/ahsancommits) · [X](https://x.com/AhsanCommits) · ahsancommits@gmail.com

## Projects to feature

Add each project when it ships, with a one-line pitch, a screenshot or short clip, and demo and repo links. Show only finished or clearly labelled in-progress work.

| Project | Repo | One-line pitch |
|---|---|---|
| Loudship | [loudship](https://github.com/AhsanCommits/loudship) | Turns your shipped GitHub work into LinkedIn post drafts. Free, open source, bring your own AI key. Live at loudship.vercel.app |
| Distribution ERP | No repo link: shown as a case study with screenshots | A small ERP for distribution businesses: invoicing, credit control, stock and route sales |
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

- The home page is a film, "The long night": slow, vast and dark, with its own music. It tells the story above. It is set in a night desert of its own making, and nothing is borrowed from any movie. The wall first appears in June 2025, with the job, and opens in November 2025, the climax. The one clip is Rockstar's own Vice City trailer, embedded from their YouTube channel. The site on the monitor in December 2024 is hellomaintenance.co.uk as it looked in December 2026, shown at Ahsan's decision.
- Everyone can skip it. Skip, reduced motion and a missing 3D chip lead to the simple page.
- The simple page: minimal, light and fast, one accent colour, good typography, subtle hover effects. Inspiration for feel only (leerob.com, brittanychiang.com); don't copy a layout.
- The film must hold a steady picture on a phone. The simple page stays fast, with no 3D.
- Free assets only: open-source icons (Lucide, Simple Icons) and fonts. No paid icon or font files in the repo.
- Page title, description and an Open Graph image so links preview well on LinkedIn and X.

## Content rules

- No phone number, home address or resume PDF on the site.
- No "open to work", "hire me" or job-search wording.
- No client, product or domain names from my day job beyond what "About me" allows, and no internal numbers.
- Only real projects and real numbers from this brief or the project repos.

## Tech

Next.js, TypeScript and Tailwind, deployed on Vercel.
