import * as THREE from "three";
import { config } from "../sim/config";
import type { RunState } from "../sim/types";
import { visualProgress } from "../sim/run";
import { stepIndex } from "./parts";
import type { Parts } from "./parts";
import { placeMarker } from "./marker";

export function pose(parts: Parts, run: RunState, time: number): void {
  punch(parts, run);
  const eggP = shown(run, "egg");
  const rampP = shown(run, "ramp");
  const cookP = shown(run, "pan");
  const loadP = shown(run, "toaster");
  const popP = shown(run, "pop");
  const fillP = shown(run, "cup");
  parts.ramp.rotation.z = -0.26 - rampP * 0.42 + shake(run, "ramp");
  parts.ramp.updateMatrixWorld(true);
  layEgg(parts, eggP, rampP, shake(run, "egg"));
  layFlame(parts, cookP, shake(run, "pan"));
  layPlate(parts, fillP);
  layBread(parts, loadP, popP, shake(run, "toaster") + shake(run, "pop"));
  layCup(parts, fillP, shake(run, "cup"));
  tint(parts, cookP, popP);
  const toastStep = loadP < 1 ? stepIndex("toaster") : stepIndex("pop");
  parts.toaster.userData.step = toastStep;
  parts.bread.userData.step = toastStep;
  placeMarker(parts, run, time);
}

function punch(parts: Parts, run: RunState): void {
  const id = config.steps[run.animIndex]?.id;
  parts.egg.scale.setScalar(id === "egg" ? 1.15 : 1);
  parts.bread.scale.setScalar(id === "toaster" || id === "pop" ? 1.15 : 1);
  parts.ramp.scale.setScalar(id === "ramp" ? 1.08 : 1);
  parts.pan.scale.setScalar(id === "pan" ? 1.06 : 1);
  parts.toaster.scale.setScalar(id === "toaster" ? 1.06 : 1);
  parts.cup.scale.setScalar(id === "cup" ? 1.06 : 1);
}

function shown(run: RunState, id: string): number {
  const index = stepIndex(id);
  if (index < 0) {
    return 0;
  }
  return visualProgress(run, index);
}

function shake(run: RunState, id: string): number {
  const index = stepIndex(id);
  if (index < 0 || run.wrongIndex !== index) {
    return 0;
  }
  const phase = (run.wrongT * 8) % 1;
  const tri = phase < 0.5 ? phase * 4 - 1 : 3 - phase * 4;
  const fade = 1 - Math.min(1, run.wrongT / 1.15);
  return tri * 0.12 * fade;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function layEgg(parts: Parts, eggP: number, rampP: number, kick: number): void {
  const entrance = new THREE.Vector3(0.15, 0.25, 0);
  parts.ramp.localToWorld(entrance);
  if (rampP > 0) {
    const along = new THREE.Vector3(mix(0.15, 2.55, rampP), 0.25, 0);
    parts.ramp.localToWorld(along);
    parts.egg.position.copy(along);
    parts.egg.position.x += kick;
    return;
  }
  parts.egg.position.set(
    mix(-3.05, entrance.x, eggP) + kick,
    mix(2.58, entrance.y, eggP),
    mix(-0.35, entrance.z, eggP),
  );
}

function layFlame(parts: Parts, cook: number, kick: number): void {
  const height = Math.max(0.04, cook);
  parts.flame.scale.set(0.65 + cook * 0.55, height, 0.65 + cook * 0.55);
  parts.flame.position.set(0.25 + kick, 0.4 + cook * 0.16, 0.82);
  parts.flame.visible = cook > 0.03;
}

function layPlate(parts: Parts, fill: number): void {
  parts.plate.position.set(0.4, 0.36, 1.45 + fill * 0.55);
}

function layBread(parts: Parts, load: number, pop: number, kick: number): void {
  if (pop > 0) {
    const x = mix(2.5, parts.plate.position.x, pop);
    const z = mix(-0.3, parts.plate.position.z, pop);
    const lift = 4 * pop * (1 - pop) * 1.15;
    const y = mix(1.05, parts.plate.position.y + 0.12, pop) + lift;
    parts.bread.position.set(x + kick, y, z);
    return;
  }
  const y = mix(2.2, 1.02, load);
  parts.bread.position.set(2.5 + kick, y, -0.3);
}

function layCup(parts: Parts, fill: number, kick: number): void {
  parts.cup.position.x = -1.6 + kick;
  const amount = Math.max(0.04, fill);
  parts.liquid.scale.y = amount;
  parts.liquid.position.y = 0.16 + amount * 0.2;
}

function tint(parts: Parts, cook: number, pop: number): void {
  const yolk = parts.yolk.material;
  const egg = parts.egg.material;
  const bread = parts.bread.material;
  if (yolk instanceof THREE.MeshLambertMaterial) {
    yolk.color.setRGB(0.95, 0.72 - cook * 0.32, 0.12 + cook * 0.4);
  }
  if (egg instanceof THREE.MeshLambertMaterial) {
    egg.color.setRGB(0.96 - cook * 0.08, 0.94 - cook * 0.1, 0.9 - cook * 0.14);
  }
  if (bread instanceof THREE.MeshLambertMaterial) {
    bread.color.setRGB(0.94 - pop * 0.28, 0.76 - pop * 0.3, 0.48 - pop * 0.22);
  }
}
