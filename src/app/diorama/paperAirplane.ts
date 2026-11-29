import * as THREE from "three";
import type { PaperNote } from "./types";
import { audioService } from "./audioService";

type PlaneMode = "hidden" | "flying" | "idle" | "dismissing";

export class PaperAirplane {
  public readonly mesh: THREE.Mesh;
  private scene: THREE.Scene;
  private curve: THREE.CatmullRomCurve3;
  private mode: PlaneMode = "hidden";
  private flightT = 0;
  private flightDuration = 2.4;
  private dismissT = 0;
  private dismissDuration = 0.35;
  private landPos = new THREE.Vector3();
  private idleBaseY = 0;
  private _quatTmp = new THREE.Quaternion();
  private _vTmp = new THREE.Vector3();
  public currentNote: PaperNote | null = null;
  private dust: DustBurst;
  private hoverIndicator: THREE.Sprite;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // ---- Procedural low-poly paper airplane ----
    const geom = new THREE.BufferGeometry();
    const L = 0.55;
    const W = 0.35;
    const K = 0.08;

    const verts = new Float32Array([
      0,  0,   L,       // 0 nose
      -W, 0,  -L * 0.9, // 1 left tail
       W, 0,  -L * 0.9, // 2 right tail
       0, 0,  -L * 0.7, // 3 center tail
       0, -K, -L * 0.2, // 4 keel
    ]);
    const idx = [
      0, 3, 1,
      0, 2, 3,
      0, 4, 3,
      0, 3, 4,
      1, 3, 4,
      2, 4, 3,
    ];
    geom.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    geom.setIndex(idx);
    geom.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: 0xfff0eb,
      roughness: 0.8,
      metalness: 0.05,
      side: THREE.DoubleSide,
      flatShading: true,
    });
    this.mesh = new THREE.Mesh(geom, mat);
    this.mesh.castShadow = true;
    this.mesh.visible = false;
    this.mesh.userData.pickId = "paperPlane";
    scene.add(this.mesh);

    // Default landing spot: near coffee cup on Almeira's desk
    this.landPos.set(2.55, 1.55, -4.55);
    this.idleBaseY = this.landPos.y;

    // Default flight curve: arcs between rooms
    this.curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.0, 2.2, -3.2),  // Start from Gio's room
      new THREE.Vector3(0.0, 4.2, -3.8),   // Arc high in center
      this.landPos.clone(),                // Land on Almeira's desk
    ], false, "catmullrom", 0.5);

    this.dust = new DustBurst(scene);

    // Floating indicator above landed plane
    const noteIconTex = makeNoteBadgeTexture();
    const indMat = new THREE.SpriteMaterial({
      map: noteIconTex,
      transparent: true,
      depthWrite: false,
    });
    this.hoverIndicator = new THREE.Sprite(indMat);
    this.hoverIndicator.scale.set(0.65, 0.65, 0.65);
    this.hoverIndicator.visible = false;
    scene.add(this.hoverIndicator);
  }

  triggerDrop(note: PaperNote) {
    if (this.mode === "flying" || this.mode === "dismissing") return;
    this.currentNote = note;
    this.mesh.userData.note = note;
    this.flightT = 0;
    this.mesh.scale.setScalar(1);
    this.mesh.visible = true;
    this.hoverIndicator.visible = false;

    // If sender is Gio -> lands on Almeira's desk
    // If sender is Almeira -> lands on Gio's desk
    if (note.sender === "gio") {
      this.landPos.set(2.55, 1.55, -4.55);
      this.curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.0, 2.0, -3.2),
        new THREE.Vector3(-0.5, 4.2, -3.8),
        this.landPos.clone(),
      ], false, "catmullrom", 0.5);
    } else {
      this.landPos.set(-2.8, 1.45, -3.8);
      this.curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.5, 2.0, -3.5),
        new THREE.Vector3(0.0, 4.2, -3.8),
        this.landPos.clone(),
      ], false, "catmullrom", 0.5);
    }

    const start = this.curve.getPoint(0);
    this.mesh.position.copy(start);
    this.mode = "flying";
    audioService.playChime();
  }

  isIdle() {
    return this.mode === "idle";
  }

  dismiss() {
    if (this.mode !== "idle") return;
    this.mode = "dismissing";
    this.dismissT = 0;
    this.hoverIndicator.visible = false;
    this.dust.burst(this.mesh.position);
    audioService.playPop();
  }

  update(time: number, dt: number) {
    this.dust.update(dt);
    if (this.mode === "hidden") return;

    if (this.mode === "flying") {
      this.flightT += dt;
      const u = Math.min(this.flightT / this.flightDuration, 1);
      const eu = 1 - Math.pow(1 - u, 3);
      const p = this.curve.getPoint(eu);
      this.mesh.position.copy(p);

      const tan = this.curve.getTangent(Math.min(eu + 0.001, 1), this._vTmp).normalize();
      this._quatTmp.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      this.mesh.quaternion.copy(this._quatTmp);
      this.mesh.rotateZ(Math.sin(u * Math.PI) * 0.25);

      // Trail sparkling fairy dust during flight
      if (Math.random() < 0.3) {
        this.dust.burstSingle(p);
      }

      if (u >= 1) {
        this.mode = "idle";
        this.mesh.position.copy(this.landPos);
        this.idleBaseY = this.landPos.y;
        this.hoverIndicator.visible = true;
      }
      return;
    }

    if (this.mode === "idle") {
      const y = this.idleBaseY + Math.sin(time * 2.5) * 0.05;
      this.mesh.position.y = y;
      this.mesh.position.x = this.landPos.x;
      this.mesh.position.z = this.landPos.z;
      this.mesh.rotation.set(0, time * 0.5, Math.sin(time * 1.5) * 0.08);

      // Floating indicator above plane
      this.hoverIndicator.position.set(this.landPos.x, y + 0.45, this.landPos.z);
      const s = 0.55 + Math.sin(time * 4) * 0.05;
      this.hoverIndicator.scale.set(s, s, s);
      return;
    }

    if (this.mode === "dismissing") {
      this.dismissT += dt;
      const u = Math.min(this.dismissT / this.dismissDuration, 1);
      const s = 1 - u;
      this.mesh.scale.setScalar(Math.max(0.001, s));
      this.mesh.rotation.y += dt * 10;
      if (u >= 1) {
        this.mesh.visible = false;
        this.hoverIndicator.visible = false;
        this.mesh.scale.setScalar(1);
        this.mode = "hidden";
      }
    }
  }

  dispose() {
    this.scene.remove(this.mesh);
    this.scene.remove(this.hoverIndicator);
    (this.mesh.geometry as THREE.BufferGeometry).dispose();
    (this.mesh.material as THREE.Material).dispose();
    (this.hoverIndicator.material as THREE.Material).dispose();
    this.dust.dispose();
  }
}

function makeNoteBadgeTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.font = "80px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("💌", 64, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

class DustBurst {
  private scene: THREE.Scene;
  private points: THREE.Points;
  private geom: THREE.BufferGeometry;
  private mat: THREE.PointsMaterial;
  private count = 48;
  private velocities: Float32Array;
  private life: Float32Array;
  private maxLife = 0.85;
  private active = false;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.geom = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.life = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) {
      this.life[i] = 0;
      const gold = i % 2 === 0;
      colors[i * 3 + 0] = gold ? 1.0 : 1.0;
      colors[i * 3 + 1] = gold ? 0.88 : 0.75;
      colors[i * 3 + 2] = gold ? 0.45 : 0.85;
    }
    this.geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    this.mat = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new THREE.Points(this.geom, this.mat);
    this.points.visible = false;
    scene.add(this.points);
  }

  burst(origin: THREE.Vector3) {
    const pos = this.geom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < this.count; i++) {
      pos.setXYZ(i, origin.x, origin.y, origin.z);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.2 + Math.random() * 1.5;
      this.velocities[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * speed;
      this.velocities[i * 3 + 1] = Math.cos(phi) * speed * 0.6 + 0.6;
      this.velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      this.life[i] = this.maxLife;
    }
    pos.needsUpdate = true;
    this.points.visible = true;
    this.mat.opacity = 1;
    this.active = true;
  }

  burstSingle(origin: THREE.Vector3) {
    const pos = this.geom.attributes.position as THREE.BufferAttribute;
    const idx = Math.floor(Math.random() * this.count);
    pos.setXYZ(idx, origin.x, origin.y, origin.z);
    this.velocities[idx * 3 + 0] = (Math.random() - 0.5) * 0.5;
    this.velocities[idx * 3 + 1] = (Math.random() - 0.5) * 0.5;
    this.velocities[idx * 3 + 2] = (Math.random() - 0.5) * 0.5;
    this.life[idx] = 0.5;
    pos.needsUpdate = true;
    this.points.visible = true;
    this.mat.opacity = 1;
    this.active = true;
  }

  update(dt: number) {
    if (!this.active) return;
    const pos = this.geom.attributes.position as THREE.BufferAttribute;
    let anyAlive = false;
    for (let i = 0; i < this.count; i++) {
      if (this.life[i] <= 0) continue;
      anyAlive = true;
      this.life[i] -= dt;
      this.velocities[i * 3 + 1] -= dt * 2.0;
      pos.setXYZ(
        i,
        pos.getX(i) + this.velocities[i * 3 + 0] * dt,
        pos.getY(i) + this.velocities[i * 3 + 1] * dt,
        pos.getZ(i) + this.velocities[i * 3 + 2] * dt,
      );
    }
    pos.needsUpdate = true;
    this.mat.opacity = Math.max(0, this.mat.opacity - dt * 1.1);
    if (!anyAlive) {
      this.points.visible = false;
      this.active = false;
    }
  }

  dispose() {
    this.scene.remove(this.points);
    this.geom.dispose();
    this.mat.dispose();
  }
}
