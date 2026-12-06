import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pacing = JSON.parse(readFileSync(join(root, "config/pacing.json"), "utf8"));
const machine = JSON.parse(readFileSync(join(root, "config/machine.json"), "utf8"));
const steps = machine.steps;
const penalty = machine.missPenalty;

function whole(value, label) {
  if (!Number.isInteger(value)) {
    console.error(`pacing ${label} is not a whole number`);
    process.exit(1);
  }
}

function createRun(animMs) {
  return {
    phase: "play",
    next: 0,
    score: 0,
    misses: 0,
    note: "",
    progress: steps.map(() => 0),
    locked: false,
    animIndex: -1,
    animFrom: 0,
    animTo: 1,
    animT: 0,
    animDur: animMs / 1000,
    wrongIndex: -1,
    wrongT: 0,
  };
}

function pressStep(state, index, maxMisses) {
  if (state.phase !== "play" || state.locked) return null;
  if (index < 0 || index >= steps.length) return null;
  if (index === state.next) {
    state.locked = true;
    state.animIndex = index;
    state.animFrom = state.progress[index] ?? 0;
    state.animTo = 1;
    state.animT = 0;
    state.score += steps[index]?.score ?? 0;
    state.note = "ok";
    return null;
  }
  state.misses += 1;
  state.score = Math.max(0, state.score - penalty);
  state.note = "wrong";
  state.wrongIndex = index;
  state.wrongT = 0.001;
  if (state.misses >= maxMisses) {
    state.phase = "fail";
    state.locked = true;
    state.note = "fail";
    return "fail";
  }
  return null;
}

function tickRun(state, dt) {
  if (state.phase !== "play") return null;
  if (state.wrongIndex >= 0) {
    state.wrongT += dt;
    if (state.wrongT >= 1.15) {
      state.wrongIndex = -1;
      state.wrongT = 0;
    }
  }
  if (state.animIndex < 0) return null;
  state.animT += dt;
  const span = state.animDur <= 0 ? 1 : state.animDur;
  const u = Math.min(1, state.animT / span);
  const eased = u * u * (3 - 2 * u);
  const from = state.animFrom;
  const to = state.animTo;
  state.progress[state.animIndex] = from + (to - from) * eased;
  if (u < 1) return null;
  const doneIndex = state.animIndex;
  state.animIndex = -1;
  state.locked = false;
  state.next = doneIndex + 1;
  if (state.next < state.progress.length) return "step";
  state.phase = "done";
  state.locked = true;
  state.note = "done";
  return "win";
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function play(level, slipPercent, rng) {
  const state = createRun(level.animMs);
  let ms = 0;
  while (state.phase === "play" && ms <= level.roundLimitMs) {
    if (!state.locked) {
      const slip = rng() * 100 < slipPercent;
      let index = state.next;
      if (slip) {
        index = (state.next + 1 + Math.floor(rng() * (steps.length - 1))) % steps.length;
      }
      if (pressStep(state, index, level.maxMisses) === "fail") {
        return { win: false, ms };
      }
    }
    const end = tickRun(state, 0.05);
    ms += 50;
    if (end === "win") return { win: true, ms };
  }
  return { win: state.phase === "done", ms };
}

function missOut(level) {
  const state = createRun(level.animMs);
  const wrong = state.next === 0 ? 1 : 0;
  for (let i = 0; i < level.maxMisses + 1 && state.phase === "play"; i += 1) {
    pressStep(state, wrong, level.maxMisses);
  }
  return state.phase === "fail";
}

const rng = mulberry32(20261206);
let failed = false;
for (const level of pacing.levels) {
  for (const key of ["id", "maxMisses", "animMs", "roundLimitMs", "trials", "slipPercent"]) {
    whole(level[key], `${level.id}.${key}`);
  }
  const perfect = play(level, 0, () => 0);
  let wins = 0;
  for (let i = 0; i < level.trials; i += 1) {
    if (play(level, level.slipPercent, rng).win) wins += 1;
  }
  const rate = Math.round((wins / level.trials) * 100);
  const lost = missOut(level);
  console.log(
    `level ${level.id}: win rate ${rate}% (${wins}/${level.trials}), perfect ${perfect.win ? perfect.ms : "miss"}ms, miss-out ${lost ? "lost" : "still playing"}`,
  );
  if (!perfect.win || perfect.ms > level.roundLimitMs || !lost) failed = true;
}
if (failed) process.exit(1);
