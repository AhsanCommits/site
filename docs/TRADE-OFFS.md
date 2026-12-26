# Trade-offs

| Chosen | Instead of | What it costs |
|---|---|---|
| The page is built around one sentence, "Ahsan commits…" | A grid of project cards | Projects come second. In return, the page looks complete with one project |
| Only finished projects are shown | Listing planned ones | The site looks smaller today, and nothing on it is a promise |
| Content in typed files | A CMS or Markdown files | Every edit is a commit. A missing field fails the build |
| The sentence moves by itself, with a Pause button | Only changing when tapped | Some movement next to text. It holds while you read, and stops once you choose |
| The font is served from the site | Google Fonts | The font is a dependency to update. No visitor data goes to a third party |
| The link preview is a saved picture | Drawing it in code on each build | If the headline changes, someone must replace the picture |
| No automated tests beyond lint, types and build | Browser tests in CI | A broken pause or a layout slip is only caught by looking. Worth changing if the page gains more moving parts |

## Checked by hand

On 26 December 2026, on a production build running locally: Lighthouse accessibility 100 and best practices 100 on mobile. The main text showed in 0.7 seconds on a simulated slow 4G phone, and nothing moved while loading.
