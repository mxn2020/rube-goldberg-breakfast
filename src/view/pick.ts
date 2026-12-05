import * as THREE from "three";
import type { View } from "./boot";

const NDC = new THREE.Vector2();

export function pickStep(view: View, clientX: number, clientY: number): number {
  const rect = view.renderer.domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return -1;
  }
  NDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  NDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  view.ray.setFromCamera(NDC, view.camera);
  const hits = view.ray.intersectObjects(view.root.children, true);
  for (const hit of hits) {
    const step = stepFrom(hit.object);
    if (step >= 0) {
      return step;
    }
  }
  return -1;
}

function stepFrom(object: THREE.Object3D): number {
  let node: THREE.Object3D | null = object;
  while (node) {
    const step = node.userData.step;
    if (typeof step === "number") {
      return step;
    }
    node = node.parent;
  }
  return -1;
}
