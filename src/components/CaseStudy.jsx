import { ArrowUpRight, Code2 } from "lucide-react";
export function CaseStudy({ project, flagship = false, compact = false }) {
  const { study, details, title, role, stack } = project;
  return (
    <article className={"case-study " + (flagship ? "flagship" : "")}>
      <div>
        {flagship && (
          <span className="eyebrow">Flagship project / VIBE2SHIP</span>
        )}
        {(flagship || compact) && <h3>{title}</h3>}
        <p className="case-question">{study.question}</p>
        <p>{study.solution}</p>
        {(flagship || compact) && (
          <p>
            <strong>My role </strong>
            {role}
          </p>
        )}
        {(flagship || compact) && (
          <p>
            <strong>Result </strong>
            {project.impact}
          </p>
        )}
        <p className="case-stack">{stack}</p>
        <div className="case-links">
          <a href={details.github} target="_blank" rel="noreferrer">
            <Code2 size={16} />
            Source code
          </a>
          {study.sandbox && (
            <a href={study.sandbox} target="_blank" rel="noreferrer">
              Try sandbox <ArrowUpRight size={16} />
            </a>
          )}
          {details.live && (
            <a href={details.live} target="_blank" rel="noreferrer">
              Live demo <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
      <figure>
        <video
          aria-label={title + " walkthrough"}
          controls
          playsInline
          preload="none"
          poster={"/cases/" + study.id + ".webp"}
          src={"/cases/" + study.id + ".mp4"}
          width="1280"
          height="800"
        />
        <figcaption>
          {study.note} {study.alt}
        </figcaption>
      </figure>
      <div className="flow-wrap">
        <span className="eyebrow">System flow</span>
        <ol className="flow">
          {study.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
      <details>
        <summary>Explore {details.features.length} features</summary>
        <ul>
          {details.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </details>
    </article>
  );
}
