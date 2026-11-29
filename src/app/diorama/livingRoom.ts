import * as THREE from "three";
import type { LivingActivity, SofaColor } from "./types";
import { audioService } from "./audioService";

export interface LivingRoomRefs {
  group: THREE.Group;
  catMesh: THREE.Group;
  tvMaterial: THREE.MeshBasicMaterial;
  update: (time: number, dt: number, activity: LivingActivity) => void;
  setActivity: (act: LivingActivity) => void;
  setSofaColor: (col: SofaColor) => void;
  feedCat: () => void;
}

export function buildLivingRoom(scene: THREE.Scene): LivingRoomRefs {
  const g = new THREE.Group();
  g.name = "livingRoom";
  g.position.set(-3, 0.15, 3);

  const ROOM = 6;
  const PLINTH_H = 0.6;
  const FLOOR_T = 0.15;

  // Plinth base
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(ROOM, PLINTH_H, ROOM),
    new THREE.MeshStandardMaterial({ color: 0xcbb7a2, roughness: 0.9 })
  );
  plinth.position.set(0, -PLINTH_H / 2, 0);
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);

  // Floor
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.7 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(ROOM, FLOOR_T, ROOM), floorMat);
  floor.position.set(0, FLOOR_T / 2, 0);
  floor.receiveShadow = true;
  g.add(floor);

  // Left side wall
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3ebe1, roughness: 0.9 });
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.5, ROOM), wallMat);
  leftWall.position.set(-ROOM / 2 + 0.125, 2.25, 0);
  leftWall.receiveShadow = leftWall.castShadow = true;
  g.add(leftWall);

  // Rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.04, 3.8),
    new THREE.MeshStandardMaterial({ color: 0xfdfaf6, roughness: 1.0 })
  );
  rug.position.set(0.2, FLOOR_T + 0.02, 0);
  rug.receiveShadow = true;
  g.add(rug);

  // --- Large Cozy Pastel L-Sofa ---
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x93b5c6, roughness: 0.9 });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 1.4), sofaMat);
  sofaBase.position.set(0.2, 0.4, 1.6);
  sofaBase.castShadow = sofaBase.receiveShadow = true;
  g.add(sofaBase);

  const sofaLExt = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.8), sofaMat);
  sofaLExt.position.set(-0.95, 0.4, 0.3);
  sofaLExt.castShadow = true;
  g.add(sofaLExt);

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 0.4), sofaMat);
  sofaBack.position.set(0.2, 0.95, 2.1);
  sofaBack.castShadow = true;
  g.add(sofaBack);

  // Throw pillows
  const pillowColors = [0xf7d1ba, 0xffe29a, 0xf6c8c8];
  pillowColors.forEach((col, i) => {
    const pil = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.5, 0.18),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    pil.position.set(-0.5 + i * 0.7, 0.85, 1.95);
    pil.rotation.x = -0.2;
    pil.rotation.y = (i - 1) * 0.15;
    pil.castShadow = true;
    g.add(pil);
  });

  // Coffee Table
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 0.08, 1.0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
  );
  tableTop.position.set(0.2, 0.5, 0.0);
  tableTop.castShadow = tableTop.receiveShadow = true;
  g.add(tableTop);

  [[-0.8, 0.25, -0.4], [0.8, 0.25, -0.4], [-0.8, 0.25, 0.4], [0.8, 0.25, 0.4]].forEach(p => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.03, 0.5, 8),
      new THREE.MeshStandardMaterial({ color: 0xc39066 })
    );
    leg.position.set(p[0] + 0.2, p[1], p[2]);
    leg.castShadow = true;
    g.add(leg);
  });

  // Popcorn bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.12, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0xff6b8b })
  );
  bowl.position.set(0.0, 0.62, 0.0);
  bowl.castShadow = true;
  g.add(bowl);
  const popcorn = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff3b0, roughness: 0.9 })
  );
  popcorn.position.set(0.0, 0.72, 0.0);
  g.add(popcorn);

  // --- TV Console & Smart TV ---
  const tvConsole = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.6, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x5a3e2b, roughness: 0.7 })
  );
  tvConsole.position.set(0.2, 0.35, -2.2);
  tvConsole.castShadow = tvConsole.receiveShadow = true;
  g.add(tvConsole);

  const consoleBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.08, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x242424 })
  );
  consoleBox.position.set(0.8, 0.7, -2.2);
  g.add(consoleBox);
  const consoleLED = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.02, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x00ffcc, emissive: 0x00ffcc, emissiveIntensity: 1.5 })
  );
  consoleLED.position.set(0.8, 0.75, -2.05);
  g.add(consoleLED);

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.5, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3 })
  );
  tvFrame.position.set(0.2, 1.8, -2.3);
  tvFrame.castShadow = true;
  g.add(tvFrame);

  const tvCanvas = document.createElement("canvas");
  tvCanvas.width = 512;
  tvCanvas.height = 300;
  const tvCtx = tvCanvas.getContext("2d")!;
  const tvTexture = new THREE.CanvasTexture(tvCanvas);
  tvTexture.colorSpace = THREE.SRGBColorSpace;

  const tvScreenMat = new THREE.MeshBasicMaterial({ map: tvTexture });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.35), tvScreenMat);
  tvScreen.position.set(0.2, 1.8, -2.25);
  tvScreen.userData.pickId = "tv";
  g.add(tvScreen);

  // --- MOCHI THE CAT & FOOD BOWL ---
  const catGroup = new THREE.Group();
  catGroup.position.set(1.6, FLOOR_T + 0.12, 0.6);
  catGroup.name = "mochiCat";

  const catBed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.5, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xffd1dc, roughness: 1.0 })
  );
  catGroup.add(catBed);

  const catMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const catOrange = new THREE.MeshStandardMaterial({ color: 0xf49d37, roughness: 0.6 });

  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), catMat);
  catBody.position.set(0, 0.18, 0);
  catBody.scale.set(1.2, 0.9, 1.0);
  catGroup.add(catBody);

  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), catMat);
  catHead.position.set(0.18, 0.28, 0.08);
  catGroup.add(catHead);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 4), catOrange);
  earL.position.set(0.16, 0.42, 0.16);
  earL.rotation.z = -0.3;
  catGroup.add(earL);

  const earR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 4), catOrange);
  earR.position.set(0.26, 0.42, 0.02);
  earR.rotation.x = -0.3;
  catGroup.add(earR);

  const catTail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35, 8), catOrange);
  catTail.position.set(-0.25, 0.22, -0.1);
  catTail.rotation.z = Math.PI / 3;
  catGroup.add(catTail);

  catGroup.userData.pickId = "cat";
  g.add(catGroup);

  // Cat Food Bowl
  const foodBowlGroup = new THREE.Group();
  foodBowlGroup.position.set(1.6, FLOOR_T + 0.06, -0.1);
  const bowlMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.14, 0.1, 16),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.5 })
  );
  foodBowlGroup.add(bowlMesh);

  // Food kibble inside
  const kibble = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9 })
  );
  kibble.position.set(0, 0.04, 0);
  kibble.scale.set(1, 0.4, 1);
  kibble.visible = false;
  foodBowlGroup.add(kibble);
  g.add(foodBowlGroup);

  // Characters
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x2d2422 });
  const almeiraHair = new THREE.MeshStandardMaterial({ color: 0x4a2e1b });
  const gioHoodie = new THREE.MeshStandardMaterial({ color: 0x475569 });
  const almeiraSweater = new THREE.MeshStandardMaterial({ color: 0xfcbda2 });
  const gamepadMat = new THREE.MeshStandardMaterial({ color: 0x1a1a2e });

  const gioLR = new THREE.Group();
  gioLR.position.set(-0.3, 0.65, 1.4);
  const gTorso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.32), gioHoodie);
  gTorso.position.set(0, 0.3, 0);
  gioLR.add(gTorso);
  const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), skinMat);
  gHead.position.set(0, 0.75, 0);
  gioLR.add(gHead);
  const gHair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.38), hairMat);
  gHair.position.set(0, 0.85, 0);
  gioLR.add(gHair);

  const gioGamepad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), gamepadMat);
  gioGamepad.position.set(0, 0.35, -0.32);
  gioLR.add(gioGamepad);
  g.add(gioLR);

  const almeiraLR = new THREE.Group();
  almeiraLR.position.set(0.6, 0.65, 1.4);
  const aTorso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.55, 0.3), almeiraSweater);
  aTorso.position.set(0, 0.28, 0);
  almeiraLR.add(aTorso);
  const aHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), skinMat);
  aHead.position.set(0, 0.72, 0);
  almeiraLR.add(aHead);
  const aHair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.36), almeiraHair);
  aHair.position.set(0, 0.82, 0);
  almeiraLR.add(aHair);

  const almeiraGamepad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), gamepadMat);
  almeiraGamepad.position.set(0, 0.35, -0.32);
  almeiraLR.add(almeiraGamepad);
  g.add(almeiraLR);

  const renderTVScreen = (time: number, act: LivingActivity) => {
    tvCtx.clearRect(0, 0, 512, 300);
    if (act === "gaming") {
      tvCtx.fillStyle = "#1e1e38";
      tvCtx.fillRect(0, 0, 512, 300);

      tvCtx.strokeStyle = "rgba(255, 105, 180, 0.4)";
      tvCtx.lineWidth = 2;
      for (let y = 140; y < 300; y += 30) {
        tvCtx.beginPath();
        tvCtx.moveTo(0, y);
        tvCtx.lineTo(512, y);
        tvCtx.stroke();
      }

      tvCtx.fillStyle = "#ff5e7e";
      tvCtx.beginPath();
      tvCtx.arc(256, 120, 50, 0, Math.PI * 2);
      tvCtx.fill();

      tvCtx.fillStyle = "#4ade80";
      tvCtx.fillRect(160 + Math.sin(time * 6) * 30, 210, 35, 30);
      tvCtx.fillStyle = "#f43f5e";
      tvCtx.fillRect(280 + Math.cos(time * 6) * 30, 210, 35, 30);

      tvCtx.fillStyle = "#ffffff";
      tvCtx.font = "bold 20px monospace";
      tvCtx.fillText("PLAYER 1: 1420", 20, 35);
      tvCtx.fillText("PLAYER 2: 1380", 330, 35);
    } else if (act === "movie") {
      tvCtx.fillStyle = "#0c102b";
      tvCtx.fillRect(0, 0, 512, 300);

      tvCtx.fillStyle = "#fffae5";
      tvCtx.beginPath();
      tvCtx.arc(380, 70, 35, 0, Math.PI * 2);
      tvCtx.fill();

      tvCtx.fillStyle = "rgba(255, 255, 255, 0.15)";
      tvCtx.beginPath();
      tvCtx.ellipse(200 + Math.sin(time * 0.5) * 20, 100, 90, 25, 0, 0, Math.PI * 2);
      tvCtx.fill();

      tvCtx.fillStyle = "#ffffff";
      tvCtx.font = "italic 16px sans-serif";
      tvCtx.textAlign = "center";
      tvCtx.fillText('"Under the same stars, we keep dreaming together..."', 256, 270);
    } else {
      tvCtx.fillStyle = "#2d130a";
      tvCtx.fillRect(0, 0, 512, 300);

      const flameH = 60 + Math.sin(time * 15) * 20;
      tvCtx.fillStyle = "#ff8c00";
      tvCtx.beginPath();
      tvCtx.moveTo(210, 220);
      tvCtx.lineTo(256, 220 - flameH);
      tvCtx.lineTo(302, 220);
      tvCtx.fill();

      tvCtx.fillStyle = "#ffdd55";
      tvCtx.beginPath();
      tvCtx.moveTo(230, 220);
      tvCtx.lineTo(256, 230 - flameH * 0.8);
      tvCtx.lineTo(280, 220);
      tvCtx.fill();

      tvCtx.fillStyle = "#ffeedd";
      tvCtx.font = "bold 18px sans-serif";
      tvCtx.textAlign = "center";
      tvCtx.fillText("Cozy Fireplace & Mochi Time 🐱", 256, 40);
    }
    tvTexture.needsUpdate = true;
  };

  const update = (time: number, dt: number, act: LivingActivity) => {
    renderTVScreen(time, act);

    const catBreath = Math.sin(time * 2.5) * 0.015;
    catBody.scale.set(1.2, 0.9 + catBreath, 1.0);
    catTail.rotation.z = Math.PI / 3 + Math.sin(time * 3) * 0.25;

    if (act === "gaming") {
      gioGamepad.visible = true;
      almeiraGamepad.visible = true;

      gioLR.rotation.z = Math.sin(time * 4) * 0.08;
      gioLR.rotation.y = -0.15;
      gioGamepad.position.y = 0.35 + Math.sin(time * 12) * 0.02;

      almeiraLR.rotation.z = Math.cos(time * 4) * 0.08;
      almeiraLR.rotation.y = 0.15;
      almeiraGamepad.position.y = 0.35 + Math.cos(time * 12) * 0.02;
    } else if (act === "movie") {
      gioGamepad.visible = false;
      almeiraGamepad.visible = false;

      gioLR.rotation.set(-0.1, 0.2, 0);
      almeiraLR.rotation.set(-0.1, -0.2, 0);
    } else {
      gioGamepad.visible = false;
      almeiraGamepad.visible = false;

      gioLR.rotation.set(0.1, 0.4, 0);
      almeiraLR.rotation.set(0.2, 0.6, 0);
    }
  };

  const setSofaColor = (col: SofaColor) => {
    const map: Record<SofaColor, number> = {
      cyan: 0x93b5c6,
      pink: 0xf4a6b6,
      sage: 0x84a98c,
      navy: 0x2b3a4a,
      cream: 0xf5ebe0,
    };
    sofaMat.color.setHex(map[col]);
  };

  const feedCat = () => {
    kibble.visible = true;
    audioService.playCatCrunch();
    audioService.playCatMeow();
    // Mochi slides closer to bowl happily
    catGroup.position.set(1.6, FLOOR_T + 0.12, 0.25);
  };

  scene.add(g);

  return {
    group: g,
    catMesh: catGroup,
    tvMaterial: tvScreenMat,
    update,
    setActivity: (act: LivingActivity) => {
      if (act === "gaming") audioService.playGamingBeep();
      if (act === "cat") audioService.playCatMeow();
      if (act === "movie") audioService.playPop();
    },
    setSofaColor,
    feedCat,
  };
}
