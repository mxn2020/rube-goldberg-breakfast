import { config } from "./config";
import { createRun } from "./run";
import { SAVE_VERSION } from "./types";
import type { RunState, SaveData } from "./types";

const KEY = "rube-goldberg-breakfast";

export function emptySave(): SaveData {
  const progress: number[] = [];
  for (let i = 0; i < config.steps.length; i += 1) {
    progress.push(0);
  }
  return {
    version: SAVE_VERSION,
    bestScore: 0,
    clears: 0,
    lastScore: 0,
    next: 0,
    score: 0,
    misses: 0,
    progress,
    phase: "play",
    counted: false,
  };
}

export function loadGame(): SaveData {
  const saved = read();
  if (saved) {
    return saved;
  }
  return emptySave();
}

export function saveGame(state: SaveData): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function writeRun(save: SaveData, run: RunState): void {
  save.lastScore = run.score;
  save.next = run.next;
  save.score = run.score;
  save.misses = run.misses;
  save.phase = run.phase;
  save.progress = run.progress.slice();
}

export function noteClear(save: SaveData, run: RunState): void {
  writeRun(save, run);
  if (run.score > save.bestScore) {
    save.bestScore = run.score;
  }
  if (!save.counted) {
    save.counted = true;
    save.clears += 1;
  }
}

export function restart(save: SaveData): RunState {
  save.next = 0;
  save.score = 0;
  save.misses = 0;
  save.lastScore = 0;
  save.phase = "play";
  save.counted = false;
  save.progress = emptySave().progress;
  return createRun(config.steps.length);
}

export function runFromSave(save: SaveData): RunState {
  const run = createRun(save.progress.length);
  for (let i = 0; i < save.progress.length; i += 1) {
    const value = save.progress[i] ?? 0;
    run.progress[i] = Math.min(1, Math.max(0, value));
  }
  let next = 0;
  while (next < run.progress.length && (run.progress[next] ?? 0) >= 1) {
    next += 1;
  }
  run.next = next;
  run.score = Math.max(0, save.score);
  run.misses = Math.max(0, save.misses);
  if (save.phase === "fail") {
    run.phase = "fail";
  } else if (next >= run.progress.length) {
    run.phase = "done";
  } else {
    run.phase = "play";
  }
  run.locked = run.phase !== "play";
  if (run.phase === "done") {
    run.note = "done";
  }
  if (run.phase === "fail") {
    run.note = "fail";
  }
  return run;
}

function read(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return null;
    }
    const data = JSON.parse(raw) as Partial<SaveData>;
    return migrate(data);
  } catch {
    return null;
  }
}

function migrate(data: Partial<SaveData>): SaveData | null {
  if (data.version !== SAVE_VERSION) {
    return null;
  }
  if (!Array.isArray(data.progress) || data.progress.length !== config.steps.length) {
    return null;
  }
  const progress = data.progress.map((value) => (typeof value === "number" ? value : 0));
  const finished = progress.every((value) => value >= 1);
  const phase = data.phase === "fail" ? "fail" : finished ? "done" : "play";
  return {
    version: SAVE_VERSION,
    bestScore: numberOr(data.bestScore),
    clears: numberOr(data.clears),
    lastScore: numberOr(data.lastScore),
    next: numberOr(data.next),
    score: numberOr(data.score),
    misses: numberOr(data.misses),
    progress,
    phase,
    counted: data.counted === true || data.phase === "done" || finished,
  };
}

function numberOr(value: unknown): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0;
  }
  return value;
}
