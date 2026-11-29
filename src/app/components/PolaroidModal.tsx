import React, { useState } from "react";
import { Download, Bookmark, X, Sparkles, Heart } from "lucide-react";
import type { PolaroidPhoto } from "../diorama/types";
import { audioService } from "../diorama/audioService";

interface Props {
  isOpen: boolean;
  photoUrl: string;
  roomName: string;
  onClose: () => void;
  onSaveToScrapbook: (photo: PolaroidPhoto) => void;
}

const STICKERS = ["💖", "✨", "☕", "🎮", "🌸", "🐱", "🥞", "🎸"];

export const PolaroidModal: React.FC<Props> = ({
  isOpen,
  photoUrl,
  roomName,
  onClose,
  onSaveToScrapbook,
}) => {
  const [caption, setCaption] = useState("Momen manis di rumah diorama kita");
  const [selectedSticker, setSelectedSticker] = useState("✨");
  const [saved, setSaved] = useState(false);

  if (!isOpen || !photoUrl) return null;

  const timestamp = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleSave = () => {
    const photo: PolaroidPhoto = {
      id: "photo_" + Date.now(),
      dataUrl: photoUrl,
      caption: caption.trim() || "Momen manis diorama",
      roomName,
      timestamp,
      sticker: selectedSticker,
    };
    onSaveToScrapbook(photo);
    setSaved(true);
    audioService.playChime();
  };

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = photoUrl;
    a.download = `Elevasi_Diorama_${Date.now()}.png`;
    a.click();
    audioService.playPop();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex flex-col items-center">
        {/* POLAROID FRAME */}
        <div className="relative w-80 rounded-2xl bg-white p-4 shadow-2xl transition hover:rotate-1 rotate-[-1deg]">
          {/* Top Tape decoration */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 h-6 w-24 rounded bg-amber-100/80 shadow-sm border border-amber-200/50 backdrop-blur-sm -rotate-2" />

          {/* Captured Canvas Image */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-neutral-900 shadow-inner">
            <img src={photoUrl} alt="Polaroid moment" className="size-full object-cover" />

            {/* Sticker stamp */}
            <div className="absolute bottom-2 right-2 flex size-9 items-center justify-center rounded-xl bg-white/80 text-xl shadow-md backdrop-blur-sm">
              <span>{selectedSticker}</span>
            </div>
          </div>

          {/* Polaroid Bottom Caption area */}
          <div className="pt-3 pb-1 text-center">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Tulis catatan momen ini..."
              className="w-full text-center font-serif text-sm italic text-neutral-800 focus:outline-none focus:border-b focus:border-pink-300"
            />
            <div className="mt-1 text-[10px] text-neutral-400 font-mono">
              {roomName} · {timestamp}
            </div>
          </div>
        </div>

        {/* Sticker Selector & Actions Bar */}
        <div className="mt-4 flex flex-col items-center gap-3 w-80">
          {/* Sticker choices */}
          <div className="flex items-center gap-1.5 rounded-2xl bg-white/90 px-3 py-1.5 shadow-lg backdrop-blur-md">
            <span className="text-[10px] text-neutral-500 font-semibold mr-1">Stiker:</span>
            {STICKERS.map((stk) => (
              <button
                key={stk}
                onClick={() => setSelectedSticker(stk)}
                className={`flex size-6 items-center justify-center rounded-lg text-xs transition ${
                  selectedSticker === stk ? "scale-125 bg-pink-100 ring-2 ring-pink-400" : "hover:bg-neutral-100"
                }`}
              >
                {stk}
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex w-full items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saved}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-semibold shadow-lg transition active:scale-95 ${
                saved
                  ? "bg-emerald-500 text-white"
                  : "bg-pink-500 text-white shadow-pink-500/25 hover:bg-pink-600"
              }`}
            >
              <Bookmark className="size-3.5" />
              <span>{saved ? "Tersimpan di Album! ✨" : "Simpan ke Album"}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center size-10 rounded-2xl bg-white text-neutral-700 shadow-lg hover:bg-neutral-50 transition"
              title="Download PNG"
            >
              <Download className="size-4" />
            </button>
            <button
              onClick={onClose}
              className="flex items-center justify-center size-10 rounded-2xl bg-white/80 text-neutral-500 shadow-lg hover:bg-white transition"
              title="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
