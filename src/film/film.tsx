"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/content/projects";
import { Begin } from "./begin";
import { clip } from "./clip";
import { Credits } from "./credits";
import { edit } from "./cuts";
import { music, type Music } from "./music";

/** The film plays by itself, in step with its music. Skip, reduced motion and a missing 3D chip all lead to the home page. */
export function Film() {
  const frame = useRef<HTMLDivElement>(null);
  const credits = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const monitor = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const year = useRef<HTMLParagraphElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const held = useRef(true);
  const roll = useRef<"ready" | "rolling" | "done">("ready");
  const track = useRef<Music | null>(null);
  const [sound, setSound] = useState<"off" | "on" | "muted">("on");
  const [state, setState] = useState<"loading" | "waiting" | "playing" | "paused" | "over">("loading");
  const router = useRouter();

  useEffect(() => {
    let gone = false;
    let stop: (() => void) | undefined;
    let game: ReturnType<typeof clip> | undefined;
    let rest = 0;
    (async () => {
      try {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) throw new Error("still");
        const { play } = await import("./world");
        await document.fonts.ready;
        if (gone) return;
        const cut = edit(innerWidth < 700 && innerHeight > innerWidth);
        game = clip(monitor.current!, cut.clip);
        let last = performance.now();
        let over = false;
        let y = 0;
        let before = last;
        let now = cut.at(0);
        stop = play(
          canvas.current!,
          projects[0].image.src,
          () => {
            const time = performance.now();
            const rolled = Math.min(1, Math.max(0, 1 - credits.current!.getBoundingClientRect().top / canvas.current!.clientHeight));
            // The film waits while it is paused, in a hidden tab or scrolled away.
            const running = !held.current && rolled < 0.5;
            const passed = Math.min(0.1, (time - last) / 1000);
            last = time;
            clock.current = track.current?.follow(clock.current, passed, running) ?? (running ? clock.current + passed : clock.current);
            now = cut.at(clock.current);
            game?.follow(clock.current, running, rolled);
            return { ...now, credits: rolled, paused: held.current && rolled === 0 };
          },
          (_, rolling) => {
            line.current!.textContent = now.line ?? "";
            line.current!.style.opacity = String(now.shown * (1 - rolling));
            year.current!.textContent = now.year ?? "";
            year.current!.style.opacity = line.current!.style.opacity;
            const since = clock.current - cut.length;
            name.current!.style.opacity = String(Math.min(1, Math.max(0, since - 2.4)) * Math.max(0, 1 - rolling * 3));
            name.current!.inert = since < 2.6 || rolling > 0.3;
            frame.current!.style.opacity = String(Math.max(0, 1 - rolling * 3));
            frame.current!.inert = rolling > 0.3;
            if (since > 2.4 !== over) {
              over = !over;
              setState(over ? "over" : "playing");
            }
            // The credits roll by themselves, from wherever the page is.
            const time = performance.now();
            const gap = Math.min(0.1, (time - before) / 1000);
            before = time;
            if (roll.current === "ready" && since > 8 && !held.current) roll.current = "rolling";
            if (roll.current === "rolling" && time > rest) {
              // Counted in fractions, because a frame moves the page by less than a pixel.
              if (Math.abs(scrollY - y) > 2) y = scrollY;
              y += gap * innerHeight * 0.075;
              scrollTo({ top: y, behavior: "instant" });
              if (y >= document.documentElement.scrollHeight - innerHeight) roll.current = "done";
            }
          },
        );
        track.current = music();
        // Straight in where the browser allows sound, or behind one click where it does not.
        const refused = await track.current.start().catch((e: Error) => e);
        if (gone) return;
        if (refused?.name === "NotAllowedError") return setState("waiting");
        if (refused) setSound("off");
        held.current = false;
        setState("playing");
      } catch {
        // No motion wanted, or no 3D here: the home page says it all.
        if (!gone) router.replace("/");
      }
    })();
    // Scrolling holds the credits for a moment. A click, a tap or a key stops them.
    const wait = () => void (rest = performance.now() + 3000);
    const halt = () => {
      if (roll.current === "rolling") roll.current = "done";
    };
    const scrolls = ["wheel", "touchstart", "touchmove"];
    const stops = ["click", "keydown"];
    scrolls.forEach((name) => addEventListener(name, wait, { passive: true }));
    // Heard first, so that "Watch again" can still set them ready.
    stops.forEach((name) => addEventListener(name, halt, true));
    return () => {
      scrolls.forEach((name) => removeEventListener(name, wait));
      stops.forEach((name) => removeEventListener(name, halt, true));
      gone = true;
      stop?.();
      game?.close();
      track.current?.close();
      track.current = null;
    };
  }, [router]);

  function toggle() {
    held.current = !held.current;
    setState(held.current ? "paused" : "playing");
  }
  function begin() {
    // If the music cannot load, the picture goes on without it.
    again();
    track.current?.start().catch(() => setSound("off"));
    setState("playing");
  }
  function mute() {
    track.current?.mute(sound === "on");
    setSound(sound === "on" ? "muted" : "on");
  }
  function again() {
    track.current?.restart();
    clock.current = 0;
    held.current = false;
    roll.current = "ready";
  }

  const button = "min-h-11 cursor-pointer underline underline-offset-4 hover:no-underline";
  return (
    <main className="relative bg-[#040506] text-[#f1f2f2]">
      <noscript>
        <Link href="/" className="block px-5 py-4 underline">This film needs JavaScript. Open the home page instead.</Link>
      </noscript>
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${state === "loading" ? "opacity-0" : ""}`} />
        {/* The wide cinema frame. The controls live in its bars. */}
        <div ref={frame} className="absolute inset-0 flex flex-col justify-between font-medium [--bar:max(3.75rem,calc((100svh-100vw/2.39)/2))] max-md:[--bar:4.5rem]">
          {state === "waiting" && <Begin onBegin={begin} />}
          <header className="relative z-10 flex h-(--bar) items-center justify-between bg-black px-5 md:px-10">
            <span>Ahsan Raza</span>
            <div className="flex gap-5">
              {sound !== "off" && state !== "loading" && state !== "waiting" && <button type="button" onClick={mute} className={button}>{sound === "on" ? "Mute" : "Unmute"}</button>}
              {(state === "playing" || state === "paused") && <button type="button" onClick={toggle} className={button}>{state === "paused" ? "Play" : "Pause"}</button>}
              {state === "over" && <button type="button" onClick={again} className={button}>Watch again</button>}
              <Link href="/" className={`${button} flex items-center`}>Skip</Link>
            </div>
          </header>
          <p ref={year} className="absolute top-[calc(var(--bar)+1rem)] right-5 text-[clamp(1.2rem,2.1vw,2.2rem)] font-medium tabular-nums [text-shadow:0_0_14px_rgb(0_0_0/.9),0_0_4px_rgb(0_0_0/.8)] md:right-10" />
          <p ref={line} className="mt-auto text-[clamp(1.3rem,2.1vw,2.2rem)] font-medium px-5 pb-8 [@media(max-height:500px)]:pb-1! text-center leading-tight text-balance [text-shadow:0_0_28px_rgb(0_0_0/.9),0_0_10px_rgb(0_0_0/.9),0_0_4px_rgb(0_0_0/.8)] md:pb-10" />
          <div className="h-(--bar) bg-black" />
        </div>
        <div ref={name} style={{ opacity: 0 }} className="absolute inset-x-5 bottom-[calc(max(3.75rem,(100svh-100vw/2.39)/2)+2rem)] text-center">
          <h1 className="mb-3 text-[clamp(2.8rem,6vw,6.5rem)] leading-none font-bold tracking-[-0.035em]">Ahsan commits.</h1>
          <p className="text-[clamp(1.1rem,1.9vw,1.9rem)] font-medium">Lead Engineer, full-stack and AI</p>
          <p className="mt-3 text-lg">Scroll for the credits</p>
        </div>
      </div>
      {/* Outside the frame above, whose edge would crop it in Chrome's phone preview. */}
      <div ref={monitor} className="pointer-events-none absolute left-1/2 -translate-1/2 bg-black opacity-0 transition-opacity duration-500" />
      <div aria-hidden className="h-[10svh]" />
      <Credits ref={credits} />
      {/* After the credits: one more scene. */}
      <section aria-label="After the credits" className="relative z-10 flex min-h-svh flex-col items-center justify-center gap-10 bg-black px-5">
        <p className="font-mono text-[clamp(1.1rem,2.6vw,2.4rem)]">
          <span className="text-[#ff6a2b]">$ </span>git checkout -b next
          <span aria-hidden className="ml-[0.15em] inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-current motion-safe:animate-[blink_1.1s_steps(1)_infinite]" />
        </p>
        <Link href="/" className={`${button} flex items-center text-xl font-medium`}>Back to the home page</Link>
      </section>
    </main>
  );
}
