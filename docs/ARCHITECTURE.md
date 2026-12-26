# How it is built

The whole site is built into plain HTML ahead of time. There is no database, no API and no tracking. One small part runs in the browser: the sentence at the top.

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
