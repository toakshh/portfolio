/*
 * Portfolio content — Akshat Anand
 * Single source of truth for all sections.
 * Tech icons are loaded at runtime from public CDNs (devicon / simpleicons),
 * with a graceful text-chip fallback if a logo fails to load.
 */

const devicon = (path) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${path}`;
const simple = (slug, color) =>
  `https://cdn.simpleicons.org/${slug}${color ? `/${color}` : ""}`;

export const profile = {
  name: "Akshat Anand",
  firstName: "Akshat",
  initials: "AA",
  roles: [
    "Software Engineer",
    "Full-Stack Systems",
    "AI Platform Builder",
    "Real-Time Architecture",
    "Three.js & SDK Author",
  ],
  headline: "I build production AI platforms, real-time SDKs, and 3D web experiences.",
  summary:
    "Software engineer with 3.5+ years of end-to-end ownership across frontend, backend, AI and 3D. I ship guarded multi-provider LLM pipelines, real-time streaming systems, payments and subscriptions, browser 3D tooling and full products from mobile app to deployed backend.",
  location: "Pune, Maharashtra, India",
  email: "toakshh@gmail.com",
  phone: "+91 9860997478",
  github: "https://github.com/toakshh",
  linkedin: "https://www.linkedin.com/in/toakshh",
  resume: "/Akshat_Anand_Resume.pdf",
  availability: "Open to new opportunities",
};

/* Concrete, checkable claims for the hero. `href` points at the proof. */
export const heroProofs = [
  {
    text: "A lip-sync engine that drives a 3D face from raw audio, frame by frame.",
    href: "#lab",
    cta: "Try it",
  },
  {
    text: "An AI platform that reviews videos the way a post-production team would.",
    href: "/work/video-quality-analysis",
    cta: "Case study",
  },
  {
    text: "A 3D browser shooter where every enemy is a key in a live Redis engine.",
    href: "#projects",
    cta: "See it",
  },
];

/* "Now" strip in About. Keep it current: stale is worse than empty. */
export const now = {
  updated: "Dec 2026",
  items: [
    { label: "Building", text: "Video Quality Analysis: verification pass and B2B API." },
    { label: "Shipping", text: "Refresh, an AI stylist app, on Android." },
    { label: "Learning", text: "Agent orchestration and evaluation harnesses for LLM systems." },
  ],
};

export const stats = [
  { value: 3.5, suffix: "+", label: "Years building" },
  { value: 65, suffix: "+", label: "Projects shipped" },
  { value: 27, suffix: "+", label: "AI / LLM apps" },
  { value: 3, suffix: "", label: "npm-published SDKs" },
];

/* Skill categories — used for the interactive constellation / filter grid */
export const skillCategories = [
  "Frontend",
  "Backend & Data",
  "AI & LLM",
  "Real-Time & SDK",
  "DevOps & Platform",
];

export const skills = [
  // Frontend
  { name: "React", category: "Frontend", color: "#61DAFB", icon: devicon("react/react-original.svg") },
  { name: "Next.js", category: "Frontend", color: "#ffffff", icon: simple("nextdotjs", "ffffff") },
  { name: "Three.js", category: "Frontend", color: "#ffffff", icon: simple("threedotjs", "ffffff") },
  { name: "TypeScript", category: "Frontend", color: "#3178C6", icon: devicon("typescript/typescript-original.svg") },
  { name: "JavaScript", category: "Frontend", color: "#F7DF1E", icon: devicon("javascript/javascript-original.svg") },
  { name: "Tailwind CSS", category: "Frontend", color: "#38BDF8", icon: devicon("tailwindcss/tailwindcss-original.svg") },
  { name: "Redux", category: "Frontend", color: "#764ABC", icon: devicon("redux/redux-original.svg") },
  { name: "Zustand", category: "Frontend", color: "#FFB13B", icon: null },
  { name: "Framer Motion", category: "Frontend", color: "#E64BFF", icon: simple("framer", "ffffff") },
  { name: "GSAP", category: "Frontend", color: "#88CE02", icon: simple("greensock", "88CE02") },

  // Backend & Data
  { name: "Node.js", category: "Backend & Data", color: "#539E43", icon: devicon("nodejs/nodejs-original.svg") },
  { name: "Express", category: "Backend & Data", color: "#ffffff", icon: simple("express", "ffffff") },
  { name: "MongoDB", category: "Backend & Data", color: "#47A248", icon: devicon("mongodb/mongodb-original.svg") },
  { name: "PostgreSQL", category: "Backend & Data", color: "#4169E1", icon: devicon("postgresql/postgresql-original.svg") },
  { name: "Prisma", category: "Backend & Data", color: "#ffffff", icon: simple("prisma", "ffffff") },
  { name: "Supabase", category: "Backend & Data", color: "#3ECF8E", icon: simple("supabase", "3ECF8E") },
  { name: "FastAPI", category: "Backend & Data", color: "#009688", icon: devicon("fastapi/fastapi-original.svg") },
  { name: "REST / JWT", category: "Backend & Data", color: "#FB015B", icon: simple("jsonwebtokens", "ffffff") },

  // AI & LLM
  { name: "OpenAI GPT-4o", category: "AI & LLM", color: "#ffffff", icon: simple("openai", "ffffff") },
  { name: "Google Gemini", category: "AI & LLM", color: "#8E75F8", icon: simple("googlegemini", "8E75F8") },
  { name: "LangChain", category: "AI & LLM", color: "#ffffff", icon: simple("langchain", "ffffff") },
  { name: "Pinecone", category: "AI & LLM", color: "#3BE0C4", icon: simple("pinecone", "3BE0C4") },
  { name: "RAG Pipelines", category: "AI & LLM", color: "#22D3EE", icon: null },
  { name: "Embeddings / TTS", category: "AI & LLM", color: "#A78BFA", icon: null },

  // Real-Time & SDK
  { name: "Socket.IO", category: "Real-Time & SDK", color: "#ffffff", icon: simple("socketdotio", "ffffff") },
  { name: "WebSocket", category: "Real-Time & SDK", color: "#22D3EE", icon: null },
  { name: "WebAssembly", category: "Real-Time & SDK", color: "#654FF0", icon: simple("webassembly", "654FF0") },
  { name: "Rust", category: "Real-Time & SDK", color: "#ffffff", icon: simple("rust", "ffffff") },
  { name: "Web Audio API", category: "Real-Time & SDK", color: "#F472B6", icon: null },
  { name: "Rollup", category: "Real-Time & SDK", color: "#EC4A3F", icon: simple("rollupdotjs", "EC4A3F") },
  { name: "Webpack", category: "Real-Time & SDK", color: "#8DD6F9", icon: devicon("webpack/webpack-original.svg") },
  { name: "Electron", category: "Real-Time & SDK", color: "#47848F", icon: devicon("electron/electron-original.svg") },

  // DevOps & Platform
  { name: "Docker", category: "DevOps & Platform", color: "#2496ED", icon: devicon("docker/docker-original.svg") },
  { name: "GitHub Actions", category: "DevOps & Platform", color: "#2088FF", icon: simple("githubactions", "2088FF") },
  { name: "Git", category: "DevOps & Platform", color: "#F05032", icon: devicon("git/git-original.svg") },
  { name: "React Native", category: "DevOps & Platform", color: "#61DAFB", icon: devicon("react/react-original.svg") },
  { name: "Expo", category: "DevOps & Platform", color: "#ffffff", icon: simple("expo", "ffffff") },
  { name: "Flutter", category: "DevOps & Platform", color: "#02569B", icon: devicon("flutter/flutter-original.svg") },
  { name: "Python", category: "DevOps & Platform", color: "#3776AB", icon: devicon("python/python-original.svg") },
];

export const experiences = [
  {
    title: "Software Engineer",
    company: "Metabrix Lab",
    date: "Aug 2025 - Present",
    location: "Full-time",
    accent: "#22D3EE",
    summary:
      "End-to-end ownership of production AI, real-time and 3D systems: from the audio engine and the LLM pipeline to payments and deploys.",
    points: [
      "Built a real-time lip-sync engine from scratch: drives 3D character mouth shapes frame by frame from live audio waveform analysis, with no pre-baked phoneme data and no third-party lip-sync SDK.",
      "Shipped a 3D avatar configurator: runtime customisation of a live Three.js avatar (skin and hair colour, material swaps, lighting, animation switching) without rebuilding the scene.",
      "Integrated payments end to end: checkout and subscription flows with server-side verification and webhook-driven entitlements across renewals, failures and retries.",
      "Added guardrails to the production AI pipeline: input/output filtering against prompt injection and unsafe generations, plus multi-provider fallback (OpenAI, Gemini) so a provider outage degrades instead of breaking a session.",
      "Reduced analyst review time 25% with multi-provider LLM + TTS token streaming over an event-driven Node.js pipeline with per-provider latency instrumentation (LangChain).",
      "Cut dashboard load time 40% by replacing monolithic polling with event-driven services across 3 dashboards; zero-downtime deploys over 10+ releases via GitHub Actions CI/CD with test gates and Docker image versioning.",
    ],
    tags: ["Node.js", "TypeScript", "Three.js", "Web Audio", "LangChain", "OpenAI", "Gemini", "Payments", "Docker", "CI/CD"],
  },
  {
    title: "Freelance Software Engineer",
    company: "Independent",
    date: "Mar 2025 — Jul 2025",
    location: "Contract",
    accent: "#A78BFA",
    summary:
      "Delivered full-stack and AI products solo for paying clients, end to end.",
    points: [
      "Built an AI document assistant (OpenAI + PostgreSQL + React) handling 100+ daily queries — cut client manual processing by 3 hrs/day, delivered solo in 6 weeks.",
      "Containerised and deployed 3 client APIs on DigitalOcean with Docker, JWT-secured auth and MongoDB/PostgreSQL — zero reported auth failures.",
      "Shipped 4 full-stack systems across web and mobile in 5 months, each on time, using reusable component libraries that cut setup time 35%.",
    ],
    tags: ["React", "PostgreSQL", "OpenAI", "Docker", "JWT"],
  },
  {
    title: "Frontend Developer",
    company: "Zimension 3D Technologies",
    date: "Mar 2023 — Dec 2024",
    location: "Full-time",
    accent: "#F472B6",
    summary:
      "Optimised browser-based 3D rendering and hardened a production React app.",
    points: [
      "Improved 3D scene FPS 45% by redesigning the Three.js rendering pipeline with geometry instancing, level-of-detail switching and texture atlasing (verified in Chrome DevTools).",
      "Reduced CVEs from 3 to 0 by overhauling access control and input sanitisation, verified via internal security audit.",
      "Cut React re-renders 60% by refactoring state to Redux with memoised selectors (measured via React Profiler).",
      "Shipped 3 production releases with zero rollbacks over 9 months in a 5-person Agile team using JIRA.",
    ],
    tags: ["Three.js", "React", "Redux", "WebGL", "JIRA"],
  },
];

/*
 * repo: public GitHub link. Omit it for private repos; the card then shows
 * "Private repo" instead of linking out.
 * caseStudy: slug of a /work/:slug page (see src/content/caseStudies.js).
 * demo: live, playable URL. media: { video, poster } under public/media; the
 * card shows the poster and plays the muted loop on hover.
 */
const gh = (name) => `https://github.com/toakshh/${name}`;

export const featuredProjects = [
  {
    name: "Video Quality Analysis",
    tagline: "AI video quality analysis platform",
    description:
      "Reviews a video the way a continuity supervisor, sound editor, compliance reviewer and performance marketer would, then returns a scored report with timestamped findings, evidence frames and concrete fixes. Deterministic ffmpeg signal analysis runs alongside parallel Gemini reviewers, followed by cross-modal synthesis and claim verification to filter false positives. Fair-share job queue, B2B workspaces and API keys, and an eval harness that plants known defects in synthetic videos to measure recall.",
    tags: ["Node.js", "React", "Gemini / Vertex AI", "ffmpeg", "SQLite", "Tailwind"],
    accent: "#22D3EE",
    highlight: "In progress",
    caseStudy: "video-quality-analysis",
    media: { video: "/media/video-quality-analysis.mp4", poster: "/media/video-quality-analysis.jpg" },
  },
  {
    name: "Refresh",
    tagline: "AI personal stylist, shipped as an Android app",
    description:
      "Studies a user's colouring, proportions, personality and closet, then dresses them daily and redesigns their rooms. Camera try-on, AI closet tagging, trend research with Google Search grounding, guided 360° room capture with server-side panorama stitching, and plan-based feature entitlements. Expo / React Native app on a Node.js + MongoDB API with Gemini job workers, deployed with Docker and Caddy.",
    tags: ["React Native", "Expo", "Node.js", "MongoDB", "Gemini", "Docker"],
    accent: "#F472B6",
    highlight: "APK shipped",
    caseStudy: "refresh",
  },
  {
    name: "KEYSPACE",
    tagline: "3D browser FPS that teaches Redis",
    description:
      "A first-person shooter in the browser where every enemy, door and boss is backed by keys in a live, in-game Redis 7.4 emulator. Fight with a rifle and with SET, EXPIRE, ZPOPMAX and XAUTOCLAIM from an in-game terminal. Ten missions map Redis to production patterns: cache-aside, rate limiting, queues, streams with consumer groups, Lua, locks and failover.",
    tags: ["Three.js", "WebGL2", "JavaScript", "Redis", "Vite"],
    accent: "#FBBF24",
    repo: gh("k-redis3d"),
    highlight: "Redis emulator in-game",
    media: { video: "/media/keyspace.mp4", poster: "/media/keyspace.jpg" },
  },
  {
    name: "Nightlife Infra",
    tagline: "Real-time nightlife discovery and bookings",
    description:
      "Know the vibe before you arrive. Flutter app with a live venue feed, map energy heatmap, table and guestlist bookings with QR passes, rewards and a role-gated venue mode. Supabase backend with row-level security, Edge Functions and a confidence-gated energy score, plus a Next.js analytics console for club admins.",
    tags: ["Flutter", "Riverpod", "Supabase", "PostgreSQL", "Next.js"],
    accent: "#A78BFA",
    highlight: "4 cities at launch",
  },
  {
    name: "VisionAI OS",
    tagline: "Edge computer-vision platform for schools",
    description:
      "Attendance, movement, safety and exam assist on top of an evidence-first identity fusion engine. An on-premise edge node turns camera frames into reviewable events, so raw video never leaves the site. Role-based access with 2FA, Ed25519-signed OTA releases, AES-GCM encryption of PII at rest and a full simulated school day for demos.",
    tags: ["Python", "FastAPI", "SQLAlchemy", "WebSocket", "Computer Vision"],
    accent: "#3ECF8E",
    highlight: "Privacy-first edge",
  },
  {
    name: "Requestceptor",
    tagline: "Network interception and API security suite",
    description:
      "Seven Node.js services that capture, rewrite and replay HTTP traffic through a MITM proxy, with a declarative match/action rule engine, a live WebSocket traffic console, fuzzing, load testing and an 11-module vulnerability scanner (SQLi, XSS, SSRF, IDOR, CORS, CSP, auth, TLS).",
    tags: ["Node.js", "Microservices", "WebSocket", "Security"],
    accent: "#60A5FA",
    repo: gh("Requestcepter"),
    highlight: "11-module scanner",
  },
];

export const projects = [
  {
    name: "AI Esports Commentator",
    description:
      "Live caster-style commentary for CS2 and Valorant: screen capture with frame dedup, GPT-4o Vision and TTS in a ~700 ms frame-to-audio pipeline.",
    tags: ["React", "WebSocket", "GPT-4o", "TTS"],
  },
  {
    name: "Video Frame Analyzer SDK",
    description:
      "WebAssembly SDK for perceptual hashing and SSIM frame comparison, with a TypeScript fallback and a React hook.",
    tags: ["Rust", "WebAssembly", "TypeScript"],
  },
  {
    name: "Portify",
    description:
      "Cloud service and CLI that turns web builds into native Android (APK) and Windows (EXE) apps via Tauri v2, with incremental builds and an isolated build queue.",
    tags: ["Tauri v2", "Rust", "Node.js", "CLI"],
  },
  {
    name: "GitLab Secrets Scanner",
    description:
      "Scans a GitLab user's or group's public repos for committed secrets and sensitive files, with severity rules and PDF reports.",
    tags: ["Node.js", "React", "Security"],
  },
  {
    name: "3D Product Configurator",
    description:
      "Load, customise and optimise GLB/GLTF assets in the browser with glTF Transform and MeshOptimizer.",
    tags: ["React", "Three.js", "WebGL"],
    repo: gh("3js-configurator"),
  },
  {
    name: "Numerologist AI",
    description:
      "One Next.js codebase shipped to web and native via Capacitor, behind a hardened Express proxy that keeps the OpenAI key server-side.",
    tags: ["Next.js", "Capacitor", "OpenAI"],
    repo: gh("numerologistai"),
  },
  {
    name: "ChatBranch",
    description:
      "Chrome MV3 extension to branch ChatGPT, Claude and Gemini conversations while carrying context across tabs.",
    tags: ["TypeScript", "React", "Chrome MV3"],
    repo: gh("chat-branching"),
  },
  {
    name: "Ultron AI SDK",
    description:
      "JS/TS SDK for real-time AI vision, screen commentary, sessions and TTS over WebSocket, bundled with Rollup.",
    tags: ["TypeScript", "Socket.IO", "Rollup"],
  },
  {
    name: "RAG Explorer",
    description:
      "Visualise retrieval-augmented generation: inspect chunks, embeddings and similarity scores as queries run.",
    tags: ["React", "Vite", "RAG"],
    repo: gh("explore-rag"),
  },
  {
    name: "Personal Tokenizer",
    description:
      "A byte-pair tokenizer written from scratch to understand LLM internals: vocab building, merges, encode and decode.",
    tags: ["TypeScript", "LLM internals"],
    repo: gh("tokenization_unique"),
  },
  {
    name: "Car Commerce",
    description:
      "Next.js car marketplace with a Prisma data layer and Gemini-powered listing assistance.",
    tags: ["Next.js", "Prisma", "Gemini"],
    repo: gh("car-commerce"),
  },
];

export const education = [
  {
    title: "GenAI Cohort",
    org: "Chai aur Code",
    year: "2025",
    note: "Applied LLMs, RAG, agents & tokenizer internals.",
  },
  {
    title: "Full Stack Fellowship",
    org: "Crio.do",
    year: "2023",
    note: "Project-based MERN engineering fellowship.",
  },
  {
    // title: "BA, English Literature",
    title: "BCA",
    org: "L.N.M University",
    year: "2018-2021",
    note: "",
  },
];

export const socialLinks = [
  { name: "GitHub", link: profile.github },
  { name: "LinkedIn", link: profile.linkedin },
  { name: "Email", link: `mailto:${profile.email}` },
];

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "lab", label: "Lab" },
  { id: "contact", label: "Contact" },
];
