import * as THREE from "three";
import { config } from "../sim/config";
import type { RunState } from "../sim/types";
import type { Parts } from "./parts";

const world = new THREE.Vector3();

export function placeMarker(parts: Parts, run: RunState, time: number): void {
  const show = run.phase === "play";
  parts.marker.visible = show;
  if (!show) {
    return;
  }
  const id = config.steps[run.next]?.id ?? "";
  const node = nodeFor(parts, id);
  if (!node) {
    return;
  }
  node.updateWorldMatrix(true, false);
  node.getWorldPosition(world);
  const parent = parts.marker.parent;
  if (parent) {
    parent.worldToLocal(world);
  }
  const bob = Math.sin(time * 5) * 0.1;
  parts.marker.position.set(world.x, world.y + 0.82 + bob, world.z);
  const pulse = 1 + Math.sin(time * 6) * 0.16;
  parts.glow.scale.set(pulse, pulse, 1);
}

function nodeFor(parts: Parts, id: string): THREE.Object3D | null {
  if (id === "egg") return parts.egg;
  if (id === "ramp") return parts.ramp;
  if (id === "pan") return parts.pan;
  if (id === "toaster") return parts.toaster;
  if (id === "pop") return parts.bread;
  if (id === "cup") return parts.cup;
  return null;
}
