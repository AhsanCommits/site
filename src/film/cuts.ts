import { CITY, type Now, type State } from "./world";

/** Seconds, then where the camera goes: x, y, z, the point it looks at, and how wide the lens is. */
type Shot = { for: number; from?: number[]; to?: number[]; state?: Partial<Record<keyof State, [number, number]>>; /** Shown in the corner, one after another. */ years?: string[]; line?: string; fade?: "in" | "out" };

const cuts = (phone: boolean): Shot[] => {
  const v = (wide: number[], narrow: number[]) => (phone ? narrow : wide);
  // Straight at the monitor. On a phone it fills the width, or a clip on it would be too small to play. Everywhere else it fits between the black bars, whatever the shape of the screen.
  const seen = Math.min(innerHeight - (innerWidth < 768 ? 144 : 120), innerWidth / 2.39);
  const facing = [0, 1.15, 86 + (phone ? innerHeight / innerWidth : (1.233 * innerHeight) / seen), 0, 1.15, 86, 40];
  return [
    // Before: another life, a game, a closed world, a first page, four years.
    { for: 8, from: [30, 1.8, 150, 0, 36, -30, 42], to: [18, 1.8, 138, 0, 40, -30, 42], state: { near: [-0.42, -0.36], helix: [0.05, 1], lamp: [0, 0], wall: [0, 0] }, years: ["2016", "2018"], line: "My parents wanted a doctor, so I took biology. Twice.", fade: "in" },
    { for: 7, from: facing, to: facing, state: { page: [2, 2], wall: [0, 0] }, years: ["Childhood"], line: "But I grew up on Vice City. A keyboard felt like home." },
    { for: 9, from: [150, 118, CITY + 330, 0, 40, CITY, 36], to: [118, 104, CITY + 280, 0, 40, CITY, 36], state: { awake: [1, 0] }, years: ["2020"], line: "I chose computer science. Then COVID sent us all home." },
    { for: 7, from: v([0.62, 1.3, 88.1, 0.12, 1.17, 86, 30], [-0.1, 1.35, 88.9, -0.16, 1.16, 86, 32]), to: v([0.52, 1.29, 87.8, 0.1, 1.17, 86, 30], [-0.1, 1.33, 88.6, -0.16, 1.18, 86, 32]), state: { type: [0.05, 1.05], page: [1, 1], wall: [0, 0] }, years: ["2020"], line: "At home, I learned to build for the web. The hardest part was PHP." },
    { for: 7.5, from: [60, 34, 470, 0, 30, -40, 40], to: [48, 30, 430, 0, 30, -40, 40], state: { near: [0.62, 0.5], dawn: [1, 0], sun: [0.13, -0.06], lamp: [0, 1], wall: [0, 0] }, years: ["2020", "2021", "2022", "2023", "2024"], line: "Four years. The degree by day, the web by night. Then a first job.", fade: "out" },
    { for: 1 },
    // One lamp, in all that dark.
    { for: 8, from: [120, 30, 440, -30, 14, -100, 38], to: [104, 27, 410, -30, 14, -100, 38], state: { near: [-0.55, -0.45], wall: [0, 0] }, years: ["December 2024"], line: "The holidays were the only time I had.", fade: "in" },
    { for: 7, from: v([0.5, 1.3, 88.3, 0.02, 1.16, 86, 32], [0, 1.2, facing[2] + 0.35, 0, 1.17, 86, 40]), to: v([0.34, 1.28, 87.9, 0, 1.18, 86, 32], [0, 1.18, facing[2] + 0.05, 0, 1.17, 86, 40]), state: { type: [0.1, 0.98], wall: [0, 0] }, years: ["December 2024"], line: "So I built." },
    { for: 8.5, from: [0, 2.4, 91, 0, 3, 40, 40], to: [6, 30, 230, 42, 22, -100, 46], state: { type: [1.2, 1.3], wall: [0, 0] }, years: ["December 2024"], line: "Fast. And it held.", fade: "out" },
    { for: 1 },
    // The slab opens.
    { for: 9, from: [-34, 1.8, 182, 2, 32, -40, 40], to: [-27, 1.8, 170, 2, 32, -40, 40], state: { type: [1.3, 1.3], slit: [0, 7] }, years: ["June 2025"], line: "Six months later, that work opened a door." },
    { for: 9, from: [-170, 150, CITY + 440, 0, 46, CITY, 34], to: [-120, 128, CITY + 350, 0, 46, CITY, 34], years: ["2025"], line: "I was the only engineer, five time zones from my team.", fade: "in" },
    { for: 6, from: [16, 3, CITY + 128, 4, 34, CITY, 40], to: [13, 3, CITY + 112, 4, 35, CITY, 40], years: ["2025"], line: "When I got stuck, they were asleep.", fade: "out" },
    { for: 1.2 },
    { for: 5, from: [22, 1.7, 166, 1, 38, -40, 46], to: [21, 1.7, 163, 1, 38, -40, 46], state: { broken: [0, 0.95], core: [0, 1], type: [1.3, 1.3] }, line: "When something broke, it was mine to fix." },
    { for: 5, from: [-62, 70, 34, 2, 58, -47, 40], to: [-54, 66, 40, 2, 58, -47, 40], state: { broken: [0.95, 1.05], core: [1, 0.85] }, line: "Undoing a release took thirty minutes, by hand." },
    { for: 7, from: [-12, 1.7, 172, 0, 38, -40, 44], to: [-9, 1.7, 160, 0, 38, -40, 44], state: { broken: [1.05, 0], core: [0.85, 0], type: [1.3, 1.3] }, line: "So I built a way back. Now it takes about a minute." },
    { for: 1 },
    // The model comes down, and stops above one small light.
    { for: 10, from: [58, 1.6, 200, 2, 27, 60, 42], to: [52, 1.6, 190, 2, 25, 60, 42], state: { near: [-0.5, -0.42], ball: [112, 50], ask: [0.2, 1], type: [1.3, 1.3] }, line: "Then came AI. I let it suggest. I never let it decide." },
    // The climax: the wall gives way, and its light crosses the whole desert.
    { for: 10, from: [0, 5, 250, 0, 40, -40, 44], to: [0, 26, 400, 0, 40, -40, 44], state: { gust: [0, 1], slit: [0, 34], type: [1.3, 1.3] }, years: ["November 2025"], line: "Then they made me Lead Engineer. Head of MVP." },
    { for: 7, from: [-20, 1.8, 150, 1, 36, -40, 42], to: [-15, 1.8, 140, 1, 37, -40, 42], state: { screen: [0, 1.6], type: [1.3, 1.3] }, years: ["2026"], line: "My own product, Loudship, works the same way. It drafts. You decide." },
    // More desks light up in the dark, each one something being built.
    { for: 8, from: [-70, 15, 250, 6, 6, 40, 42], to: [-60, 19, 268, 6, 6, 40, 42], state: { near: [0.55, 0.42], more: [0, 1.15], wall: [0, 0], type: [1.3, 1.3] }, years: ["2026"], line: "Then an ERP for a distribution business. More are on the way." },
    { for: 9, from: [0, 7, 250, 0, 32, -40, 34], to: [0, 14, 272, 0, 36, -40, 34], state: { risen: [0, 1], type: [1.3, 1.3] }, years: ["Today"], line: "I started alone. Now I lead a team.", fade: "out" },
    { for: 1.6 },
    // Morning.
    { for: Infinity, from: [0, 2, 380, 0, 42, -40, 30], to: [0, 2, 440, 0, 44, -40, 30], state: { dawn: [0, 1], sun: [0.09, 0.185], type: [1.3, 1.3] }, fade: "in" },
  ];
};

const smooth = (x: number) => x * x * (3 - 2 * x);

/** The whole edit: ask for a second, get what to draw and what to say. */
export function edit(phone: boolean) {
  const shots = cuts(phone);
  const starts = shots.map((_, i) => shots.slice(0, i).reduce((sum, s) => sum + s.for, 0));
  // A narrow screen needs a wider lens for the same world.
  const lens = (view: number[]) => (phone ? [...view.slice(0, 6), Math.min(74, view[6] * 1.55)] : view);
  const game = shots.findIndex((s) => s.state?.page?.[0] === 2);
  return {
    starts,
    /** When the game is on the monitor, facing the camera exactly so that a clip can lie on it. */
    clip: { start: starts[game], end: starts[game + 1], view: lens(shots[game].from!) },
    /** The second morning begins. The name follows. */
    length: starts[starts.length - 1],
    at(second: number): Omit<Now, "credits"> & { line?: string; year?: string; shown: number } {
      let i = shots.length - 1;
      while (starts[i] > second) i--;
      const shot = shots[i];
      const age = second - starts[i];
      if (!shot.from || !shot.to) return { t: second, black: 1, shown: 0 };
      const part = shot.for === Infinity ? 1 - Math.exp(-age / 7) : age / shot.for;
      const mix = ([a, b]: number[], k: number) => a + (b - a) * k;
      const view = lens(shot.from.map((a, k) => mix([a, shot.to![k]], part)));
      return {
        t: second,
        view,
        state: Object.fromEntries(Object.entries(shot.state ?? {}).map(([key, keys]) => [key, mix(keys, key === "type" || key === "gust" ? part : smooth(part))])),
        black: Math.max(shot.fade === "in" ? 1 - age / 2.4 : 0, shot.fade === "out" ? 1 - (shot.for - age) / 1.1 : 0, 0),
        line: shot.line,
        year: shot.years?.[Math.floor(part * shot.years.length)],
        shown: Math.min(1, Math.max(0, Math.min((age - 0.8) / 0.7, (shot.for - age - 0.4) / 0.7))),
      };
    },
  };
}
