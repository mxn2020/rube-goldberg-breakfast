import * as THREE from "three";

export function hex(value: string): number {
  return Number.parseInt(value.slice(1), 16);
}

export function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  color: string,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: hex(color) }),
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
