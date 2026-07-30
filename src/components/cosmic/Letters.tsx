import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";

const LETTERS = [
  { when: "you're sad", body: "Whatever it is, it is allowed to be heavy. Put it down for a second and let me carry the corner of it. I'm not going anywhere." },
  { when: "you miss me", body: "Look up. Same sky, same stars, same person thinking about you at the exact same moment." },
  { when: "you're overthinking", body: "Your mind is a loud room tonight. Breathe. Not everything you're afraid of is real, and none of it changes us." },
  { when: "you need motivation", body: "You've done harder things than this while smiling. I've watched you. Keep going — I already know how this ends." },
  { when: "you can't sleep", body: "Close your eyes. Imagine my voice reading this slowly, until the sentences blur and you drift off." },
  { when: "you feel lonely", body: "You are loved on the days you feel invisible. Loudly, quietly, constantly. Especially tonight." },
  { when: "you're happy", body: "Tell me everything. Every detail. I want to hear the version of the story where you can't stop smiling." },
  { when: "you need reassurance", body: "It's still you. It was always going to be you. Nothing about that is fragile." },
];

export function Letters() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="letters" className="relative z-10 px-6 py-32 sm:py-44">
      <SectionHeading kicker="for the nights I'm not there" title="Open when…" />

      <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {LETTERS.map((l, i) => (
          <motion.button
            key={l.when}
            onClick={() => setOpen(i)}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-8%" }}
            transition={{ duration: 1.2, delay: (i % 4) * 0.12, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -8 }}
            className="glass float-slow group relative overflow-hidden rounded-2xl px-6 py-10 text-left"
            style={{ animationDelay: `${i * 0.7}s` }}
          >
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, #fff 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, #fff 0 1px, transparent 1px 4px)",
              }}
            />
            <span
              aria-hidden
              className="absolute -top-4 left-1/2 h-9 w-9 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,180,205,0.9),rgba(150,60,95,0.85))] shadow-[0_0_26px_rgba(255,150,190,0.35)] transition-transform duration-700 group-hover:scale-110"
            />
            <p className="relative mt-2 text-[0.55rem] tracking-[0.45em] text-lavender/50 uppercase">
              open when
            </p>
            <p className="display relative mt-2 text-xl leading-snug font-light text-silver">
              {l.when}
            </p>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-50 grid place-items-center bg-deep/85 px-6 backdrop-blur-md"
          >
            <motion.div
              initial={{ rotateX: -85, opacity: 0, y: 60 }}
              animate={{ rotateX: 0, opacity: 1, y: 0 }}
              exit={{ rotateX: -60, opacity: 0, y: 40 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{ transformPerspective: 1200, boxShadow: "0 0 120px -30px rgba(200,180,255,0.5)" }}
              className="glass w-full max-w-lg rounded-[1.5rem] px-8 py-12 sm:px-14"
            >
              <p className="text-[0.55rem] tracking-[0.45em] text-lavender/50 uppercase">
                open when {LETTERS[open].when}
              </p>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.6, delay: 0.5 }}
                className="hand mt-8 text-2xl leading-[1.8] text-silver/85 sm:text-[1.7rem]"
              >
                {LETTERS[open].body}
              </motion.p>
              <button
                onClick={() => setOpen(null)}
                className="mt-10 text-[0.55rem] tracking-[0.4em] text-silver/40 uppercase transition-colors hover:text-silver/70"
              >
                fold it back
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}