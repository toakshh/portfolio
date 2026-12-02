import { featuredProjects, projects, profile } from "../constants";
import Reveal from "./Reveal";
import RevealText from "./RevealText";

/* Links out to the repo when it is public; private projects render as a plain block. */
const ProjectLink = ({ repo, className, children }) =>
  repo ? (
    <a
      href={repo}
      target="_blank"
      rel="noreferrer"
      data-cursor="view"
      data-cursor-label="GitHub"
      className={className}
    >
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );

const Featured = ({ p, n }) => (
  <ProjectLink repo={p.repo} className="group block border-t border-paper/12 py-9 sm:py-11">
    <div className="grid sm:grid-cols-[auto_1fr_auto] gap-x-8 gap-y-4 items-start">
      <span className="label pt-2">({String(n).padStart(2, "0")})</span>

      <div className="transition-transform duration-500 ease-out group-hover:translate-x-2">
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
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 sm:text-right">
        <span className="label">{p.highlight}</span>
        {p.repo ? (
          <span className="text-3xl text-paper-dim group-hover:text-ember transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">
            ↗
          </span>
        ) : (
          <span className="label !text-[10px] text-paper-faint">Private repo</span>
        )}
      </div>
    </div>
  </ProjectLink>
);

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
          <p className="label mt-16 mb-2">More work</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 gap-x-12">
          {projects.map((p, i) => (
            <Reveal key={p.name} delay={(i % 2) * 60}>
              <ProjectLink repo={p.repo} className="group block py-6 border-b border-paper/12 h-full">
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
              </ProjectLink>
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
