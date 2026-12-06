import * as THREE from "three";
import { config } from "../sim/config";
import type { Palette } from "../sim/types";
import { addBox } from "./boxes";

export interface Parts {
  egg: THREE.Mesh;
  yolk: THREE.Mesh;
  ramp: THREE.Group;
  flame: THREE.Mesh;
  bread: THREE.Mesh;
  liquid: THREE.Mesh;
  plate: THREE.Mesh;
  pan: THREE.Group;
  toaster: THREE.Group;
  cup: THREE.Group;
  marker: THREE.Group;
  glow: THREE.Mesh;
}

export function stepIndex(id: string): number {
  return config.steps.findIndex((step) => step.id === id);
}

export function makeParts(root: THREE.Group, palette: Palette): Parts {
  const plate = addBox(root, 1.55, 0.08, 1.1, palette.plate, 0.4, 0.36, 1.45);
  const ramp = new THREE.Group();
  ramp.position.set(-2.4, 2.05, -0.25);
  ramp.userData.step = stepIndex("ramp");
  addBox(ramp, 2.7, 0.08, 0.7, palette.ramp, 1.35, 0, 0);
  root.add(ramp);
  const egg = addBox(root, 0.34, 0.42, 0.34, palette.egg, -3.05, 2.58, -0.35);
  const yolk = addBox(egg, 0.16, 0.06, 0.16, palette.yolk, 0, 0.2, 0);
  egg.userData.step = stepIndex("egg");
  const pan = makePan(root, palette);
  const flame = addBox(root, 0.42, 0.36, 0.42, palette.flame, 0.25, 0.48, 0.82);
  flame.userData.step = stepIndex("pan");
  const toaster = makeToaster(root, palette);
  const bread = addBox(root, 0.56, 0.14, 0.38, palette.toast, 2.5, 2.15, -0.3);
  bread.userData.step = stepIndex("toaster");
  const cup = makeCup(root, palette);
  const liquid = addBox(cup, 0.32, 0.5, 0.32, palette.liquid, 0, 0.28, 0);
  liquid.userData.step = stepIndex("cup");
  flame.scale.y = 0.04;
  liquid.scale.y = 0.04;
  const marker = makeMarker(root);
  return { egg, yolk, ramp, flame, bread, liquid, plate, pan, toaster, cup, marker: marker.group, glow: marker.glow };
}

function makeMarker(parent: THREE.Object3D): { group: THREE.Group; glow: THREE.Mesh } {
  const group = new THREE.Group();
  const glow = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.5, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd15a, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
  );
  glow.rotation.x = -Math.PI / 2;
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.34, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe08a }),
  );
  arrow.rotation.x = Math.PI;
  arrow.position.y = 0.5;
  group.add(glow, arrow);
  silence(group);
  parent.add(group);
  return { group, glow };
}

function silence(object: THREE.Object3D): void {
  object.raycast = () => undefined;
  for (const child of object.children) {
    silence(child);
  }
}

function makePan(root: THREE.Group, palette: Palette): THREE.Group {
  const pan = new THREE.Group();
  pan.position.set(0.25, 0.32, 0.15);
  pan.userData.step = stepIndex("pan");
  addBox(pan, 1.25, 0.1, 1.05, palette.pan, 0, 0.05, 0);
  addBox(pan, 1.25, 0.32, 0.08, palette.pan, 0, 0.22, -0.48);
  addBox(pan, 0.08, 0.32, 0.95, palette.pan, -0.58, 0.22, 0);
  addBox(pan, 0.08, 0.32, 0.95, palette.pan, 0.58, 0.22, 0);
  addBox(pan, 1.25, 0.1, 0.08, palette.pan, 0, 0.12, 0.48);
  root.add(pan);
  return pan;
}

function makeToaster(root: THREE.Group, palette: Palette): THREE.Group {
  const toaster = new THREE.Group();
  toaster.position.set(2.5, 0.32, -0.3);
  toaster.userData.step = stepIndex("toaster");
  addBox(toaster, 1.1, 1, 0.85, palette.metal, 0, 0.5, 0);
  addBox(toaster, 0.64, 0.06, 0.24, palette.slot, 0, 1.02, 0);
  root.add(toaster);
  return toaster;
}

function makeCup(root: THREE.Group, palette: Palette): THREE.Group {
  const cup = new THREE.Group();
  cup.position.set(-1.6, 0.32, 1.2);
  cup.userData.step = stepIndex("cup");
  addBox(cup, 0.5, 0.08, 0.5, palette.cup, 0, 0.04, 0);
  addBox(cup, 0.08, 0.62, 0.5, palette.cup, -0.21, 0.39, 0);
  addBox(cup, 0.08, 0.62, 0.5, palette.cup, 0.21, 0.39, 0);
  addBox(cup, 0.36, 0.62, 0.08, palette.cup, 0, 0.39, -0.21);
  addBox(cup, 0.36, 0.18, 0.08, palette.cup, 0, 0.16, 0.21);
  root.add(cup);
  return cup;
}
