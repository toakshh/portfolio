import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import {
  VISEMES,
  dominantViseme,
  extractFeatures,
  playDemoVoice,
  smoothMouth,
  toMouth,
} from "../lib/lipsync";

const FFT = 2048;
const CLOSED = { jaw: 0, wide: 0, round: 0, fricative: 0, closed: 1 };

/* Mouth geometry from the shape weights. Upper lip barely moves; the jaw carries the lower lip. */
const mouthPaths = (m) => {
  const cx = 160;
  const cy = 214;
  const w = 50 * (0.78 + 0.32 * m.wide - 0.42 * m.round);
  const open = 3 + 58 * m.jaw * (1 - 0.25 * m.wide);
  const k = 0.5 + 0.4 * m.round;
  const up = 4 + open * 0.18;
  const lip = 7 - 2 * m.wide;

  const inner = `M ${cx - w} ${cy}
    C ${cx - w * k} ${cy - up}, ${cx + w * k} ${cy - up}, ${cx + w} ${cy}
    C ${cx + w * k} ${cy + open}, ${cx - w * k} ${cy + open}, ${cx - w} ${cy} Z`;
  const outer = `M ${cx - w - lip} ${cy}
    C ${cx - w * k} ${cy - up - lip * 1.6}, ${cx + w * k} ${cy - up - lip * 1.6}, ${cx + w + lip} ${cy}
    C ${cx + w * k} ${cy + open + lip * 2}, ${cx - w * k} ${cy + open + lip * 2}, ${cx - w - lip} ${cy} Z`;
  return { inner, outer, teethY: cy - up + 1, tongueY: cy + open * 0.72, tongueRx: w * 0.55, open };
};

const LipSyncLab = () => {
  const [mode, setMode] = useState("idle"); // idle | mic | demo | denied
  const ctxRef = useRef(null);
  const stopRef = useRef(() => {});
  const rafRef = useRef(0);

  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const teethRef = useRef(null);
  const tongueRef = useRef(null);
  const canvasRef = useRef(null);
  const visemeRef = useRef(null);
  const metersRef = useRef({});
  const readoutRef = useRef(null);

  const draw = (m) => {
    const p = mouthPaths(m);
    outerRef.current?.setAttribute("d", p.outer);
    innerRef.current?.setAttribute("d", p.inner);
    if (teethRef.current) {
      teethRef.current.setAttribute("y", p.teethY);
      teethRef.current.style.opacity = String(Math.min(1, p.open / 14) * (0.4 + 0.6 * (1 - m.round)));
    }
    if (tongueRef.current) {
      tongueRef.current.setAttribute("cy", p.tongueY);
      tongueRef.current.setAttribute("rx", p.tongueRx);
      tongueRef.current.style.opacity = String(Math.min(1, p.open / 22));
    }
  };

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    stopRef.current();
    stopRef.current = () => {};
    draw(CLOSED);
    if (visemeRef.current) visemeRef.current.textContent = "M · B · P";
    VISEMES.forEach((v) => {
      const el = metersRef.current[v.key];
      if (el) el.style.transform = `scaleX(${v.key === "closed" ? 1 : 0})`;
    });
    canvasRef.current?.getContext("2d").clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  useEffect(() => {
    draw(CLOSED);
    return () => {
      stop();
      ctxRef.current?.close();
      ctxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = (ctx, analyser) => {
    const freq = new Float32Array(analyser.frequencyBinCount);
    const time = new Float32Array(analyser.fftSize);
    const canvas = canvasRef.current;
    const g = canvas.getContext("2d");
    let mouth = CLOSED;
    let floor = -60;
    let last = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      analyser.getFloatFrequencyData(freq);
      analyser.getFloatTimeDomainData(time);

      const f = extractFeatures(freq, time, ctx.sampleRate, analyser.fftSize);
      // Track the room's noise floor: drop to quiet instantly, drift up slowly.
      floor = Math.max(-90, Math.min(-38, f.levelDb < floor ? f.levelDb : floor + 3 * dt));
      mouth = smoothMouth(mouth, toMouth(f, floor), dt);
      draw(mouth);

      visemeRef.current.textContent = dominantViseme(mouth);
      VISEMES.forEach((v) => {
        const el = metersRef.current[v.key];
        if (el) el.style.transform = `scaleX(${mouth[v.key].toFixed(3)})`;
      });
      readoutRef.current.textContent = `F1 open ${(f.openRatio * 100) | 0}% · F2 spread ${f.spreadDb.toFixed(
        0
      )} dB · hiss ${(f.sibilance * 100) | 0}% · ${Math.round(f.levelDb)} dB`;

      // Log-frequency spectrum, 80 Hz to 8 kHz.
      const W = canvas.width;
      const H = canvas.height;
      g.clearRect(0, 0, W, H);
      const binHz = ctx.sampleRate / analyser.fftSize;
      const bars = 72;
      for (let i = 0; i < bars; i++) {
        const hz = 80 * Math.pow(100, i / bars);
        const db = freq[Math.min(freq.length - 1, Math.round(hz / binHz))];
        const h = Math.max(1, ((db + 100) / 80) * H);
        const inF1 = hz >= 250 && hz <= 1000;
        const inF2 = hz > 1000 && hz <= 3000;
        const inSib = hz >= 4000;
        g.fillStyle = inF1 ? "#ff5436" : inF2 ? "#a78bfa" : inSib ? "#22d3ee" : "rgba(236,231,221,0.35)";
        g.fillRect((i * W) / bars, H - h, W / bars - 2, h);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const setup = async () => {
    stop();
    const reuse = ctxRef.current && ctxRef.current.state !== "closed";
    const ctx = reuse ? ctxRef.current : new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") await ctx.resume();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = FFT;
    analyser.smoothingTimeConstant = 0.45;
    return { ctx, analyser };
  };

  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      const { ctx, analyser } = await setup();
      const src = ctx.createMediaStreamSource(stream);
      src.connect(analyser); // never to the speakers: no feedback loop
      stopRef.current = () => {
        src.disconnect();
        stream.getTracks().forEach((t) => t.stop());
      };
      setMode("mic");
      run(ctx, analyser);
    } catch {
      setMode("denied");
    }
  };

  const startDemo = async () => {
    const { ctx, analyser } = await setup();
    const voice = playDemoVoice(ctx, analyser);
    voice.output.connect(ctx.destination);
    const timer = setTimeout(() => {
      stop();
      setMode("idle");
    }, voice.duration * 1000 + 300);
    stopRef.current = () => {
      clearTimeout(timer);
      try {
        voice.stop();
      } catch {
        /* already stopped */
      }
      voice.output.disconnect();
    };
    setMode("demo");
    run(ctx, analyser);
  };

  const onStop = () => {
    stop();
    setMode("idle");
  };

  const running = mode === "mic" || mode === "demo";

  return (
    <section id="lab" className="relative py-28 sm:py-40">
      <div className="container-x">
        <div className="flex items-center gap-4 label mb-12">
          <span className="text-ember">05</span>
          <span className="rule max-w-[60px]" />
          <span>Lab</span>
        </div>

        <RevealText
          as="h2"
          className="display font-light text-paper text-[clamp(2rem,6vw,4.6rem)] mb-10"
          lines={[<>Talk to <span className="italic">it.</span></>]}
        />

        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-20 items-start">
          <Reveal>
            <div className="space-y-5 text-paper-dim text-lg leading-relaxed">
              <p>
                At work I built a lip-sync engine that drives a 3D character&apos;s mouth straight from
                the audio waveform, with no phoneme data and no third-party SDK. This is a small
                version of the same idea, written from scratch for this page.
              </p>
              <p className="text-base">
                Every frame it reads the spectrum and estimates the formants: energy around{" "}
                <span className="text-ember">F1</span> opens the jaw, a high{" "}
                <span className="text-violet-400">F2</span> spreads the lips while a low one rounds them, and hiss above
                4 kHz <span className="text-cyan-400">(s, f)</span> narrows them. Silence closes the
                lips. Audio never leaves your browser.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              {running ? (
                <button onClick={onStop} data-cursor="hover" className="btn-solid">
                  Stop
                </button>
              ) : (
                <>
                  <button onClick={startMic} data-cursor="hover" className="btn-solid">
                    Use my microphone
                  </button>
                  <button onClick={startDemo} data-cursor="hover" className="btn-outline">
                    Play a demo voice
                  </button>
                </>
              )}
            </div>
            <p className="label mt-5 min-h-[1.25rem]" aria-live="polite">
              {mode === "mic" && "Listening. Say some vowels: aaa, eee, ooo, sss."}
              {mode === "demo" && "Synthetic voice: a sawtooth through two formant filters."}
              {mode === "denied" && "Microphone blocked. Try the demo voice instead."}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="border border-paper/12 bg-ink-800/60">
              <div className="flex items-baseline justify-between gap-4 px-4 py-3 border-b border-paper/12">
                <span className="label">Viseme</span>
                <span ref={visemeRef} className="display text-2xl sm:text-3xl text-paper">
                  M · B · P
                </span>
              </div>
              <div className="relative aspect-[4/3] flex items-center justify-center">
                <svg viewBox="40 60 240 250" className="w-[78%] h-[90%]" role="img" aria-label="Animated mouth driven by audio">
                  <defs>
                    <clipPath id="mouth-clip">
                      <path ref={innerRef} />
                    </clipPath>
                  </defs>
                  <ellipse cx="160" cy="180" rx="104" ry="122" fill="none" stroke="rgba(236,231,221,0.14)" strokeWidth="1.5" />
                  <g className="lab-eyes">
                    <ellipse cx="122" cy="150" rx="7" ry="8" fill="#ece7dd" />
                    <ellipse cx="198" cy="150" rx="7" ry="8" fill="#ece7dd" />
                  </g>
                  <path ref={outerRef} fill="#ff5436" />
                  <g clipPath="url(#mouth-clip)">
                    <rect x="60" y="0" width="200" height="400" fill="#1a0b0b" />
                    <rect ref={teethRef} x="118" width="84" height="10" rx="3" fill="#ece7dd" />
                    <ellipse ref={tongueRef} cx="160" ry="12" fill="#c2414b" />
                  </g>
                </svg>
              </div>

              <canvas ref={canvasRef} width={640} height={110} className="block w-full h-[110px] border-t border-paper/12" />

              <div className="grid grid-cols-5 border-t border-paper/12">
                {VISEMES.map((v) => (
                  <div key={v.key} className="p-3 border-r border-paper/12 last:border-r-0">
                    <div className="label !text-[10px] !tracking-[0.15em] truncate">{v.short}</div>
                    <div className="mt-2 h-1 bg-paper/10 overflow-hidden">
                      <div
                        ref={(el) => (metersRef.current[v.key] = el)}
                        className="h-full bg-ember origin-left transition-none"
                        style={{ transform: `scaleX(${v.key === "closed" ? 1 : 0})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div ref={readoutRef} className="label !text-[10px] px-3 py-2.5 border-t border-paper/12 truncate">
                {running ? "" : "Waiting for audio"}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default LipSyncLab;
