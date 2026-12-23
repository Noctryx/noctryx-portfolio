import { earned, skillCount } from "../data/profile";
import { ACHIEVEMENTS } from "../data/achievements";
import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BOOT_LINES = [
  {
    text: "> INITIALIZING NOCTRYX SYSTEM...",
    delay: 0,
    color: "text-zinc-500",
  },
  { text: "> LOADING ADVENTURER DATA...", delay: 100, color: "text-zinc-500" },
  {
    text: "> CLASS: GENERALIST DETECTED",
    delay: 200,
    color: "text-green-400",
  },
  { text: `> SKILLS: ${skillCount} UNLOCKED`, delay: 300, color: "text-green-400" },
  {
    text: `> ACHIEVEMENTS: ${earned} / ${ACHIEVEMENTS.length} EARNED`,
    delay: 400,
    color: "text-green-400",
  },
  {
    text: "> XP THRESHOLD: ████████████ EXCEEDED",
    delay: 500,
    color: "text-amber-400",
  },
  {
    text: "> WARNING: HIGH-LEVEL ADVENTURER DETECTED",
    delay: 600,
    color: "text-red-400",
  },
  { text: "> LOADING PORTFOLIO...", delay: 700, color: "text-zinc-400" },
];

const HERO_APPEAR_DELAY = 870;
const BOOT_END = 1700;

export function BossIntro({ onComplete }) {
  const [visibleLines, setVisibleLines] = useState([]);
  const [showHero, setShowHero] = useState(false);
  const [exiting, setExiting] = useState(false);
  const finished = useRef(false);
  const exitTimer = useRef(0);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setExiting(true);
    exitTimer.current = window.setTimeout(onComplete, 220);
  }, [onComplete]);

  useEffect(() => () => clearTimeout(exitTimer.current), []);

  useEffect(() => {
    const timers = BOOT_LINES.map((line, idx) =>
      setTimeout(() => {
        setVisibleLines((prev) => [...prev, idx]);
      }, line.delay),
    );

    const heroTimer = setTimeout(() => setShowHero(true), HERO_APPEAR_DELAY);
    const autoFinish = setTimeout(() => finish(), BOOT_END);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(heroTimer);
      clearTimeout(autoFinish);
    };
  }, [finish]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === "Escape") finish();
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("wheel", finish, { passive: true, once: true });
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("wheel", finish);
    };
  }, [finish]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="boss-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: "#000000" }}
          onClick={finish}
        >
          <div className="boot-scanline" aria-hidden="true" />

          {/* Vignette */}
          <div
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.85) 100%)",
            }}
          />

          {/* Grid lines */}
          <div
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(34,197,94,1) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,1) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />

          <div className="relative z-20 w-full max-w-2xl px-8">
            {/* Top bar */}
            <div className="mb-8 flex items-center gap-3 border-b border-green-400/20 pb-4">
              <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-green-400/60 font-mono">
                NOCTRYX OS v2.0 — SYSTEM BOOT
              </span>
              <div className="ml-auto text-[10px] text-zinc-600 font-mono">
                {new Date().toLocaleDateString("en-GB")}
              </div>
            </div>

            {/* Terminal lines */}
            <div className="space-y-2 font-mono text-sm min-h-[200px]">
              {BOOT_LINES.map((line, idx) => (
                <AnimatePresence key={idx}>
                  {visibleLines.includes(idx) && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.12, ease: "easeOut" }}
                      className={`leading-relaxed ${line.color}`}
                    >
                      <span className="boot-typed-line" style={{ "--boot-steps": line.text.length }}>{line.text}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              ))}

              {/* Blinking cursor */}
              {visibleLines.length < BOOT_LINES.length && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block w-2 h-4 bg-green-400 align-middle"
                />
              )}
            </div>

            {/* Hero reveal */}
            <AnimatePresence>
              {showHero && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="mt-10 border-t border-green-400/20 pt-8"
                >
                  <p className="text-[10px] uppercase tracking-[0.5em] text-green-400/60 mb-3 font-mono">
                    ADVENTURER IDENTIFIED
                  </p>
                  <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-1">
                    P Venkata Srinivas
                  </h1>
                  <p className="text-green-400 text-sm tracking-[0.3em] uppercase font-mono">
                    ⚔ Generalist · Full Stack · AI Builder
                  </p>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="mt-6 h-[2px] bg-gradient-to-r from-green-400 via-emerald-400 to-transparent origin-left"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <button type="button" onClick={finish}
              className="mt-6 rounded-lg border border-green-400/40 px-4 py-2 text-sm font-mono text-green-300 hover:bg-green-400/10">
              Skip intro ↗
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
