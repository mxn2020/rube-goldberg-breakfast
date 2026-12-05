import * as THREE from "three";
import { config } from "../sim/config";
import { hex, addBox } from "./boxes";
import { applyYaw, placeFollowCamera } from "./frame";
import { makeParts, stepIndex } from "./parts";
import type { Parts } from "./parts";

export interface View {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  root: THREE.Group;
  parts: Parts;
  ray: THREE.Raycaster;
  target: THREE.Vector3;
  width: number;
  height: number;
}

export function makeView(canvas: HTMLCanvasElement): View {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex(config.palette.sky));
  const camera = new THREE.PerspectiveCamera(config.camera.fov, 1, 0.1, 80);
  const target = new THREE.Vector3(
    config.camera.target[0] ?? 0,
    config.camera.target[1] ?? 1.2,
    config.camera.target[2] ?? 0,
  );
  placeFollowCamera(camera, target, config.camera.yaw, config.camera.distance, config.camera.height);
  const root = new THREE.Group();
  applyYaw(root, config.camera.yaw);
  scene.add(root);
  scene.add(new THREE.AmbientLight(0xffffff, 0.74));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.05);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  addKitchen(root);
  const parts = makeParts(root, config.palette);
  return {
    renderer,
    scene,
    camera,
    root,
    parts,
    ray: new THREE.Raycaster(),
    target,
    width: 0,
    height: 0,
  };
}

export function resize(view: View): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width === view.width && height === view.height) {
    return;
  }
  view.width = width;
  view.height = height;
  const aspect = width / Math.max(1, height);
  const narrow = aspect < 0.85;
  view.camera.aspect = aspect;
  view.camera.fov = narrow ? config.camera.fovNarrow : config.camera.fov;
  view.camera.updateProjectionMatrix();
  view.renderer.setSize(width, height, false);
  const distance = narrow ? config.camera.narrowDistance : config.camera.distance;
  placeFollowCamera(view.camera, view.target, config.camera.yaw, distance, config.camera.height);
}

function addKitchen(root: THREE.Group): void {
  const palette = config.palette;
  addBox(root, 8.8, 0.32, 3.5, palette.counter, 0, 0.16, 0.05);
  addBox(root, 8.8, 3.5, 0.18, palette.wall, 0, 1.95, -1.8);
  const shelf = addBox(root, 1.6, 0.1, 0.75, palette.shelf, -3.05, 2.36, -0.35);
  shelf.userData.step = stepIndex("egg");
  addBox(root, 0.12, 2.1, 0.12, palette.wood, -3.75, 1.25, -0.35);
}
