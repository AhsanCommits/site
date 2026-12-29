const HOST = "https://www.youtube-nocookie.com";
/** Rockstar's own Vice City trailer. Our scene shows about seconds 17 to 24: the airport, the drive, the title and the sunset. */
const VIDEO = "f_VBXRZuHTc";
const FROM = 12;

/** Plays a muted YouTube clip on the monitor in the picture. Until it really plays, the drawn game stays in view. */
export function clip(holder: HTMLElement, { start, end, view }: { start: number; end: number; view: number[] }) {
  let frame: HTMLIFrameElement | null = null;
  let playing = false;
  let ran = true;
  const tell = (func: string) => frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), HOST);
  const hear = (e: MessageEvent) => {
    if (e.origin !== HOST || e.source !== frame?.contentWindow) return;
    try {
      const state = JSON.parse(e.data).info?.playerState;
      if (state !== undefined) playing = state === 1 || (playing && state !== 0);
    } catch {}
  };
  addEventListener("message", hear);
  function drop() {
    frame?.remove();
    frame = null;
    playing = false;
    ran = true;
  }
  return {
    follow(second: number, running: boolean) {
      // Started a little early, so YouTube's own title and buttons have faded by the time it is seen.
      if (second < start - 6.5 || second >= end) return frame && drop();
      if (!frame) {
        frame = document.createElement("iframe");
        frame.src = `${HOST}/embed/${VIDEO}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&start=${FROM}&enablejsapi=1&origin=${location.origin}`;
        frame.allow = "autoplay; encrypted-media";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.title = "Grand Theft Auto: Vice City, Anniversary Trailer, by Rockstar Games";
        frame.className = "h-full w-full";
        const mine = frame;
        frame.onload = () => mine.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), HOST);
        holder.append(frame);
      }
      if (running !== ran) tell((ran = running) ? "playVideo" : "pauseVideo");
      // The camera faces the monitor straight on, so the clip only needs its size and height on the page.
      const screen = holder.parentElement!.clientHeight;
      const metre = screen / (2 * (view[2] - 86) * Math.tan((view[6] * Math.PI) / 360));
      const height = (1.2 * metre * 9) / 16;
      holder.style.width = `${1.2 * metre}px`;
      holder.style.height = `${height}px`;
      holder.style.top = `${screen / 2 - (1.25 - view[1]) * metre}px`;
      // YouTube asks for at least 200 pixels each way.
      holder.style.opacity = second >= start && playing && height >= 200 ? "1" : "0";
    },
    close() {
      removeEventListener("message", hear);
      drop();
    },
  };
}
