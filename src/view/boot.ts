import * as THREE from "three";
import { config } from "../sim/config";
import { hex } from "./boxes";
import { fitCamera } from "./frame";
import { addBackdrop, addCounter } from "./kitchen";
import { makeParts } from "./parts";
import type { Parts } from "./parts";

export interface View {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  root: THREE.Group;
  machine: THREE.Group;
  parts: Parts;
  ray: THREE.Raycaster;
  width: number;
  height: number;
}

export function makeView(canvas: HTMLCanvasElement): View {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex(config.palette.wall));
  const camera = new THREE.PerspectiveCamera(config.camera.fov, 1, 0.08, 90);
  const root = new THREE.Group();
  const machine = new THREE.Group();
  root.add(machine);
  scene.add(root);
  scene.add(new THREE.AmbientLight(0xffffff, 0.74));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.05);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  addBackdrop(root);
  addCounter(machine);
  const parts = makeParts(machine, config.palette);
  return {
    renderer,
    scene,
    camera,
    root,
    machine,
    parts,
    ray: new THREE.Raycaster(),
    width: 0,
    height: 0,
  };
}

export function resize(view: View): void {
  const canvas = view.renderer.domElement;
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  if (width < 2 || height < 2) {
    return;
  }
  if (width === view.width && height === view.height) {
    return;
  }
  view.width = width;
  view.height = height;
  fitCamera(view.camera, view.machine, width / height);
  view.renderer.setSize(width, height, false);
}
