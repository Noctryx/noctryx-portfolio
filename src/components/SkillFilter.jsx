import { PROJECTS } from "../data/projects";
import { SKILL_DETAILS, SKILL_GROUPS } from "../data/skills";
const practice = "https://github.com/Noctryx/dsa-practice";
export function SkillFilter({
  skills = SKILL_GROUPS,
  selectedSkill,
  onSelectSkill,
  professional = false,
}) {
  const matches = PROJECTS.filter((p) => p.skills.includes(selectedSkill));
  return (
    <div className="inventory-v2">
      <p>Select a skill to see where I used it and explore the source code.</p>
      <div className="skill-grid">
        {skills.map((group, i) => (
          <div key={group.key}>
            <h3>
              {professional
                ? [
                    "Frontend",
                    "Backend & languages",
                    "Tools & data",
                    "Engineering",
                  ][i]
                : group.icon + " " + group.label}
            </h3>
            <div>
              {group.skills.map((skill) => (
                <button
                  type="button"
                  key={skill}
                  aria-pressed={skill === selectedSkill}
                  onClick={() =>
                    onSelectSkill(selectedSkill === skill ? null : skill)
                  }
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {selectedSkill && (
        <aside aria-live="polite">
          <button className="float-right" onClick={() => onSelectSkill(null)}>
            Clear ×
          </button>
          <strong>{selectedSkill}</strong>
          <p>{SKILL_DETAILS[selectedSkill]?.usedIn}</p>
          {matches.map((p) => (
            <div key={p.title}>
              <a href={p.details.github} target="_blank" rel="noreferrer">
                {p.title} ↗
              </a>{" "}
              · {p.study.solution}
            </div>
          ))}
          {!matches.length && (
            <a href={practice}>C++ algorithms and practice solutions ↗</a>
          )}
          {matches.length > 0 && (
            <a href="#projects">View matching projects ↓</a>
          )}
        </aside>
      )}
    </div>
  );
}
