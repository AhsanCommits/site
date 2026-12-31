# Trade-offs

| Chosen | Instead of | What it costs |
|---|---|---|
| The film is one click away | Opening the site with it | Fewer people see it. In return, a recruiter in a hurry gets the role and the proof at once, and only those who choose the film load its 3D library and 3.4 MB of sound |
| The film is drawn live | A video file | Harder to build, and it depends on the visitor's machine. It stays sharp on every screen and loads faster than a video would |
| The music is recorded once from code | Playing the code live, or licensed music | It must be recorded again when the cut changes. Writing it live took seconds of work on every visit |
| The game clip is embedded from YouTube's no-cookie address | Copying the footage into the site | YouTube learns that someone watched the film, and Rockstar can take the clip away. The footage is theirs, so it stays with them |
| The voice is an AI clone of Ahsan's own, made on his laptop from his recordings | His recordings as they were, or a stock voice | It is not a real performance, so the credits say so and print every word. The recordings stay off the repo |
| The home page is built around one sentence, "Ahsan commits…" | A grid of project cards | Projects come second. In return, the page looks complete with one project |
| Only finished projects are shown | Listing planned ones | The site looks smaller today, and nothing on it is a promise |
| Short silent videos of the projects | GIFs, or still pictures | They must be recorded again when a project changes. In return they are sharp, under half a megabyte each, and load only when seen |
| Content in typed files | A CMS or Markdown files | Every edit is a commit. A missing field fails the build |
| The sentence moves by itself, with a Pause button | Only changing when tapped | Some movement next to text. It holds while you read, and stops once you choose |
| The font is served from the site | Google Fonts | The font is a dependency to update. The font sends no visitor data to anyone |
| The link preview is a saved picture | Drawing it in code on each build | If the headline changes, someone must replace the picture |
| No automated tests beyond lint, types and build | Browser tests in CI | A broken pause or a layout slip is only caught by looking. The film makes this gap bigger |

## Checked by hand

The home page, on 26 December 2026, on the live site: Lighthouse on mobile gave 100 for accessibility, best practices and SEO. The main text showed in 0.8 seconds on a simulated slow 4G phone, and nothing moved while loading.
