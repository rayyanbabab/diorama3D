import { useState, useEffect } from "react";
import { Diorama } from "./components/Diorama";
import { PaperPlaneModal } from "./components/PaperPlaneModal";
import { NoteReaderModal } from "./components/NoteReaderModal";
import { PomodoroWidget } from "./components/PomodoroWidget";
import { StickyNotesModal } from "./components/StickyNotesModal";
import { SpeechBubble } from "./components/SpeechBubble";
import { PolaroidModal } from "./components/PolaroidModal";
import { ScrapbookModal } from "./components/ScrapbookModal";
import { RetroGameModal } from "./components/RetroGameModal";
import { WardrobeModal } from "./components/WardrobeModal";
import { RadioWidget } from "./components/RadioWidget";
import { audioService } from "./diorama/audioService";
import type {
  GioState,
  AlmeiraState,
  WeatherMode,
  CameraPreset,
  PaperNote,
  RoomType,
  LivingActivity,
  KitchenActivity,
  BalconyActivity,
  PolaroidPhoto,
  GioOutfit,
  AlmeiraOutfit,
  SofaColor,
  CounterMaterial,
} from "./diorama/types";
import {
  Send,
  Pin,
  Lightbulb,
  Sun,
  Sunset,
  Moon,
  CloudRain,
  Clock,
  Volume2,
  VolumeX,
  RotateCw,
  Home,
  Tv,
  UtensilsCrossed,
  Flower2,
  Gamepad2,
  Film,
  Cat,
  Flame,
  Coffee,
  Refrigerator,
  Guitar,
  Sparkles,
  Eye,
  Camera,
  Image as ImageIcon,
  Shirt,
  Heart,
  Droplets,
  Bone,
} from "lucide-react";

export default function App() {
  const [gio, setGio] = useState<GioState>("idle");
  const [almeira, setAlmeira] = useState<AlmeiraState>("idle");
  const [weather, setWeather] = useState<WeatherMode>("auto");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [autoRotate, setAutoRotate] = useState(false);
  const [deskLampOn, setDeskLampOn] = useState(true);

  // Room & Activity state
  const [activeRoom, setActiveRoom] = useState<RoomType>("workspaces");
  const [livingAct, setLivingAct] = useState<LivingActivity>("gaming");
  const [kitchenAct, setKitchenAct] = useState<KitchenActivity>("cooking");
  const [balconyAct, setBalconyAct] = useState<BalconyActivity>("guitar");

  // Wardrobe & Decorator state
  const [gioOutfit, setGioOutfit] = useState<GioOutfit>("hoodie");
  const [almeiraOutfit, setAlmeiraOutfit] = useState<AlmeiraOutfit>("knit");
  const [sofaColor, setSofaColor] = useState<SofaColor>("cyan");
  const [counterMaterial, setCounterMaterial] = useState<CounterMaterial>("marble");

  // Audio states
  const [lofiOn, setLofiOn] = useState(false);
  const [rainAudioOn, setRainAudioOn] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Modals state
  const [isPaperPlaneOpen, setIsPaperPlaneOpen] = useState(false);
  const [planeSender, setPlaneSender] = useState<"gio" | "almeira">("gio");
  const [activeNote, setActiveNote] = useState<PaperNote | null>(null);
  const [isStickyNotesOpen, setIsStickyNotesOpen] = useState(false);
  const [isRetroGameOpen, setIsRetroGameOpen] = useState(false);
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [isScrapbookOpen, setIsScrapbookOpen] = useState(false);

  // Polaroid camera capture state
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string>("");
  const [isPolaroidModalOpen, setIsPolaroidModalOpen] = useState(false);
  const [cameraFlash, setCameraFlash] = useState(false);

  // Saved polaroids album in localStorage
  const [savedPhotos, setSavedPhotos] = useState<PolaroidPhoto[]>(() => {
    try {
      const saved = localStorage.getItem("elevasi_polaroids");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("elevasi_polaroids", JSON.stringify(savedPhotos));
    } catch {}
  }, [savedPhotos]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (window.ElevasiDiorama) {
        window.ElevasiDiorama.setOnPaperPlaneClickListener((note) => {
          setActiveNote(note);
        });
        clearInterval(interval);
      }
    }, 200);

    return () => clearInterval(interval);
  }, []);

  const pushGio = (s: GioState) => {
    setGio(s);
    window.ElevasiDiorama?.setGioState(s);
    audioService.playPop();
  };

  const pushAlmeira = (s: AlmeiraState) => {
    setAlmeira(s);
    window.ElevasiDiorama?.setAlmeiraState(s);
    audioService.playPop();
  };

  const handleRoomChange = (room: RoomType) => {
    setActiveRoom(room);
    window.ElevasiDiorama?.setActiveRoom(room);
    audioService.playPop();
  };

  const handleLivingActivity = (act: LivingActivity) => {
    setLivingAct(act);
    window.ElevasiDiorama?.setLivingActivity(act);
  };

  const handleKitchenActivity = (act: KitchenActivity) => {
    setKitchenAct(act);
    window.ElevasiDiorama?.setKitchenActivity(act);
  };

  const handleBalconyActivity = (act: BalconyActivity) => {
    setBalconyAct(act);
    window.ElevasiDiorama?.setBalconyActivity(act);
  };

  const handleWeatherChange = (mode: WeatherMode) => {
    setWeather(mode);
    window.ElevasiDiorama?.setWeatherMode(mode);
    audioService.playPop();
    if (mode === "rain" && !rainAudioOn) {
      const playing = audioService.toggleRain(true);
      setRainAudioOn(playing);
    } else if (mode !== "rain" && rainAudioOn) {
      const playing = audioService.toggleRain(false);
      setRainAudioOn(playing);
    }
  };

  const handleCameraChange = (preset: CameraPreset) => {
    setCameraPreset(preset);
    window.ElevasiDiorama?.setCameraPreset(preset);
    audioService.playPop();
  };

  const handleToggleAutoRotate = () => {
    const next = window.ElevasiDiorama?.toggleAutoRotate();
    setAutoRotate(!!next);
    audioService.playPop();
  };

  const handleToggleDeskLamp = () => {
    const next = window.ElevasiDiorama?.toggleDeskLamp();
    setDeskLampOn(!!next);
    audioService.playPop();
  };

  const handleToggleLofi = () => {
    const next = audioService.toggleLofi();
    setLofiOn(next);
  };

  const handleToggleRainAudio = () => {
    const next = audioService.toggleRain();
    setRainAudioOn(next);
  };

  const handleToggleMute = () => {
    const next = audioService.setMuted(!isMuted);
    setIsMuted(next);
  };

  const handleSendPaperPlane = (note: PaperNote) => {
    window.ElevasiDiorama?.triggerIncomingNote(note);
  };

  const openPlaneModal = (sender: "gio" | "almeira") => {
    setPlaneSender(sender);
    setIsPaperPlaneOpen(true);
    audioService.playPop();
  };

  const handleSyncStudyTogether = () => {
    handleRoomChange("workspaces");
    pushGio("studying");
    pushAlmeira("studying");
  };

  const handleSyncBreakTogether = () => {
    handleRoomChange("living");
    handleLivingActivity("gaming");
    pushGio("idle");
    pushAlmeira("idle");
  };

  const handleTimerComplete = () => {
    const congratsNote: PaperNote = {
      id: "pomodoro_complete_" + Date.now(),
      sender: "gio",
      recipient: "almeira",
      message:
        "Selesai sesi belajarnya! Hebat banget kita hari ini. Yuk santai di ruang keluarga atau seduh teh hangat! ☕💖",
      emoji: "🌸",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    handleSendPaperPlane(congratsNote);
  };

  // --- POLAROID CAMERA SHOT ---
  const handleTakePolaroid = () => {
    audioService.playCameraShutter();
    setCameraFlash(true);
    setTimeout(() => setCameraFlash(false), 250);

    const dataUrl = window.ElevasiDiorama?.capturePolaroid() || "";
    if (dataUrl) {
      setCapturedPhotoUrl(dataUrl);
      setIsPolaroidModalOpen(true);
    }
  };

  const handleSavePhotoToScrapbook = (photo: PolaroidPhoto) => {
    setSavedPhotos([photo, ...savedPhotos]);
  };

  const handleDeletePhoto = (id: string) => {
    setSavedPhotos(savedPhotos.filter((p) => p.id !== id));
    audioService.playPop();
  };

  // --- PET CARE & GARDENING ---
  const handleFeedCat = () => {
    window.ElevasiDiorama?.feedCat();
  };

  const handleWaterPlants = () => {
    window.ElevasiDiorama?.waterPlants();
  };

  // Wardrobe changes
  const handleSelectGioOutfit = (outfit: GioOutfit) => {
    setGioOutfit(outfit);
    window.ElevasiDiorama?.setGioOutfit(outfit);
  };

  const handleSelectAlmeiraOutfit = (outfit: AlmeiraOutfit) => {
    setAlmeiraOutfit(outfit);
    window.ElevasiDiorama?.setAlmeiraOutfit(outfit);
  };

  const handleSelectSofaColor = (col: SofaColor) => {
    setSofaColor(col);
    window.ElevasiDiorama?.setSofaColor(col);
  };

  const handleSelectCounterMaterial = (mat: CounterMaterial) => {
    setCounterMaterial(mat);
    window.ElevasiDiorama?.setCounterMaterial(mat);
  };

  const roomNames: Record<RoomType, string> = {
    workspaces: "Studio Kerja",
    living: "Ruang Keluarga",
    kitchen: "Dapur & Makan",
    balcony: "Balkon Santai",
    fullHouse: "Seluruh Rumah",
  };

  return (
    <div className="relative size-full select-none overflow-hidden bg-gradient-to-b from-[#ffe8d6] to-[#fbd5c9]">
      <Diorama />

      {/* Screen Camera Flash Animation */}
      {cameraFlash && (
        <div className="pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-300 animate-in fade-in" />
      )}

      {/* Floating Sweet Speech Bubbles */}
      <SpeechBubble activeRoom={activeRoom} weather={weather} />

      {/* OVERLAY UI */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 sm:p-4">
        {/* TOP BAR: Room Switcher, Pomodoro, Weather, Radio, Profiles */}
        <div className="flex flex-col gap-2.5">
          {/* Main Top Navigation Dock */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Left: House Room Switcher */}
            <div className="pointer-events-auto flex items-center gap-1 rounded-3xl border border-white/60 bg-white/85 p-1.5 shadow-xl backdrop-blur-xl">
              <button
                onClick={() => handleRoomChange("workspaces")}
                className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeRoom === "workspaces"
                    ? "bg-pink-500 text-white shadow-md shadow-pink-500/20"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <span>💻</span>
                <span className="hidden sm:inline">Studio Kerja</span>
              </button>
              <button
                onClick={() => handleRoomChange("living")}
                className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeRoom === "living"
                    ? "bg-sky-500 text-white shadow-md shadow-sky-500/20"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Tv className="size-3.5" />
                <span className="hidden sm:inline">Ruang Keluarga</span>
              </button>
              <button
                onClick={() => handleRoomChange("kitchen")}
                className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeRoom === "kitchen"
                    ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <UtensilsCrossed className="size-3.5" />
                <span className="hidden sm:inline">Dapur & Makan</span>
              </button>
              <button
                onClick={() => handleRoomChange("balcony")}
                className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeRoom === "balcony"
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Flower2 className="size-3.5" />
                <span className="hidden sm:inline">Balkon Santai</span>
              </button>
              <button
                onClick={() => handleRoomChange("fullHouse")}
                className={`flex items-center gap-1.5 rounded-2xl px-2.5 py-1.5 text-xs font-semibold transition ${
                  activeRoom === "fullHouse"
                    ? "bg-neutral-900 text-white shadow-md"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
                title="Lihat Seluruh Rumah"
              >
                <Home className="size-3.5" />
                <span className="hidden md:inline">Seluruh Rumah</span>
              </button>
            </div>

            {/* Right: Environment, Radio & Audio Controls */}
            <div className="pointer-events-auto flex items-center gap-2 rounded-3xl border border-white/60 bg-white/85 px-3 py-1.5 shadow-xl backdrop-blur-xl">
              {/* Pomodoro Timer */}
              <PomodoroWidget
                onSyncStudyState={handleSyncStudyTogether}
                onSyncBreakState={handleSyncBreakTogether}
                onTimerComplete={handleTimerComplete}
              />

              <div className="h-5 w-px bg-neutral-200" />

              {/* Weather Modes */}
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => handleWeatherChange("auto")}
                  className={`rounded-xl p-1.5 transition ${
                    weather === "auto"
                      ? "bg-neutral-800 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-neutral-100"
                  }`}
                  title="Waktu Real-time Jakarta"
                >
                  <Clock className="size-3.5" />
                </button>
                <button
                  onClick={() => handleWeatherChange("day")}
                  className={`rounded-xl p-1.5 transition ${
                    weather === "day"
                      ? "bg-amber-400 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-amber-100"
                  }`}
                  title="Pagi/Siang Cerah"
                >
                  <Sun className="size-3.5" />
                </button>
                <button
                  onClick={() => handleWeatherChange("sunset")}
                  className={`rounded-xl p-1.5 transition ${
                    weather === "sunset"
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-orange-100"
                  }`}
                  title="Sunset Golden Hour"
                >
                  <Sunset className="size-3.5" />
                </button>
                <button
                  onClick={() => handleWeatherChange("night")}
                  className={`rounded-xl p-1.5 transition ${
                    weather === "night"
                      ? "bg-indigo-700 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-indigo-100"
                  }`}
                  title="Malam Berbintang"
                >
                  <Moon className="size-3.5" />
                </button>
                <button
                  onClick={() => handleWeatherChange("rain")}
                  className={`rounded-xl p-1.5 transition ${
                    weather === "rain"
                      ? "bg-sky-500 text-white shadow-sm"
                      : "text-neutral-600 hover:bg-sky-100"
                  }`}
                  title="Hujan Romantis"
                >
                  <CloudRain className="size-3.5" />
                </button>
              </div>

              <div className="h-5 w-px bg-neutral-200" />

              {/* Vintage Lo-Fi Radio */}
              <RadioWidget lofiOn={lofiOn} onToggleLofi={handleToggleLofi} />

              {/* Rain FX Toggle */}
              <button
                onClick={handleToggleRainAudio}
                className={`rounded-xl p-1.5 transition ${
                  rainAudioOn ? "bg-sky-500 text-white shadow-sm" : "text-neutral-600 hover:bg-sky-100"
                }`}
                title="Suara Rintik Hujan"
              >
                <CloudRain className="size-3.5" />
              </button>

              <button
                onClick={handleToggleMute}
                className={`rounded-xl p-1.5 text-neutral-600 hover:bg-neutral-100 transition ${
                  isMuted ? "text-red-500" : ""
                }`}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
              </button>
            </div>
          </div>

          {/* DYNAMIC ROOM ACTIVITY BAR (Shows activities & interactions relevant to active room) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left: Room-Specific Activities */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-3xl border border-white/60 bg-white/80 px-3 py-1.5 shadow-lg backdrop-blur-xl">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mr-1">
                Aktivitas:
              </span>

              {activeRoom === "workspaces" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-neutral-700 font-medium mr-1">👨‍💻 Gio:</span>
                  {(["studying", "idle", "sleep"] as GioState[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => pushGio(s)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                        gio === s
                          ? "bg-pink-500 text-white shadow-sm"
                          : "bg-neutral-100 text-neutral-600 hover:bg-pink-100 hover:text-pink-700"
                      }`}
                    >
                      {s === "studying" ? "💻 Coding" : s === "idle" ? "☕ Santai" : "😴 Tidur"}
                    </button>
                  ))}
                  <div className="mx-1 h-3.5 w-px bg-neutral-200" />
                  <span className="text-xs text-neutral-700 font-medium mr-1">👩‍🎨 Almeira:</span>
                  {(["studying", "idle", "sleep"] as AlmeiraState[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => pushAlmeira(s)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                        almeira === s
                          ? "bg-orange-500 text-white shadow-sm"
                          : "bg-neutral-100 text-neutral-600 hover:bg-orange-100 hover:text-orange-700"
                      }`}
                    >
                      {s === "studying" ? "📖 Baca" : s === "idle" ? "☕ Teh" : "😴 Tidur"}
                    </button>
                  ))}
                </div>
              )}

              {activeRoom === "living" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleLivingActivity("gaming")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      livingAct === "gaming"
                        ? "bg-purple-600 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-purple-100 hover:text-purple-800"
                    }`}
                  >
                    <Gamepad2 className="size-3.5" />
                    <span>Main Game Console</span>
                  </button>
                  <button
                    onClick={() => handleLivingActivity("movie")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      livingAct === "movie"
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-indigo-100 hover:text-indigo-800"
                    }`}
                  >
                    <Film className="size-3.5" />
                    <span>Nonton Movie Night</span>
                  </button>
                  <button
                    onClick={() => handleLivingActivity("cat")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      livingAct === "cat"
                        ? "bg-rose-500 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-rose-100 hover:text-rose-800"
                    }`}
                  >
                    <Cat className="size-3.5" />
                    <span>Elus Kucing Mochi</span>
                  </button>
                  <button
                    onClick={() => setIsRetroGameOpen(true)}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-3 py-1 text-xs font-bold text-white shadow-sm hover:opacity-95 active:scale-95 transition"
                  >
                    <Gamepad2 className="size-3.5" />
                    <span>🎮 Buka Game TV</span>
                  </button>
                  <button
                    onClick={handleFeedCat}
                    className="flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-semibold hover:bg-emerald-200 transition"
                  >
                    <Bone className="size-3.5 text-emerald-600" />
                    <span>Beri Makan Mochi 🐱</span>
                  </button>
                </div>
              )}

              {activeRoom === "kitchen" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleKitchenActivity("cooking")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      kitchenAct === "cooking"
                        ? "bg-amber-500 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-amber-100 hover:text-amber-800"
                    }`}
                  >
                    <Flame className="size-3.5" />
                    <span>Masak Pancake (Sizzle)</span>
                  </button>
                  <button
                    onClick={() => handleKitchenActivity("dining")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      kitchenAct === "dining"
                        ? "bg-orange-500 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-orange-100 hover:text-orange-800"
                    }`}
                  >
                    <Coffee className="size-3.5" />
                    <span>Sarapan & Kopi Bersama</span>
                  </button>
                  <button
                    onClick={() => handleKitchenActivity("fridge")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      kitchenAct === "fridge"
                        ? "bg-teal-500 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-teal-100 hover:text-teal-800"
                    }`}
                  >
                    <Refrigerator className="size-3.5" />
                    <span>Buka Kulkas Dingin</span>
                  </button>
                </div>
              )}

              {activeRoom === "balcony" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => handleBalconyActivity("guitar")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      balconyAct === "guitar"
                        ? "bg-amber-600 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-amber-100 hover:text-amber-800"
                    }`}
                  >
                    <Guitar className="size-3.5" />
                    <span>Petik Gitar Akustik 🎵</span>
                  </button>
                  <button
                    onClick={() => handleBalconyActivity("telescope")}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      balconyAct === "telescope"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-neutral-100 text-neutral-700 hover:bg-blue-100 hover:text-blue-800"
                    }`}
                  >
                    <Eye className="size-3.5" />
                    <span>Teropong Bintang & Bulan</span>
                  </button>
                  <button
                    onClick={handleWaterPlants}
                    className="flex items-center gap-1.5 rounded-full bg-emerald-500 text-white px-3 py-1 text-xs font-semibold shadow-sm hover:bg-emerald-600 active:scale-95 transition"
                  >
                    <Droplets className="size-3.5" />
                    <span>Siram Tanaman & Bunga 🌸</span>
                  </button>
                </div>
              )}

              {activeRoom === "fullHouse" && (
                <div className="text-xs text-neutral-600 font-medium flex items-center gap-1.5">
                  <span>🏡 Menampilkan seluruh aktivitas rumah secara bersamaan</span>
                </div>
              )}
            </div>

            {/* Right: Wardrobe & Scrapbook Quick Actions */}
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-3xl border border-white/60 bg-white/80 p-1.5 shadow-lg backdrop-blur-xl">
              <button
                onClick={() => setIsWardrobeOpen(true)}
                className="flex items-center gap-1.5 rounded-2xl bg-indigo-50 text-indigo-700 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-100 active:scale-95 transition"
                title="Ganti Pakaian & Dekorasi"
              >
                <Shirt className="size-3.5" />
                <span className="hidden sm:inline">Lemari</span>
              </button>
              <button
                onClick={() => setIsScrapbookOpen(true)}
                className="flex items-center gap-1.5 rounded-2xl bg-pink-50 text-pink-700 px-3 py-1.5 text-xs font-semibold hover:bg-pink-100 active:scale-95 transition"
                title="Buka Album Foto Scrapbook"
              >
                <ImageIcon className="size-3.5" />
                <span className="hidden sm:inline">Album ({savedPhotos.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM AREA: Main Action Bar Dock & Camera Shot */}
        <div className="flex flex-col items-center gap-2">
          {/* Main Action Bar Dock */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-3xl border border-white/60 bg-white/85 px-4 py-2 shadow-2xl backdrop-blur-xl">
            {/* Take Polaroid Photo Button */}
            <button
              onClick={handleTakePolaroid}
              className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-400 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 hover:from-amber-600 hover:to-orange-500 active:scale-95 transition"
              title="Tangkap foto 3D polaroid estetik"
            >
              <Camera className="size-3.5" />
              <span>Foto Polaroid 📸</span>
            </button>

            {/* Send Paper Plane */}
            <button
              onClick={() => openPlaneModal("gio")}
              className="flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-pink-500/25 hover:from-pink-600 hover:to-rose-500 active:scale-95 transition"
            >
              <Send className="size-3.5" />
              <span>Kirim Pesawat 💌</span>
            </button>

            {/* Sticky Notes Corkboard */}
            <button
              onClick={() => setIsStickyNotesOpen(true)}
              className="flex items-center gap-1.5 rounded-2xl border border-amber-300 bg-amber-100/80 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-200/80 active:scale-95 transition"
            >
              <Pin className="size-3.5 text-amber-700" />
              <span>Papan Catatan</span>
            </button>

            {/* Toggle Desk Lamp */}
            <button
              onClick={handleToggleDeskLamp}
              className={`flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-medium transition ${
                deskLampOn
                  ? "bg-amber-100 text-amber-800"
                  : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
              }`}
              title="Saklar Lampu Meja"
            >
              <Lightbulb className={`size-3.5 ${deskLampOn ? "fill-amber-400 text-amber-500" : ""}`} />
              <span className="hidden sm:inline">Lampu Meja</span>
            </button>

            <div className="h-5 w-px bg-neutral-200" />

            {/* Camera Controls */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider hidden sm:inline mr-1">
                Kamera:
              </span>
              <button
                onClick={() => handleCameraChange("iso")}
                className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                  cameraPreset === "iso"
                    ? "bg-neutral-800 text-white shadow-sm"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                Studio
              </button>
              <button
                onClick={() => handleCameraChange("living")}
                className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                  cameraPreset === "living"
                    ? "bg-sky-600 text-white shadow-sm"
                    : "text-neutral-600 hover:bg-sky-50"
                }`}
              >
                Living
              </button>
              <button
                onClick={() => handleCameraChange("kitchen")}
                className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                  cameraPreset === "kitchen"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "text-neutral-600 hover:bg-amber-50"
                }`}
              >
                Kitchen
              </button>
              <button
                onClick={() => handleCameraChange("balcony")}
                className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                  cameraPreset === "balcony"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-neutral-600 hover:bg-emerald-50"
                }`}
              >
                Balkon
              </button>
              <button
                onClick={handleToggleAutoRotate}
                className={`flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-medium transition ${
                  autoRotate
                    ? "bg-purple-600 text-white shadow-sm ring-1 ring-purple-300"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
                title="Cinematic 360 Auto-Rotate"
              >
                <RotateCw className={`size-3 ${autoRotate ? "animate-spin" : ""}`} />
                <span className="hidden md:inline text-[11px]">Cinematic</span>
              </button>
            </div>
          </div>

          {/* Interactive Hint */}
          <div className="rounded-full bg-white/60 px-4 py-1 text-[11px] text-neutral-600 shadow-sm backdrop-blur-md">
            Drag mouse untuk putar 3D · Scroll zoom · Klik Mochi 🐱 untuk meow & ❤️ · Klik kamera 📸 untuk polaroid
          </div>
        </div>
      </div>

      {/* ALL MODALS */}
      <PaperPlaneModal
        isOpen={isPaperPlaneOpen}
        onClose={() => setIsPaperPlaneOpen(false)}
        onSend={handleSendPaperPlane}
        defaultSender={planeSender}
      />

      <NoteReaderModal
        note={activeNote}
        onClose={() => setActiveNote(null)}
        onReply={(recipient) => openPlaneModal(recipient)}
        onSendHeart={() => {
          if (activeNote) {
            window.ElevasiDiorama?.triggerDeskClick?.(activeNote.sender);
          }
        }}
      />

      <StickyNotesModal
        isOpen={isStickyNotesOpen}
        onClose={() => setIsStickyNotesOpen(false)}
      />

      <PolaroidModal
        isOpen={isPolaroidModalOpen}
        photoUrl={capturedPhotoUrl}
        roomName={roomNames[activeRoom]}
        onClose={() => setIsPolaroidModalOpen(false)}
        onSaveToScrapbook={handleSavePhotoToScrapbook}
      />

      <ScrapbookModal
        isOpen={isScrapbookOpen}
        photos={savedPhotos}
        onClose={() => setIsScrapbookOpen(false)}
        onDeletePhoto={handleDeletePhoto}
      />

      <RetroGameModal
        isOpen={isRetroGameOpen}
        onClose={() => setIsRetroGameOpen(false)}
      />

      <WardrobeModal
        isOpen={isWardrobeOpen}
        onClose={() => setIsWardrobeOpen(false)}
        gioOutfit={gioOutfit}
        almeiraOutfit={almeiraOutfit}
        sofaColor={sofaColor}
        counterMaterial={counterMaterial}
        onSelectGioOutfit={handleSelectGioOutfit}
        onSelectAlmeiraOutfit={handleSelectAlmeiraOutfit}
        onSelectSofaColor={handleSelectSofaColor}
        onSelectCounterMaterial={handleSelectCounterMaterial}
      />
    </div>
  );
}
