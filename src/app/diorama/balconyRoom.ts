import * as THREE from "three";
import type { BalconyActivity } from "./types";
import { audioService } from "./audioService";

export interface BalconyRoomRefs {
  group: THREE.Group;
  guitarMesh: THREE.Group;
  telescopeMesh: THREE.Group;
  notesParticles: THREE.Points;
  update: (time: number, dt: number, activity: BalconyActivity) => void;
  setActivity: (act: BalconyActivity) => void;
  waterPlants: () => void;
}

export function buildBalconyRoom(scene: THREE.Scene): BalconyRoomRefs {
  const g = new THREE.Group();
  g.name = "balconyRoom";
  g.position.set(8.5, 0.15, 0);

  const DECK_W = 5.0;
  const DECK_D = 6.5;
  const PLINTH_H = 0.6;
  const FLOOR_T = 0.15;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(DECK_W, PLINTH_H, DECK_D),
    new THREE.MeshStandardMaterial({ color: 0xb59e88, roughness: 0.9 })
  );
  plinth.position.set(0, -PLINTH_H / 2, 0);
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);

  const deckMat = new THREE.MeshStandardMaterial({ color: 0xba8c63, roughness: 0.7 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(DECK_W, FLOOR_T, DECK_D), deckMat);
  deck.position.set(0, FLOOR_T / 2, 0);
  deck.receiveShadow = true;
  g.add(deck);

  const railMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd6eaf8,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
  });

  const makeRailing = (w: number, d: number, x: number, z: number, glassW: number, glassD: number) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), railMat);
    rail.position.set(x, 1.4, z);
    rail.castShadow = true;
    g.add(rail);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(glassW, 1.1, glassD), glassMat);
    glass.position.set(x, 0.8, z);
    g.add(glass);
  };

  makeRailing(0.1, DECK_D, DECK_W / 2 - 0.05, 0, 0.04, DECK_D - 0.2);
  makeRailing(DECK_W, 0.1, 0, DECK_D / 2 - 0.05, DECK_W - 0.2, 0.04);
  makeRailing(DECK_W, 0.1, 0, -DECK_D / 2 + 0.05, DECK_W - 0.2, 0.04);

  // String lights
  for (let i = 0; i < 10; i++) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe082, emissive: 0xffb300, emissiveIntensity: 1.5 })
    );
    bulb.position.set(DECK_W / 2 - 0.05, 1.35, -DECK_D / 2 + 0.5 + i * (DECK_D / 10));
    g.add(bulb);
  }

  // Hanging chair
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.6, 0, -1.5);

  const standMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 12), standMat);
  standPole.position.set(0, 1.3, 0);
  standPole.castShadow = true;
  chairGroup.add(standPole);

  const rattanMat = new THREE.MeshStandardMaterial({ color: 0xddb892, roughness: 0.9 });
  const eggChair = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 12), rattanMat);
  eggChair.scale.set(0.9, 1.2, 0.8);
  eggChair.position.set(0.2, 1.2, 0);
  eggChair.castShadow = true;
  chairGroup.add(eggChair);

  const cushion = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })
  );
  cushion.scale.set(0.8, 0.4, 0.7);
  cushion.position.set(0.25, 0.8, 0.1);
  chairGroup.add(cushion);
  g.add(chairGroup);

  // Telescope
  const telescopeGroup = new THREE.Group();
  telescopeGroup.position.set(1.4, 0, 1.8);

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.3, 16), brassMat);
  tube.position.set(0, 1.7, 0);
  tube.rotation.x = -Math.PI / 4;
  tube.rotation.y = Math.PI / 6;
  tube.castShadow = true;
  telescopeGroup.add(tube);

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 1.6, 8), standMat);
    leg.position.set(Math.sin(angle) * 0.4, 0.8, Math.cos(angle) * 0.4);
    leg.rotation.z = Math.sin(angle) * 0.25;
    leg.rotation.x = Math.cos(angle) * 0.25;
    leg.castShadow = true;
    telescopeGroup.add(leg);
  }
  g.add(telescopeGroup);

  // Flower pots & monstera
  const potMat = new THREE.MeshStandardMaterial({ color: 0xe07a5f });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.7 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xff6b8b, roughness: 0.5 });

  const flowerMeshes: THREE.Mesh[] = [];

  const plantPositions = [[1.5, 0, -2.0], [1.5, 0, -1.0], [-1.5, 0, 2.0]];
  plantPositions.forEach((pos) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 12), potMat);
    pot.position.set(pos[0], 0.25, pos[2]);
    pot.castShadow = true;
    g.add(pot);

    for (let j = 0; j < 8; j++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), leafMat);
      leaf.scale.set(1.4, 0.2, 0.8);
      leaf.position.set(
        pos[0] + (Math.random() - 0.5) * 0.3,
        0.55 + Math.random() * 0.4,
        pos[2] + (Math.random() - 0.5) * 0.3
      );
      leaf.rotation.set(Math.random() * 0.4, Math.random() * Math.PI, Math.random() * 0.4);
      leaf.castShadow = true;
      g.add(leaf);
    }

    // Blooming flower bud
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), flowerMat);
    flower.position.set(pos[0], 0.9, pos[2]);
    flower.scale.set(1, 1, 1);
    flowerMeshes.push(flower);
    g.add(flower);
  });

  // Acoustic Guitar
  const guitarGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xcd853f, roughness: 0.5 });
  const neckMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.6 });

  const body1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 16), woodMat);
  body1.scale.set(1.0, 1.0, 0.8);
  guitarGroup.add(body1);
  const body2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16), woodMat);
  body2.position.set(0, 0.25, 0);
  guitarGroup.add(body2);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.04), neckMat);
  neck.position.set(0, 0.65, 0);
  guitarGroup.add(neck);

  guitarGroup.scale.setScalar(0.9);
  guitarGroup.position.set(-0.35, 1.0, -1.2);
  guitarGroup.rotation.set(0.3, 0.2, -0.6);
  g.add(guitarGroup);

  // Floating music particles
  const noteCount = 20;
  const noteGeo = new THREE.BufferGeometry();
  const notePos = new Float32Array(noteCount * 3);
  for (let i = 0; i < noteCount; i++) {
    notePos[i * 3 + 0] = -0.3 + (Math.random() - 0.5) * 1.5;
    notePos[i * 3 + 1] = 1.2 + Math.random() * 1.5;
    notePos[i * 3 + 2] = -1.2 + (Math.random() - 0.5) * 1.5;
  }
  noteGeo.setAttribute("position", new THREE.BufferAttribute(notePos, 3));
  const noteMat = new THREE.PointsMaterial({
    color: 0xffd166,
    size: 0.15,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const notesPoints = new THREE.Points(noteGeo, noteMat);
  g.add(notesPoints);

  // Characters
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2d2422 });
  const almeiraHair = new THREE.MeshStandardMaterial({ color: 0x4a2e1b });
  const gioHoodie = new THREE.MeshStandardMaterial({ color: 0x475569 });
  const almeiraSweater = new THREE.MeshStandardMaterial({ color: 0xfcbda2 });

  const gioB = new THREE.Group();
  gioB.position.set(-0.4, 0.75, -1.3);
  const gTorso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.32), gioHoodie);
  gTorso.position.set(0, 0.4, 0);
  gioB.add(gTorso);
  const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
  gHead.position.set(0, 0.88, 0);
  gioB.add(gHead);
  const gHair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.38), hairMat);
  gHair.position.set(0, 0.98, 0);
  gioB.add(gHair);
  g.add(gioB);

  const almeiraB = new THREE.Group();
  almeiraB.position.set(0.6, 0, -1.0);
  const aTorso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.6, 0.3), almeiraSweater);
  aTorso.position.set(0, 1.35, 0);
  almeiraB.add(aTorso);
  const aHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
  aHead.position.set(0, 1.82, 0);
  almeiraB.add(aHead);
  const aHair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.36), almeiraHair);
  aHair.position.set(0, 1.92, 0);
  almeiraB.add(aHair);
  g.add(almeiraB);

  const update = (time: number, dt: number, act: BalconyActivity) => {
    eggChair.rotation.z = Math.sin(time * 1.5) * 0.04;
    eggChair.position.x = 0.2 + Math.sin(time * 1.5) * 0.03;

    if (act === "guitar") {
      guitarGroup.visible = true;
      notesPoints.visible = true;

      guitarGroup.rotation.z = -0.6 + Math.sin(time * 8) * 0.03;
      gioB.position.set(-0.4, 0.75, -1.3);
      gioB.rotation.set(0.1, 0.3, 0);

      const p = noteGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < noteCount; i++) {
        let y = p.getY(i) + dt * 0.6;
        if (y > 3.0) y = 1.2;
        p.setY(i, y);
      }
      p.needsUpdate = true;

      almeiraB.position.set(0.6, 0, -1.0);
      almeiraB.rotation.set(0, -0.4, 0);
    } else if (act === "telescope") {
      guitarGroup.visible = false;
      notesPoints.visible = false;

      almeiraB.position.set(1.2, 0, 1.4);
      almeiraB.rotation.set(0.25, 0, 0);

      gioB.position.set(0.6, 0, 1.4);
      gioB.rotation.set(-0.15, 0.4, 0);
    } else {
      guitarGroup.visible = false;
      notesPoints.visible = false;

      almeiraB.position.set(1.5, 0, -1.5);
      almeiraB.rotation.set(0.2, -Math.PI / 2, 0);

      gioB.position.set(-0.4, 0.75, -1.3);
      gioB.rotation.set(0, 0.2, 0);
    }
  };

  const waterPlants = () => {
    audioService.playWaterPour();
    // Bloom flowers bigger!
    flowerMeshes.forEach((fl) => {
      fl.scale.set(1.6, 1.6, 1.6);
      (fl.material as THREE.MeshStandardMaterial).color.setHex(0xff1493);
    });
  };

  scene.add(g);

  return {
    group: g,
    guitarMesh: guitarGroup,
    telescopeMesh: telescopeGroup,
    notesParticles: notesPoints,
    update,
    setActivity: (act: BalconyActivity) => {
      if (act === "guitar") audioService.playGuitarStrum();
      if (act === "telescope") audioService.playChime();
      if (act === "plants") audioService.playWaterPour();
    },
    waterPlants,
  };
}
