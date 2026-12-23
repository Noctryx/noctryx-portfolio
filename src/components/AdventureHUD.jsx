import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Pause, Play } from "lucide-react";

const CHECKPOINTS = [
  ["about", "Character"],
  ["skills", "Inventory"],
  ["projects", "Quests"],
  ["experience", "Stats"],
  ["contact", "Guild"],
];

const TECH_LOADOUT = [
  "REACT", "TYPESCRIPT", "PYTHON", "FASTAPI", "FIREBASE",
  "GEMINI API", "GIT", "OPEN SOURCE", "BUILD IN PUBLIC",
];

export function CheckpointRail({ section, progress }) {
  return (
    <nav aria-label="Adventure checkpoints" className="adventure-checkpoints">
      <div aria-hidden="true" className="checkpoint-track">
        <motion.div className="checkpoint-fill" style={{ scaleY: progress }} />
      </div>
      {CHECKPOINTS.map(([id, label], index) => (
        <a key={id} href={"#" + id} aria-label={label + " checkpoint"}
          aria-current={section === id ? "location" : undefined}
          className="checkpoint-link">
          <span className="checkpoint-node" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <span className="checkpoint-label" aria-hidden="true">{label}</span>
        </a>
      ))}
    </nav>
  );
}

export function LoadoutTicker() {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.25 });
  const [paused, setPaused] = useState(false);
  return (
    <section ref={ref} className="loadout-hud" aria-label="Technical loadout">
      <div className="loadout-hud-header">
        <span><span className="loadout-led" aria-hidden="true" /> SYSTEM LOADOUT</span>
        <button type="button" className="loadout-toggle"
          aria-label={paused ? "Resume scrolling tech stack" : "Pause scrolling tech stack"}
          onClick={() => setPaused((previous) => !previous)}>
          {paused ? <Play aria-hidden="true" size={14} /> : <Pause aria-hidden="true" size={14} />}
        </button>
      </div>
      <div className="loadout-viewport">
        <div className="loadout-track" data-running={inView && !paused}>
          {[0, 1].map((copy) => (
            <div className="loadout-run" key={copy} aria-hidden={copy === 1 ? "true" : undefined}>
              {TECH_LOADOUT.map((label) => <span key={label}>{label}<span aria-hidden="true" className="loadout-separator"> ◆ </span></span>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
