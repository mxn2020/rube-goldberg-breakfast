import { config } from "../sim/config";
import type { View } from "../view/boot";
import { pickStep } from "../view/pick";

export function bindInput(
  view: View,
  onStep: (index: number) => void,
  onRestart: () => void,
  active: () => boolean,
  onStart: () => void,
): void {
  window.addEventListener("keydown", (event) => {
    if (event.repeat) {
      return;
    }
    if (!active() && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onStart();
      return;
    }
    if (event.key === "r" || event.key === "R") {
      onRestart();
      return;
    }
    if (!active()) {
      return;
    }
    const index = config.steps.findIndex((step) => step.key === event.key);
    if (index < 0) {
      return;
    }
    event.preventDefault();
    onStep(index);
  });
  view.renderer.domElement.addEventListener("pointerup", (event) => {
    if (!active() || event.button !== 0) {
      return;
    }
    const index = pickStep(view, event.clientX, event.clientY);
    if (index >= 0) {
      onStep(index);
    }
  });
}
