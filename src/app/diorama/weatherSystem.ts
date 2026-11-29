import * as THREE from "three";
import type { WeatherMode } from "./types";

export class WeatherSystem {
  public mode: WeatherMode = "auto";
  private scene: THREE.Scene;
  private rainPoints: THREE.Points | null = null;
  private rainGeometry: THREE.BufferGeometry | null = null;
  private rainPositions: Float32Array | null = null;
  private rainCount = 750;
  private currentHour = 17.5;
  private targetHour = 17.5;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.initRain();
  }

  private initRain() {
    this.rainGeometry = new THREE.BufferGeometry();
    this.rainPositions = new Float32Array(this.rainCount * 3);

    // Scatter rain outside the diorama bounds
    for (let i = 0; i < this.rainCount; i++) {
      // Spread across diorama window areas (x: -8 to 8, y: 0 to 14, z: -8 to 4)
      this.rainPositions[i * 3 + 0] = (Math.random() - 0.5) * 16;
      this.rainPositions[i * 3 + 1] = Math.random() * 12 + 0.5;
      this.rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }

    this.rainGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.rainPositions, 3)
    );

    const rainMat = new THREE.PointsMaterial({
      color: 0x9bc9eb,
      size: 0.12,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    this.rainPoints = new THREE.Points(this.rainGeometry, rainMat);
    this.scene.add(this.rainPoints);
  }

  public setMode(mode: WeatherMode) {
    this.mode = mode;
  }

  public getJakartaHour(): number {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
    const jkt = new Date(utcMs + 7 * 3600_000);
    return jkt.getHours() + jkt.getMinutes() / 60 + jkt.getSeconds() / 3600;
  }

  public update(
    dt: number,
    skyMat: THREE.ShaderMaterial,
    lights: {
      ambient: THREE.AmbientLight;
      dir: THREE.DirectionalLight;
      fill: THREE.HemisphereLight;
    }
  ) {
    // Determine effective target hour and lighting presets based on weather mode
    let effHour = this.getJakartaHour();
    let isRain = false;

    if (this.mode === "day") {
      effHour = 12.0;
    } else if (this.mode === "sunset") {
      effHour = 17.8;
    } else if (this.mode === "night") {
      effHour = 22.5;
    } else if (this.mode === "rain") {
      effHour = 19.8;
      isRain = true;
    }

    this.targetHour = effHour;
    // Smooth transition between hours
    this.currentHour += (this.targetHour - this.currentHour) * Math.min(1, dt * 3.5);
    skyMat.uniforms.uHour.value = this.currentHour;

    // Apply lighting
    const h = this.currentHour;
    const isDay = h >= 6 && h <= 18 ? 1 : 0;
    const sunAngle = Math.max(0, Math.sin(((h - 6) / 12) * Math.PI));

    const targetDir = new THREE.Color();
    const targetAmb = new THREE.Color();
    let dirIntensity = 0.2 + 1.0 * sunAngle;
    let ambIntensity = 0.25 + 0.45 * sunAngle;

    if (isRain) {
      // Overcast moody rainy blue-grey
      targetDir.setRGB(0.5, 0.6, 0.75);
      targetAmb.setRGB(0.65, 0.72, 0.85);
      dirIntensity = 0.35;
      ambIntensity = 0.4;
    } else if (isDay) {
      const warmth = 1 - Math.abs(h - 12) / 6;
      targetDir.setRGB(1.0, 0.85 + 0.1 * warmth, 0.6 + 0.35 * warmth);
      targetAmb.setRGB(1.0, 0.95, 0.9);
    } else {
      // Moonlit night
      targetDir.setRGB(0.45, 0.5, 0.75);
      targetAmb.setRGB(0.4, 0.45, 0.65);
      dirIntensity = 0.25;
      ambIntensity = 0.3;
    }

    lights.dir.color.lerp(targetDir, Math.min(1, dt * 3));
    lights.dir.intensity += (dirIntensity - lights.dir.intensity) * Math.min(1, dt * 3);
    lights.ambient.color.lerp(targetAmb, Math.min(1, dt * 3));
    lights.ambient.intensity += (ambIntensity - lights.ambient.intensity) * Math.min(1, dt * 3);

    // Update Rain Particles
    if (this.rainPoints && this.rainPositions && this.rainGeometry) {
      const mat = this.rainPoints.material as THREE.PointsMaterial;
      const targetOpacity = isRain ? 0.75 : 0;
      mat.opacity += (targetOpacity - mat.opacity) * Math.min(1, dt * 4);

      if (mat.opacity > 0.01) {
        this.rainPoints.visible = true;
        const pos = this.rainGeometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < this.rainCount; i++) {
          let y = pos.getY(i) - dt * 14;
          let x = pos.getX(i) - dt * 2.5; // diagonal slant
          if (y < 0.2) {
            y = 12.0 + Math.random() * 2;
            x = (Math.random() - 0.5) * 16;
          }
          pos.setY(i, y);
          pos.setX(i, x);
        }
        pos.needsUpdate = true;
      } else {
        this.rainPoints.visible = false;
      }
    }
  }

  public dispose() {
    if (this.rainPoints) {
      this.scene.remove(this.rainPoints);
      this.rainGeometry?.dispose();
      (this.rainPoints.material as THREE.Material).dispose();
    }
  }
}
