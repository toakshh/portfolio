/*
 * Long-form case studies, rendered by src/pages/CaseStudy.jsx at /work/:slug.
 *
 * Block types inside `sections[].blocks`:
 *   { p: "paragraph" }
 *   { list: ["item", ...] }
 *   { flow: [{ title, detail }] }          pipeline diagram, left to right
 *   { table: { head: [...], rows: [[...]] } }
 *   { image: { src, alt, caption } }
 *   { callout: "text" }
 *
 * Numbers here come from the projects' own eval runs and design docs.
 */

export const caseStudies = [
  {
    slug: "video-quality-analysis",
    title: "Video Quality Analysis",
    kicker: "AI platform · 2026 · solo build",
    summary:
      "Upload a video with its brief, get back what a continuity supervisor, sound editor, compliance reviewer and performance marketer would tell you: a scored report with timestamped findings, evidence frames and concrete fixes.",
    role: "Design, backend, AI pipeline, web app, eval harness",
    period: "Oct 2026 - present",
    stack: ["Node.js", "Express", "React", "Vite", "Tailwind", "Gemini 2.5 Pro / Flash", "Vertex AI", "ffmpeg", "SQLite", "SSE"],
    metrics: [
      { value: "11/11", label: "planted defects caught in a 29 s ad" },
      { value: "13/14", label: "caught in a 52 s AI-generated film" },
      { value: "~$0.50", label: "model cost per full analysis" },
      { value: "2.1x", label: "faster batches after splitting CPU and AI worker pools (benchmark)" },
    ],
    sections: [
      {
        heading: "The problem",
        blocks: [
          {
            p: "AI-generated and fast-turnaround video breaks in ways people miss on a first watch: a jacket changes colour between shots, a product name is misspelled on an end card, the mix is far too quiet for Reels, a claim in the voice-over contradicts the screen. Each of those is a different specialist's job.",
          },
          {
            p: "I wanted one upload to return all of those reviews at once, anchored to exact timestamps and evidence, with fixes concrete enough to act on. And I wanted to know how often it is right, not just that it sounds right.",
          },
        ],
      },
      {
        heading: "How an analysis runs",
        blocks: [
          {
            flow: [
              { title: "Preprocess", detail: "ffprobe validation, filmstrip, playback copy, low-bitrate AI proxy" },
              { title: "Signal checks", detail: "ffmpeg: black gaps, freezes, flicker, blur, loudness vs platform, A/V drift" },
              { title: "5 AI reviewers", detail: "Gemini in parallel: visual consistency, voice and emotion, script, compliance, platform fit" },
              { title: "Synthesis + verify", detail: "merge duplicates, drop likely-intentional hits, verify claims against evidence" },
              { title: "Score + report", detail: "8 categories weighted by video type, evidence frames, human review" },
            ],
          },
          {
            p: "Deterministic checks and model reviewers run side by side. Anything measurable, like loudness against a platform's LUFS target or an aspect ratio that will be cropped on TikTok, comes from ffmpeg with an exact timestamp and often a ready-to-run fix command. The models handle what needs judgement: continuity, tone, claims, whether the hook works.",
          },
          {
            p: "A keyframe detail pass looks at full-resolution stills, because video models quietly auto-correct low-resolution text: reading a stream, the model saw the misspelled brand on screen and reported the correct spelling. Only the stills caught it.",
          },
        ],
      },
      {
        heading: "Measuring it instead of trusting it",
        blocks: [
          {
            p: "I built a generator that renders synthetic test videos with planted, documented defects, plus a clean control video, and an eval script that scores recall against that ground truth.",
          },
          {
            table: {
              head: ["Test video", "Signal checks only", "Full pipeline"],
              rows: [
                ["Ad, 29 s, 11 planted defects", "3 / 3 measurable", "11 / 11, 0 unmatched major findings"],
                ["AI film, 52 s, 14 planted defects", "4 / 4 measurable", "13 / 14"],
                ["Clean control", "0 findings, score 100", "used to hunt false positives"],
              ],
            },
          },
          {
            p: "The first full run missed a misspelled brand name and a six-fingered hand, and invented two critical continuity breaks on the clean control. Adding the keyframe pass and a verification step caught the brand name, flagged the hand at the right moment and removed both invented breaks. The eval is what made those regressions visible at all.",
          },
        ],
      },
      {
        heading: "Decisions worth explaining",
        blocks: [
          {
            list: [
              "Split CPU and AI worker pools. A 140-235 s analysis spends only 2-4 s on CPU; the rest is waiting on Gemini. Separate pools mean one job never holds a CPU slot while it waits on a model. In a stubbed benchmark, 8 jobs dropped from 1.9 s to 0.9 s.",
              "Fair-share queue, not first-come-first-served. Priority blends the owner's decayed recent usage, their own work already ahead, plan weight and wait time, so a user's 20th video never blocks someone else's first.",
              "Server-sent events instead of polling. One EventSource per tab, writes only on change. An idle dashboard now makes zero requests; it used to poll every 3 s.",
              "Fast and detailed modes. Flash with capped thinking and fewer keyframes for quick checks, Pro for final review, with model fallback when a provider is degraded.",
              "Guardrails as data. 17 built-in industry standards, per-industry and platform rules, plus personal rules that only their owner can see or use, each traced to findings in the report.",
            ],
          },
        ],
      },
      {
        heading: "The original design",
        blocks: [
          {
            image: {
              src: "/work/vqa-architecture.webp",
              alt: "System design diagram: user workflow, backend services, data layer and the detailed AI analysis flow",
              caption: "The target architecture I sketched before writing code. v1 ships the pipeline above on a simpler stack (SQLite, in-process queues); the rest is the roadmap.",
            },
          },
        ],
      },
      {
        heading: "What's next",
        blocks: [
          {
            list: [
              "Persist pipeline phase state so a restart resumes a job instead of re-running it.",
              "A third full eval run on the film after the verifier fix, and a larger defect library.",
              "Segment regeneration in a closed loop: regenerate a flagged shot, re-analyse it, compare.",
            ],
          },
        ],
      },
    ],
  },

  {
    slug: "refresh",
    title: "Refresh",
    kicker: "Mobile product · 2026 · solo build",
    summary:
      "An AI personal stylist for people with little or no styling sense. It studies your colouring, proportions, personality and closet, dresses you every day and redesigns your rooms. Shipped as an Android app.",
    role: "Product, mobile app, API, AI pipeline, deployment",
    period: "Nov 2026 - present",
    stack: ["Expo", "React Native", "TypeScript", "Node.js", "Express 5", "Zod", "MongoDB", "Vertex AI (Gemini, Veo)", "OpenCV (WASM)", "Docker", "Caddy"],
    metrics: [
      { value: "~12 s", label: "first try-on preview, HD at ~25 s" },
      { value: "30", label: "guided shots stitched into one 360° room" },
      { value: "~0.05°", label: "per-shot angle error in the stitcher self-test" },
      { value: "APK", label: "release build shipped" },
    ],
    sections: [
      {
        heading: "The problem",
        blocks: [
          {
            p: "Most people who struggle with style don't need more inspiration. They need someone who knows their body, skin tone, budget, culture and what is already in the wardrobe to say: wear this, today. And they need to see it on themselves before they trust it.",
          },
        ],
      },
      {
        heading: "Architecture",
        blocks: [
          {
            flow: [
              { title: "Expo app", detail: "Expo Router, React Query, typed design tokens" },
              { title: "API", detail: "Express 5, Zod on every body, rate limits, signed media URLs" },
              { title: "Mongo job queue", detail: "atomic claim, heartbeat, backoff, crash recovery" },
              { title: "AI workers", detail: "Gemini text + image, Veo clips, structured output" },
              { title: "Push + polling", detail: "Expo Push, with React Query refetch as a fallback" },
            ],
          },
          {
            p: "Heavy work (the deep Style DNA analysis, renders, stitching) is queued and the app polls while a job runs, so it updates even when push is unavailable. Light tasks the user is actively waiting on, like composing three outfits, run synchronously with a designed loading state: a 6-15 s round trip gains nothing from a queue.",
          },
        ],
      },
      {
        heading: "A try-on people can trust",
        blocks: [
          {
            table: {
              head: ["Approach", "Trade-off"],
              rows: [
                ["Real-time AR overlay", "30 fps, but looks pasted on: no drape, folds or lighting, and a 3D asset per garment"],
                ["Per-frame generative video", "Seconds per frame, identity drift between frames, very high cost"],
                ["Near-live generative (built)", "Photoreal drape and lighting on the person's own body; 10-25 s per shot instead of per frame"],
              ],
            },
          },
          {
            list: [
              "Two engines in parallel: a fast model reveals a preview in about 12 s while the pro model works; HD replaces it at about 25 s without a new photo.",
              "A judge before anything is shown: a fast model rejects results that aren't the same person, miss a garment or look edited. Rejected images never reach the screen.",
              "Same frame, new clothes: trying three jackets needs one pose, not three uploads.",
              "Try-on jobs get an interactive priority lane with reserved worker slots, so a fitting never waits behind a batch of packshots.",
            ],
          },
        ],
      },
      {
        heading: "Stitching a room from a phone",
        blocks: [
          {
            p: "Room redesign starts from a real 360° photo. The app reads the phone's fused rotation sensor and draws 30 target dots over the live camera; a shot fires on its own once the phone is on target, upright and still. Each shot uploads with its orientation.",
          },
          {
            p: "On the server, OpenCV compiled to WebAssembly detects ORB features on a grid and matches them only where the sensor predicts, then a bundle adjustment solves every rotation and the shared focal length, with the sensor as a soft prior. Plain ceilings with no features are aligned photometrically. Two-band blending hides exposure seams without ghosting. A synthetic-room self-test, with sensor drift and a compass jump, reports about 0.05° error per shot.",
          },
        ],
      },
      {
        heading: "Built to become a business",
        blocks: [
          {
            list: [
              "Every feature is metered through one entitlements layer: plans live in the database, limits are atomic conditional increments, and a job that fails for good refunds its use automatically.",
              "Privacy by default: EXIF stripped from photos of homes, private bucket, short-lived HMAC-signed URLs, full account deletion as the Play Store requires.",
              "Models are configuration: every model is an environment variable, all text calls use JSON schemas, and the server re-validates ids the model returns.",
            ],
          },
        ],
      },
    ],
  },

  {
    slug: "lip-sync-engine",
    title: "Real-time lip-sync engine",
    kicker: "Real-time 3D · Metabrix Lab · 2025-26",
    summary:
      "A 3D character that speaks in sync with any voice, live. Mouth shapes come straight from the audio waveform, frame by frame, with no phoneme data and no third-party lip-sync SDK.",
    role: "Design and implementation of the audio-to-animation layer",
    period: "2025 - 2026",
    stack: ["Web Audio API", "FFT analysis", "Three.js", "Morph targets", "TypeScript"],
    metrics: [
      { value: "0", label: "phoneme timings or lip-sync SDKs required" },
      { value: "1 frame", label: "from audio to mouth shape" },
      { value: "Any", label: "voice, language or TTS provider" },
    ],
    sections: [
      {
        heading: "The problem",
        blocks: [
          {
            p: "A talking avatar looks wrong the moment its mouth drifts from the voice. The usual fixes all add a dependency: phoneme timings from the TTS provider (not every provider has them, and streaming audio often arrives without them), offline alignment (adds latency), or a commercial lip-sync SDK (cost, and another black box in a real-time path).",
          },
          {
            p: "The avatar had to work with whatever voice was playing, including live streams, so the animation had to come from the sound itself.",
          },
        ],
      },
      {
        heading: "Approach",
        blocks: [
          {
            flow: [
              { title: "Audio", detail: "the same stream the user hears" },
              { title: "Analyser", detail: "FFT and waveform every animation frame" },
              { title: "Features", detail: "loudness, formant energy, spectral shape, sibilance" },
              { title: "Mouth shapes", detail: "weights for open, spread, rounded, closed, fricative" },
              { title: "3D face", detail: "smoothed morph-target weights on the avatar" },
            ],
          },
          {
            p: "Vowels are shaped by the mouth, and the mouth shape leaves fingerprints in the spectrum: the first formant rises as the jaw opens, the second rises as the lips spread, and fricatives push energy above 4 kHz. Reading those every frame is enough to drive believable visemes without ever knowing which word is being said.",
          },
          {
            callout: "The Lab section on my home page runs a small version of this idea, written from scratch for the portfolio. You can talk to it.",
          },
        ],
      },
      {
        heading: "What made it feel alive",
        blocks: [
          {
            list: [
              "Asymmetric smoothing: mouths open faster than they close, so attack is quicker than release. Symmetric smoothing looks mushy.",
              "A tracked noise floor: silence is measured against the room, not a fixed threshold, so the lips close between words in a quiet studio and in a noisy one.",
              "Frame-rate independent maths: the same speech looks the same at 30 fps and 120 fps.",
              "No dependency on the voice source: TTS, recorded audio or a live stream all go through the same path.",
            ],
          },
          {
            p: "Implementation details of the production engine are abstracted here because it was built at work; the approach above is the part worth sharing.",
          },
        ],
      },
    ],
  },
];

export const findCaseStudy = (slug) => caseStudies.find((c) => c.slug === slug);
