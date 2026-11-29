import * as THREE from "three";
import type { KitchenActivity, CounterMaterial } from "./types";
import { audioService } from "./audioService";

export interface KitchenRoomRefs {
  group: THREE.Group;
  fridgeDoor: THREE.Mesh;
  steamParticles: THREE.Points;
  update: (time: number, dt: number, activity: KitchenActivity) => void;
  setActivity: (act: KitchenActivity) => void;
  setCounterMaterial: (mat: CounterMaterial) => void;
}

export function buildKitchenRoom(scene: THREE.Scene): KitchenRoomRefs {
  const g = new THREE.Group();
  g.name = "kitchenRoom";
  g.position.set(3, 0.15, 3);

  const ROOM = 6;
  const PLINTH_H = 0.6;
  const FLOOR_T = 0.15;

  // Plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM, PLINTH_H, ROOM),
    new THREE.MeshStandardMaterial({ color: 0xdec1a9, roughness: 0.9 })
  );
  plinth.position.set(0, -PLINTH_H / 2, 0);
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);

  // Checkerboard pastel floor
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xffedd8, roughness: 0.6 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(ROOM, FLOOR_T, ROOM), floorMat);
  floor.position.set(0, FLOOR_T / 2, 0);
  floor.receiveShadow = true;
  g.add(floor);

  // Right side wall
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfbf3e4, roughness: 0.9 });
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.5, ROOM), wallMat);
  rightWall.position.set(ROOM / 2 - 0.125, 2.25, 0);
  rightWall.receiveShadow = rightWall.castShadow = true;
  g.add(rightWall);

  // --- KITCHEN ISLAND BAR & COUNTER ---
  const islandBase = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.1, 1.6),
    new THREE.MeshStandardMaterial({ color: 0xdfcbaf, roughness: 0.8 })
  );
  islandBase.position.set(-0.2, 0.55, 0.2);
  islandBase.castShadow = islandBase.receiveShadow = true;
  g.add(islandBase);

  // Marble / Granite / Oak Top
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 1.8), counterMat);
  counterTop.position.set(-0.2, 1.15, 0.2);
  counterTop.castShadow = counterTop.receiveShadow = true;
  g.add(counterTop);

  // Induction cooktop
  const cooktop = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.02, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.2 })
  );
  cooktop.position.set(-0.8, 1.22, 0.2);
  g.add(cooktop);

  // Frying pan
  const pan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.5 })
  );
  pan.position.set(-0.8, 1.28, 0.2);
  pan.castShadow = true;
  g.add(pan);

  // Pan handle
  const panHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 0.04, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
  );
  panHandle.position.set(-1.15, 1.28, 0.2);
  g.add(panHandle);

  // Pancake
  const pancake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0xe5a65d, roughness: 0.8 })
  );
  pancake.position.set(-0.8, 1.31, 0.2);
  g.add(pancake);

  // Coffee Espresso Machine
  const coffeeMachine = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.65, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xe76f51, roughness: 0.4 })
  );
  coffeeMachine.position.set(1.1, 1.5, 0.2);
  coffeeMachine.castShadow = true;
  g.add(coffeeMachine);

  // Cups on counter
  [0xf4a261, 0x2a9d8f].forEach((c, idx) => {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.07, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: c })
    );
    mug.position.set(0.3 + idx * 0.35, 1.28, 0.2);
    mug.castShadow = true;
    g.add(mug);
  });

  // Steam particles
  const steamCount = 32;
  const steamGeo = new THREE.BufferGeometry();
  const steamPos = new Float32Array(steamCount * 3);
  for (let i = 0; i < steamCount; i++) {
    steamPos[i * 3 + 0] = -0.8 + (Math.random() - 0.5) * 0.25;
    steamPos[i * 3 + 1] = 1.35 + Math.random() * 0.6;
    steamPos[i * 3 + 2] = 0.2 + (Math.random() - 0.5) * 0.25;
  }
  steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
  const steamMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.12,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  g.add(steamPoints);

  // Retro Fridge
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(2.0, 0, -1.8);

  const fridgeBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 2.8, 1.1),
    new THREE.MeshStandardMaterial({ color: 0xa8dadc, roughness: 0.4 })
  );
  fridgeBody.position.set(0, 1.4, 0);
  fridgeBody.castShadow = fridgeBody.receiveShadow = true;
  fridgeGroup.add(fridgeBody);

  const fridgeDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.7, 1.05),
    new THREE.MeshStandardMaterial({ color: 0xb8e2e4, roughness: 0.3 })
  );
  fridgeDoor.position.set(-0.6, 1.4, 0);
  fridgeDoor.castShadow = true;
  fridgeGroup.add(fridgeDoor);

  const fridgeLight = new THREE.PointLight(0xfff3cc, 0, 3);
  fridgeLight.position.set(-0.2, 1.4, 0);
  fridgeGroup.add(fridgeLight);
  g.add(fridgeGroup);

  // Bar stools
  const stoolPositions = [[0.2, 0, 1.6], [-0.9, 0, 1.6]];
  stoolPositions.forEach((pos) => {
    const stoolTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.3, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0x936639, roughness: 0.7 })
    );
    stoolTop.position.set(pos[0], 0.8, pos[2]);
    stoolTop.castShadow = true;
    g.add(stoolTop);

    const stoolLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    stoolLeg.position.set(pos[0], 0.4, pos[2]);
    stoolLeg.castShadow = true;
    g.add(stoolLeg);
  });

  // Characters
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2d2422 });
  const almeiraHair = new THREE.MeshStandardMaterial({ color: 0x4a2e1b });
  const gioHoodie = new THREE.MeshStandardMaterial({ color: 0x475569 });
  const almeiraSweater = new THREE.MeshStandardMaterial({ color: 0xfcbda2 });

  const almeiraK = new THREE.Group();
  almeiraK.position.set(-0.8, 0, -0.6);
  const aTorso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.3), almeiraSweater);
  aTorso.position.set(0, 1.35, 0);
  almeiraK.add(aTorso);
  const aHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
  aHead.position.set(0, 1.82, 0);
  almeiraK.add(aHead);
  const aHair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.36), almeiraHair);
  aHair.position.set(0, 1.92, 0);
  almeiraK.add(aHair);

  const spatula = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.4, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xd62828 })
  );
  spatula.position.set(0.2, 1.4, 0.4);
  spatula.rotation.x = 0.8;
  almeiraK.add(spatula);
  g.add(almeiraK);

  const gioK = new THREE.Group();
  gioK.position.set(0.2, 0.8, 1.6);
  const gTorso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.32), gioHoodie);
  gTorso.position.set(0, 0.5, 0);
  gioK.add(gTorso);
  const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
  gHead.position.set(0, 0.98, 0);
  gioK.add(gHead);
  const gHair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.38), hairMat);
  gHair.position.set(0, 1.08, 0);
  gioK.add(gHair);
  g.add(gioK);

  const update = (time: number, dt: number, act: KitchenActivity) => {
    const pos = steamGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < steamCount; i++) {
      let y = pos.getY(i) + dt * 0.45;
      if (y > 2.2) y = 1.35;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    if (act === "cooking") {
      steamMat.opacity = 0.6;
      fridgeDoor.rotation.y = 0;
      fridgeLight.intensity = 0;

      almeiraK.position.set(-0.8, 0, -0.6);
      almeiraK.rotation.y = 0;
      spatula.visible = true;
      spatula.rotation.z = Math.sin(time * 6) * 0.2;
      spatula.position.y = 1.4 + Math.cos(time * 6) * 0.05;

      gioK.position.set(0.2, 0.8, 1.6);
      gioK.rotation.y = Math.PI;
    } else if (act === "dining") {
      steamMat.opacity = 0.2;
      fridgeDoor.rotation.y = 0;
      fridgeLight.intensity = 0;
      spatula.visible = false;

      almeiraK.position.set(-0.9, 0.8, 1.6);
      almeiraK.rotation.y = Math.PI - 0.3;
      gioK.position.set(0.2, 0.8, 1.6);
      gioK.rotation.y = Math.PI + 0.3;
    } else {
      steamMat.opacity = 0.1;
      fridgeDoor.rotation.y = -Math.PI / 2.5;
      fridgeLight.intensity = 1.8;
      spatula.visible = false;

      gioK.position.set(1.4, 0, -1.8);
      gioK.rotation.y = -Math.PI / 2;

      almeiraK.position.set(-0.2, 0, -0.6);
      almeiraK.rotation.y = 0.4;
    }
  };

  const setCounterMaterial = (mat: CounterMaterial) => {
    if (mat === "marble") {
      counterMat.color.setHex(0xffffff);
      counterMat.roughness = 0.3;
    } else if (mat === "slate") {
      counterMat.color.setHex(0x2d3748);
      counterMat.roughness = 0.5;
    } else if (mat === "oak") {
      counterMat.color.setHex(0xc39066);
      counterMat.roughness = 0.7;
    }
  };

  scene.add(g);

  return {
    group: g,
    fridgeDoor,
    steamParticles: steamPoints,
    update,
    setActivity: (act: KitchenActivity) => {
      if (act === "cooking") audioService.playSizzle();
      if (act === "dining") audioService.playPop();
      if (act === "fridge") audioService.playPop();
    },
    setCounterMaterial,
  };
}
