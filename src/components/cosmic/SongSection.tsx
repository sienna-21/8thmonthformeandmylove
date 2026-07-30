import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";

export function SongSection() {
  return (
    <section id="song" className="relative z-10 overflow-hidden px-6 py-32 sm:py-44">
      <SectionHeading kicker="on repeat" title="This song reminds me of you" />

      <div className="mx-auto grid max-w-4xl items-center gap-14 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto aspect-square w-full max-w-xs"
        >
          <div
            aria-hidden
            className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(160,140,255,0.22),transparent_65%)] blur-2xl"
          />
          <div className="spin-slow relative h-full w-full rounded-full bg-[conic-gradient(from_0deg,#0a0d1c,#1b2140,#0a0d1c,#232a4d,#0a0d1c)] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
            {[0.9, 0.78, 0.66, 0.54].map((s) => (
              <span
                key={s}
                aria-hidden
                className="absolute rounded-full border border-silver/[0.07]"
                style={{
                  inset: `${((1 - s) / 2) * 100}%`,
                }}
              />
            ))}
            <span className="absolute inset-[36%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,190,215,0.55),rgba(90,70,140,0.9))] shadow-[0_0_50px_rgba(255,170,205,0.25)]" />
            <span className="absolute inset-[47%] rounded-full bg-deep" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="glass rounded-3xl p-8"
        >
          <p className="display text-2xl leading-relaxed font-light text-silver/85">
            “This song reminds me of you every single time.”
          </p>
          <div className="mt-8 overflow-hidden rounded-2xl border border-silver/10 bg-deep/60">
            <iframe
              src="https://www.youtube-nocookie.com/embed/8LJsMUkxIWY?rel=0"
              title="The song that reminds me of you"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full"
            />
          </div>
          <p className="mt-4 text-center text-[0.6rem] tracking-[0.4em] text-silver/40 uppercase">
            press play — I'll pause the ambience for you
          </p>
        </motion.div>
      </div>
    </section>
  );
}