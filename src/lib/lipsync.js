/*
 * Audio-driven lip-sync, from first principles.
 *
 * No phoneme recogniser and no pre-baked timing: every animation frame reads
 * the live spectrum and estimates where the formants are, which is roughly how
 * a mouth shapes a vowel:
 *   - F1 (first formant) rises as the jaw opens   -> "openness"
 *   - F2 (second formant) rises as the lips spread -> high vs low F2 band, in dB
 *   - lots of energy above 4 kHz and little voicing -> a fricative (s, f, sh)
 *   - near silence                                  -> lips closed (m, b, p)
 *
 * This is a compact teaching version written for the portfolio, not the
 * production engine.
 */

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* Mean linear power of the FFT bins between two frequencies. */
const bandPower = (db, binHz, lo, hi) => {
  const a = Math.max(1, Math.floor(lo / binHz));
  const b = Math.min(db.length - 1, Math.ceil(hi / binHz));
  let sum = 0;
  for (let i = a; i <= b; i++) sum += Math.pow(10, db[i] / 10);
  return sum / (b - a + 1);
};

/* Power-weighted centroid of the voiced range, in Hz. */
const centroid = (db, binHz, lo, hi) => {
  const a = Math.max(1, Math.floor(lo / binHz));
  const b = Math.min(db.length - 1, Math.ceil(hi / binHz));
  let num = 0;
  let den = 0;
  for (let i = a; i <= b; i++) {
    const p = Math.pow(10, db[i] / 10);
    num += p * i * binHz;
    den += p;
  }
  return den > 0 ? num / den : 0;
};

/*
 * Raw features for one frame.
 * freqDb: Float32Array from AnalyserNode.getFloatFrequencyData
 * timeData: Float32Array from AnalyserNode.getFloatTimeDomainData
 */
export function extractFeatures(freqDb, timeData, sampleRate, fftSize) {
  const binHz = sampleRate / fftSize;

  let sq = 0;
  for (let i = 0; i < timeData.length; i++) sq += timeData[i] * timeData[i];
  const rms = Math.sqrt(sq / timeData.length);
  const levelDb = 20 * Math.log10(rms + 1e-9);

  const f1Low = bandPower(freqDb, binHz, 250, 550);
  const f1High = bandPower(freqDb, binHz, 550, 1000);
  const voiced = bandPower(freqDb, binHz, 250, 3000);
  const sibilant = bandPower(freqDb, binHz, 4000, 8000);
  const f2High = bandPower(freqDb, binHz, 1500, 3200);
  const f2Low = bandPower(freqDb, binHz, 600, 1300);

  return {
    levelDb,
    openRatio: f1High / (f1Low + f1High + 1e-12),
    centroidHz: centroid(freqDb, binHz, 250, 3000),
    sibilance: sibilant / (voiced + sibilant + 1e-12),
    // How much the second formant sits high (spread lips) vs low (rounded), in dB.
    spreadDb: 10 * Math.log10((f2High + 1e-12) / (f2Low + 1e-12)),
  };
}

/*
 * Features -> mouth shape. All outputs are 0..1.
 * floorDb is the room's noise floor; anything near it reads as closed lips.
 */
export function toMouth(f, floorDb = -60) {
  const loud = smoothstep(floorDb + 4, floorDb + 34, f.levelDb);
  const fricative = smoothstep(0.25, 0.55, f.sibilance) * smoothstep(0.05, 0.25, loud);
  // High F2 (ee, eh) spreads the lips; low F2 with a closed jaw (oo, oh) rounds them.
  const wide = smoothstep(-12, 6, f.spreadDb);
  const round = (1 - smoothstep(-16, -6, f.spreadDb)) * (1 - smoothstep(0.35, 0.65, f.openRatio));
  const jaw = loud * (0.22 + 0.78 * f.openRatio) * (1 - 0.65 * fricative);

  return {
    jaw: clamp(jaw),
    // Hiss also lifts the F2 band, so a fricative overrides spread and round.
    wide: clamp(wide * loud * 1.4 * (1 - fricative)),
    round: clamp(round * loud * 1.4 * (1 - fricative)),
    fricative: clamp(fricative),
    closed: clamp(1 - loud * 1.6),
  };
}

export const VISEMES = [
  { key: "closed", label: "M · B · P", short: "MBP" },
  { key: "jaw", label: "AA", short: "AA" },
  { key: "wide", label: "EE", short: "EE" },
  { key: "round", label: "OO", short: "OO" },
  { key: "fricative", label: "S · F", short: "S/F" },
];

export function dominantViseme(m) {
  let best = VISEMES[0];
  for (const v of VISEMES) if (m[v.key] > m[best.key]) best = v;
  return best.label;
}

/*
 * Frame-rate independent attack/release smoothing. Mouths open faster than
 * they close, so attack is quicker than release.
 */
export function smoothMouth(prev, next, dt, attack = 22, release = 9) {
  const out = {};
  for (const k of Object.keys(next)) {
    const rate = next[k] > (prev[k] ?? 0) ? attack : release;
    const a = 1 - Math.exp(-rate * dt);
    out[k] = (prev[k] ?? 0) + (next[k] - (prev[k] ?? 0)) * a;
  }
  return out;
}

/*
 * A synthetic "voice" for visitors who don't want to share their mic:
 * a sawtooth glottal source through two formant band-pass filters, stepping
 * through vowels, with a noise burst for "s". The same analyser reads it.
 */
const FORMANTS = {
  a: [800, 1200],
  e: [500, 1900],
  i: [300, 2300],
  o: [500, 900],
  u: [350, 800],
};
const SCRIPT = ["a", "i", " ", "o", "e", "s", "u", " ", "a", "e", "i", "o", "u", "s", " "];

export function playDemoVoice(ctx, destination) {
  const t0 = ctx.currentTime + 0.05;
  const step = 0.32;
  const out = ctx.createGain();
  out.gain.value = 0.9;
  out.connect(destination);

  const src = ctx.createOscillator();
  src.type = "sawtooth";
  src.frequency.setValueAtTime(125, t0);

  const f1 = ctx.createBiquadFilter();
  const f2 = ctx.createBiquadFilter();
  f1.type = f2.type = "bandpass";
  f1.Q.value = 6;
  f2.Q.value = 9;
  const voice = ctx.createGain();
  voice.gain.setValueAtTime(0, t0);
  src.connect(f1).connect(voice);
  src.connect(f2).connect(voice);
  voice.connect(out);

  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  SCRIPT.forEach((ch, i) => {
    const t = t0 + i * step;
    src.frequency.linearRampToValueAtTime(115 + Math.sin(i) * 18, t + step * 0.5);
    if (FORMANTS[ch]) {
      const [a, b] = FORMANTS[ch];
      f1.frequency.setTargetAtTime(a, t, 0.03);
      f2.frequency.setTargetAtTime(b, t, 0.03);
      voice.gain.setTargetAtTime(0.55, t, 0.025);
      voice.gain.setTargetAtTime(0.0, t + step * 0.78, 0.03);
    } else if (ch === "s") {
      voice.gain.setTargetAtTime(0, t, 0.02);
      const n = ctx.createBufferSource();
      n.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 4500;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.35, t + 0.04);
      g.gain.linearRampToValueAtTime(0, t + step * 0.8);
      n.connect(hp).connect(g).connect(out);
      n.start(t);
      n.stop(t + step);
    } else {
      voice.gain.setTargetAtTime(0, t, 0.02);
    }
  });

  const end = t0 + SCRIPT.length * step;
  src.start(t0);
  src.stop(end);
  return { output: out, duration: end - ctx.currentTime, stop: () => src.stop() };
}
