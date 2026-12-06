import type * as THREE from "three";
import { config } from "../sim/config";
import { addBox } from "./boxes";
import { stepIndex } from "./parts";

export function addBackdrop(root: THREE.Group): void {
  const palette = config.palette;
  addBox(root, 30, 0.24, 24, palette.shelf, 0, -0.12, 0.6);
  addBox(root, 30, 18, 0.24, palette.wall, 0, 7, -2.3);
  addBox(root, 3.4, 2.4, 0.1, palette.sky, -5.2, 5.2, -2.12);
  addBox(root, 1.5, 5.4, 1.15, palette.wood, 6.4, 2.7, -1.35);
}

export function addCounter(machine: THREE.Group): void {
  const palette = config.palette;
  addBox(machine, 8.8, 0.32, 3.5, palette.counter, 0, 0.16, 0.05);
  const shelf = addBox(machine, 1.6, 0.1, 0.75, palette.shelf, -3.05, 2.36, -0.35);
  shelf.userData.step = stepIndex("egg");
  addBox(machine, 0.12, 2.1, 0.12, palette.wood, -3.75, 1.25, -0.35);
}
