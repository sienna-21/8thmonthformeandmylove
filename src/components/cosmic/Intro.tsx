import { AnimatePresence, motion } from "motion/react";
import { Sparkle } from "./Sparkle";

const LINES = [
  "Out of the billions of stars…",
  "somehow,",
  "I found you.",
  "And these past eight months",
  "have become my favorite story.",
];

interface Props {
  phase: "idle" | "flying" | "done";
  poem: boolean;
}

export function Intro({ phase, poem }: Props) {
  return (
    <section className="pointer-events-none relative z-10 h-screen">
      <AnimatePresence>
        {phase === "idle" && (
          <motion.div
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.2 } }}
            transition={{ duration: 4, delay: 3.5 }}
            className="pointer-events-none absolute inset-x-0 bottom-16 text-center"
          >
            <p className="breathe text-[0.58rem] tracking-[0.5em] text-silver/45 uppercase">
              one star is not like the others
            </p>
          </motion.div>
        )}

        {phase === "flying" && (
          <motion.div
            key="flying"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.5 } }}
            transition={{ duration: 3 }}
            className="pointer-events-none absolute inset-x-0 bottom-16 text-center"
          >
            <p className="text-[0.58rem] tracking-[0.5em] text-silver/35 uppercase">
              travelling…
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {poem && (
          <motion.div
            key="poem"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 grid place-items-center px-8"
          >
            <div className="max-w-2xl text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
                className="mb-10 flex justify-center"
              >
                <Sparkle size={54} tone="pink" />
              </motion.div>
              {LINES.map((line, i) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 2.6, delay: 1 + i * 2, ease: [0.16, 1, 0.3, 1] }}
                  className="display glow-text my-3 flex items-center justify-center gap-3 text-2xl leading-[1.7] font-light text-silver sm:text-4xl"
                >
                  {i === 2 && <Sparkle size={20} tone="pink" delay={0.6} />}
                  <span>{line}</span>
                </motion.p>
              ))}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 3, delay: 12 }}
                className="breathe mt-16 text-[0.55rem] tracking-[0.5em] text-lavender/50 uppercase"
              >
                scroll
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}