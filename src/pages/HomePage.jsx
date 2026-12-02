import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/Hero";
import About from "../components/About";
import Skills from "../components/Skills";
import Experience from "../components/Experience";
import Projects from "../components/Projects";
import LipSyncLab from "../components/LipSyncLab";
import Contact from "../components/Contact";

const HomePage = () => {
  const { hash } = useLocation();

  // Arriving from a case study as "/#projects": scroll once the section exists.
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 60);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <main>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <LipSyncLab />
      <Contact />
    </main>
  );
};

export default HomePage;
