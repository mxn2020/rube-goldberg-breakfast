import * as THREE from "three";
import { config } from "../sim/config";

const box = new THREE.Box3();
const corner = new THREE.Vector3();
const center = new THREE.Vector3();
const size = new THREE.Vector3();
const dir = new THREE.Vector3();
const ndc = new THREE.Vector3();

export function fitCamera(camera: THREE.PerspectiveCamera, machine: THREE.Object3D, aspect: number): void {
  machine.updateWorldMatrix(true, true);
  box.setFromObject(machine);
  if (box.isEmpty()) {
    return;
  }
  box.getCenter(center);
  box.getSize(size);
  const narrow = aspect < 0.9;
  camera.fov = narrow ? config.camera.fovNarrow : config.camera.fov;
  camera.aspect = aspect;
  camera.near = 0.08;
  camera.far = 90;
  // Tall screens turn the counter's long axis upright so the machine fills the phone.
  if (narrow) {
    camera.up.set(1, 0, 0);
    dir.set(0, 1, 0.28);
  } else {
    camera.up.set(0, 1, 0);
    dir.set(0.2, 0.4, 1);
  }
  dir.normalize();
  camera.updateProjectionMatrix();
  let lo = 1.2;
  let hi = 48;
  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) * 0.5;
    aim(camera, mid, narrow);
    if (inside(camera, narrow)) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  aim(camera, hi, narrow);
}

function aim(camera: THREE.PerspectiveCamera, distance: number, narrow: boolean): void {
  camera.position.copy(center).addScaledVector(dir, distance);
  const lookX = narrow ? center.x - size.x * 0.13 : center.x;
  const lookY = narrow ? center.y : center.y - 0.12;
  camera.lookAt(lookX, lookY, center.z);
  camera.updateMatrixWorld();
}

function inside(camera: THREE.PerspectiveCamera, narrow: boolean): boolean {
  const yMin = narrow ? -0.62 : -0.86;
  const yMax = narrow ? 0.92 : 0.9;
  const xMax = 0.94;
  const min = box.min;
  const max = box.max;
  for (let xi = 0; xi < 2; xi += 1) {
    for (let yi = 0; yi < 2; yi += 1) {
      for (let zi = 0; zi < 2; zi += 1) {
        corner.set(xi ? max.x : min.x, yi ? max.y : min.y, zi ? max.z : min.z);
        ndc.copy(corner).project(camera);
        if (ndc.z < -1 || ndc.z > 1) {
          return false;
        }
        if (ndc.x < -xMax || ndc.x > xMax || ndc.y < yMin || ndc.y > yMax) {
          return false;
        }
      }
    }
  }
  return true;
}
