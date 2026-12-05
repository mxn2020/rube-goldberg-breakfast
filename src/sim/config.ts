import machine from "../../config/machine.json";
import texts from "../../config/texts_en.json";
import type { MachineConfig, Texts } from "./types";

function asConfig(data: MachineConfig): MachineConfig {
  return data;
}

function asTexts(data: Texts): Texts {
  return data;
}

export const config = asConfig(machine);
export const copy = asTexts(texts);

const REQUIRED = ["egg", "ramp", "pan", "toaster", "pop", "cup"];

for (const id of REQUIRED) {
  const found = config.steps.some((step) => step.id === id);
  if (!found) {
    throw new Error(`Missing step ${id}`);
  }
}
