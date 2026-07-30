import { useEffect, useRef } from "react";

type Phase = "idle" | "flying" | "done";

type Star = { x: number; y: number; z: number; t: number; hue: number };

interface Props {
  phase: Phase;
  showPinkStar: boolean;
  onPinkStarClick?: () => void;
  onArrive?: () => void;
  /** overall opacity multiplier, used to calm the field near the end */
  calm?: boolean;
}

const STAR_COUNT = 1400;

export function Starfield({ phase, showPinkStar, onPinkStarClick, onArrive, calm }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(phase);
  const calmRef = useRef(calm);
  const pinkRef = useRef(showPinkStar);
  const arrivedRef = useRef(false);
  const pinkScreen = useRef({ x: 0, y: 0, r: 0 });
  const clickRef = useRef(onPinkStarClick);
  const arriveRef = useRef(onArrive);

  phaseRef.current = phase;
  calmRef.current = calm;
  pinkRef.current = showPinkStar;
  clickRef.current = onPinkStarClick;
  arriveRef.current = onArrive;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const stars: Star[] = [];
    const pink = { x: 0.42, y: -0.26, z: 1.75 };
    let cam = { x: 0, y: 0 };
    let speed = 0.006;
    let fade = 0;
    let milky: HTMLCanvasElement | null = null;
    let raf = 0;
    let last = performance.now();
    let scrollY = 0;
    let flightStart = 0;
    const FLIGHT_MS = 10500;

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    for (let i = 0; i < STAR_COUNT; i++) {
      const inBand = Math.random() < 0.45;
      stars.push({
        x: inBand ? rand(-0.35, 0.35) + rand(-0.1, 0.1) : rand(-2.2, 2.2),
        y: rand(-2.2, 2.2),
        z: rand(0.25, 2.4),
        t: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.12 ? rand(200, 260) : rand(220, 235),
      });
    }

    function buildMilky() {
      const m = document.createElement("canvas");
      m.width = Math.max(900, Math.floor(w * 1.8));
      m.height = Math.max(900, Math.floor(h * 1.8));
      const c = m.getContext("2d");
      if (!c) return m;
      const grad = c.createLinearGradient(m.width * 0.3, 0, m.width * 0.7, 0);
      grad.addColorStop(0, "rgba(30,40,90,0)");
      grad.addColorStop(0.35, "rgba(58,64,130,0.30)");
      grad.addColorStop(0.5, "rgba(96,90,160,0.34)");
      grad.addColorStop(0.65, "rgba(58,64,130,0.28)");
      grad.addColorStop(1, "rgba(30,40,90,0)");
      c.fillStyle = grad;
      c.fillRect(0, 0, m.width, m.height);

      // dust lanes
      c.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 26; i++) {
        const x = m.width * (0.42 + Math.random() * 0.16);
        const g2 = c.createRadialGradient(x, Math.random() * m.height, 0, x, Math.random() * m.height, 90);
        g2.addColorStop(0, "rgba(0,0,0,0.5)");
        g2.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g2;
        c.fillRect(0, 0, m.width, m.height);
      }
      c.globalCompositeOperation = "source-over";

      // dense faint stars inside the band
      for (let i = 0; i < 3400; i++) {
        const gx = m.width * (0.5 + (Math.random() - 0.5) * (0.16 + Math.random() * 0.3));
        const gy = Math.random() * m.height;
        const a = Math.random() * 0.5 + 0.05;
        c.fillStyle = `rgba(226,232,255,${a})`;
        c.fillRect(gx, gy, Math.random() < 0.9 ? 1 : 1.6, Math.random() < 0.9 ? 1 : 1.6);
      }

      // feather the top and bottom edges so the band never shows a hard border
      c.globalCompositeOperation = "destination-out";
      const vfade = c.createLinearGradient(0, 0, 0, m.height);
      vfade.addColorStop(0, "rgba(0,0,0,1)");
      vfade.addColorStop(0.22, "rgba(0,0,0,0)");
      vfade.addColorStop(0.78, "rgba(0,0,0,0)");
      vfade.addColorStop(1, "rgba(0,0,0,1)");
      c.fillStyle = vfade;
      c.fillRect(0, 0, m.width, m.height);
      c.globalCompositeOperation = "source-over";
      return m;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = Math.floor(w * dpr);
      canvas!.height = Math.floor(h * dpr);
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      milky = buildMilky();
    }

    function onScroll() {
      scrollY = window.scrollY;
    }

    function frame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const flying = phaseRef.current === "flying";
      const done = phaseRef.current === "done";
      if (flying && flightStart === 0) flightStart = now;
      const progress = flying ? Math.min(1, (now - flightStart) / FLIGHT_MS) : 0;
      const eased = progress * progress * (3 - 2 * progress);

      const targetSpeed = flying ? 0.02 + 0.7 * Math.pow(eased, 1.6) : calmRef.current ? 0.002 : 0.008;
      speed += (targetSpeed - speed) * (flying ? 0.06 : 0.02);
      fade += ((flying ? 0 : 1) - fade) * (flying ? 0.012 : 0.02);
      if (!flying && fade < 0.999) fade = Math.min(1, fade + dt * 0.25);

      const cx = w / 2;
      const cy = h / 2 - (done ? scrollY * 0.02 : 0);

      ctx!.clearRect(0, 0, w, h);

      // milky way
      if (milky && fade > 0.01) {
        ctx!.save();
        ctx!.globalAlpha = fade * (calmRef.current ? 0.35 : 0.85);
        ctx!.translate(cx, cy);
        ctx!.rotate(-0.16);
        ctx!.translate(-cx + cam.x * 40, -cy + (done ? -scrollY * 0.03 : 0));
        ctx!.drawImage(milky, -w * 0.4, -h * 0.4, w * 1.8, h * 1.8);
        ctx!.restore();
      }

      // camera tracks the pink star while flying
      if (flying) {
        pink.z = 1.75 * Math.pow(0.05 / 1.75, eased);
        const tx = -pink.x / pink.z;
        const ty = -pink.y / pink.z;
        cam.x += (tx - cam.x) * 1.4 * dt;
        cam.y += (ty - cam.y) * 1.4 * dt;
        if (progress >= 1 && !arrivedRef.current) {
          arrivedRef.current = true;
          arriveRef.current?.();
        }
      }

      const scale = Math.min(w, h) * 0.75;

      for (const s of stars) {
        s.z -= speed * dt * (flying ? 2.4 : 1);
        if (s.z <= 0.06) {
          s.z = 2.5;
          s.x = Math.random() < 0.45 ? rand(-0.4, 0.4) : rand(-2.2, 2.2);
          s.y = rand(-2.2, 2.2);
        }
        const px = cx + (s.x / s.z + cam.x) * scale;
        const py = cy + (s.y / s.z + cam.y) * scale - (done ? scrollY * 0.015 : 0);
        if (px < -60 || px > w + 60 || py < -60 || py > h + 60) continue;
        s.t += dt * 1.6;
        const depth = Math.min(1, 0.45 / s.z);
        const twinkle = 0.65 + Math.sin(s.t) * 0.35;
        const alpha = depth * twinkle * (calmRef.current ? 0.7 : 1) * (flying ? 1 : fade);
        const r = Math.max(0.35, depth * 1.6);
        ctx!.beginPath();
        ctx!.fillStyle = `hsla(${s.hue}, 60%, ${88}%, ${alpha})`;
        if (flying && speed > 0.08) {
          const trail = speed * 55 * depth;
          const dx = (px - cx) / (Math.hypot(px - cx, py - cy) || 1);
          const dy = (py - cy) / (Math.hypot(px - cx, py - cy) || 1);
          ctx!.strokeStyle = `hsla(${s.hue}, 60%, 90%, ${alpha * 0.8})`;
          ctx!.lineWidth = r;
          ctx!.moveTo(px, py);
          ctx!.lineTo(px - dx * trail, py - dy * trail);
          ctx!.stroke();
        } else {
          ctx!.arc(px, py, r, 0, Math.PI * 2);
          ctx!.fill();
          if (depth > 0.55) {
            const g = ctx!.createRadialGradient(px, py, 0, px, py, r * 7);
            g.addColorStop(0, `rgba(220,232,255,${alpha * 0.35})`);
            g.addColorStop(1, "rgba(220,232,255,0)");
            ctx!.fillStyle = g;
            ctx!.beginPath();
            ctx!.arc(px, py, r * 7, 0, Math.PI * 2);
            ctx!.fill();
          }
        }
      }

      // the one star
      if (pinkRef.current) {
        const px = cx + (pink.x / pink.z + cam.x) * scale;
        const py = cy + (pink.y / pink.z + cam.y) * scale;
        const base = Math.max(1.4, 1.1 / pink.z);
        const pulse = 0.7 + Math.sin(now / 900) * 0.3;
        const r = base * (flying ? 3 : 1.6);
        pinkScreen.current = { x: px, y: py, r: Math.max(52, r * 10) };

        const halo = ctx!.createRadialGradient(px, py, 0, px, py, r * 16);
        halo.addColorStop(0, `rgba(255,190,215,${0.5 * pulse})`);
        halo.addColorStop(0.35, `rgba(240,170,205,${0.16 * pulse})`);
        halo.addColorStop(1, "rgba(240,170,205,0)");
        ctx!.fillStyle = halo;
        ctx!.beginPath();
        ctx!.arc(px, py, r * 16, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.fillStyle = `rgba(255,240,246,${0.9 * pulse})`;
        ctx!.beginPath();
        ctx!.arc(px, py, r, 0, Math.PI * 2);
        ctx!.fill();
      }

      raf = requestAnimationFrame(frame);
    }

    function onClick(e: MouseEvent) {
      if (!pinkRef.current || phaseRef.current !== "idle") return;
      const { x, y, r } = pinkScreen.current;
      if (Math.hypot(e.clientX - x, e.clientY - y) <= r) clickRef.current?.();
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    canvas.addEventListener("click", onClick);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-auto fixed inset-0 z-0 h-full w-full"
      style={{ background: "radial-gradient(120% 90% at 50% 10%, #0b1026 0%, #05070f 70%)" }}
    />
  );
}