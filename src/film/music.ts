export type Music = ReturnType<typeof music>;

/** Plays the recorded score in step with the film's own clock, through pauses, restarts and slow frames. */
export function music() {
  const audio = new Audio("/night.m4a");
  let live = false;
  // A hidden tab stops the picture, so stop the music with it.
  const hide = () => document.hidden && audio.pause();
  document.addEventListener("visibilitychange", hide);
  return {
    /** Fails with "NotAllowedError" where the browser wants a click first. */
    async start() {
      await audio.play();
      live = true;
    },
    /** The picture waits while more music is on its way. */
    ready: () => !live || audio.readyState > 2,
    follow(clock: number, running: boolean) {
      if (!live) return;
      if (!running || clock >= audio.duration) return audio.pause();
      if (!audio.seeking && Math.abs(audio.currentTime - clock) > 0.15) audio.currentTime = clock;
      if (audio.paused) audio.play().catch(() => {});
    },
    mute(quiet: boolean) {
      audio.muted = quiet;
    },
    close() {
      document.removeEventListener("visibilitychange", hide);
      audio.pause();
    },
  };
}
