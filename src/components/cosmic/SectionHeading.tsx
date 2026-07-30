import { motion } from "motion/react";

export function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12%" }}
      transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      className="mb-14 text-center"
    >
      <p className="mb-4 text-[0.62rem] tracking-[0.55em] text-lavender/60 uppercase">{kicker}</p>
      <h2 className="glow-text text-3xl font-light text-silver sm:text-5xl">{title}</h2>
    </motion.div>
  );
}