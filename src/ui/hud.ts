import { config, copy } from "../sim/config";
import type { RunState, SaveData } from "../sim/types";

export function mountHud(onStep: (index: number) => void, onRestart: () => void): void {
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
  bar.append(restart);
  const panel = must("#panel");
  const heading = document.createElement("h2");
  heading.id = "result-title";
  const scoreLine = document.createElement("p");
  scoreLine.id = "result-score";
  const bestLine = document.createElement("p");
  bestLine.id = "result-best";
  const again = document.createElement("button");
  again.type = "button";
  again.id = "again";
  again.textContent = copy.again;
  again.addEventListener("click", () => {
    onRestart();
  });
  panel.append(heading);
  panel.append(scoreLine);
  panel.append(bestLine);
  panel.append(again);
}

export function paintHud(run: RunState, save: SaveData): void {
  const top = must("#top");
  const shown = Math.min(config.steps.length, run.next + (run.phase === "done" ? 0 : 1));
  top.replaceChildren(
    chip(config.title),
    chip(`${copy.score} ${run.score}`),
    chip(`${copy.best} ${save.bestScore}`),
    chip(`${copy.step} ${shown}/${config.steps.length}`),
    chip(`${copy.misses} ${run.misses}`),
  );
  paintHint(run);
  paintButtons(run);
  paintPanel(run, save);
}

function paintHint(run: RunState): void {
  const hint = must("#hint");
  if (run.phase === "done") {
    hint.textContent = copy.cleared;
    return;
  }
  if (run.note === "wrong") {
    hint.textContent = copy.wrong;
    return;
  }
  const upcoming = config.steps[run.next];
  hint.textContent = upcoming ? upcoming.hint : "";
}

function paintButtons(run: RunState): void {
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
    node.disabled = run.phase !== "play" || run.locked;
  });
}

function paintPanel(run: RunState, save: SaveData): void {
  const panel = must("#panel");
  const heading = must("#result-title");
  const scoreLine = must("#result-score");
  const bestLine = must("#result-best");
  panel.hidden = run.phase !== "done";
  heading.textContent = copy.cleared;
  scoreLine.textContent = `${copy.score} ${run.score}. Clears ${save.clears}.`;
  bestLine.textContent = `${copy.best} ${save.bestScore}`;
}

function chip(text: string): HTMLSpanElement {
  const span = document.createElement("span");
  span.textContent = text;
  return span;
}

function must(selector: string): HTMLElement {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${selector}`);
  }
  return node;
}
