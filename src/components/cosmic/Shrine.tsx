import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PhotoFrame } from "./PhotoFrame";
import { SectionHeading } from "./SectionHeading";
import { Sparkle } from "./Sparkle";
import her1 from "@/assets/her-1.jpg.asset.json";
import her2 from "@/assets/her-2.jpg.asset.json";
import her3 from "@/assets/her-3.jpg.asset.json";
import her4 from "@/assets/her-4.jpg.asset.json";
import her5 from "@/assets/her-5.jpg.asset.json";
import her6 from "@/assets/her-6.jpg.asset.json";
import her7 from "@/assets/her-7.jpg.asset.json";

const PHOTOS = [her1, her2, her3, her4, her5, her6, her7].map((a) => a.url);

const OPENINGS = [
  { initial: { scale: 0.2, rotate: -12, opacity: 0, filter: "blur(14px)" } },
  { initial: { scaleY: 0.05, scaleX: 0.6, opacity: 0, filter: "blur(10px)" } },
  { initial: { scale: 0.4, rotate: 8, y: 60, opacity: 0, filter: "blur(18px)" } },
  { initial: { scaleX: 0.05, opacity: 0, filter: "blur(8px)" } },
  { initial: { scale: 1.6, opacity: 0, filter: "blur(24px)" } },
];

const PETALS = 10;

const PARAGRAPHS = [
  "If the universe had a masterpiece, I think it forgot to keep it among the stars. It sent it here instead, and somehow, impossibly, it became you.",
  "I've spent countless nights staring into the sky, wondering how something so endless could feel so peaceful. Then I met you, and I realized the heavens had never been above me — they had been waiting for me in your eyes all along.",
  "They say every star burns with unimaginable beauty, but even together they could never come close to the quiet light you carry. The Milky Way stretches across the night like a work of art, yet it still feels empty beside the way your smile brightens even my darkest days. If the galaxies are poems written by the universe, then you're the verse that makes them worth reading.",
  "Sometimes I wonder if the angels ever look down and miss one of their own. Because there are moments — when you laugh at an unfunny joke of mine, when you smile without realizing it while we're on FaceTime, or when you simply exist beside me — that I can't believe someone so gentle could belong to this world. You carry a kind of beauty that isn't loud. It doesn't ask to be noticed. It simply exists, effortlessly, like moonlight spilling across the ocean, or constellations quietly watching over the earth.",
  "Your beauty isn't only in your face, though I could spend forever admiring every little detail. It's in the way your eyes soften when you're happy, the warmth in your voice when you say my name, the kindness you give without expecting anything in return.",
  "Out of billions of stars scattered across an endless universe, I somehow found the one that was always meant for me — to guide me home.",
  "And if the sky were to lose every constellation tonight, if every galaxy faded into darkness, and heaven itself forgot how to shine, I'd still have all the light I could ever need — because I found it in you.",
  "To me, you are the most beautiful thing the universe has ever created. Not because you outshine the stars, but because somehow you make the stars — one of God's most beautiful creations — look ordinary.",
  "I love you, Gwayne. I love the silly faces you make, your pretty face, and seeing the wig first whenever you try a new one. I hope you keep shining bright, like you always have.",
];

// Deterministic scatter so SSR and client agree.
// Stars orbit in the margins beside the letter so they never sit on the words.
const STARS = Array.from({ length: 14 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const row = Math.floor(i / 2);
  return {
    id: i,
    left: 50 + side * (54 + ((i * 11) % 9)),
    top: 6 + row * 13.5 + (side < 0 ? 0 : 5),
    delay: (i % 7) * 0.55,
    size: 16 + ((i * 5) % 12),
    photo: PHOTOS[i % PHOTOS.length],
  };
});

export function Shrine() {
  const [open, setOpen] = useState<number | null>(null);
  const active = open === null ? null : STARS[open];

  return (
    <section id="shrine" className="relative z-10 px-6 py-32 sm:py-44">
      <SectionHeading kicker="the one this was built for" title="A shrine of her" />

      <div className="relative mx-auto max-w-3xl">
        {STARS.map((s) => (
          <button
            key={s.id}
            onClick={() => setOpen(s.id)}
            aria-label={`Open memory star ${s.id + 1}`}
            className="sparkle-hit absolute z-20 hidden -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-transform duration-500 hover:scale-125 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none sm:grid"
            style={{ left: `${s.left}%`, top: `${s.top}%` }}
          >
            <Sparkle size={s.size} delay={s.delay} tone={s.id % 5 === 0 ? "pink" : "silver"} />
          </button>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          className="glass relative z-10 rounded-3xl px-8 py-14 text-center sm:px-16"
        >
          <p className="display glow-text text-2xl leading-relaxed font-light text-silver sm:text-3xl">
            To my favorite star,
          </p>
          <div className="mt-10 space-y-7">
            {PARAGRAPHS.map((p) => (
              <p
                key={p.slice(0, 24)}
                className="display text-[1.02rem] leading-[2] font-light text-silver/85 sm:text-lg"
              >
                {p}
              </p>
            ))}
          </div>
          <p className="mt-12 text-[0.6rem] tracking-[0.45em] text-lavender/50 uppercase">
            touch a star
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:hidden">
            {STARS.slice(0, 8).map((s) => (
              <button
                key={s.id}
                onClick={() => setOpen(s.id)}
                aria-label={`Open memory star ${s.id + 1}`}
                className="sparkle-hit grid place-items-center"
              >
                <Sparkle size={18} delay={s.delay} tone={s.id % 5 === 0 ? "pink" : "silver"} />
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            key="veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-50 grid place-items-center bg-deep/85 px-6 backdrop-blur-md"
          >
            <motion.div
              initial={OPENINGS[active.id % OPENINGS.length].initial}
              animate={{ scale: 1, scaleX: 1, scaleY: 1, rotate: 0, y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ scale: 0.7, opacity: 0, filter: "blur(12px)" }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass relative w-full max-w-sm rounded-[2rem] p-3"
              style={{ boxShadow: "0 0 90px -20px rgba(190,170,255,0.45)" }}
            >
              {Array.from({ length: PETALS }, (_, i) => (
                <motion.span
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-1/2"
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                  animate={{
                    x: Math.cos((i / PETALS) * Math.PI * 2) * 190,
                    y: Math.sin((i / PETALS) * Math.PI * 2) * 190,
                    opacity: [0, 1, 0],
                    scale: [0.4, 1, 0.6],
                  }}
                  transition={{ duration: 2.4, delay: 0.2, ease: "easeOut" }}
                >
                  <Sparkle size={14} tone={i % 3 === 0 ? "pink" : "silver"} />
                </motion.span>
              ))}
              <PhotoFrame
                src={active.photo}
                alt="A photo of her"
                label="her photo"
                className="aspect-[4/5] rounded-[1.6rem]"
              />
              <p className="py-5 text-center text-[0.6rem] tracking-[0.4em] text-silver/45 uppercase">
                tap anywhere to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
