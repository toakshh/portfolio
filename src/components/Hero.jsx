import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { profile, heroProofs } from "../constants";
import Magnetic from "./Magnetic";

const HeroScene = lazy(() => import("./HeroScene"));

/*
 * The WebGL scene is the heaviest thing on the page (~800 KB of three.js), so it
 * is never on the critical path: the hero paints with a CSS poster, and the
 * scene loads once the browser is idle. Devices that ask for less motion or
 * less data, or are low on memory, keep the poster for good.
 */
const canRun3D = () => {
  if (typeof window === "undefined") return false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection?.saveData;
  const lowMemory = navigator.deviceMemory && navigator.deviceMemory <= 2;
  return !reduceMotion && !saveData && !lowMemory;
};

const useDeferred3D = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!canRun3D()) return;
    const start = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(start, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1200);
    return () => clearTimeout(id);
  }, []);
  return ready;
};

/* Stops the render loop while the hero is scrolled out of view. */
const useInView = (ref) => {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return inView;
};

const RoleTicker = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % profile.roles.length), 2800);
    return () => clearInterval(t);
  }, []);
  return (
    <span key={i} className="inline-block animate-[fade_.6s_ease]">
      {profile.roles[i]}
    </span>
  );
};

const Hero = () => {
  const sectionRef = useRef(null);
  const show3D = useDeferred3D();
  const inView = useInView(sectionRef);
  const [sceneMounted, setSceneMounted] = useState(false);

  return (
    <section ref={sectionRef} id="home" className="relative min-h-[100svh] w-full flex flex-col">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          aria-hidden
          className={`hero-poster absolute inset-0 transition-opacity duration-1000 ${
            sceneMounted ? "opacity-0" : "opacity-100"
          }`}
        />
        <div className="absolute right-0 top-0 h-full w-full">
          {show3D && (
            <Suspense fallback={null}>
              <HeroScene active={inView} onReady={() => setSceneMounted(true)} />
            </Suspense>
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-transparent lg:to-ink/0" />
      </div>

      <div className="container-x w-full relative z-10 pt-28 sm:pt-32 flex justify-between label">
        <span>Full-stack &amp; AI engineer</span>
        <span className="hidden sm:inline text-emerald-400">● {profile.availability}</span>
      </div>

      <div className="container-x w-full relative z-10 flex-1 flex flex-col justify-center py-10">
        <h1 className="display font-light text-paper text-[clamp(3.2rem,13vw,11rem)]">
          <span className="block overflow-hidden">
            <span className="block hero-rise" style={{ animationDelay: "0.05s" }}>Akshat</span>
          </span>
          <span className="block overflow-hidden">
            <span className="block italic hero-rise" style={{ animationDelay: "0.16s" }}>
              Anand<span className="text-ember">.</span>
            </span>
          </span>
        </h1>

        <div className="mt-8 max-w-2xl">
          <p className="text-lg sm:text-xl text-paper-dim leading-relaxed">
            I build things that are hard to fake. Recently:
          </p>
          <ul className="mt-4 space-y-2.5">
            {heroProofs.map((p, i) => (
              <li
                key={p.text}
                className="hero-fade flex gap-3 text-base sm:text-lg text-paper leading-snug"
                style={{ animationDelay: `${0.35 + i * 0.1}s` }}
              >
                <span className="text-ember shrink-0">→</span>
                <span>
                  {p.text}
                  {p.href &&
                    (p.href.startsWith("/") ? (
                      <Link to={p.href} data-cursor="hover" className="ml-2 label !text-[10px] ember-link whitespace-nowrap">
                        {p.cta} ↗
                      </Link>
                    ) : (
                      <a href={p.href} data-cursor="hover" className="ml-2 label !text-[10px] ember-link whitespace-nowrap">
                        {p.cta} ↗
                      </a>
                    ))}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic strength={0.35}>
              <a href="#projects" data-cursor="hover" className="btn-solid">
                Selected work
              </a>
            </Magnetic>
            <Magnetic strength={0.35}>
              <a href="#contact" data-cursor="hover" className="btn-outline">
                Get in touch
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div className="container-x w-full relative z-10 pb-8 flex items-end justify-between">
        <div className="hidden sm:flex items-center gap-3 label">
          <span className="text-paper-dim normal-case tracking-normal font-mono text-lg">
            <RoleTicker />
          </span>
        </div>
        <a href="#about" data-cursor="hover" className="label ember-link flex items-center gap-2">
          <span className="inline-block animate-bounce">↓</span> Scroll
        </a>
      </div>
    </section>
  );
};

export default Hero;
