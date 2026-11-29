import React from "react";
import { X, Heart, Reply, Clock } from "lucide-react";
import type { PaperNote } from "../diorama/types";

interface Props {
  note: PaperNote | null;
  onClose: () => void;
  onReply: (sender: "gio" | "almeira") => void;
  onSendHeart: () => void;
}

export const NoteReaderModal: React.FC<Props> = ({
  note,
  onClose,
  onReply,
  onSendHeart,
}) => {
  if (!note) return null;

  const isGio = note.sender === "gio";
  const senderName = isGio ? "Varel Giovano" : "Almeira Dewi";
  const senderIcon = isGio ? "👨‍💻" : "👩‍🎨";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-amber-50/95 to-orange-50/95 p-6 shadow-2xl backdrop-blur-xl">
        {/* Envelope stamp decoration */}
        <div className="absolute right-4 top-4 flex size-12 items-center justify-center rounded-2xl border-2 border-dashed border-pink-300 bg-white/70 shadow-sm rotate-6">
          <span className="text-2xl">{note.emoji || "💌"}</span>
        </div>

        {/* Header */}
        <div className="flex items-center gap-2.5 pb-3">
          <span className="text-2xl">{senderIcon}</span>
          <div>
            <h4 className="font-semibold text-neutral-800 text-sm">Surat dari {senderName}</h4>
            <div className="flex items-center gap-1 text-[11px] text-neutral-500">
              <Clock className="size-3" />
              <span>Diterima pukul {note.timestamp}</span>
            </div>
          </div>
        </div>

        {/* Letter body */}
        <div className="my-4 rounded-2xl border border-amber-200/60 bg-white/80 p-4 shadow-inner">
          <p className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-neutral-800 italic">
            "{note.message}"
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={() => {
              onSendHeart();
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-pink-300 bg-pink-100/80 py-2.5 text-xs font-semibold text-pink-700 hover:bg-pink-200 transition active:scale-95"
          >
            <Heart className="size-3.5 fill-pink-500 text-pink-500" />
            Kirim ❤️ Cinta
          </button>
          <button
            onClick={() => {
              onClose();
              onReply(note.recipient);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-neutral-800 py-2.5 text-xs font-semibold text-white shadow hover:bg-neutral-900 transition active:scale-95"
          >
            <Reply className="size-3.5" />
            Balas Surat
          </button>
          <button
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-2xl border border-neutral-200 text-neutral-500 hover:bg-neutral-100 transition"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
