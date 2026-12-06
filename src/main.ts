import { nullAds } from "./ads/nullAds";
import { initAnalytics, track } from "./platform/analytics";
import { config } from "./sim/config";
import { levels, type LevelPace } from "./sim/pacing";
import { pressStep, tickRun } from "./sim/run";
import { loadGame, noteClear, restart, runFromSave, saveGame, writeRun } from "./sim/save";
import { mountCards, paintCards } from "./ui/cards";
import { mountHud, paintHud } from "./ui/hud";
import { bindInput } from "./ui/input";
import { makeView, resize } from "./view/boot";
import { pose } from "./view/pose";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

initAnalytics("0.1.0");
const ads = nullAds();
const save = loadGame();
let run = runFromSave(save);
let levelAt = 0;
let gated = run.phase === "play";
let pendingAdvance = false;
let hintUntil = 0;
let startedAt = 0;
const view = makeView(canvas);
applyPace();

function level(): LevelPace {
  return levels[levelAt] ?? levels[0]!;
}

function applyPace(): void {
  run.animDur = level().animMs / 1000;
}

function begin(): void {
  if (!gated) {
    return;
  }
  gated = false;
  startedAt = performance.now();
  hintUntil = startedAt + 5000;
  track("level_start", { level: level().id });
  void ads.showMidgame("boot");
}

function onStep(index: number): void {
  if (gated || run.phase !== "play") {
    return;
  }
  const end = pressStep(run, index, config.steps, config.missPenalty, level().maxMisses);
  writeRun(save, run);
  saveGame(save);
  hintUntil = performance.now() + 5000;
  if (end === "fail") {
    track("level_fail", { level: level().id, score: run.score, misses: run.misses });
    track("steps_cleared", { level: level().id, steps: run.next });
  }
}

function onRestart(): void {
  if (gated) {
    return;
  }
  if (pendingAdvance) {
    levelAt = Math.min(levels.length - 1, levelAt + 1);
    pendingAdvance = false;
  }
  run = restart(save);
  applyPace();
  saveGame(save);
  startedAt = performance.now();
  hintUntil = startedAt + 5000;
  track("level_start", { level: level().id });
}

function winRound(): void {
  noteClear(save, run);
  saveGame(save);
  pendingAdvance = levelAt < levels.length - 1;
  const seconds = Math.max(0, Math.round((performance.now() - startedAt) / 1000));
  track("level_complete", { level: level().id, score: run.score, seconds });
  track("steps_cleared", { level: level().id, steps: config.steps.length });
}

mountHud(onStep, onRestart);
mountCards(begin, onRestart);
bindInput(view, onStep, onRestart, () => !gated && run.phase === "play", begin);

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!document.hidden && !gated && run.phase === "play") {
    const end = tickRun(run, dt);
    if (end === "step") {
      writeRun(save, run);
      saveGame(save);
      hintUntil = now + 5000;
      track("steps_cleared", { level: level().id, steps: run.next });
    }
    if (end === "win") {
      winRound();
    }
  }
  resize(view);
  pose(view.parts, run, now / 1000);
  paintHud(run, save, {
    gated,
    showHint: !gated && now < hintUntil && run.phase === "play",
    levelId: level().id,
    maxMisses: level().maxMisses,
  });
  paintCards(gated, run, save);
  view.renderer.render(view.scene, view.camera);
  requestAnimationFrame(frame);
}

document.addEventListener("visibilitychange", () => {
  last = performance.now();
  if (document.hidden) {
    writeRun(save, run);
    saveGame(save);
  }
});

window.addEventListener("pagehide", () => {
  writeRun(save, run);
  saveGame(save);
});

requestAnimationFrame(frame);
