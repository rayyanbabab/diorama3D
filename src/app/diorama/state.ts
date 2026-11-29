import type {
  AlmeiraOutfit,
  AlmeiraState,
  BalconyActivity,
  CameraPreset,
  CounterMaterial,
  DioramaAPI,
  GioOutfit,
  GioState,
  KitchenActivity,
  LeftRoomRefs,
  LivingActivity,
  PaperNote,
  RightRoomRefs,
  RoomType,
  SofaColor,
  WeatherMode,
} from "./types";

export interface StateStore {
  gio: GioState;
  almeira: AlmeiraState;
  deskLampOn: boolean;
  weatherMode: WeatherMode;
  activeRoom: RoomType;
  livingActivity: LivingActivity;
  kitchenActivity: KitchenActivity;
  balconyActivity: BalconyActivity;
  gioOutfit: GioOutfit;
  almeiraOutfit: AlmeiraOutfit;
  sofaColor: SofaColor;
  counterMaterial: CounterMaterial;
  onPaperPlaneClick?: (note: PaperNote) => void;
}

export function createStateStore(
  left: LeftRoomRefs,
  right: RightRoomRefs,
  triggerIncomingNote: (note: PaperNote) => void,
  setWeatherMode: (mode: WeatherMode) => void,
  setCameraPreset: (preset: CameraPreset) => void,
  toggleAutoRotate: (val?: boolean) => boolean,
  triggerDeskBurst?: (who: "gio" | "almeira") => void,
  onRoomChange?: (room: RoomType) => void,
  onLivingActChange?: (act: LivingActivity) => void,
  onKitchenActChange?: (act: KitchenActivity) => void,
  onBalconyActChange?: (act: BalconyActivity) => void,
  captureCanvas?: () => string,
  onGioOutfitChange?: (outfit: GioOutfit) => void,
  onAlmeiraOutfitChange?: (outfit: AlmeiraOutfit) => void,
  onSofaColorChange?: (col: SofaColor) => void,
  onCounterMatChange?: (mat: CounterMaterial) => void,
  onFeedCat?: () => void,
  onWaterPlants?: () => void,
): { store: StateStore; api: DioramaAPI } {
  const store: StateStore = {
    gio: "idle",
    almeira: "idle",
    deskLampOn: true,
    weatherMode: "auto",
    activeRoom: "workspaces",
    livingActivity: "gaming",
    kitchenActivity: "cooking",
    balconyActivity: "guitar",
    gioOutfit: "hoodie",
    almeiraOutfit: "knit",
    sofaColor: "cyan",
    counterMaterial: "marble",
  };

  const applyGio = (s: GioState) => {
    store.gio = s;
    left.screens.forEach(m => {
      if (s === "sleep") {
        m.color.set(0x101010);
        m.opacity = 1;
      } else {
        m.color.set(s === "studying" ? 0x9dffcf : 0x66ffb2);
      }
    });
  };

  const applyAlmeira = (s: AlmeiraState) => {
    store.almeira = s;
    updateAlmeiraLighting();
  };

  const updateAlmeiraLighting = () => {
    const s = store.almeira;
    const lampFactor = store.deskLampOn ? 1.0 : 0.0;

    if (s === "studying") {
      right.lampLight.intensity = 1.6 * lampFactor;
      right.lampMat.emissiveIntensity = 1.3 * lampFactor;
      right.floorLampLight.intensity = 1.2;
      right.floorLampMat.emissiveIntensity = 1.1;
    } else if (s === "idle") {
      right.lampLight.intensity = 0.8 * lampFactor;
      right.lampMat.emissiveIntensity = 0.9 * lampFactor;
      right.floorLampLight.intensity = 0.7;
      right.floorLampMat.emissiveIntensity = 0.7;
    } else {
      right.lampLight.intensity = 0.0;
      right.lampMat.emissiveIntensity = 0.1;
      right.floorLampLight.intensity = 0.0;
      right.floorLampMat.emissiveIntensity = 0.1;
    }
    const dim = s === "sleep" ? 0.25 : 1.0;
    right.stringLights.forEach(m => (m.emissiveIntensity = 1.4 * dim));
    right.laptopScreen.color.set(s === "studying" ? 0xbfe4ff : 0x151515);
  };

  const toggleDeskLamp = () => {
    store.deskLampOn = !store.deskLampOn;
    updateAlmeiraLighting();
    return store.deskLampOn;
  };

  applyGio(store.gio);
  applyAlmeira(store.almeira);

  const api: DioramaAPI = {
    setGioState: applyGio,
    setAlmeiraState: applyAlmeira,
    triggerIncomingNote,
    setWeatherMode,
    setCameraPreset,
    toggleAutoRotate,
    toggleDeskLamp,
    triggerDeskClick: (who: "gio" | "almeira") => {
      triggerDeskBurst?.(who);
    },
    setOnPaperPlaneClickListener: (fn: (note: PaperNote) => void) => {
      store.onPaperPlaneClick = fn;
    },
    setActiveRoom: (room: RoomType) => {
      store.activeRoom = room;
      onRoomChange?.(room);
    },
    setLivingActivity: (act: LivingActivity) => {
      store.livingActivity = act;
      onLivingActChange?.(act);
    },
    setKitchenActivity: (act: KitchenActivity) => {
      store.kitchenActivity = act;
      onKitchenActChange?.(act);
    },
    setBalconyActivity: (act: BalconyActivity) => {
      store.balconyActivity = act;
      onBalconyActChange?.(act);
    },
    capturePolaroid: () => {
      return captureCanvas ? captureCanvas() : "";
    },
    setGioOutfit: (outfit: GioOutfit) => {
      store.gioOutfit = outfit;
      onGioOutfitChange?.(outfit);
    },
    setAlmeiraOutfit: (outfit: AlmeiraOutfit) => {
      store.almeiraOutfit = outfit;
      onAlmeiraOutfitChange?.(outfit);
    },
    setSofaColor: (col: SofaColor) => {
      store.sofaColor = col;
      onSofaColorChange?.(col);
    },
    setCounterMaterial: (mat: CounterMaterial) => {
      store.counterMaterial = mat;
      onCounterMatChange?.(mat);
    },
    feedCat: () => {
      onFeedCat?.();
    },
    waterPlants: () => {
      onWaterPlants?.();
    },
  };

  window.ElevasiDiorama = api;
  return { store, api };
}
