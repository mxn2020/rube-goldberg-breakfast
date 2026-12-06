import type { RunState, StepDef } from "./types";

export function createRun(stepCount: number): RunState {
  const progress: number[] = [];
  for (let i = 0; i < stepCount; i += 1) {
    progress.push(0);
  }
  return {
    phase: "play",
    next: 0,
    score: 0,
    misses: 0,
    note: "",
    progress,
    locked: false,
    animIndex: -1,
    animFrom: 0,
    animTo: 1,
    animT: 0,
    animDur: 0.8,
    wrongIndex: -1,
    wrongT: 0,
  };
}

export function pressStep(
  state: RunState,
  index: number,
  steps: StepDef[],
  penalty: number,
  maxMisses: number,
): "fail" | null {
  if (state.phase !== "play" || state.locked) {
    return null;
  }
  if (index < 0 || index >= steps.length || index >= state.progress.length) {
    return null;
  }
  if (index === state.next) {
    const gained = steps[index]?.score ?? 0;
    state.locked = true;
    state.animIndex = index;
    state.animFrom = state.progress[index] ?? 0;
    state.animTo = 1;
    state.animT = 0;
    state.score += gained;
    state.note = "ok";
    return null;
  }
  state.misses += 1;
  state.score = Math.max(0, state.score - penalty);
  state.note = "wrong";
  state.wrongIndex = index;
  state.wrongT = 0.001;
  if (index > state.next) {
    state.progress[index] = 0;
  }
  if (state.misses >= maxMisses) {
    state.phase = "fail";
    state.locked = true;
    state.note = "fail";
    return "fail";
  }
  return null;
}

export function visualProgress(state: RunState, index: number): number {
  const base = state.progress[index] ?? 0;
  if (state.wrongIndex !== index || base > 0) {
    return base;
  }
  const peak = 0.22;
  const u = Math.min(1, state.wrongT / 1.15);
  let bump = 0;
  if (u < 0.35) {
    bump = (u / 0.35) * peak;
  } else {
    bump = (1 - (u - 0.35) / 0.65) * peak;
  }
  return Math.min(1, Math.max(0, bump));
}

export function tickRun(state: RunState, dt: number): "step" | "win" | null {
  if (state.phase !== "play") {
    return null;
  }
  if (state.wrongIndex >= 0) {
    state.wrongT += dt;
    if (state.wrongT >= 1.15) {
      state.wrongIndex = -1;
      state.wrongT = 0;
      if (state.note === "wrong") {
        state.note = "";
      }
    }
  }
  if (state.animIndex < 0) {
    return null;
  }
  state.animT += dt;
  const span = state.animDur <= 0 ? 1 : state.animDur;
  const u = Math.min(1, state.animT / span);
  const eased = u * u * (3 - 2 * u);
  const from = state.animFrom;
  const to = state.animTo;
  state.progress[state.animIndex] = from + (to - from) * eased;
  if (u < 1) {
    return null;
  }
  const doneIndex = state.animIndex;
  state.animIndex = -1;
  state.locked = false;
  state.next = doneIndex + 1;
  if (state.next < state.progress.length) {
    return "step";
  }
  state.phase = "done";
  state.locked = true;
  state.note = "done";
  return "win";
}
