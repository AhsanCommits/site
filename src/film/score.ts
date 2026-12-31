import { instruments, master } from "./instruments";
import { COMMAND, FIRST } from "./typed";

const D = 36.7;
/** Seconds of sound after morning begins. */
const TAIL = 16;

/**
 * The long night's music: mostly space, with a few sounds that weigh a lot. Recorded ahead as public/night.m4a:
 * after any change here or to the lengths in cuts.ts, call score(edit(false).starts) in a browser and save the result.
 */
export async function score(starts: number[]) {
  const [life, games, closed, first, years, , open, typing, built, silence, slab, city, alone, still, breaks, slow, back, , ball, lead, loudship, more, lights, , morning] = starts;
  const ctx = new OfflineAudioContext(2, Math.ceil((morning + TAIL) * 44100), 44100);
  const play = instruments(ctx, master(ctx));

  // Another life: curious, warm and turning.
  play.room(life, open - life, 0.4);
  play.pad(life + 0.2, 9, [D * 2, D * 4, D * 6, D * 7.55], 0.085, 800);
  play.boom(life + 0.3, 0.35);
  for (let i = 0; i < 16; i++) play.bell(life + 0.8 + i * 0.44, 293.7 * [1, 1.26, 1.5, 1.888, 2, 1.5][i % 6], 0.028, 1.8);
  // A game, late at night.
  play.pad(games, 8, [D * 2, D * 4, D * 6], 0.06, 420);
  [0, 2, 4, 7, 4, 2, 7, 9, 11, 9, 7, 4, 2, 4, 0, 0, 2, 4, 7, 11, 14, 11, 9, 7, 9, 4, 7, 2].forEach((step, i) => play.chip(games + 0.5 + i * 0.21, 293.7 * 2 ** (step / 12), 0.032));
  for (let i = 0; i < 20; i++) play.key(games + 0.6 + i * 0.3 + Math.random() * 0.12, 0.07 + Math.random() * 0.04);
  // The world closes, one window at a time, faster and then slower.
  play.pad(closed, 10, [D * 1.587, D * 4.76, D * 6], 0.085, 600);
  play.boom(closed, 0.5);
  for (let i = 0; i < 34; i++) play.key(closed + 1 + (i / 34) * 7, 0.03 + Math.random() * 0.03);
  play.boom(closed + 8, 0.4);
  // A first page. Nobody knows yet that it matters.
  for (let i = 0; i < FIRST.length; i++) play.key(first + 0.5 + (i / FIRST.length) * 5.6, 0.1 + Math.random() * 0.04);
  play.pad(first, 8, [D * 4, D * 5.04, D * 6], 0.05, 700);
  play.bell(first + 6.2, 587.3, 0.07, 4);
  // Four years go by, and the light with them.
  play.boom(years, 0.7);
  play.pad(years, 5, [D * 2, D * 4, D * 5.04, D * 6], 0.12, 1300);
  play.pad(years + 3.4, 5, [D * 2, D * 4.76, D * 6], 0.09, 600);

  // A floor under everything, that leaves only for the held breaths.
  for (const [from, to] of [[slab, still], [breaks, morning - 1.6]]) for (let s = from; s < to - 3; s += 3.2) play.pad(s, Math.min(7, to - s + 0.6), [D, D * 2, D * 2.01], 0.055, 240);

  // The dark: air, one low note, and a single far bell.
  play.room(open, silence, 0.55);
  play.pad(open + 0.4, 9, [D, D * 2], 0.1, 300);
  play.boom(open + 1.6, 0.4);
  play.bell(open + 4.4, 293.7, 0.05, 5);
  for (let i = 0; i < COMMAND.length; i++) play.key(typing + 0.2 + (i / COMMAND.length) * 6.4, 0.09 + Math.random() * 0.04);
  play.pad(typing, 8, [D * 2, D * 3], 0.05, 380);
  play.key(built, 0.35);
  play.boom(built + 0.05, 0.8);
  play.pad(built + 0.6, silence - built, [D, D * 2, D * 3, D * 4], 0.11, 520);

  // Stone moves. The light arrives before the harmony does.
  play.boom(slab, 1);
  play.brass(slab + 0.02, D, 5, 0.3);
  play.riser(slab + 1, 4.2, 0.09);
  play.pad(slab + 3, 7, [D * 4, D * 6, D * 8, D * 9], 0.075, 1100);
  play.bell(slab + 5.2, 440, 0.05, 4);

  // The city sleeps: thin and high, with a slow heart.
  play.room(city, still - city, 0.5);
  play.pad(city, 9, [D * 8, D * 9.51], 0.03, 900);
  play.pad(alone - 1, 7, [D * 2, D * 8, D * 9.51], 0.045, 700);
  for (let s = city + 1.5; s < still - 1; s += 3) {
    play.boom(s, 0.22);
    play.boom(s + 0.34, 0.15);
  }
  play.bell(alone + 0.8, 587.3, 0.045, 5);

  // It breaks. Then every piece comes home.
  play.boom(breaks, 1.2);
  play.brass(breaks + 0.02, D * 1.06, 4.6, 0.42);
  play.glass(breaks + 0.1, 0, 0.08);
  play.pad(slow - 0.5, 6, [D * 2, D * 2.12, D * 4.24], 0.075, 800);
  play.boom(slow + 0.1, 0.5);
  play.riser(back, 6.3, 0.15);
  play.glass(back + 3.4, 2.8, 0.09);
  play.boom(back + 6.35, 1.1);

  // The sphere: a note that is almost a voice, and it stops.
  play.brass(ball, D * 0.94, 6.5, 0.3);
  play.pad(ball + 0.5, 9, [D * 1.89, D * 3.78, D * 4], 0.09, 420);
  play.boom(ball + 8.6, 0.6);
  play.bell(ball + 8.7, 587.3, 0.05, 3);
  // The climax: the same stone as before, in the major key and with nothing held back.
  play.riser(lead - 2.2, 2.4, 0.13);
  play.boom(lead + 0.1, 1.3);
  play.brass(lead + 0.12, D, 5, 0.32);
  play.brass(lead + 3.4, D * 1.5, 5.4, 0.26);
  play.pad(lead + 0.2, 5, [D * 2, D * 4, D * 5.04, D * 6], 0.12, 1300);
  play.pad(lead + 3.4, 6.8, [D * 3, D * 6, D * 7.55, D * 9], 0.12, 1700);
  play.boom(lead + 3.4, 0.9);
  [587.3, 740, 880, 1174.7].forEach((note, i) => play.bell(lead + 3.6 + i * 0.5, note, 0.045, 5));
  play.boom(loudship, 0.7);
  play.pad(loudship, 7.6, [D * 3.17, D * 4.76, D * 6.34], 0.08, 900);

  // Other desks, one small bell each.
  play.pad(more, 8.4, [D * 2, D * 4.76, D * 6], 0.08, 700);
  [440, 587.3, 659.3, 880].forEach((note, i) => play.bell(more + 1.4 + i * 1.5, note, 0.04, 4));
  play.boom(more, 0.4);

  // One light, then all of them.
  const chords = [[D * 2, D * 6, D * 8], [D * 1.587, D * 6.35, D * 8], [D * 2.378, D * 7.13, D * 9.51]];
  chords.forEach((notes, i) => {
    play.boom(lights + i * 3, 0.55 + i * 0.15);
    play.pad(lights + i * 3, 4.4, notes, 0.085 + i * 0.02, 1000 + i * 350);
  });
  for (let i = 0; i < 26; i++) play.bell(lights + 0.6 + (i / 26) ** 0.7 * 8, [293.7, 440, 587.3, 659.3, 880][(i * 3) % 5], 0.016 + i * 0.0007, 2);
  play.riser(lights + 4, 5, 0.12);

  // Morning, in the major key.
  play.boom(morning + 0.3, 1.2);
  play.brass(morning + 0.32, D * 2, 5, 0.34);
  play.pad(morning + 0.3, 14, [D * 2, D * 4, D * 5.04, D * 6, D * 8], 0.12, 1500);
  play.bell(morning + 2.4, 587.3, 0.07, 6);
  play.bell(morning + 5, 740, 0.045, 6);
  play.boom(morning + 6, 0.4);
  return ctx.startRendering();
}
