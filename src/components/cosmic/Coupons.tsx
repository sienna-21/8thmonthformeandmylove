import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { SectionHeading } from "./SectionHeading";

const COUPONS = [
  { icon: "❤", title: "Unlimited Kisses", reveal: "Redeemable any time, no expiry, no limit." },
  { icon: "🍿", title: "Movie Night", reveal: "You pick the film. I'll pretend I wasn't asleep." },
  { icon: "🍜", title: "Date Night", reveal: "Somewhere warm, somewhere quiet, just us." },
  { icon: "🤍", title: "One Long Hug", reveal: "The kind that doesn't end until you let go." },
  { icon: "🎮", title: "Gaming Night Pass", reveal: "I'll even let you win. Once." },
  { icon: "🌙", title: "Stargazing Together", reveal: "Same sky, blanket, no phones." },
  { icon: "📞", title: "Late Night Call", reveal: "Call me at 3AM. I'll answer on the first ring." },
  { icon: "😴", title: "Sleep Call Pass", reveal: "Stay on the line until morning." },
  { icon: "💌", title: "One Surprise Gift", reveal: "No occasion needed. Just because it's you." },
];

function Scratch({ coupon }: { coupon: (typeof COUPONS)[number] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      g.addColorStop(0, "#1a2140");
      g.addColorStop(0.5, "#2a2f57");
      g.addColorStop(1, "#141a33");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, rect.width, rect.height);
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = `rgba(220,225,255,${Math.random() * 0.35})`;
        ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 1, 1);
      }
      ctx.fillStyle = "rgba(215,220,255,0.55)";
      ctx.font = "10px ui-sans-serif, system-ui";
      ctx.textAlign = "center";
      ctx.letterSpacing = "4px";
      ctx.fillText("SCRATCH ME", rect.width / 2, rect.height / 2 + 3);
    };

    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [revealed]);

  const scratch = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (last.current) {
      ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fill();
    last.current = { x, y };

    // progress check
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    const step = 16 * 4;
    let total = 0;
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] < 40) clear++;
    }
    void dpr;
    if (total && clear / total > 0.52) setRevealed(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
      className="glass float-slow relative overflow-hidden rounded-3xl p-6"
      style={{ animationDelay: `${Math.random() * 3}s` }}
    >
      <div className="flex items-center gap-3">
        <span className="text-lg opacity-80">{coupon.icon}</span>
        <h3 className="display text-xl font-light text-silver">{coupon.title}</h3>
      </div>
      <div className="relative mt-5 h-24 overflow-hidden rounded-2xl border border-silver/10">
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(100%_120%_at_50%_0%,rgba(120,100,190,0.28),rgba(8,11,24,0.9))] px-5 text-center">
          <p className="text-sm leading-relaxed text-silver/75">{coupon.reveal}</p>
        </div>
        {!revealed && (
          <canvas
            ref={canvasRef}
            data-cursor
            aria-label={`Scratch to reveal: ${coupon.title}`}
            className="absolute inset-0 h-full w-full touch-none"
            onPointerDown={(e) => {
              drawing.current = true;
              last.current = null;
              e.currentTarget.setPointerCapture(e.pointerId);
              scratch(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => drawing.current && scratch(e.clientX, e.clientY)}
            onPointerUp={() => {
              drawing.current = false;
              last.current = null;
            }}
          />
        )}
      </div>
      <p className="mt-4 text-[0.55rem] tracking-[0.4em] text-lavender/45 uppercase">
        {revealed ? "redeemed whenever you want" : "scratch to reveal"}
      </p>
    </motion.div>
  );
}

export function Coupons() {
  return (
    <section id="coupons" className="relative z-10 px-6 py-32 sm:py-44">
      <SectionHeading kicker="promises, in ink" title="Scratch coupons" />
      <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {COUPONS.map((c) => (
          <Scratch key={c.title} coupon={c} />
        ))}
      </div>
    </section>
  );
}