export const SAVE_VERSION = 1;

export interface StepDef {
  id: string;
  key: string;
  label: string;
  score: number;
  hint: string;
}

export interface CameraDef {
  yaw: number;
  distance: number;
  narrowDistance: number;
  height: number;
  fov: number;
  fovNarrow: number;
  target: number[];
}

export interface Palette {
  sky: string;
  counter: string;
  wall: string;
  wood: string;
  shelf: string;
  egg: string;
  yolk: string;
  pan: string;
  flame: string;
  toast: string;
  cup: string;
  liquid: string;
  plate: string;
  metal: string;
  ramp: string;
  slot: string;
}

export interface MachineConfig {
  title: string;
  missPenalty: number;
  camera: CameraDef;
  palette: Palette;
  steps: StepDef[];
}

export interface Texts {
  score: string;
  best: string;
  misses: string;
  step: string;
  wrong: string;
  cleared: string;
  restart: string;
  again: string;
}

export interface SaveData {
  version: number;
  bestScore: number;
  clears: number;
  lastScore: number;
  next: number;
  score: number;
  misses: number;
  progress: number[];
  phase: "play" | "done";
  counted: boolean;
}

export interface RunState {
  phase: "play" | "done";
  next: number;
  score: number;
  misses: number;
  note: string;
  progress: number[];
  locked: boolean;
  animIndex: number;
  animFrom: number;
  animTo: number;
  animT: number;
  animDur: number;
  wrongIndex: number;
  wrongT: number;
}
