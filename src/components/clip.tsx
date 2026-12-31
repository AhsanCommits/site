"use client";

import { useEffect, useRef, useState } from "react";

/** A silent, looping clip of a project at work. It loads and plays only while it is on screen, and waits for a click where less motion is asked for. */
export function Clip({ src, poster, width, height, name, label }: { src: string; poster: string; width: number; height: number; name: string; label: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);

  // A browser may refuse to start it, as an iPhone in low power mode does. The button then says Play.
  const play = () => video.current?.play().catch(() => {});

  useEffect(() => {
    held.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.current?.pause();
        else if (!held.current) play();
      },
      { threshold: 0.4 },
    );
    seen.observe(video.current!);
    return () => seen.disconnect();
  }, []);

  function toggle() {
    held.current = playing;
    if (playing) video.current?.pause();
    else play();
  }

  return (
    <div>
      <video ref={video} src={src} poster={poster} width={width} height={height} aria-label={label} muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="h-auto w-full" />
      <button type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} the ${name} clip`} className="mt-1 min-h-11 cursor-pointer text-lg underline underline-offset-4 hover:no-underline">
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
