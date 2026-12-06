import { config, copy } from "../sim/config";
import type { RunState, SaveData } from "../sim/types";

export interface HudView {
  gated: boolean;
  showHint: boolean;
  levelId: number;
  maxMisses: number;
}

const chips: HTMLSpanElement[] = [];

export function mountHud(onStep: (index: number) => void, onRestart: () => void): void {
  const top = must("#top");
  for (let i = 0; i < 5; i += 1) {
    const span = document.createElement("span");
    chips.push(span);
    top.append(span);
  }
  must("#legend").textContent = copy.legend;
  const bar = must("#bar");
  config.steps.forEach((step, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.step = String(index);
    button.textContent = `${step.key} ${step.label}`;
    button.addEventListener("click", () => {
      onStep(index);
    });
    bar.append(button);
  });
  const restart = document.createElement("button");
  restart.type = "button";
  restart.id = "restart";
  restart.className = "warn";
  restart.textContent = copy.restart;
  restart.addEventListener("click", () => {
    onRestart();
  });
  document.body.append(restart);
}

export function paintHud(run: RunState, save: SaveData, view: HudView): void {
  const labels = [
    `${copy.level} ${view.levelId}`,
    `${copy.score} ${run.score}`,
    `${copy.best} ${save.bestScore}`,
    `${copy.step} ${Math.min(config.steps.length, run.next + (run.phase === "done" ? 0 : 1))}/${config.steps.length}`,
    `${copy.misses} ${run.misses}/${view.maxMisses}`,
  ];
  const titles = [copy.level, copy.scoreHelp, copy.bestHelp, copy.step, copy.missHelp];
  chips.forEach((span, index) => {
    span.textContent = labels[index] ?? "";
    span.title = titles[index] ?? "";
  });
  paintHint(run, view);
  paintButtons(run, view);
  const restart = must("#restart");
  restart.hidden = view.gated;
}

function paintHint(run: RunState, view: HudView): void {
  const hint = must("#hint");
  hint.hidden = !view.showHint;
  if (!view.showHint) {
    return;
  }
  if (run.note === "wrong") {
    hint.textContent = copy.wrong;
    return;
  }
  hint.textContent = config.steps[run.next]?.hint ?? "";
}

function paintButtons(run: RunState, view: HudView): void {
  const buttons = document.querySelectorAll("#bar button[data-step]");
  buttons.forEach((node) => {
    if (!(node instanceof HTMLButtonElement)) {
      return;
    }
    const index = Number(node.dataset.step);
    const step = config.steps[index];
    if (!step) {
      return;
    }
    node.textContent = `${step.key} ${step.label}`;
    node.className = "";
    if (index === run.next && run.phase === "play") {
      node.classList.add("alt");
    }
    if (index === run.wrongIndex) {
      node.classList.add("flash");
    }
    node.disabled = view.gated || run.phase !== "play" || run.locked;
  });
}

function must(selector: string): HTMLElement {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${selector}`);
  }
  return node;
}
