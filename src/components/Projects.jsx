import { useState } from "react";
import { Link } from "react-router-dom";
import { featuredProjects, projects, profile } from "../constants";
import { caseStudies } from "../content/caseStudies";
import Reveal from "./Reveal";
import RevealText from "./RevealText";
import ProjectMedia from "./ProjectMedia";

const Action = ({ to, href, children, primary }) => {
  const cls = `label !text-[11px] inline-flex items-center gap-1.5 ${
    primary ? "!text-ember hover:!text-paper" : "hover:!text-paper"
  } transition-colors`;
  if (to)
    return (
      <Link to={to} data-cursor="hover" className={cls}>
        {children} ↗
      </Link>
    );
  return (
    <a href={href} target="_blank" rel="noreferrer" data-cursor="hover" className={cls}>
      {children} ↗
    </a>
  );
};

const Featured = ({ p, n }) => {
  const [hover, setHover] = useState(false);
  const hasMedia = Boolean(p.media?.poster);

  return (
    <div
      className="group border-t border-paper/12 py-9 sm:py-11"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        className={`grid gap-x-8 gap-y-6 items-start ${
          hasMedia ? "lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]" : "sm:grid-cols-[auto_1fr_auto]"
        }`}
      >
        <span className="label pt-2">({String(n).padStart(2, "0")})</span>

        <div className="transition-transform duration-500 ease-out group-hover:translate-x-2 min-w-0">
          <h3 className="display text-4xl sm:text-6xl font-light text-paper-dim group-hover:text-paper transition-colors duration-300">
            {p.name}
          </h3>
          <p className="mt-2 italic display text-xl text-ember/90">{p.tagline}</p>
          <p className="mt-4 max-w-2xl text-paper-dim leading-relaxed">{p.description}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {p.tags.map((t) => (
              <span key={t} className="label !text-[10px] border border-paper/15 rounded-full px-3 py-1">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            {p.caseStudy && (
              <Action to={`/work/${p.caseStudy}`} primary>
                Read the case study
              </Action>
            )}
            {p.demo && (
              <Action href={p.demo} primary={!p.caseStudy}>
                Play it live
              </Action>
            )}
            {p.repo ? <Action href={p.repo}>Code</Action> : <span className="label !text-[10px] text-paper-faint">Private repo</span>}
            {hasMedia && <span className="label !text-[10px]">{p.highlight}</span>}
          </div>
        </div>

        {hasMedia ? (
          <ProjectMedia media={p.media} name={p.name} active={hover} />
        ) : (
          <span className="label sm:text-right hidden sm:block pt-3">{p.highlight}</span>
        )}
      </div>
    </div>
  );
};

/* Links out to the repo when it is public; private projects render as a plain block. */
const MoreWorkItem = ({ p }) => {
  const body = (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <span className="display text-2xl text-paper-dim group-hover:text-paper transition-colors group-hover:translate-x-1 duration-300">
          {p.name}
        </span>
        <span className="label !text-[10px] shrink-0 text-paper-faint group-hover:text-ember transition-colors">
          {p.repo ? "Code ↗" : "Private"}
        </span>
      </div>
      <p className="mt-2 text-sm text-paper-faint leading-relaxed">{p.description}</p>
      <p className="label !text-[10px] mt-3">{p.tags.join(" · ")}</p>
    </>
  );
  const cls = "group block py-6 border-b border-paper/12 h-full";
  return p.repo ? (
    <a href={p.repo} target="_blank" rel="noreferrer" data-cursor="view" data-cursor-label="GitHub" className={cls}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
};

const Projects = () => {
  return (
    <section id="projects" className="relative py-28 sm:py-40 bg-ink-800/40">
      <div className="container-x">
        <div className="flex items-center gap-4 label mb-12">
          <span className="text-ember">04</span>
          <span className="rule max-w-[60px]" />
          <span>Selected Work</span>
        </div>

        <RevealText
          as="h2"
          className="display font-light text-paper text-[clamp(2rem,6vw,4.6rem)] mb-10"
          lines={[<>Built &amp; <span className="italic">shipped.</span></>]}
        />

        <div className="border-b border-paper/12">
          {featuredProjects.map((p, i) => (
            <Reveal key={p.name} delay={i * 70}>
              <Featured p={p} n={i + 1} />
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="label mt-20 mb-6">Case studies</p>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-px bg-paper/12 border border-paper/12">
          {caseStudies.map((c, i) => (
            <Reveal key={c.slug} delay={i * 70} className="h-full">
              <Link
                to={`/work/${c.slug}`}
                data-cursor="view"
                data-cursor-label="Read"
                className="group flex flex-col h-full bg-ink p-6 sm:p-8 hover:bg-ink-800 transition-colors"
              >
                <span className="label !text-[10px]">{c.kicker}</span>
                <span className="display text-3xl text-paper mt-4 group-hover:translate-x-1 transition-transform duration-300">
                  {c.title}
                </span>
                <span className="text-sm text-paper-faint mt-3 leading-relaxed flex-1">{c.summary}</span>
                <span className="label !text-[11px] !text-ember mt-6">Read ↗</span>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="label mt-20 mb-2">More work</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 gap-x-12">
          {projects.map((p, i) => (
            <Reveal key={p.name} delay={(i % 2) * 60}>
              <MoreWorkItem p={p} />
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-14">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              data-cursor="hover"
              className="btn-outline"
            >
              Everything on GitHub ↗
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Projects;
