/** Everything you hear is made here from noise and simple waves: nothing is sampled, so nothing needs a licence. */
export function instruments(ctx: BaseAudioContext, out: AudioNode) {
  const rate = ctx.sampleRate;
  const buffer = (seconds: number, fill: (i: number, n: number) => number, channels = 1) => {
    const b = ctx.createBuffer(channels, Math.ceil(seconds * rate), rate);
    for (let c = 0; c < channels; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = fill(i, d.length);
    }
    return b;
  };
  const hiss = buffer(4, () => Math.random() * 2 - 1);
  let drift = 0;
  const rumble = buffer(6, () => (drift = (drift + (Math.random() * 2 - 1) * 0.02) / 1.02) * 0.9);

  // A large concrete room.
  const hall = ctx.createConvolver();
  hall.buffer = buffer(4.2, (i, n) => (Math.random() * 2 - 1) * (1 - i / n) ** 3.2 * Math.min(1, i / (rate * 0.012)), 2);
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  hall.connect(wet).connect(out);

  const grit = ctx.createWaveShaper();
  grit.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.6));
  const tame = ctx.createGain();
  tame.gain.value = 0.5;
  grit.connect(tame).connect(out);
  tame.connect(hall);

  /** A gain that opens and closes: attack, then a fall to nothing. */
  const swell = (when: number, level: number, attack: number, fall: number, to: AudioNode[], hold = 0) => {
    const g = ctx.createGain();
    // Silent until its moment: a new gain is fully open, and would let an early wave through.
    g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(level, when + attack);
    g.gain.setValueAtTime(level, when + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, when + attack + hold + fall);
    for (const node of to) g.connect(node);
    return g;
  };
  const wave = (type: OscillatorType, hz: number, when: number, length: number, to: AudioNode, cents = 0) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(hz, when);
    o.detune.value = cents;
    o.connect(to);
    o.start(when);
    o.stop(when + length);
    return o;
  };
  const air = (type: BiquadFilterType, hz: number, q: number, when: number, length: number, to: AudioNode, source = hiss) => {
    const s = ctx.createBufferSource();
    s.buffer = source;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(hz, when);
    f.Q.value = q;
    s.connect(f).connect(to);
    s.start(when, Math.random() * 3);
    s.stop(when + length);
    return f;
  };

  return {
    /** One key of a keyboard. */
    key(when: number, level = 0.16) {
      air("bandpass", 2300 + Math.random() * 1500, 1.4, when, 0.06, swell(when, level, 0.002, 0.045, [out, hall]));
      wave("sine", 170 + Math.random() * 40, when, 0.09, swell(when, level * 0.8, 0.002, 0.07, [out]));
    },
    /** A deep hit that you feel more than hear. */
    boom(when: number, level = 0.9) {
      const g = swell(when, level, 0.006, 2.6, [out, hall]);
      wave("sine", 105, when, 3, g).frequency.exponentialRampToValueAtTime(31, when + 0.5);
      // Small speakers cannot play the low note, so this part carries the hit there.
      wave("triangle", 180, when, 0.6, swell(when, level * 0.35, 0.004, 0.45, [grit])).frequency.exponentialRampToValueAtTime(60, when + 0.3);
      air("lowpass", 700, 0.6, when, 0.5, swell(when, level * 0.5, 0.004, 0.35, [out, hall]));
    },
    /** The long low brass note of a trailer. */
    brass(when: number, hz: number, length = 2.2, level = 0.3) {
      const g = swell(when, level, 0.05, length * 0.75, [grit], length * 0.25);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.Q.value = 1.5;
      f.frequency.setValueAtTime(180, when);
      f.frequency.exponentialRampToValueAtTime(1500, when + 0.16);
      f.frequency.exponentialRampToValueAtTime(260, when + length);
      f.connect(g);
      for (const [ratio, cents] of [[1, -9], [1, 8], [2, -6], [2, 7], [1.5, 3], [0.5, 0]]) wave("sawtooth", hz * ratio, when, length + 0.1, f, cents);
    },
    /** Rises and stops dead: the moment before a hit. */
    riser(when: number, length: number, level = 0.2) {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(level, when + length);
      g.gain.linearRampToValueAtTime(0, when + length + 0.03);
      g.connect(out);
      g.connect(hall);
      air("bandpass", 300, 2.5, when, length + 0.05, g).frequency.exponentialRampToValueAtTime(5200, when + length);
      const low = ctx.createGain();
      low.gain.value = 0.35;
      low.connect(g);
      for (const cents of [-12, 12]) wave("sawtooth", 73.4, when, length + 0.05, low, cents).frequency.exponentialRampToValueAtTime(293.7, when + length);
    },
    whoosh(when: number, length = 0.9, level = 0.2) {
      const f = air("bandpass", 260, 1.1, when, length + 0.1, swell(when, level, length * 0.45, length * 0.55, [out, hall]));
      f.frequency.exponentialRampToValueAtTime(2400, when + length * 0.45);
      f.frequency.exponentialRampToValueAtTime(300, when + length);
    },
    /** Glass breaking, or with "back", every piece returning. */
    glass(when: number, back = 0, level = 0.13) {
      if (!back) air("highpass", 3200, 0.7, when, 0.5, swell(when, level * 2, 0.002, 0.4, [out, hall]));
      for (let i = 0; i < 46; i++) {
        const late = Math.random() ** 2 * (back || 1.7);
        const at = back ? when + back - late : when + late;
        const ring = 0.08 + Math.random() * 0.5;
        const g = back ? swell(Math.max(when, at - ring), level * Math.random() ** 2 * 0.7 + 0.002, ring, 0.03, [out, hall]) : swell(at, level * Math.random() ** 2 + 0.002, 0.002, ring, [out, hall]);
        wave("sine", 1900 + Math.random() ** 1.5 * 6800, back ? Math.max(when, at - ring) : at, ring * 2 + 0.05, g);
      }
    },
    /** A struck bell of glass and light. */
    bell(when: number, hz: number, level = 0.09, length = 2.4) {
      for (const [ratio, part] of [[1, 1], [2.01, 0.45], [2.99, 0.22], [5.4, 0.1]]) wave("sine", hz * ratio, when, length, swell(when, level * part, 0.004, length / ratio ** 0.6 - 0.05, [out, hall]));
    },
    /** One note of an old game. */
    chip(when: number, hz: number, level = 0.03) {
      wave("square", hz, when, 0.16, swell(when, level, 0.003, 0.13, [out, hall]));
    },
    /** One short low string note, for the pulse under a scene. */
    pulse(when: number, hz: number, level = 0.16) {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(1100, when);
      f.frequency.exponentialRampToValueAtTime(180, when + 0.2);
      f.connect(swell(when, level, 0.008, 0.24, [out, hall]));
      for (const cents of [-8, 8]) wave("sawtooth", hz, when, 0.3, f, cents);
    },
    /** Slow held strings. */
    pad(when: number, length: number, notes: number[], level = 0.07, bright = 900) {
      const g = swell(when, level, Math.min(length * 0.4, 2.5), length * 0.45, [out, hall], length * 0.1);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(bright * 0.4, when);
      f.frequency.linearRampToValueAtTime(bright, when + length * 0.5);
      f.connect(g);
      for (const hz of notes) for (const cents of [-11, 0, 10]) wave("sawtooth", hz, when, length, f, cents);
    },
    /** The low air of a big empty room. */
    room(when: number, length: number, level = 0.3) {
      air("lowpass", 170, 0.4, when, length, swell(when, level, 0.6, 1, [out], Math.max(0.1, length - 1.7)), rumble);
    },
  };
}

/** Keeps the sum of everything from clipping. */
export function master(ctx: BaseAudioContext) {
  const squeeze = ctx.createDynamicsCompressor();
  squeeze.threshold.value = -16;
  squeeze.ratio.value = 5;
  squeeze.attack.value = 0.004;
  squeeze.release.value = 0.22;
  const soft = ctx.createWaveShaper();
  soft.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 1.15) / 1.02);
  squeeze.connect(soft).connect(ctx.destination);
  return squeeze;
}
