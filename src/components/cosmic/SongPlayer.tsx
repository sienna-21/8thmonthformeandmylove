import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import song from "@/assets/song.mp3.asset.json";

const KEY = "cosmic-song-prefs";

export function SongPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);

  // Restore the saved preference (never autoplay on a cold visit).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { volume?: number; playing?: boolean };
      if (typeof saved.volume === "number") setVolume(saved.volume);
      if (saved.playing) {
        void audioRef.current?.play().then(() => setPlaying(true)).catch(() => undefined);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    try {
      localStorage.setItem(KEY, JSON.stringify({ volume, playing }));
    } catch {
      /* ignore */
    }
  }, [volume, playing]);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      void el.play().then(() => setPlaying(true)).catch(() => undefined);
    }
  };

  return (
    <div className="glass fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-full px-3 py-2 text-silver/80">
      <audio ref={audioRef} src={song.url} loop preload="none" />
      <button
        onClick={toggle}
        aria-label={playing ? "Pause our song" : "Play our song"}
        className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:text-silver focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
      >
        {playing ? <Pause size={13} /> : <Play size={13} />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        aria-label="Song volume"
        onChange={(e) => setVolume(Number(e.target.value))}
        className="h-[2px] w-16 cursor-pointer appearance-none rounded-full bg-silver/25 accent-lavender outline-none"
      />
    </div>
  );
}