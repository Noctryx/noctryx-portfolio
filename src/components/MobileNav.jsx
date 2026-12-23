import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Menu, X } from "lucide-react";

export function MobileNav({ activeSection }) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);

  const close = () => {
    setIsOpen(false);
    toggleRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [isOpen]);

  const sections = [
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
    { id: "contact", label: "Contact" },
  ];

  const handleNavClick = () => setIsOpen(false);

  return (
    <MotionConfig reducedMotion="user">
    <div className="md:hidden">
      <button
        ref={toggleRef}
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        aria-label="Toggle navigation" aria-expanded={isOpen} aria-controls="adventure-mobile-nav"
        className="!min-w-[70px] !h-[52px] hover:text-green-400 hover:drop-shadow-[0_0_12px_rgba(34,197,94,0.8)]"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 bg-black/65 z-40"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              id="adventure-mobile-nav"
              className="fixed right-0 top-0 h-dvh w-64 bg-black border-l border-zinc-900 z-50 flex flex-col pt-20 px-6"
            >
              <button ref={closeRef} type="button" aria-label="Close navigation"
                className="absolute top-5 right-5 min-h-11 min-w-11 grid place-items-center text-green-400"
                onClick={close}><X size={24} /></button>
              <nav aria-label="Mobile portfolio" className="flex flex-col gap-6">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    onClick={handleNavClick}
                    aria-current={activeSection === section.id ? "location" : undefined}
                    className={
                      activeSection === section.id
                        ? "text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)] text-lg font-semibold"
                        : "text-zinc-400 hover:text-green-400 cursor-pointer text-lg"
                    }
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
