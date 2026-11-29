import React from "react";
import { X, Trash2, Download, Image as ImageIcon, Heart } from "lucide-react";
import type { PolaroidPhoto } from "../diorama/types";
import { audioService } from "../diorama/audioService";

interface Props {
  isOpen: boolean;
  photos: PolaroidPhoto[];
  onClose: () => void;
  onDeletePhoto: (id: string) => void;
}

export const ScrapbookModal: React.FC<Props> = ({
  isOpen,
  photos,
  onClose,
  onDeletePhoto,
}) => {
  if (!isOpen) return null;

  const downloadOne = (photo: PolaroidPhoto) => {
    const a = document.createElement("a");
    a.href = photo.dataUrl;
    a.download = `Elevasi_Polaroid_${photo.id}.png`;
    a.click();
    audioService.playPop();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-stone-50/95 to-amber-50/95 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200/60 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-pink-100 text-pink-700 shadow-sm">
              <ImageIcon className="size-4" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-800 text-sm">Album Scrapbook Kenangan</h3>
              <p className="text-xs text-neutral-500">
                {photos.length} momen manis tersimpan di rumah diorama
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-200/60 hover:text-neutral-700 transition"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Photos Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-neutral-400">
              <span className="text-4xl mb-2">📸</span>
              <p className="text-sm font-medium">Belum ada foto polaroid yang tersimpan</p>
              <p className="text-xs text-neutral-400 mt-1">
                Klik tombol kamera di bawah untuk mengabadikan momen diorama pertama Anda!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {photos.map((p, idx) => (
                <div
                  key={p.id}
                  className={`group relative rounded-2xl bg-white p-3 shadow-md transition hover:-translate-y-1 hover:shadow-xl ${
                    idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                  }`}
                >
                  {/* Tape */}
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-16 rounded bg-amber-100/70 border border-amber-200/40" />

                  {/* Image */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-neutral-900">
                    <img src={p.dataUrl} alt={p.caption} className="size-full object-cover" />
                    <span className="absolute bottom-1 right-1.5 rounded bg-white/80 px-1.5 py-0.5 text-xs shadow">
                      {p.sticker}
                    </span>
                  </div>

                  {/* Caption */}
                  <div className="pt-2 text-center">
                    <p className="font-serif text-xs italic text-neutral-800 line-clamp-1">
                      "{p.caption}"
                    </p>
                    <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                      {p.roomName} · {p.timestamp}
                    </div>
                  </div>

                  {/* Hover Actions */}
                  <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition backdrop-blur-[2px]">
                    <button
                      onClick={() => downloadOne(p)}
                      className="flex size-8 items-center justify-center rounded-xl bg-white text-neutral-700 shadow hover:bg-neutral-100 transition"
                      title="Download PNG"
                    >
                      <Download className="size-3.5" />
                    </button>
                    <button
                      onClick={() => onDeletePhoto(p.id)}
                      className="flex size-8 items-center justify-center rounded-xl bg-red-500 text-white shadow hover:bg-red-600 transition"
                      title="Hapus Foto"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
