# How it is built

Both pages are built into plain HTML ahead of time. There is no database, no API and no tracking of our own. One scene of the film loads a clip from YouTube.

- `/` is the home page, light and fast. Two small parts of it run in the browser: the sentence at the top, and the project clips, which load and play only while they are on screen.
- `/story` is the film. It plays by itself, then the end credits hold the about text, the projects and the links.

## The film

Everything is drawn live with three.js, except seven seconds of Rockstar's own Vice City trailer. It is a muted YouTube embed laid over the monitor in the picture. It loads when the film opens and waits for its scene. Where YouTube is blocked, the monitor stays dark.

```mermaid
flowchart LR
  cuts["film/cuts.ts<br/>shots, words, camera"] --> film["film/film.tsx<br/>clock, controls, credits"]
  film --> world["film/world.ts<br/>draws one moment"]
  desk["film/desk.ts"] --> world
  music["public/night.m4a"] --> film
  score["film/score.ts<br/>writes the music"] -. recorded once .-> music
  voice["The voice<br/>cloned and mixed on a laptop"] -. mixed once .-> music
  film -- "Skip, reduced motion, no 3D" --> home["/"]
```

The film has one clock. The picture asks `cuts.ts` what to show at that second. While the sound plays, it leads: the picture catches up or waits, and the sound is never moved, so a slow phone skips pictures instead of breaking words. Pausing, hiding the tab or scrolling to the credits stops the clock. Eight seconds into the last shot, the credits roll by themselves. Scrolling holds them for three seconds; a click, a tap or a key stops them.

Browsers block sound until the first click. The click on "Watch my story" counts, so the film starts at once. Someone who opens `/story` directly gets a Begin button where sound is refused.

Before it starts, the film draws every scene once and times the heaviest one. A slow machine gets a slightly softer picture instead of a jerky one.

## The home page

```mermaid
flowchart LR
  profile["content/profile.ts<br/>sentence, about, links, posts"] --> page["app/page.tsx<br/>the page"]
  projects["content/projects.ts<br/>project cards"] --> page
  profile --> sentence["components/sentence.tsx<br/>runs in the browser"]
  sentence --> page
  layout["app/layout.tsx<br/>font, title, link preview"] --> page
  page --> html["Static HTML"]
```

Colours and the two animations are defined once, in `src/app/globals.css`.

## When the sentence changes

There is no timer. The dark fill on the active button is an 8 second CSS animation, and the end of that animation moves the sentence on.

```mermaid
sequenceDiagram
  participant Fill as Button fill (CSS)
  participant Sentence as sentence.tsx
  participant Visitor
  Fill->>Sentence: 8 seconds are over
  Sentence->>Fill: show the next ending, start again
  Visitor->>Fill: hovers over the text or a button
  Note over Fill: holds until they leave
  Visitor->>Sentence: taps an ending
  Note over Sentence: shows it and stops moving
```

This gives three things without extra code: hovering pauses it, people who ask for reduced motion never see it start, and the fill always matches the time left.

All five texts are in the page from the start, stacked in one place. The page keeps its height when they change, and search engines can read all of them.
