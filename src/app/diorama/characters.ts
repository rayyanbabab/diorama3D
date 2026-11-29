import * as THREE from "three";
import type { GioState, AlmeiraState, GioOutfit, AlmeiraOutfit } from "./types";

// Cute floating Zzz particle system for sleeping state
export class ZzzSystem {
  private group: THREE.Group;
  private sprites: { sprite: THREE.Sprite; t: number; speed: number; phase: number; origin: THREE.Vector3 }[] = [];
  private texture: THREE.Texture;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    this.texture = makeZzzTexture();
    scene.add(this.group);
  }

  public emit(origin: THREE.Vector3) {
    if (this.sprites.length > 8) return;
    const mat = new THREE.SpriteMaterial({
      map: this.texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(0.35, 0.35, 0.35);
    sp.position.copy(origin);
    this.group.add(sp);

    this.sprites.push({
      sprite: sp,
      t: 0,
      speed: 0.5 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
      origin: origin.clone(),
    });
  }

  public update(dt: number) {
    for (let i = this.sprites.length - 1; i >= 0; i--) {
      const item = this.sprites[i];
      item.t += dt * item.speed;

      const y = item.origin.y + item.t * 0.8;
      const x = item.origin.x + Math.sin(item.t * 3 + item.phase) * 0.15;
      const z = item.origin.z + Math.cos(item.t * 3 + item.phase) * 0.15;
      item.sprite.position.set(x, y, z);

      const mat = item.sprite.material as THREE.SpriteMaterial;
      if (item.t < 0.2) {
        mat.opacity = item.t / 0.2;
      } else {
        mat.opacity = Math.max(0, 1 - (item.t - 0.2) / 0.8);
      }

      const s = 0.3 + item.t * 0.2;
      item.sprite.scale.set(s, s, s);

      if (item.t >= 1.0) {
        this.group.remove(item.sprite);
        item.sprite.material.dispose();
        this.sprites.splice(i, 1);
      }
    }
  }

  public dispose() {
    this.sprites.forEach(s => {
      this.group.remove(s.sprite);
      s.sprite.material.dispose();
    });
    this.sprites = [];
  }
}

function makeZzzTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#a5b4fc";
  ctx.font = "bold 64px 'Comic Sans MS', sans-serif, system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Zzz", 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------- GIO CHARACTER MODEL ----------------
export class GioCharacter {
  public group: THREE.Group;
  private torso: THREE.Mesh;
  private head: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private lSleeveMesh: THREE.Mesh;
  private rSleeveMesh: THREE.Mesh;
  private hoodieMat: THREE.MeshStandardMaterial;
  private headsetGroup: THREE.Group;
  private zzzTimer = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = "gioCharacter";
    this.group.position.set(0.0, 0.75, -1.15);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x2d2422, roughness: 0.85 });
    this.hoodieMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    // Legs sitting
    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.6), pantsMat);
    leftLeg.position.set(-0.16, 0.1, -0.2);
    leftLeg.castShadow = true;
    this.group.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 0.6), pantsMat);
    rightLeg.position.set(0.16, 0.1, -0.2);
    rightLeg.castShadow = true;
    this.group.add(rightLeg);

    // Torso
    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.35), this.hoodieMat);
    this.torso.position.set(0, 0.55, 0);
    this.torso.castShadow = true;
    this.group.add(this.torso);

    // Head
    this.head = new THREE.Group();
    this.head.position.set(0, 1.05, 0);

    const face = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), skinMat);
    face.castShadow = true;
    this.head.add(face);

    // Hair
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), hairMat);
    hair.position.set(0, 0.14, -0.02);
    hair.castShadow = true;
    this.head.add(hair);

    // Cute glasses
    const glassesMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const gL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), glassesMat);
    gL.position.set(-0.1, 0.02, -0.2);
    this.head.add(gL);
    const gR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.02), glassesMat);
    gR.position.set(0.1, 0.02, -0.2);
    this.head.add(gR);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), glassesMat);
    bridge.position.set(0, 0.02, -0.2);
    this.head.add(bridge);

    // Gaming Headset
    this.headsetGroup = new THREE.Group();
    const hsBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.03, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 })
    );
    hsBand.position.set(0, 0.16, 0);
    this.headsetGroup.add(hsBand);

    const hsEarMat = new THREE.MeshStandardMaterial({ color: 0x00ffcc, emissive: 0x00ffcc, emissiveIntensity: 0.6 });
    const hsEarL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), hsEarMat);
    hsEarL.position.set(-0.22, 0.05, 0);
    hsEarL.rotation.z = Math.PI / 2;
    this.headsetGroup.add(hsEarL);

    const hsEarR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), hsEarMat);
    hsEarR.position.set(0.22, 0.05, 0);
    hsEarR.rotation.z = Math.PI / 2;
    this.headsetGroup.add(hsEarR);

    this.headsetGroup.visible = false;
    this.head.add(this.headsetGroup);

    this.group.add(this.head);

    // Arms
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.32, 0.72, 0);
    this.lSleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.16), this.hoodieMat);
    this.lSleeveMesh.position.set(0, -0.16, 0);
    this.lSleeveMesh.castShadow = true;
    this.leftArm.add(this.lSleeveMesh);
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
    lHand.position.set(0, -0.38, 0);
    this.leftArm.add(lHand);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.32, 0.72, 0);
    this.rSleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.16), this.hoodieMat);
    this.rSleeveMesh.position.set(0, -0.16, 0);
    this.rSleeveMesh.castShadow = true;
    this.rightArm.add(this.rSleeveMesh);
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
    rHand.position.set(0, -0.38, 0);
    this.rightArm.add(rHand);
    this.group.add(this.rightArm);
  }

  public setOutfit(outfit: GioOutfit) {
    if (outfit === "hoodie") {
      this.hoodieMat.color.setHex(0x475569);
      this.headsetGroup.visible = false;
    } else if (outfit === "tee") {
      this.hoodieMat.color.setHex(0xf8fafc);
      this.headsetGroup.visible = false;
    } else if (outfit === "sweater") {
      this.hoodieMat.color.setHex(0x2d6a4f); // emerald
      this.headsetGroup.visible = true; // with headset!
    } else if (outfit === "pajamas") {
      this.hoodieMat.color.setHex(0x60a5fa); // soft blue pajamas
      this.headsetGroup.visible = false;
    }
  }

  public update(time: number, dt: number, state: GioState, zzzSystem: ZzzSystem, worldOrigin: THREE.Vector3) {
    if (state === "studying") {
      this.torso.rotation.set(0.08, 0, 0);
      this.head.position.set(0, 1.05, -0.04);
      this.head.rotation.set(0.15, Math.sin(time * 2) * 0.03, 0);

      const typeSpeed = 16;
      this.leftArm.rotation.set(-1.1 + Math.sin(time * typeSpeed) * 0.08, 0.25, 0.1);
      this.leftArm.position.set(-0.25, 0.68, -0.12);

      this.rightArm.rotation.set(-1.1 + Math.cos(time * typeSpeed) * 0.08, -0.25, -0.1);
      this.rightArm.position.set(0.25, 0.68, -0.12);
    } else if (state === "idle") {
      const breath = Math.sin(time * 2) * 0.015;
      this.torso.rotation.set(0, breath, 0);
      this.torso.position.set(0, 0.55 + breath, 0);
      this.head.position.set(0, 1.05 + breath, 0);
      this.head.rotation.set(-0.05, 0.35 + Math.sin(time * 1.2) * 0.08, 0);

      this.leftArm.rotation.set(-0.6, 0.1, 0.1);
      this.leftArm.position.set(-0.3, 0.7, -0.05);

      this.rightArm.rotation.set(-0.7, -0.15, -0.1);
      this.rightArm.position.set(0.3, 0.7, -0.05);
    } else {
      this.torso.rotation.set(0.45, 0, 0);
      this.torso.position.set(0, 0.48, -0.15);

      this.head.position.set(0, 0.72, -0.42);
      this.head.rotation.set(0.5, 0.2, 0.1);

      this.leftArm.rotation.set(-1.3, 0.4, 0.6);
      this.leftArm.position.set(-0.2, 0.6, -0.32);

      this.rightArm.rotation.set(-1.3, -0.4, -0.6);
      this.rightArm.position.set(0.2, 0.6, -0.32);

      this.zzzTimer += dt;
      if (this.zzzTimer > 1.3) {
        this.zzzTimer = 0;
        const p = worldOrigin.clone().add(new THREE.Vector3(0.1, 1.1, -0.3));
        zzzSystem.emit(p);
      }
    }
  }
}

// ---------------- ALMEIRA CHARACTER MODEL ----------------
export class AlmeiraCharacter {
  public group: THREE.Group;
  private torso: THREE.Mesh;
  private head: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private book: THREE.Mesh;
  private sweaterMat: THREE.MeshStandardMaterial;
  private clipMesh: THREE.Mesh;
  private zzzTimer = 0;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = "almeiraCharacter";
    this.group.position.set(-0.5, 0.85, -0.3);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.85 });
    this.sweaterMat = new THREE.MeshStandardMaterial({ color: 0xfcbda2, roughness: 0.9 });

    // Torso
    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.32), this.sweaterMat);
    this.torso.position.set(0, 0.48, 0);
    this.torso.castShadow = true;
    this.group.add(this.torso);

    // Head
    this.head = new THREE.Group();
    this.head.position.set(0, 0.95, 0);

    const face = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), skinMat);
    face.castShadow = true;
    this.head.add(face);

    // Cute hair bun + side bangs
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.4), hairMat);
    hairTop.position.set(0, 0.12, -0.02);
    hairTop.castShadow = true;
    this.head.add(hairTop);

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), hairMat);
    bun.position.set(0, 0.24, 0.16);
    bun.castShadow = true;
    this.head.add(bun);

    // Hair flower/clip
    this.clipMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xff6b8b })
    );
    this.clipMesh.position.set(-0.2, 0.12, -0.08);
    this.head.add(this.clipMesh);

    this.group.add(this.head);

    // Arms
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.3, 0.65, 0);
    const lSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.38, 0.14), this.sweaterMat);
    lSleeve.position.set(0, -0.15, 0);
    lSleeve.castShadow = true;
    this.leftArm.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    lHand.position.set(0, -0.34, 0);
    this.leftArm.add(lHand);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.3, 0.65, 0);
    const rSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.38, 0.14), this.sweaterMat);
    rSleeve.position.set(0, -0.15, 0);
    rSleeve.castShadow = true;
    this.rightArm.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    rHand.position.set(0, -0.34, 0);
    this.rightArm.add(rHand);
    this.group.add(this.rightArm);

    // Pastel notebook/book she holds when studying
    this.book = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xffcad4, roughness: 0.6 })
    );
    this.book.position.set(0, 0.45, -0.28);
    this.book.rotation.set(-0.4, 0, 0);
    this.book.castShadow = true;
    this.group.add(this.book);
  }

  public setOutfit(outfit: AlmeiraOutfit) {
    if (outfit === "knit") {
      this.sweaterMat.color.setHex(0xfcbda2); // warm peach
      (this.clipMesh.material as THREE.MeshStandardMaterial).color.setHex(0xff6b8b);
    } else if (outfit === "cardigan") {
      this.sweaterMat.color.setHex(0xd8b4fe); // pastel lilac
      (this.clipMesh.material as THREE.MeshStandardMaterial).color.setHex(0xf472b6);
    } else if (outfit === "dress") {
      this.sweaterMat.color.setHex(0x7dd3fc); // sky blue
      (this.clipMesh.material as THREE.MeshStandardMaterial).color.setHex(0xffd166);
    } else if (outfit === "pajamas") {
      this.sweaterMat.color.setHex(0xfbcfe8); // cozy soft pink
      (this.clipMesh.material as THREE.MeshStandardMaterial).color.setHex(0xf43f5e);
    }
  }

  public update(time: number, dt: number, state: AlmeiraState, zzzSystem: ZzzSystem, worldOrigin: THREE.Vector3) {
    if (state === "studying") {
      this.book.visible = true;
      this.torso.rotation.set(0.05, 0, 0);
      this.head.position.set(0, 0.95, -0.02);
      this.head.rotation.set(0.25, Math.sin(time * 1.5) * 0.04, 0);

      this.leftArm.rotation.set(-0.85, 0.35, 0.2);
      this.leftArm.position.set(-0.24, 0.62, -0.1);

      this.rightArm.rotation.set(-0.85, -0.35, -0.2);
      this.rightArm.position.set(0.24, 0.62, -0.1);
    } else if (state === "idle") {
      this.book.visible = false;
      const breath = Math.sin(time * 1.8) * 0.012;
      this.torso.rotation.set(-0.05, 0, 0);
      this.torso.position.set(0, 0.48 + breath, 0);
      this.head.position.set(0, 0.95 + breath, 0);
      this.head.rotation.set(-0.02, -0.3 + Math.sin(time * 1.0) * 0.06, 0);

      this.leftArm.rotation.set(-0.4, 0.15, 0.1);
      this.leftArm.position.set(-0.28, 0.64, 0);

      this.rightArm.rotation.set(-0.4, -0.15, -0.1);
      this.rightArm.position.set(0.28, 0.64, 0);
    } else {
      this.book.visible = false;
      this.torso.rotation.set(0.1, 0, 0.3);
      this.torso.position.set(0.08, 0.42, 0);

      this.head.position.set(0.18, 0.85, 0.05);
      this.head.rotation.set(0.15, 0.1, 0.45);

      this.leftArm.rotation.set(-0.5, 0.3, 0.4);
      this.rightArm.rotation.set(-0.6, -0.2, 0.2);

      this.zzzTimer += dt;
      if (this.zzzTimer > 1.4) {
        this.zzzTimer = 0;
        const p = worldOrigin.clone().add(new THREE.Vector3(0.2, 1.0, 0));
        zzzSystem.emit(p);
      }
    }
  }
}
