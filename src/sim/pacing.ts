import pacingFile from "../../config/pacing.json";

export interface LevelPace {
  id: number;
  maxMisses: number;
  animMs: number;
  roundLimitMs: number;
  trials: number;
  slipPercent: number;
}

function whole(value: number, label: string): number {
  if (!Number.isInteger(value)) {
    throw new Error(`pacing ${label}`);
  }
  return value;
}

export const levels: LevelPace[] = pacingFile.levels.map((level) => ({
  id: whole(level.id, "id"),
  maxMisses: whole(level.maxMisses, "maxMisses"),
  animMs: whole(level.animMs, "animMs"),
  roundLimitMs: whole(level.roundLimitMs, "roundLimitMs"),
  trials: whole(level.trials, "trials"),
  slipPercent: whole(level.slipPercent, "slipPercent"),
}));

export const opening = levels[0];

if (!opening || opening.maxMisses < 1 || opening.animMs < 1) {
  throw new Error("pacing level");
}
