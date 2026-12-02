import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { caseStudies, findCaseStudy } from "../content/caseStudies";
import Reveal from "../components/Reveal";

const Flow = ({ steps }) => (
  <ol className="grid gap-px bg-paper/12 border border-paper/12 my-8 lg:grid-flow-col lg:auto-cols-fr">
    {steps.map((s, i) => (
      <li key={s.title} className="relative bg-ink p-5">
        <span className="label text-ember">{String(i + 1).padStart(2, "0")}</span>
        <p className="display text-xl text-paper mt-2">{s.title}</p>
        <p className="text-sm text-paper-faint mt-2 leading-relaxed">{s.detail}</p>
        {i < steps.length - 1 && (
          <span
            aria-hidden
            className="absolute z-10 text-ember left-1/2 -bottom-3 -translate-x-1/2 rotate-90 lg:rotate-0 lg:left-auto lg:-right-2.5 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0"
          >
            →
          </span>
        )}
      </li>
    ))}
  </ol>
);

const Table = ({ head, rows }) => (
  <div className="my-8 overflow-x-auto border border-paper/12">
    <table className="w-full text-left text-sm min-w-[520px]">
      <thead>
        <tr className="border-b border-paper/12">
          {head.map((h) => (
            <th key={h} className="label !text-[10px] font-normal p-4">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-paper/12 last:border-b-0">
            {r.map((c, j) => (
              <td key={j} className={`p-4 align-top leading-relaxed ${j === 0 ? "text-paper" : "text-paper-dim"}`}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Block = ({ b }) => {
  if (b.p) return <p className="text-paper-dim text-lg leading-relaxed my-5">{b.p}</p>;
  if (b.list)
    return (
      <ul className="my-6 space-y-4">
        {b.list.map((item) => (
          <li key={item} className="flex gap-3 text-paper-dim leading-relaxed">
            <span className="text-ember mt-0.5 shrink-0">→</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  if (b.flow) return <Flow steps={b.flow} />;
  if (b.table) return <Table {...b.table} />;
  if (b.image)
    return (
      <figure className="my-8">
        <a href={b.image.src} target="_blank" rel="noreferrer" data-cursor="view" data-cursor-label="Zoom">
          <img
            src={b.image.src}
            alt={b.image.alt}
            loading="lazy"
            className="w-full border border-paper/12 bg-paper"
          />
        </a>
        {b.image.caption && <figcaption className="label !normal-case !tracking-normal mt-3">{b.image.caption}</figcaption>}
      </figure>
    );
  if (b.callout)
    return (
      <div className="my-8 border-l-2 border-ember pl-5 py-1">
        <p className="text-paper text-lg leading-relaxed">{b.callout}</p>
        <Link to="/#lab" data-cursor="hover" className="label ember-link inline-block mt-3">
          Open the lab ↗
        </Link>
      </div>
    );
  return null;
};

const NotFound = () => (
  <section className="container-x min-h-[70vh] pt-40">
    <p className="label">404</p>
    <h1 className="display text-5xl text-paper mt-4">That case study doesn&apos;t exist.</h1>
    <Link to="/#projects" className="btn-outline mt-10 inline-flex" data-cursor="hover">
      See all work
    </Link>
  </section>
);

const CaseStudy = () => {
  const { slug } = useParams();
  const cs = findCaseStudy(slug);

  useEffect(() => {
    if (!cs) return;
    const prev = document.title;
    document.title = `${cs.title} - Akshat Anand`;
    return () => {
      document.title = prev;
    };
  }, [cs]);

  if (!cs) return <NotFound />;

  const idx = caseStudies.indexOf(cs);
  const next = caseStudies[(idx + 1) % caseStudies.length];

  return (
    <main>
      <article className="container-x pt-32 sm:pt-40 pb-24">
        <Link to="/#projects" data-cursor="hover" className="label ember-link">
          ← All work
        </Link>

        <p className="label mt-12">{cs.kicker}</p>
        <h1 className="display font-light text-paper text-[clamp(2.8rem,9vw,7.5rem)] mt-4 leading-[0.95]">
          {cs.title}
          <span className="text-ember">.</span>
        </h1>
        <p className="mt-8 max-w-3xl text-xl sm:text-2xl text-paper-dim leading-relaxed">{cs.summary}</p>

        <dl className="mt-14 grid sm:grid-cols-[1fr_1fr_2fr] gap-px bg-paper/12 border border-paper/12">
          <div className="bg-ink p-5">
            <dt className="label">Role</dt>
            <dd className="text-paper mt-2">{cs.role}</dd>
          </div>
          <div className="bg-ink p-5">
            <dt className="label">When</dt>
            <dd className="text-paper mt-2">{cs.period}</dd>
          </div>
          <div className="bg-ink p-5">
            <dt className="label">Stack</dt>
            <dd className="mt-3 flex flex-wrap gap-2">
              {cs.stack.map((t) => (
                <span key={t} className="label !text-[10px] border border-paper/15 rounded-full px-3 py-1">
                  {t}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className={`mt-px grid gap-px bg-paper/12 border border-paper/12 border-t-0 sm:grid-cols-2 ${cs.metrics.length > 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {cs.metrics.map((m) => (
            <div key={m.label} className="bg-ink p-6">
              <p className="display text-4xl sm:text-5xl text-paper">{m.value}</p>
              <p className="text-sm text-paper-faint mt-2 leading-snug">{m.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 max-w-4xl">
          {cs.sections.map((s, i) => (
            <Reveal key={s.heading} as="section" className="mt-16 first:mt-0">
              <div className="flex items-center gap-4 label mb-5">
                <span className="text-ember">{String(i + 1).padStart(2, "0")}</span>
                <span className="rule max-w-[60px]" />
              </div>
              <h2 className="display font-light text-paper text-[clamp(1.8rem,4vw,3rem)]">{s.heading}</h2>
              {s.blocks.map((b, j) => (
                <Block key={j} b={b} />
              ))}
            </Reveal>
          ))}
        </div>

        <div className="mt-28 border-t border-paper/12 pt-10 flex flex-col sm:flex-row gap-6 sm:items-end sm:justify-between">
          <div>
            <p className="label">Next case study</p>
            <Link
              to={`/work/${next.slug}`}
              data-cursor="hover"
              className="display text-4xl sm:text-6xl font-light text-paper-dim hover:text-paper transition-colors mt-3 inline-block"
            >
              {next.title} ↗
            </Link>
          </div>
          <Link to="/#contact" data-cursor="hover" className="btn-outline">
            Talk about this
          </Link>
        </div>
      </article>
    </main>
  );
};

export default CaseStudy;
