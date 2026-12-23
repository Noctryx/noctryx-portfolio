import "../profile.css";
import { useState } from "react";
import { PROJECTS } from "../data/projects";
import { timeline, highlights, resume, email } from "../data/profile";
import { CaseStudy } from "./CaseStudy";
import { RecruiterSkills } from "./RecruiterSkills";
import { ContactForm } from "./ContactForm";
import portrait from "../assets/pfp.webp";

export function Timeline() {
  return (
    <div className="career">
      <span className="eyebrow">Experience & education</span>
      <h2>My timeline</h2>
      <ol>
        {timeline.map(([date, title, body]) => (
          <li key={date}>
            <span>{date}</span>
            <div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="highlights">
        {highlights.map(([title, body]) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
export default function Recruiter() {
  const [skill, select] = useState(null);
  const projects = PROJECTS.filter((p) => !skill || p.skills.includes(skill));
  return (
    <div className="recruiter">
      <a className="skip-content" href="#top">Skip to résumé and experience</a>
      <nav>
        <div>
          <a href="#top" className="wordmark">
            NOCTRYX
          </a>
          <div className="recruit-links">
            {["Experience", "Skills", "Projects", "Contact"].map((label) => (
              <a key={label} href={"#" + label.toLowerCase()}>
                {label}
              </a>
            ))}
          </div>
          <a className="mode-link" href="/">
            Adventure Mode
          </a>
        </div>
      </nav>
      <main id="top" tabIndex={-1}>
        <header>
          <div>
            <span className="eyebrow">Full-stack developer · Applied AI</span>
            <h1>
              Venkata Srinivas
              <br />
              Pallerumudi
            </h1>
            <p>
              I build web applications with React, TypeScript and Node.js. My
              recent work includes a civic reporting platform and a planner that
              works across devices.
            </p>
            <div className="case-links">
              <a href={resume}>View résumé ↗</a>
              <a href="#projects">Selected work ↓</a>
              <a href={"mailto:" + email}>Email me</a>
            </div>
          </div>
          <img alt="Venkata Srinivas Pallerumudi" src={portrait} width={1440} height={810} decoding="async" fetchPriority="high" />
        </header>
        <section id="experience">
          <Timeline />
        </section>
        <section id="skills">
          <h2>Skills in practice</h2>
          <RecruiterSkills selectedSkill={skill} onSelectSkill={select} />
        </section>
        <section id="projects">
          <h2>Selected work</h2>
          {skill && (
            <button className="mode-link" onClick={() => select(null)}>
              Clear {skill} filter ×
            </button>
          )}
          {projects.map((p) => (
            <CaseStudy
              project={p}
              key={p.title}
              compact
              flagship={p.study.id === "civic"}
            />
          ))}
          {!projects.length && (
            <p>
              Explore my{" "}
              <a href="https://github.com/Noctryx/dsa-practice">
                C++ practice repository ↗
              </a>
            </p>
          )}
        </section>
        <section id="contact">
          <h2>Get in touch</h2>
          <div className="case-links">
            <a href={"mailto:" + email}>{email}</a>
            <a href="https://github.com/Noctryx">GitHub</a>
            <a href="https://www.linkedin.com/in/venky1814">LinkedIn</a>
          </div>
          <ContactForm professional />
        </section>
      </main>
    </div>
  );
}
