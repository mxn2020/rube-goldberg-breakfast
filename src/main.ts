import { nullAds } from "./ads/nullAds";
import { config } from "./sim/config";
import { pressStep, tickRun } from "./sim/run";
import { loadGame, noteClear, restart, runFromSave, saveGame, writeRun } from "./sim/save";
import { bindInput } from "./ui/input";
import { mountHud, paintHud } from "./ui/hud";
import { makeView, resize } from "./view/boot";
import { pose } from "./view/pose";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const ads = nullAds();
const save = loadGame();
let run = runFromSave(save);
const view = makeView(canvas);

function onStep(index: number): void {
  pressStep(run, index, config.steps, config.missPenalty);
  writeRun(save, run);
  saveGame(save);
}

function onRestart(): void {
  run = restart(save);
  saveGame(save);
}

mountHud(onStep, onRestart);
bindInput(view, onStep, onRestart);

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!document.hidden) {
    const finished = tickRun(run, dt);
    if (finished) {
      noteClear(save, run);
      saveGame(save);
    }
  }
  resize(view);
  pose(view.parts, run);
  paintHud(run, save);
  view.renderer.render(view.scene, view.camera);
  requestAnimationFrame(frame);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    writeRun(save, run);
    saveGame(save);
  }
});
window.addEventListener("pagehide", () => {
  writeRun(save, run);
  saveGame(save);
});

void ads.showMidgame("boot");
requestAnimationFrame(frame);
