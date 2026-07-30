import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { SectionHeading } from "./SectionHeading";
import m1 from "@/assets/memory-1.asset.json";
import m2 from "@/assets/memory-2.asset.json";
import m3 from "@/assets/memory-3.asset.json";
import m4 from "@/assets/memory-4.asset.json";
import m5 from "@/assets/memory-5.asset.json";
import m6 from "@/assets/memory-6.asset.json";
import m7 from "@/assets/memory-7.asset.json";
import m8 from "@/assets/memory-8.asset.json";

const MEMORIES = [m1, m2, m3, m4, m5, m6, m7, m8];

export function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-78%"]);
  const fog = useTransform(scrollYProgress, [0, 0.5, 1], [0.15, 0.4, 0.15]);

  return (
    <section id="timeline" className="relative z-10">
      <div className="px-6 pt-32">
        <SectionHeading kicker="the story so far" title="Memories in motion" />
      </div>

      <div ref={ref} className="relative h-[420vh]">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div
            aria-hidden
            style={{ opacity: fog }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_60%,rgba(120,120,200,0.25),transparent_70%)] blur-3xl"
          />
          <motion.div style={{ x }} className="flex gap-8 px-[8vw] will-change-transform">
            {MEMORIES.map((m, i) => (
              <motion.article
                key={m.url}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="glass w-[78vw] shrink-0 overflow-hidden rounded-[2rem] p-3 sm:w-[460px]"
                style={{ transform: `translateY(${(i % 3) * 18}px)` }}
              >
                <img
                  src={m.url}
                  alt={`A memory of us, number ${i + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-[1.6rem] object-cover"
                  style={{ boxShadow: "0 30px 90px -40px rgba(0,0,0,0.9)" }}
                />
              </motion.article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}