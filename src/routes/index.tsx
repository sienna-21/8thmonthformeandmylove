import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Starfield } from "@/components/cosmic/Starfield";
// import { MusicController } from "@/components/cosmic/MusicController";
import { SongPlayer } from "@/components/cosmic/SongPlayer";
import { CustomCursor } from "@/components/cosmic/CustomCursor";
import { Intro } from "@/components/cosmic/Intro";
import { Shrine } from "@/components/cosmic/Shrine";
import { Timeline } from "@/components/cosmic/Timeline";
import { Coupons } from "@/components/cosmic/Coupons";
import { Letters } from "@/components/cosmic/Letters";
import { SongSection } from "@/components/cosmic/SongSection";
import { Sudoku } from "@/components/cosmic/Sudoku";
import { FinalLetter } from "@/components/cosmic/FinalLetter";


const TITLE = "Eight Months — A Universe For You";
const DESCRIPTION =
  "A quiet, cinematic monthsary letter written in starlight: memories, letters, coupons and one star that isn't like the others.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [phase, setPhase] = useState<"idle" | "flying" | "done">("idle");
  const [poem, setPoem] = useState(false);
  const [calm, setCalm] = useState(false);

  // The universe holds still until she reaches the star.
  useEffect(() => {
    if (phase === "done") return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    const onScroll = () => {
      const p = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
      const near = p > 0.82;
      setCalm(near);
      
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const startFlight = useCallback(() => {
    setPhase("flying");
   
  }, []);

  const onArrive = useCallback(() => {
    setPoem(true);
    
    window.setTimeout(() => setPhase("done"), 1200);
  }, []);

  return (
    <main className="relative min-h-screen text-silver">
      <Starfield
        phase={phase}
        showPinkStar={!poem}
        onPinkStarClick={startFlight}
        onArrive={onArrive}
        calm={calm}
      />
      <CustomCursor />
      {/* <MusicController /> */}
      <SongPlayer />

      <h1 className="sr-only">Eight months — a universe made for you</h1>

      <Intro phase={phase} poem={poem} />

      {phase === "done" && (
        <>
          <Shrine />
          <Timeline />
          <Coupons />
          <Letters />
          <SongSection />
          <Sudoku />
          <FinalLetter />
        </>
      )}
    </main>
  );
}
