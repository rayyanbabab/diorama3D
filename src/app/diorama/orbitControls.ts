import * as THREE from "three";
import type { CameraPreset } from "./types";

export interface OrbitState {
  target: THREE.Vector3;
  distance: number;
  theta: number; // azimuth (around Y), radians
  phi: number;   // polar (from Y), radians
  zoom: number;
}

export interface OrbitHandles {
  state: OrbitState;
  apply: () => void;
  update: (dt: number) => void;
  dispose: () => void;
  wasDragging: () => boolean;
  setPreset: (preset: CameraPreset) => void;
  toggleAutoRotate: (val?: boolean) => boolean;
  isAutoRotating: () => boolean;
}

export function createOrbitControls(
  camera: THREE.OrthographicCamera,
  dom: HTMLElement,
  target: THREE.Vector3,
): OrbitHandles {
  const state: OrbitState = {
    target: target.clone(),
    distance: 30,
    theta: Math.PI / 4,
    phi: Math.PI / 3.4, // ~53°, classic iso-ish
    zoom: 1,
  };

  const targetState: OrbitState = {
    target: target.clone(),
    distance: 30,
    theta: Math.PI / 4,
    phi: Math.PI / 3.4,
    zoom: 1,
  };

  let autoRotate = false;
  let isLerping = false;

  const apply = () => {
    const { theta, phi, distance } = state;
    const sinPhi = Math.sin(phi);
    camera.position.set(
      state.target.x + distance * sinPhi * Math.sin(theta),
      state.target.y + distance * Math.cos(phi),
      state.target.z + distance * sinPhi * Math.cos(theta),
    );
    const flipped = state.phi > Math.PI;
    camera.up.set(0, flipped ? -1 : 1, 0);
    camera.lookAt(state.target);
    camera.zoom = state.zoom;
    camera.updateProjectionMatrix();
  };
  apply();

  let dragged = false;
  const pointers = new Map<number, { x: number; y: number }>();
  let lastX = 0;
  let lastY = 0;
  let pinchDist = 0;

  const pinchDistance = () => {
    const pts = Array.from(pointers.values());
    if (pts.length < 2) return 0;
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    return Math.hypot(dx, dy);
  };

  const onDown = (e: PointerEvent) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    (e.target as Element).setPointerCapture?.(e.pointerId);
    isLerping = false;
    if (pointers.size === 1) {
      dragged = false;
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (pointers.size === 2) {
      pinchDist = pinchDistance();
      dragged = true;
    }
  };

  const onMove = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size >= 2) {
      const d = pinchDistance();
      if (pinchDist > 0 && d > 0) {
        const ratio = d / pinchDist;
        state.zoom = Math.max(0.35, Math.min(2.5, state.zoom * ratio));
        targetState.zoom = state.zoom;
        apply();
      }
      pinchDist = d;
      return;
    }

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) + Math.abs(dy) > 3) dragged = true;
    lastX = e.clientX;
    lastY = e.clientY;
    state.theta -= dx * 0.008;
    state.phi -= dy * 0.008;
    const twoPi = Math.PI * 2;
    state.phi = ((state.phi % twoPi) + twoPi) % twoPi;
    state.theta = ((state.theta % twoPi) + twoPi) % twoPi;

    targetState.theta = state.theta;
    targetState.phi = state.phi;
    apply();
  };

  const onUp = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (pointers.size === 1) {
      const p = pointers.values().next().value!;
      lastX = p.x;
      lastY = p.y;
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    isLerping = false;
    const factor = Math.pow(0.95, -e.deltaY * 0.01);
    state.zoom = Math.max(0.35, Math.min(2.5, state.zoom * factor));
    targetState.zoom = state.zoom;
    apply();
  };

  const setPreset = (preset: CameraPreset) => {
    isLerping = true;
    if (preset === "fullHouse") {
      targetState.target.set(1.5, 1.2, 0.5);
      targetState.theta = Math.PI / 4;
      targetState.phi = Math.PI / 3.4;
      targetState.zoom = 0.65;
    } else if (preset === "iso") {
      targetState.target.set(0, 1.6, -2.5);
      targetState.theta = Math.PI / 4;
      targetState.phi = Math.PI / 3.4;
      targetState.zoom = 1.0;
    } else if (preset === "gio") {
      targetState.target.set(-2.8, 1.8, -2.8);
      targetState.theta = Math.PI / 4 + 0.35;
      targetState.phi = Math.PI / 3.2;
      targetState.zoom = 1.7;
    } else if (preset === "almeira") {
      targetState.target.set(2.8, 1.8, -2.8);
      targetState.theta = Math.PI / 4 - 0.35;
      targetState.phi = Math.PI / 3.2;
      targetState.zoom = 1.7;
    } else if (preset === "living") {
      targetState.target.set(-2.6, 1.4, 2.8);
      targetState.theta = Math.PI / 4 + 0.15;
      targetState.phi = Math.PI / 3.2;
      targetState.zoom = 1.45;
    } else if (preset === "kitchen") {
      targetState.target.set(2.6, 1.4, 2.8);
      targetState.theta = Math.PI / 4 - 0.15;
      targetState.phi = Math.PI / 3.2;
      targetState.zoom = 1.45;
    } else if (preset === "balcony") {
      targetState.target.set(8.2, 1.5, 0.2);
      targetState.theta = Math.PI / 4 - 0.35;
      targetState.phi = Math.PI / 3.3;
      targetState.zoom = 1.4;
    }
  };

  const toggleAutoRotate = (val?: boolean) => {
    autoRotate = val !== undefined ? val : !autoRotate;
    return autoRotate;
  };

  const update = (dt: number) => {
    if (autoRotate && !dragged && pointers.size === 0) {
      state.theta += dt * 0.18;
      targetState.theta = state.theta;
      apply();
    }

    if (isLerping) {
      const alpha = Math.min(1, dt * 5.0);
      state.target.lerp(targetState.target, alpha);
      state.zoom += (targetState.zoom - state.zoom) * alpha;

      let dTheta = targetState.theta - state.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;
      state.theta += dTheta * alpha;

      let dPhi = targetState.phi - state.phi;
      while (dPhi > Math.PI) dPhi -= Math.PI * 2;
      while (dPhi < -Math.PI) dPhi += Math.PI * 2;
      state.phi += dPhi * alpha;

      apply();

      if (
        state.target.distanceTo(targetState.target) < 0.01 &&
        Math.abs(dTheta) < 0.01 &&
        Math.abs(dPhi) < 0.01 &&
        Math.abs(state.zoom - targetState.zoom) < 0.01
      ) {
        isLerping = false;
      }
    }
  };

  dom.style.touchAction = "none";
  dom.style.cursor = "grab";
  dom.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  dom.addEventListener("wheel", onWheel, { passive: false });

  return {
    state,
    apply,
    update,
    wasDragging: () => dragged,
    setPreset,
    toggleAutoRotate,
    isAutoRotating: () => autoRotate,
    dispose: () => {
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dom.removeEventListener("wheel", onWheel);
    },
  };
}
