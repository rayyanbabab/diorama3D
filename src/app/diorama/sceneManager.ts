import * as THREE from "three";
import { setupLighting } from "./lighting";
import { buildPlatform } from "./platform";
import { buildLeftRoom } from "./leftRoom";
import { buildRightRoom } from "./rightRoom";
import { buildLivingRoom } from "./livingRoom";
import { buildKitchenRoom } from "./kitchenRoom";
import { buildBalconyRoom } from "./balconyRoom";
import { HeartBurstSystem, setupRaycaster } from "./interactions";
import { createStateStore } from "./state";
import { createOrbitControls } from "./orbitControls";
import { PaperAirplane } from "./paperAirplane";
import { WeatherSystem } from "./weatherSystem";
import { ShootingStarSystem } from "./shootingStars";
import { GioCharacter, AlmeiraCharacter, ZzzSystem } from "./characters";
import type {
  AlmeiraOutfit,
  BalconyActivity,
  CameraPreset,
  CounterMaterial,
  GioOutfit,
  KitchenActivity,
  LivingActivity,
  PaperNote,
  RoomType,
  SofaColor,
  WeatherMode,
} from "./types";
import { audioService } from "./audioService";

export interface DioramaHandles {
  dispose: () => void;
}

export function initDiorama(container: HTMLElement): DioramaHandles {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfbe9d8);

  const aspect = container.clientWidth / container.clientHeight;
  const frustum = 14;
  const camera = new THREE.OrthographicCamera(
    (-frustum * aspect) / 2,
    (frustum * aspect) / 2,
    frustum / 2,
    -frustum / 2,
    -200,
    200
  );
  const target = new THREE.Vector3(0, 1.6, -2.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true, // Needed for screenshot / polaroid capture!
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const lights = setupLighting(scene);
  const { skyMat } = buildPlatform(scene);

  const left = buildLeftRoom(scene);
  const right = buildRightRoom(scene);
  const living = buildLivingRoom(scene);
  const kitchen = buildKitchenRoom(scene);
  const balcony = buildBalconyRoom(scene);

  const weatherSystem = new WeatherSystem(scene);
  const shootingStars = new ShootingStarSystem(scene);
  const zzzSystem = new ZzzSystem(scene);

  const gioChar = new GioCharacter();
  left.group.add(gioChar.group);
  const almeiraChar = new AlmeiraCharacter();
  right.group.add(almeiraChar.group);

  const airplane = new PaperAirplane(scene);

  const orbit = createOrbitControls(camera, renderer.domElement, target);

  const captureCanvas = (): string => {
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL("image/png");
  };

  const { store } = createStateStore(
    left,
    right,
    (note: PaperNote) => airplane.triggerDrop(note),
    (mode: WeatherMode) => weatherSystem.setMode(mode),
    (preset: CameraPreset) => orbit.setPreset(preset),
    (val?: boolean) => orbit.toggleAutoRotate(val),
    (who: "gio" | "almeira") => {
      hearts.burst(who === "gio" ? left.deskCenter : right.deskCenter, 14);
      audioService.playPop();
    },
    (room: RoomType) => {
      if (room === "workspaces") orbit.setPreset("iso");
      else if (room === "living") orbit.setPreset("living");
      else if (room === "kitchen") orbit.setPreset("kitchen");
      else if (room === "balcony") orbit.setPreset("balcony");
      else if (room === "fullHouse") orbit.setPreset("fullHouse");
    },
    (act: LivingActivity) => living.setActivity(act),
    (act: KitchenActivity) => kitchen.setActivity(act),
    (act: BalconyActivity) => balcony.setActivity(act),
    captureCanvas,
    (outfit: GioOutfit) => gioChar.setOutfit(outfit),
    (outfit: AlmeiraOutfit) => almeiraChar.setOutfit(outfit),
    (col: SofaColor) => living.setSofaColor(col),
    (mat: CounterMaterial) => kitchen.setCounterMaterial(mat),
    () => living.feedCat(),
    () => balcony.waterPlants()
  );

  const hearts = new HeartBurstSystem(scene);

  const unbind = setupRaycaster(
    renderer,
    camera,
    {
      leftZone: left.pickZone,
      rightZone: right.pickZone,
      leftBurstOrigin: left.deskCenter,
      rightBurstOrigin: right.deskCenter,
      catMesh: living.catMesh,
      paperPlane: {
        mesh: airplane.mesh,
        isIdle: () => airplane.isIdle(),
        dismiss: () => airplane.dismiss(),
        onOpen: () => {
          if (airplane.currentNote && store.onPaperPlaneClick) {
            store.onPaperPlaneClick(airplane.currentNote);
          }
          if (airplane.currentNote && window.Android?.onNoteOpened) {
            try {
              window.Android.onNoteOpened(airplane.currentNote.id);
            } catch {}
          }
        },
      },
    },
    hearts,
    () => orbit.wasDragging()
  );

  const onResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    const a = w / h;
    camera.left = (-frustum * a) / 2;
    camera.right = (frustum * a) / 2;
    camera.top = frustum / 2;
    camera.bottom = -frustum / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", onResize);

  const startMs = performance.now();
  let lastMs = startMs;
  let rafId = 0;
  let keySoundTimer = 0;

  const tick = () => {
    const nowMs = performance.now();
    const dt = Math.min(0.1, (nowMs - lastMs) / 1000);
    const t = (nowMs - startMs) / 1000;
    lastMs = nowMs;

    weatherSystem.update(dt, skyMat, lights);
    const isNight =
      store.weatherMode === "night" ||
      (store.weatherMode === "auto" &&
        (weatherSystem.getJakartaHour() >= 19 || weatherSystem.getJakartaHour() < 5));
    shootingStars.update(dt, isNight);

    orbit.update(dt);

    living.update(t, dt, store.livingActivity);
    kitchen.update(t, dt, store.kitchenActivity);
    balcony.update(t, dt, store.balconyActivity);

    gioChar.update(t, dt, store.gio, zzzSystem, left.deskCenter);
    almeiraChar.update(t, dt, store.almeira, zzzSystem, right.deskCenter);
    zzzSystem.update(dt);

    if (store.gio === "studying" && store.activeRoom === "workspaces") {
      keySoundTimer += dt;
      if (keySoundTimer > 0.45 + Math.random() * 0.4) {
        keySoundTimer = 0;
        audioService.playKeyboardClick();
      }
    }

    const blinkSpeed = store.gio === "studying" ? 6.0 : 2.0;
    const isOff = store.gio === "sleep";
    left.serverLEDs.forEach((m, i) => {
      if (isOff) {
        m.emissiveIntensity = 0.05;
      } else {
        const v = Math.sin(t * blinkSpeed + i * 0.7) * 0.5 + 0.5;
        m.emissiveIntensity = 0.4 + v * 1.2;
      }
    });

    if (store.gio !== "sleep") {
      const pulse = store.gio === "studying" ? 0.85 + Math.sin(t * 4) * 0.15 : 0.7;
      left.screens.forEach(m => {
        const base = store.gio === "studying" ? 0x9dffcf : 0x66ffb2;
        const c = new THREE.Color(base);
        c.multiplyScalar(pulse);
        m.color.copy(c);
      });
    }

    if (store.almeira === "studying" || store.almeira === "idle") {
      right.steam.forEach((s, i) => {
        const base = s.userData.base as THREE.Vector3;
        const phase = s.userData.phase as number;
        s.visible = true;
        s.position.x = base.x + Math.sin(t * 2 + phase) * 0.05;
        s.position.y = base.y + ((t * 0.4 + i * 0.3) % 1.0) * 0.4;
        (s.material as THREE.MeshStandardMaterial).opacity =
          0.45 * (1 - ((t * 0.4 + i * 0.3) % 1.0));
      });
    } else {
      right.steam.forEach(s => (s.visible = false));
    }

    hearts.update(dt);
    airplane.update(t, dt);
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  tick();

  return {
    dispose: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      unbind();
      orbit.dispose();
      airplane.dispose();
      weatherSystem.dispose();
      shootingStars.dispose();
      zzzSystem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      if (window.ElevasiDiorama) delete window.ElevasiDiorama;
    },
  };
}
