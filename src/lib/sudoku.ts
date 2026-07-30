export type Grid = number[]; // 81 cells, 0 = empty

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function isValidPlacement(grid: Grid, index: number, value: number): boolean {
  const row = Math.floor(index / 9);
  const col = index % 9;
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row * 9 + i] === value) return false;
    if (i !== row && grid[i * 9 + col] === value) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      const idx = r * 9 + c;
      if (idx !== index && grid[idx] === value) return false;
    }
  }
  return true;
}

function fill(grid: Grid, pos = 0): boolean {
  if (pos === 81) return true;
  if (grid[pos] !== 0) return fill(grid, pos + 1);
  for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
    if (isValidPlacement(grid, pos, v)) {
      grid[pos] = v;
      if (fill(grid, pos + 1)) return true;
      grid[pos] = 0;
    }
  }
  return false;
}

/** Counts solutions up to `limit` (used to guarantee uniqueness). */
function countSolutions(grid: Grid, limit = 2): number {
  let best = -1;
  let bestCandidates: number[] = [];
  for (let i = 0; i < 81; i++) {
    if (grid[i] !== 0) continue;
    const candidates: number[] = [];
    for (let v = 1; v <= 9; v++) if (isValidPlacement(grid, i, v)) candidates.push(v);
    if (candidates.length === 0) return 0;
    if (best === -1 || candidates.length < bestCandidates.length) {
      best = i;
      bestCandidates = candidates;
      if (candidates.length === 1) break;
    }
  }
  if (best === -1) return 1;

  let total = 0;
  for (const v of bestCandidates) {
    grid[best] = v;
    total += countSolutions(grid, limit - total);
    grid[best] = 0;
    if (total >= limit) break;
  }
  return total;
}

export function solve(grid: Grid): Grid | null {
  const copy = [...grid];
  return fill(copy) ? copy : null;
}

export type Difficulty = "easy" | "medium" | "hard";

const HOLES: Record<Difficulty, number> = { easy: 38, medium: 48, hard: 55 };

export function generate(difficulty: Difficulty): { puzzle: Grid; solution: Grid } {
  const solution: Grid = new Array(81).fill(0);
  fill(solution);

  const puzzle = [...solution];
  const order = shuffle([...Array(81).keys()]);
  let removed = 0;
  const target = HOLES[difficulty];

  for (const idx of order) {
    if (removed >= target) break;
    const backup = puzzle[idx];
    puzzle[idx] = 0;
    if (countSolutions([...puzzle], 2) !== 1) {
      puzzle[idx] = backup;
    } else {
      removed++;
    }
  }

  return { puzzle, solution };
}

export function isComplete(grid: Grid, solution: Grid) {
  return grid.every((v, i) => v === solution[i]);
}