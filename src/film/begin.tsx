import { useEffect } from "react";

/** Browsers refuse sound until the first click, so that click is the way in. It covers the whole picture. */
export function Begin({ onBegin }: { onBegin: () => void }) {
  // Nothing scrolls past unheard.
  useEffect(() => {
    const page = document.documentElement;
    page.style.overflow = "hidden";
    return () => void (page.style.overflow = "");
  }, []);
  return (
    <button type="button" autoFocus onClick={onBegin} className="group absolute inset-0 z-[5] grid cursor-pointer place-items-center bg-black/45 outline-none">
      <span className="bg-[#f6f1ef] px-9 py-4 text-2xl font-bold text-[#0b090a] outline-offset-4 outline-[#f6f1ef] group-hover:bg-white group-focus-visible:outline-2">Begin</span>
    </button>
  );
}
