import * as THREE from "three";

/** Yaw 0 forward is (0, 0, -1). mesh.rotation.y = -yaw, so +yaw aims at +x. */
export function yawToForward(yaw: number, out: THREE.Vector3): THREE.Vector3 {
  out.set(Math.sin(yaw), 0, -Math.cos(yaw));
  return out;
}

export function applyYaw(mesh: THREE.Object3D, yaw: number): void {
  mesh.rotation.y = -yaw;
}

export function placeFollowCamera(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  yaw: number,
  distance: number,
  height: number,
): void {
  const fwd = yawToForward(yaw, new THREE.Vector3());
  camera.position.copy(target);
  camera.position.addScaledVector(fwd, -distance);
  camera.position.y += height;
  camera.lookAt(target);
}
