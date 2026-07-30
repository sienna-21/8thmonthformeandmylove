import { motion } from "motion/react";

const HEART = [
  [50, 26], [42, 18], [32, 18], [24, 26], [24, 38], [34, 52], [50, 68],
  [66, 52], [76, 38], [76, 26], [68, 18], [58, 18],
];

export function FinalLetter() {
  return (
    <section id="final" className="relative z-10 px-6 pt-32 pb-40 sm:pt-44">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 3, ease: "easeOut" }}
        aria-hidden
        className="mx-auto mb-24 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f2f0ff,#c9cbe6_55%,#6d7196)]"
        style={{ boxShadow: "0 0 140px 30px rgba(200,205,255,0.16)" }}
      />

      <motion.article
        initial={{ opacity: 0, y: 50, filter: "blur(14px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
        className="glass relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] px-8 py-16 sm:px-16"
        style={{ boxShadow: "0 0 160px -40px rgba(255,220,190,0.28)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 5px)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,170,0.20),transparent_70%)] blur-2xl"
        />
        <p className="relative text-[0.55rem] tracking-[0.5em] text-lavender/50 uppercase">
          eight months
        </p>
        <div className="display relative mt-8 space-y-6 text-lg leading-[2] font-light text-silver/85 sm:text-xl">
          <p>My love,</p>
          <p>
            I really tried hard to think of what to write here — hours, days, just tryna pick out
            the right words. And honestly, it felt impossible to put the feelings into words. But
            I'll try my best, so you know what you mean to me.
          </p>
          <p>
            We missed the fifth, the sixth, and the seventh — so tonight I'm giving you all of them at
            once. Four months of things I meant to say, folded into one quiet sky.
          </p>
          <p>
            Loving you never felt like effort. It felt like arriving. Like the part of the night where
            the noise finally stops and everything makes sense again.
          </p>
          <p>
            Thank you for the calls that ran until sunrise, for the shows we ruined by talking through
            them, for every ordinary evening you made feel rare.
          </p>
          <p className="hand pt-4 text-3xl text-silver/80">Always yours.</p>
        </div>
      </motion.article>

      <div className="mx-auto mt-28 max-w-md">
        <svg viewBox="0 0 100 80" className="h-auto w-full" aria-label="A constellation forming a heart">
          {HEART.map((p, i) => {
            const next = HEART[(i + 1) % HEART.length];
            return (
              <motion.line
                key={`l-${i}`}
                x1={p[0]}
                y1={p[1]}
                x2={next[0]}
                y2={next[1]}
                stroke="rgba(210,200,255,0.35)"
                strokeWidth="0.28"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, delay: 0.6 + i * 0.22, ease: "easeInOut" }}
              />
            );
          })}
          {HEART.map((p, i) => (
            <motion.circle
              key={`c-${i}`}
              cx={p[0]}
              cy={p[1]}
              r="0.8"
              fill="rgba(255,225,240,0.95)"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.4 + i * 0.22 }}
              style={{ filter: "drop-shadow(0 0 2px rgba(255,190,215,0.9))" }}
            />
          ))}
        </svg>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 3, delay: 1.4 }}
        className="display glow-text mx-auto mt-16 max-w-xl text-center text-xl leading-[2.2] font-light text-silver/80 sm:text-2xl"
      >
        Here's to every month we've shared…
        <br />
        and every universe we'll discover together.
      </motion.p>
    </section>
  );
}