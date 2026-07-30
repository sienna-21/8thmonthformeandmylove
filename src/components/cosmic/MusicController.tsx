import { useEffect, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";


export function MusicController() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.45);

  // Browsers block autoplay: start on the first interaction.
  useEffect(() => {
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      void ambient.play().then(() => setPlaying(true));
    };
    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    void ambient.play().then(() => setPlaying(true)).catch(() => undefined);
    return () => events.forEach((e) => window.removeEventListener(e, start));
  }, []);

  const toggle = () => {
    if (playing) {
      ambient.pause();
      setPlaying(false);
    } else {
      void ambient.play().then(() => setPlaying(true));
    }
  };

  return (
    <div className="glass fixed top-5 left-5 z-50 flex items-center gap-3 rounded-full px-3 py-2 text-silver/80">
      <button
        onClick={toggle}
        aria-label={playing ? "Pause music" : "Play music"}
        className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:text-silver focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
      </button>
      <button
        onClick={() => {
          const next = !muted;
          setMuted(next);
          ambient.setMuted(next);
        }}
        aria-label={muted ? "Unmute" : "Mute"}
        className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:text-silver focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
      >
        {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        aria-label="Volume"
        onChange={(e) => {
          const v = Number(e.target.value);
          setVolume(v);
          ambient.setVolume(v);
        }}
        className="h-[2px] w-16 cursor-pointer appearance-none rounded-full bg-silver/25 accent-lavender outline-none"
      />
    </div>
  );
}