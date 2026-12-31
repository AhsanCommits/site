# ahsancommits.com

[![CI](https://github.com/AhsanCommits/site/actions/workflows/ci.yml/badge.svg)](https://github.com/AhsanCommits/site/actions/workflows/ci.yml)

The personal site of Ahsan Raza, Lead Engineer working on full-stack and AI. A light home page, and a short film of my story drawn live in the browser at `/story`. Built with Next.js, TypeScript, Tailwind and three.js.

**Live at [ahsancommits.vercel.app](https://ahsancommits.vercel.app).** Every merge to `main` goes live.

## Start here

1. [The brief](docs/brief.md): who the site is for, the facts it may use, and the design and content rules
2. [How it is built](docs/ARCHITECTURE.md): the parts, and how the film keeps time with its music
3. [Trade-offs](docs/TRADE-OFFS.md): what was chosen and what it cost

## Run it

You need Node.js 22 or newer.

```bash
git clone https://github.com/AhsanCommits/site.git
cd site
npm install
npm run dev
```

Then open http://localhost:3106.

`npm run lint`, `npm run typecheck` and `npm run build` are the checks that run on every pull request.

## Change the content

| To change | Edit |
|---|---|
| The film's words and shots | `src/film/cuts.ts`. If the lengths change, record the music again (see `src/film/score.ts`) and mix the voice back in. Its words are in `src/film/spoken.ts` |
| A project card | Add an entry to `src/content/projects.ts` and its picture and clip to `public/projects` |
| The sentence, the about text or the links | `src/content/profile.ts` |
| Writing | Add a post to `posts` in `src/content/profile.ts`. The section shows once there is one |
| The link preview picture | Replace `src/app/opengraph-image.png` (1200 by 630) and its `.alt.txt` |

New facts go into [the brief](docs/brief.md) first.

## License

The code is under the [MIT license](LICENSE). The font is [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), under the SIL Open Font License.
