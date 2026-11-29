import * as THREE from "three";

export type GioState = "studying" | "idle" | "sleep";
export type AlmeiraState = "studying" | "idle" | "sleep";
export type WeatherMode = "auto" | "day" | "sunset" | "night" | "rain";

export type RoomType = "workspaces" | "living" | "kitchen" | "balcony" | "fullHouse";
export type LivingActivity = "gaming" | "movie" | "cat";
export type KitchenActivity = "cooking" | "dining" | "fridge";
export type BalconyActivity = "guitar" | "telescope" | "plants";

export type GioOutfit = "hoodie" | "tee" | "sweater" | "pajamas";
export type AlmeiraOutfit = "knit" | "cardigan" | "dress" | "pajamas";
export type SofaColor = "cyan" | "pink" | "sage" | "navy" | "cream";
export type CounterMaterial = "marble" | "slate" | "oak";

export type CameraPreset =
  | "iso"
  | "gio"
  | "almeira"
  | "living"
  | "kitchen"
  | "balcony"
  | "fullHouse";

export interface PaperNote {
  id: string;
  sender: "gio" | "almeira";
  recipient: "gio" | "almeira";
  message: string;
  emoji: string;
  timestamp: string;
}

export interface PolaroidPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  roomName: string;
  timestamp: string;
  sticker: string;
}

export interface DioramaAPI {
  setGioState: (s: GioState) => void;
  setAlmeiraState: (s: AlmeiraState) => void;
  triggerIncomingNote: (note: PaperNote) => void;
  setWeatherMode: (mode: WeatherMode) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  toggleAutoRotate: (val?: boolean) => boolean;
  toggleDeskLamp: () => boolean;
  triggerDeskClick?: (who: "gio" | "almeira") => void;
  setOnPaperPlaneClickListener: (fn: (note: PaperNote) => void) => void;

  // Multi-room & Activities
  setActiveRoom: (room: RoomType) => void;
  setLivingActivity: (act: LivingActivity) => void;
  setKitchenActivity: (act: KitchenActivity) => void;
  setBalconyActivity: (act: BalconyActivity) => void;

  // Customization & Life-sim
  capturePolaroid: () => string;
  setGioOutfit: (outfit: GioOutfit) => void;
  setAlmeiraOutfit: (outfit: AlmeiraOutfit) => void;
  setSofaColor: (color: SofaColor) => void;
  setCounterMaterial: (mat: CounterMaterial) => void;
  feedCat: () => void;
  waterPlants: () => void;
}

export interface LeftRoomRefs {
  group: THREE.Group;
  screens: THREE.MeshBasicMaterial[];
  serverLEDs: THREE.MeshStandardMaterial[];
  pickZone: THREE.Mesh;
  deskCenter: THREE.Vector3;
}

export interface RightRoomRefs {
  group: THREE.Group;
  lampLight: THREE.PointLight;
  lampMat: THREE.MeshStandardMaterial;
  steam: THREE.Mesh[];
  stringLights: THREE.MeshStandardMaterial[];
  floorLampLight: THREE.PointLight;
  floorLampMat: THREE.MeshStandardMaterial;
  laptopScreen: THREE.MeshBasicMaterial;
  pickZone: THREE.Mesh;
  deskCenter: THREE.Vector3;
}

declare global {
  interface Window {
    ElevasiDiorama?: DioramaAPI;
    Android?: {
      onDeskInteraction?: (who: "gio" | "almeira") => void;
      onNoteOpened?: (noteId: string) => void;
    };
  }
}
