import * as THREE from "three";
import { audioService } from "./audioService";

export class ShootingStarSystem {
  private scene: THREE.Scene;
  private starMesh: THREE.Line;
  private geom: THREE.BufferGeometry;
  private mat: THREE.LineBasicMaterial;
  private active = false;
  private t = 0;
  private duration = 0.9;
  private startPos = new THREE.Vector3();
  private endPos = new THREE.Vector3();
  private timer = 0;
  private interval = 14;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.geom = new THREE.BufferGeometry();
    const positions = new Float32Array([0, 0, 0, 0, 0, 0]);
    this.geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.mat = new THREE.LineBasicMaterial({
      color: 0xfff9d2,
      transparent: true,
      opacity: 0,
      linewidth: 3,
    });
    this.starMesh = new THREE.Line(this.geom, this.mat);
    this.starMesh.frustumCulled = false;
    scene.add(this.starMesh);
  }

  public launch() {
    this.active = true;
    this.t = 0;
    // Streak across upper sky behind windows
    const startX = -12 + Math.random() * 4;
    const startY = 8 + Math.random() * 3;
    const startZ = -9 + Math.random() * 3;
    this.startPos.set(startX, startY, startZ);
    this.endPos.set(startX + 18, startY - 7, startZ + 2);
  }

  public makeWish() {
    audioService.playStarWish();
    this.launch();
  }

  public update(dt: number, isNight: boolean) {
    if (isNight) {
      this.timer += dt;
      if (this.timer > this.interval) {
        this.timer = 0;
        this.interval = 12 + Math.random() * 10;
        this.launch();
      }
    }

    if (!this.active) return;
    this.t += dt;
    const u = Math.min(1, this.t / this.duration);

    const head = this.startPos.clone().lerp(this.endPos, u);
    const tailU = Math.max(0, u - 0.22);
    const tail = this.startPos.clone().lerp(this.endPos, tailU);

    const pos = this.geom.attributes.position as THREE.BufferAttribute;
    pos.setXYZ(0, tail.x, tail.y, tail.z);
    pos.setXYZ(1, head.x, head.y, head.z);
    pos.needsUpdate = true;

    // Fade in then out
    if (u < 0.2) {
      this.mat.opacity = u / 0.2;
    } else {
      this.mat.opacity = Math.max(0, (1 - u) / 0.8);
    }

    if (u >= 1) {
      this.active = false;
      this.mat.opacity = 0;
    }
  }

  public dispose() {
    this.scene.remove(this.starMesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}
