import { BriefcaseBusiness } from "lucide-react";
import pfp from "./assets/pfp.webp";
import { useRPGSounds } from "./hooks/useRPGSounds";
import { ParticleConstellation } from "./components/ParticleConstellation";
import { BossIntro } from "./components/BossIntro";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, MotionConfig, useMotionValue } from "framer-motion";
import { useTheme } from "./hooks/useTheme";
import { MobileNav } from "./components/MobileNav";
import { CheckpointRail, LoadoutTicker } from "./components/AdventureHUD";
import { TypedText } from "./components/TypedText";
import { SkillFilter } from "./components/SkillFilter";
import { ContactForm } from "./components/ContactForm";
import { ToastContainer } from "./components/Toast";
import { CharacterSheet } from "./components/CharacterSheet";
import { AchievementBadge } from "./components/AchievementBadge";
import { QuestLog } from "./components/QuestLog";
import { StatsCard } from "./components/StatsCard";
import { ArcaneButton } from "./components/ArcaneButton";
import { Footer } from "./components/Footer";
import { CurrentlyBuilding } from "./components/CurrentlyBuilding";
import { copyToClipboard } from "./utils/copyToClipboard";
import { CLASSES } from "./data/classes";
import { SKILL_GROUPS } from "./data/skills";
import { PROJECTS } from "./data/projects";
import { ACHIEVEMENTS } from "./data/achievements";
import { calculateTotalXP } from "./utils/levelingSystem";
import { FiGithub, FiLinkedin, FiMail, FiInstagram } from "react-icons/fi";

import inventoryIcon from "./assets/inventory-backpack.svg";

const EFFECTS_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const INTRO_KEY = "noctryx-intro-seen";

function subscribeEffects(callback) {
  const media = window.matchMedia(EFFECTS_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function effectsAllowed() {
  return window.matchMedia(EFFECTS_QUERY).matches;
}

function shouldSkipIntro() {
  if (location.hash || !effectsAllowed()) return true;
  try { return sessionStorage.getItem(INTRO_KEY) === "1"; }
  catch { return false; }
}

// The actual cursor position is updated through MotionValues, not React state.
// Keep the native I-beam, media controls and accessible cursor on native inputs.
function CursorEffects() {
  const pointer = useRef({ x: 0, y: 0, active: false });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(0);
  const ringRef = useRef(null);

  useEffect(() => {
    const layout = document.querySelector(".adventure-layout");
    let mode = "native";
    let previousTarget = null;
    let ownsPointer = false;
    const nativeSelector = "input, textarea, select, [contenteditable], video, iframe, [data-native-cursor]";
    const interactiveSelector = 'a, button, summary, [role="button"], [role="link"]';
    const setMode = (next) => {
      if (next === mode) return;
      mode = next;
      // Keep the root's cursor styling stable; native form controls override it
      // in CSS. Only show/hide the small decorative overlay on target changes.
      pointer.current.active = next !== "native";
      opacity.set(next === "native" ? 0 : 1);
      ringRef.current?.style.setProperty("--ring-scale", next === "interactive" ? "2.6" : "1");
    };
    const move = (event) => {
      if (event.pointerType === "touch") { leave(); return; }
      pointer.current.x = event.clientX;
      pointer.current.y = event.clientY;
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target instanceof Element ? event.target : null;
      const inLayout = Boolean(target && layout?.contains(target));
      if (inLayout !== ownsPointer) {
        ownsPointer = inLayout;
        layout?.classList.toggle("has-rpg-cursor", inLayout);
      }
      if (target !== previousTarget || mode === "native") {
        previousTarget = target;
        if (!inLayout || target.closest(nativeSelector))
          setMode("native");
        else setMode(target.closest(interactiveSelector) ? "interactive" : "normal");
      }
    };
    const leave = () => {
      previousTarget = null;
      ownsPointer = false;
      layout?.classList.remove("has-rpg-cursor");
      setMode("native");
    };
    const keyboard = (event) => { if (event.key === "Tab") leave(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("keydown", keyboard);
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", leave);
    return () => {
      leave();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", keyboard);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", leave);
    };
  }, [x, y, opacity]);

  return (
    <>
      <ParticleConstellation pointer={pointer} />
      <motion.div aria-hidden="true" className="adventure-cursor-glow"
        style={{ x, y, opacity }} />
      <motion.div ref={ringRef} aria-hidden="true" className="adventure-cursor-ring"
        style={{ x, y, opacity }}><span className="adventure-cursor-core" /></motion.div>
    </>
  );
}

function RecruiterLink() {
  return (
    <a className="recruiter-shortcut" href="/?mode=recruiter">
      <BriefcaseBusiness size={15} aria-hidden="true" />
      Recruiter Mode
    </a>
  );
}

export default function NoctryxPortfolio() {
  const { isDark } = useTheme();
  const { playClassSwitch, playQuestOpen, playSkillSelect, playSkillDeselect } =
    useRPGSounds();
  const [activeSection, setActiveSection] = useState("about");
  const [toasts, setToasts] = useState([]);
  const [selectedClass, setSelectedClass] = useState("GENERALIST");
  const [selectedSkill, setSelectedSkill] = useState(null);
  const effects = useSyncExternalStore(subscribeEffects, effectsAllowed, () => false);
  const [introComplete, setIntroComplete] = useState(shouldSkipIntro);
  const finishIntro = useCallback(() => {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* storage optional */ }
    setIntroComplete(true);
  }, []);
  const showIntro = !introComplete && effects;
  const activeSectionRef = useRef("about");
  const scrollProgress = useMotionValue(0);

  const classConfig = CLASSES[selectedClass] ?? CLASSES.GENERALIST;

  const orderedProjects = [...PROJECTS].sort((left, right) => {
    const leftPriority = classConfig.projectPriority.indexOf(left.title);
    const rightPriority = classConfig.projectPriority.indexOf(right.title);
    return (
      (leftPriority === -1 ? 999 : leftPriority) -
      (rightPriority === -1 ? 999 : rightPriority)
    );
  });

  const filteredProjects = selectedSkill
    ? orderedProjects.filter((project) =>
        project.skills.includes(selectedSkill),
      )
    : orderedProjects;

  const orderedSkills = SKILL_GROUPS.map((group) => ({
    ...group,
    skills: [...group.skills].sort((left, right) => {
      const leftPriority = classConfig.skillPriority.indexOf(left);
      const rightPriority = classConfig.skillPriority.indexOf(right);
      return (
        (leftPriority === -1 ? 999 : leftPriority) -
        (rightPriority === -1 ? 999 : rightPriority)
      );
    }),
  }));

  const totalXP = calculateTotalXP(orderedProjects, ACHIEVEMENTS);
  const featuredProject =
    orderedProjects.find(
      (project) => project.title === classConfig.featuredProject,
    ) ?? orderedProjects[0];

  const addToast = (message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const smoothScrollTo = (elementId) => {
    const element = document.getElementById(elementId);
    if (!element) return;
    // Use the browser's single, interruptible scrolling animation for both modes.
    // The section's scroll margin accounts for the fixed navigation.
    element.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
    if (location.hash !== "#"+elementId) history.pushState(null, "", "#"+elementId);
  };

  useEffect(() => {
    const ids = ["about", "skills", "projects", "experience", "contact"];
    let frame = 0;
    let idle = 0;
    const layout = document.querySelector(".adventure-layout");
    const update = () => {
      frame = 0;
      const nav = document.querySelector(".adventure-nav");
      const line = (nav?.offsetHeight ?? 80) + 36;
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.set(Math.min(1, Math.max(0, window.scrollY / scrollable)));
      let current = ids[0];
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
        current = "contact";
      }
      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onScroll = () => {
      if (layout && layout.dataset.scrolling !== "true") layout.dataset.scrolling = "true";
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        if (layout) delete layout.dataset.scrolling;
      }, 140);
      queue();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(queue) : null;
    if (layout) observer?.observe(layout);
    queue();
    // This entry is loaded dynamically; restore a shared section URL after mount.
    const initialId = location.hash.slice(1);
    if (ids.includes(initialId)) {
      document.getElementById(initialId)?.scrollIntoView({ behavior: "instant", block: "start" });
      queue();
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      clearTimeout(idle);
      if (layout) delete layout.dataset.scrolling;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", queue);
    };
  }, [scrollProgress]);

  const traits = [
    {
      title: "Steadfast Resolve",
      text: "Operates with a disciplined focus, turning abstract ideas into usable systems without abandoning the quest halfway.",
    },
    {
      title: "Adaptive Intellect",
      text: "Moves seamlessly between frontend polish, backend logic, and AI-assisted workflows when the problem requires all three.",
    },
    {
      title: "Proven Execution",
      text: "Built React components during a six-month internship and submitted CivicPulse AI to VIBE2SHIP.",
    },
  ];

  return (
    <MotionConfig reducedMotion={effects ? "user" : "always"}>
      {showIntro && (
        <>
          <div className="fixed top-6 right-6 z-[100000]">
            <RecruiterLink />
          </div>
          <BossIntro onComplete={finishIntro} />
        </>
      )}
      <div inert={showIntro} className="adventure-layout min-h-screen bg-[var(--app-bg)] text-[var(--app-text)] overflow-x-clip relative px-6 md:px-20 py-20 font-sans">
        {!showIntro && effects && <CursorEffects />}
        <a className="skip-content" href="#about">Skip to portfolio content</a>

        <div className="pointer-events-none absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.08),transparent_30%)]" />

        <div aria-hidden="true" className="adventure-ambient-glow" />
        <CheckpointRail section={activeSection} progress={scrollProgress} />

        <div className="fixed right-10 top-1/2 -translate-y-1/2 z-50 hidden md:flex flex-col items-center gap-4">
          <div className="w-[2px] h-20 bg-zinc-700" />

          <a
            href="https://github.com/Noctryx"
            aria-label="GitHub"
            target="_blank"
            rel="noreferrer"
            className="p-2 text-zinc-400 hover:text-green-400 hover:drop-shadow-[0_0_12px_rgba(34,197,94,0.8)] hover:-translate-y-1 transition text-sm tracking-widest uppercase"
          >
            <FiGithub className="w-5 h-5" />
          </a>

          <a
            href="https://linkedin.com/in/venky1814"
            aria-label="LinkedIn"
            target="_blank"
            rel="noreferrer"
            className="p-2 text-zinc-400 hover:text-green-400 hover:drop-shadow-[0_0_12px_rgba(34,197,94,0.8)] hover:-translate-y-1 transition text-sm tracking-widest uppercase"
          >
            <FiLinkedin className="w-5 h-5" />
          </a>

          <button
            type="button"
            aria-label="Copy email address"
            onClick={() =>
              copyToClipboard("venky18142007@gmail.com", () =>
                addToast("Email copied!"),
              )
            }
            className="p-2 text-zinc-400 hover:text-green-400 hover:drop-shadow-[0_0_12px_rgba(34,197,94,0.8)] hover:-translate-y-1 transition text-sm tracking-widest uppercase"
          >
            <FiMail className="w-5 h-5" />
          </button>

          <a
            href="https://www.instagram.com/__its.srii__/"
            aria-label="Instagram"
            target="_blank"
            rel="noreferrer"
            className="p-2 text-zinc-400 hover:text-green-400 hover:drop-shadow-[0_0_12px_rgba(34,197,94,0.8)] hover:-translate-y-1 transition text-sm tracking-widest uppercase"
          >
            <FiInstagram className="w-5 h-5" />
          </a>

          <div className="w-[2px] h-20 bg-zinc-700" />
        </div>

        <nav className="adventure-nav fixed top-0 left-0 w-full px-6 md:px-20 py-6 flex justify-between items-center border-b border-zinc-900 bg-black/95 z-50">
          <div className="flex items-center gap-3 lg:gap-6">
            <h1 className="text-2xl font-bold tracking-wider text-green-400">
              NOCTRYX
            </h1>
            {!showIntro && <RecruiterLink />}
          </div>

          <div className="hidden md:flex gap-4 lg:gap-8 text-[var(--app-text-muted)]">
            {[
              ["about", "About"],
              ["skills", "Skills"],
              ["projects", "Projects"],
              ["experience", "Experience"],
              ["contact", "Contact"],
            ].map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                className={
                  activeSection === id
                    ? "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]"
                    : "hover:text-green-400 cursor-pointer"
                }
              >
                {label}
              </a>
            ))}
          </div>

          <MobileNav activeSection={activeSection} />
          <motion.div aria-hidden="true" className="adventure-scroll-progress"
            style={{ scaleX: scrollProgress }} />
        </nav>

        <motion.section
          id="about"
          tabIndex={-1}
          initial={false}
          className="relative grid lg:grid-cols-[1fr_0.9fr] gap-12 items-start min-h-[82vh] mt-10 md:mt-20"
        >
          <div className="space-y-6 max-w-3xl">
            <div className="space-y-5">
              <p className="text-green-400 tracking-[0.3em] text-sm uppercase">
                • AI EXPLORER • PRODUCT BUILDER
              </p>
              <h1 className="adventure-hero-title text-5xl md:text-7xl font-extrabold leading-tight max-w-2xl">
                <TypedText text="P Venkata Srinivas" />
              </h1>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selectedClass}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <p className="text-xl md:text-2xl text-[var(--app-text)] leading-relaxed max-w-2xl">
                    {classConfig.heroIntro}{" "}
                    <span className="text-green-400">
                      {classConfig.heroHighlight}
                    </span>{" "}
                    {classConfig.heroTagline}
                  </p>
                  <p className="text-base md:text-lg max-w-2xl leading-relaxed text-[var(--app-text-muted)]">
                    {classConfig.heroSubline}
                  </p>
                  <div className="inline-flex items-center gap-3 rounded-2xl border border-green-400/20 bg-green-400/10 px-4 py-3 text-sm text-[var(--app-text)]">
                    <span className="text-green-400 font-semibold">
                      Featured Quest
                    </span>
                    <span>{featuredProject.title}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="adventure-hero-actions flex gap-4 flex-wrap">
              <ArcaneButton
                onClick={() => smoothScrollTo("projects")}
                type="button"
              >
                Enter Quest Log
              </ArcaneButton>
              <ArcaneButton
                as="a"
                href="/P_Venkata_Srinivas_Resume.pdf"
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                Download résumé
              </ArcaneButton>
              <ArcaneButton
                onClick={() => smoothScrollTo("contact")}
                type="button"
              >
                Contact me
              </ArcaneButton>
            </div>

            <div
              className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/90 shadow-[0_0_30px_rgba(34,197,94,0.12)] aspect-[16/10]"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.16),transparent_45%),linear-gradient(135deg,rgba(9,9,11,0.95),rgba(24,24,27,0.92))]" />
              <div className="relative z-10 flex h-full flex-col items-center justify-center text-center px-6">
                <img
                  src={pfp}
                  alt="Portrait of P. Venkata Srinivas"
                  width={1440}
                  height={810}
                  fetchPriority="high"
                  decoding="async"
                  className="rounded-2xl max-h-full"
                />
              </div>
            </div>

          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-green-400/20 bg-green-400/10 p-4 backdrop-blur-xl shadow-[0_0_20px_rgba(34,197,94,0.08)]">
              <p className="text-[10px] uppercase tracking-[0.35em] text-green-400 mb-3">
                Choose Your Class
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(CLASSES).map(([key, classData]) => (
                  <motion.button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedClass(key);
                      playClassSwitch(key);
                    }}
                    aria-pressed={selectedClass === key}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative rounded-2xl border px-4 py-3 text-left transition ${
                      selectedClass === key
                        ? "border-transparent bg-green-400/10"
                        : "border-zinc-800 bg-black/20 hover:border-green-400/50"
                    }`}
                  >
                    {selectedClass === key && (
                      <motion.span aria-hidden="true" layoutId="active-class-frame"
                        className="active-class-frame"
                        transition={{ type: "spring", stiffness: 470, damping: 36 }} />
                    )}
                    <div className="relative flex flex-col items-center gap-2 text-center py-1">
                      <span className="text-2xl">{classData.icon}</span>
                      <p className="text-sm font-semibold text-[var(--app-text)]">
                        {classData.name}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.3em] text-green-400/80">
                        {key === "GENERALIST" ? "Core" : "Spec"}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            <CurrentlyBuilding isDark={isDark} />

            <CharacterSheet isDark={isDark} selectedClass={selectedClass} />
          </div>
        </motion.section>

        <LoadoutTicker />

        <motion.section
          initial={false}
          className="relative py-10 grid md:grid-cols-3 gap-6"
        >
          {traits.map((item, i) => (
            <motion.div
              key={item.title}
              initial={effects ? { opacity: 0.75, y: 12 } : false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.27, delay: i * 0.045, ease: "easeOut" }}
              className="rounded-3xl p-6 border bg-zinc-900/70 border-zinc-800 shadow-xl hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(34,197,94,0.12)] transition"
            >
              <h3 className="text-xl font-semibold mb-3 text-[var(--app-text)]">
                {item.title}
              </h3>
              <p className="text-[var(--app-text-muted)] leading-relaxed text-sm">
                {item.text}
              </p>
            </motion.div>
          ))}
        </motion.section>

        <motion.section
          id="skills"
          initial={false}
          className="relative py-20 space-y-12"
        >
          <div>
            <motion.div className="flex items-center gap-4 mb-10" initial={effects ? { opacity: 0.65, x: -12 } : false}
              whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.24 }}>
              <img src={inventoryIcon} alt="Inventory" className="w-16 h-16" />
              <h2 className="text-4xl font-bold text-[var(--app-text)]">
                Inventory
              </h2>
            </motion.div>
            <SkillFilter
              skills={orderedSkills}
              selectedSkill={selectedSkill}
              onSelectSkill={(skill) => {
                setSelectedSkill(skill);
                if (skill) playSkillSelect();
                else playSkillDeselect();
              }}
              selectedClass={classConfig}
            />
          </div>
        </motion.section>

        <motion.section
          id="projects"
          initial={false}
          className="relative py-20"
        >
          <QuestLog
            key={selectedSkill ?? "all"}
            isDark={isDark}
            projects={filteredProjects}
            selectedSkill={selectedSkill}
            onClearFilter={() => setSelectedSkill(null)}
            onQuestOpen={playQuestOpen}
          />
        </motion.section>

        <motion.section
          id="experience"
          initial={false}
          className="relative py-20"
        >
          <div className="space-y-10">
            <StatsCard
              isDark={isDark}
              selectedClass={selectedClass}
              totalXP={totalXP}
            />
            <AchievementBadge isDark={isDark} />
          </div>
        </motion.section>

        <motion.section
          id="contact"
          initial={false}
          className="relative py-20 border-t border-zinc-800 mt-10"
        >
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-4 text-[var(--app-text)]">
              📩 Form a Party, Adventurer!
            </h2>
            <p className="mb-8 text-zinc-400 max-w-2xl">
              Ready to collaborate? Open to internships, technical networking,
              and building the future together.
            </p>

            <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-12 items-start">
              <div className="rounded-3xl p-8 border border-zinc-800 bg-zinc-900/70 backdrop-blur-xl">
                <h3 className="text-2xl font-semibold mb-6 text-green-400">
                  Guild Channels
                </h3>
                <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
                  Choose a channel below if you'd rather skip the scroll and
                  reach me directly.
                </p>
                <div className="flex flex-wrap gap-3">
                  <ArcaneButton
                    as="a"
                    href="https://github.com/Noctryx"
                    target="_blank"
                    rel="noreferrer"
                    size="sm"
                    className="!min-w-[180px]"
                  >
                    GitHub
                  </ArcaneButton>
                  <ArcaneButton
                    as="a"
                    href="https://linkedin.com/in/venky1814"
                    target="_blank"
                    rel="noreferrer"
                    size="sm"
                    className="!min-w-[180px]"
                  >
                    LinkedIn
                  </ArcaneButton>
                  <ArcaneButton
                    as="a"
                    href="mailto:venky18142007@gmail.com"
                    size="sm"
                    className="!min-w-[180px]"
                  >
                    Email Me
                  </ArcaneButton>
                  <ArcaneButton
                    as="a"
                    href="https://www.instagram.com/__its.srii__/"
                    target="_blank"
                    rel="noreferrer"
                    size="sm"
                    className="!min-w-[180px]"
                  >
                    Instagram
                  </ArcaneButton>
                </div>
              </div>

              <div className="rounded-3xl p-8 border border-zinc-800 bg-zinc-900/70 backdrop-blur-xl">
                <h3 className="text-2xl font-semibold mb-6 text-green-400">
                  Send a Raven
                </h3>
                <ContactForm onSuccess={() => addToast("Submission received! 🎉")} />
              </div>
            </div>
          </div>
        </motion.section>

        <Footer isDark={isDark} />

        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </div>
    </MotionConfig>
  );
}
