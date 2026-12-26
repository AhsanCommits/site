"use client";

import { useState } from "react";
import { commitments } from "@/content/profile";

export function Sentence() {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);

  function choose(index: number) {
    setCurrent(index);
    setPlaying(false);
  }

  return (
    <div>
      <h1 className="text-[clamp(2.75rem,12.6vw,13rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
        Ahsan commits{" "}
        <span key={current} className="block whitespace-nowrap text-accent motion-safe:animate-rise">
          {commitments[current].ending}
        </span>
      </h1>
      <div className="group mt-8 grid gap-8 md:mt-10 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-wrap content-start gap-2">
          {commitments.map(({ ending }, i) => (
            <button
              key={ending}
              type="button"
              aria-pressed={i === current}
              onClick={() => choose(i)}
              className={`hold relative min-h-11 cursor-pointer overflow-hidden px-4 text-lg font-medium ${i === current ? "bg-accent text-white" : "bg-tint hover:bg-tint-strong"}`}
            >
              {/* The fill is the clock: when it ends, the next ending shows. Reading (.hold) pauses it; reduced motion never starts it. */}
              {playing && i === current && (
                <span
                  aria-hidden
                  onAnimationEnd={() => setCurrent((i + 1) % commitments.length)}
                  className="absolute inset-0 hidden origin-left bg-accent-strong group-has-[.hold:is(:hover,:focus-visible)]:[animation-play-state:paused] motion-safe:block motion-safe:animate-fill"
                />
              )}
              <span className="relative">{ending}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            className="min-h-11 cursor-pointer px-3 text-lg underline underline-offset-4 hover:no-underline motion-reduce:hidden"
          >
            {playing ? "Pause" : "Play"}
          </button>
        </div>
        {/* Every text shares one cell, so the page below never jumps. */}
        <div aria-live={playing ? "off" : "polite"} className="hold grid max-w-[44ch] text-xl leading-snug">
          {commitments.map(({ ending, text }, i) => (
            <p key={ending} className={`[grid-area:1/1] ${i === current ? "" : "invisible"}`}>
              {text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
