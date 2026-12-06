import { config, copy } from "../sim/config";
import type { RunState, SaveData } from "../sim/types";

export function mountCards(onStart: () => void, onAgain: () => void): void {
  const gate = must("#gate");
  const title = document.createElement("h2");
  title.textContent = config.title;
  const list = document.createElement("ol");
  for (const line of [copy.how1, copy.how2, copy.how3]) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  const help = document.createElement("p");
  help.textContent = `${copy.scoreHelp} ${copy.bestHelp} ${copy.missHelp}`;
  const start = document.createElement("button");
  start.type = "button";
  start.id = "start";
  start.textContent = copy.start;
  start.addEventListener("click", onStart);
  gate.append(title, list, help, start);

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
  again.addEventListener("click", onAgain);
  panel.append(heading, scoreLine, bestLine, again);
}

export function paintCards(gated: boolean, run: RunState, save: SaveData): void {
  must("#gate").hidden = !gated;
  const panel = must("#panel");
  const show = !gated && (run.phase === "done" || run.phase === "fail");
  panel.hidden = !show;
  if (!show) {
    return;
  }
  const won = run.phase === "done";
  must("#result-title").textContent = won ? copy.cleared : copy.failed;
  must("#result-score").textContent = `${copy.score} ${run.score}. ${copy.misses} ${run.misses}.`;
  must("#result-best").textContent = `${copy.best} ${save.bestScore}. Clears ${save.clears}.`;
}

function must(selector: string): HTMLElement {
  const node = document.querySelector(selector);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${selector}`);
  }
  return node;
}
