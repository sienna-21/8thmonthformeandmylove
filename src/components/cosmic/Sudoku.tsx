import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { generate, isValidPlacement, type Difficulty, type Grid } from "@/lib/sudoku";
import { SectionHeading } from "./SectionHeading";
import { cn } from "@/lib/utils";

type Notes = Set<number>[];

const emptyNotes = (): Notes => Array.from({ length: 81 }, () => new Set<number>());

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function Sudoku() {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [puzzle, setPuzzle] = useState<Grid>(() => new Array(81).fill(0));
  const [solution, setSolution] = useState<Grid>(() => new Array(81).fill(0));
  const [values, setValues] = useState<Grid>(() => new Array(81).fill(0));
  const [notes, setNotes] = useState<Notes>(emptyNotes);
  const [selected, setSelected] = useState<number | null>(null);
  const [noteMode, setNoteMode] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [ready, setReady] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  const newGame = useCallback((d: Difficulty) => {
    setReady(false);
    // defer so the UI can paint the loading state
    setTimeout(() => {
      const { puzzle: p, solution: s } = generate(d);
      setPuzzle(p);
      setSolution(s);
      setValues([...p]);
      setNotes(emptyNotes());
      setSelected(null);
      setMistakes(0);
      setSeconds(0);
      setWon(false);
      setReady(true);
    }, 30);
  }, []);

  useEffect(() => {
    newGame(difficulty);
  }, [difficulty, newGame]);

  useEffect(() => {
    if (!ready || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [ready, won]);

  const solved = useMemo(
    () => ready && values.every((v, i) => v !== 0 && v === solution[i]),
    [values, solution, ready],
  );

  useEffect(() => {
    if (solved) setWon(true);
  }, [solved]);

  const setCell = useCallback(
    (index: number, value: number) => {
      if (!ready || won || puzzle[index] !== 0) return;
      if (noteMode && value !== 0) {
        setNotes((prev) => {
          const next = prev.map((s) => new Set(s));
          if (next[index].has(value)) next[index].delete(value);
          else next[index].add(value);
          return next;
        });
        return;
      }
      setValues((prev) => {
        const next = [...prev];
        next[index] = next[index] === value ? 0 : value;
        return next;
      });
      setNotes((prev) => {
        const next = prev.map((s) => new Set(s));
        next[index].clear();
        return next;
      });
      if (value !== 0 && value !== solution[index]) setMistakes((m) => m + 1);
    },
    [noteMode, puzzle, ready, solution, won],
  );

  const hint = () => {
    if (!ready || won) return;
    const empties = values.map((v, i) => (v !== solution[i] ? i : -1)).filter((i) => i >= 0);
    if (!empties.length) return;
    const idx = empties[Math.floor(Math.random() * empties.length)];
    setValues((prev) => {
      const next = [...prev];
      next[idx] = solution[idx];
      return next;
    });
    setSelected(idx);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected === null) return;
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        setCell(selected, Number(e.key));
      } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        e.preventDefault();
        setCell(selected, 0);
      } else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const row = Math.floor(selected / 9);
        const col = selected % 9;
        const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[
          e.key
        ]!;
        const nr = Math.min(8, Math.max(0, row + d[0]));
        const nc = Math.min(8, Math.max(0, col + d[1]));
        setSelected(nr * 9 + nc);
      } else if (e.key.toLowerCase() === "n") {
        setNoteMode((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, setCell]);

  const selectedValue = selected !== null ? values[selected] : 0;

  return (
    <section id="sudoku" className="relative z-10 px-6 py-32 sm:py-44">
      <SectionHeading kicker="for the sleepless nights" title="A quiet game for you" />

      <div className="glass mx-auto max-w-xl rounded-[2rem] p-5 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-[0.6rem] tracking-[0.3em] text-silver/55 uppercase">
          <div className="flex gap-1">
            {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={cn(
                  "rounded-full px-3 py-1.5 transition-colors",
                  difficulty === d
                    ? "bg-lavender/20 text-silver"
                    : "text-silver/45 hover:text-silver/80",
                )}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="flex gap-4">
            <span>{fmt(seconds)}</span>
            <span className={mistakes > 0 ? "text-blush/80" : ""}>{mistakes} err</span>
          </div>
        </div>

        <div
          ref={boardRef}
          role="grid"
          aria-label="Sudoku board"
          className="relative mx-auto grid aspect-square w-full grid-cols-9 overflow-hidden rounded-xl border border-silver/15 bg-deep/50"
        >
          {!ready && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-deep/80 text-[0.6rem] tracking-[0.4em] text-silver/50 uppercase">
              drawing a new sky…
            </div>
          )}
          {values.map((v, i) => {
            const given = puzzle[i] !== 0;
            const row = Math.floor(i / 9);
            const col = i % 9;
            const isSel = selected === i;
            const peer =
              selected !== null &&
              (Math.floor(selected / 9) === row ||
                selected % 9 === col ||
                (Math.floor(Math.floor(selected / 9) / 3) === Math.floor(row / 3) &&
                  Math.floor((selected % 9) / 3) === Math.floor(col / 3)));
            const wrong = v !== 0 && !given && !isValidPlacement(values, i, v);
            const same = v !== 0 && v === selectedValue;
            return (
              <button
                key={i}
                role="gridcell"
                aria-label={`Row ${row + 1} column ${col + 1}${v ? `, ${v}` : ", empty"}`}
                onClick={() => setSelected(i)}
                className={cn(
                  "relative flex aspect-square items-center justify-center text-base transition-colors duration-300 sm:text-lg",
                  "border-silver/[0.08] border-r border-b",
                  col % 3 === 2 && col !== 8 && "border-r-silver/25",
                  row % 3 === 2 && row !== 8 && "border-b-silver/25",
                  col === 8 && "border-r-0",
                  row === 8 && "border-b-0",
                  peer && "bg-silver/[0.04]",
                  same && "bg-lavender/10",
                  isSel && "bg-lavender/20",
                  given ? "text-silver/90" : "text-lavender",
                  wrong && "text-blush",
                )}
              >
                {v !== 0 ? (
                  <motion.span
                    key={`${i}-${v}`}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="display"
                  >
                    {v}
                  </motion.span>
                ) : notes[i]?.size ? (
                  <span className="grid h-full w-full grid-cols-3 p-[2px] text-[7px] leading-none text-silver/45 sm:text-[9px]">
                    {Array.from({ length: 9 }, (_, n) => (
                      <span key={n} className="grid place-items-center">
                        {notes[i].has(n + 1) ? n + 1 : ""}
                      </span>
                    ))}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-9 gap-1.5">
          {Array.from({ length: 9 }, (_, n) => (
            <button
              key={n}
              onClick={() => selected !== null && setCell(selected, n + 1)}
              className="display rounded-lg border border-silver/10 bg-silver/[0.04] py-3 text-base text-silver/80 transition-colors hover:bg-lavender/15"
            >
              {n + 1}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2 text-[0.58rem] tracking-[0.3em] uppercase">
          {[
            { label: noteMode ? "notes on" : "notes", onClick: () => setNoteMode((v) => !v), active: noteMode },
            { label: "erase", onClick: () => selected !== null && setCell(selected, 0) },
            { label: "hint", onClick: hint },
            { label: "reset", onClick: () => { setValues([...puzzle]); setNotes(emptyNotes()); setMistakes(0); setWon(false); } },
            { label: "new game", onClick: () => newGame(difficulty) },
          ].map((b) => (
            <button
              key={b.label}
              onClick={b.onClick}
              className={cn(
                "rounded-full border border-silver/12 px-4 py-2 text-silver/55 transition-colors hover:text-silver",
                b.active && "bg-lavender/20 text-silver",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            onClick={() => setWon(false)}
            className="fixed inset-0 z-50 grid place-items-center bg-deep/85 px-6 backdrop-blur-md"
          >
            {Array.from({ length: 26 }, (_, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute top-1/2 left-1/2 h-1 w-1 rounded-full bg-silver"
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{
                  x: Math.cos((i / 26) * Math.PI * 2) * (180 + (i % 5) * 40),
                  y: Math.sin((i / 26) * Math.PI * 2) * (180 + (i % 5) * 40),
                  opacity: [0, 1, 0],
                }}
                transition={{ duration: 3, delay: i * 0.05, repeat: Infinity, repeatDelay: 1 }}
              />
            ))}
            <motion.div
              initial={{ scale: 0.85, opacity: 0, filter: "blur(14px)" }}
              animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
              className="glass rounded-3xl px-12 py-14 text-center"
            >
              <p className="display text-3xl font-light text-silver">Solved.</p>
              <p className="mt-3 text-sm text-silver/60">
                {fmt(seconds)} · {mistakes} mistakes
              </p>
              <button
                onClick={() => newGame(difficulty)}
                className="mt-8 rounded-full border border-silver/15 px-6 py-2 text-[0.58rem] tracking-[0.35em] text-silver/60 uppercase hover:text-silver"
              >
                play again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}