export type Music = ReturnType<typeof music>;

/** Plays the recorded score. While it plays it leads and the picture follows, because an eye forgives a skipped frame and an ear does not forgive a broken word. */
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
    /** Takes the film's second and gives back the one to show. The sound only moves when it starts again after a pause. */
    follow(clock: number, passed: number, running: boolean) {
      const next = running ? clock + passed : clock;
      if (!live) return next;
      if (!running || audio.ended || next >= audio.duration) {
        audio.pause();
        return next;
      }
      if (audio.paused) {
        if (Math.abs(audio.currentTime - clock) > 0.15) audio.currentTime = clock;
        audio.play().catch(() => {});
        return next;
      }
      const ahead = audio.currentTime - next;
      // The picture skips forward after a slow moment, and waits while more sound is on its way.
      if (ahead > 0.3) return audio.currentTime;
      if (ahead < -0.3) return clock;
      return next + ahead * 0.05;
    },
    restart() {
      audio.pause();
      audio.currentTime = 0;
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
