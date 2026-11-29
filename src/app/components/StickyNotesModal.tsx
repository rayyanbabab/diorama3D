import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, Pin, Calendar } from "lucide-react";
import { audioService } from "../diorama/audioService";

export interface StickyNoteItem {
  id: string;
  author: "gio" | "almeira";
  text: string;
  color: "yellow" | "pink" | "blue" | "green";
  date: string;
}

const DEFAULT_NOTES: StickyNoteItem[] = [
  {
    id: "sn_1",
    author: "gio",
    text: "Target hari ini: beresin modul API & scene Three.js diorama! 🚀",
    color: "blue",
    date: "Hari ini",
  },
  {
    id: "sn_2",
    author: "almeira",
    text: "Jangan lupa istirahat & minum kopi hangat ya Gio ☕❤️",
    color: "pink",
    date: "Hari ini",
  },
  {
    id: "sn_3",
    author: "almeira",
    text: "Membaca 2 bab buku desain visual & bikin moodboard estetik ✨",
    color: "yellow",
    date: "Kemarin",
  },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const StickyNotesModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [notes, setNotes] = useState<StickyNoteItem[]>(() => {
    try {
      const saved = localStorage.getItem("elevasi_sticky_notes");
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [author, setAuthor] = useState<"gio" | "almeira">("gio");
  const [color, setColor] = useState<"yellow" | "pink" | "blue" | "green">("yellow");
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("elevasi_sticky_notes", JSON.stringify(notes));
    } catch {}
  }, [notes]);

  if (!isOpen) return null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const newNote: StickyNoteItem = {
      id: "sn_" + Date.now(),
      author,
      text: text.trim(),
      color,
      date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
    };

    setNotes([newNote, ...notes]);
    setText("");
    audioService.playPop();
  };

  const handleDelete = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
    audioService.playPop();
  };

  const colorStyles = {
    yellow: "bg-amber-100 border-amber-300 text-amber-900",
    pink: "bg-pink-100 border-pink-300 text-pink-900",
    blue: "bg-sky-100 border-sky-300 text-sky-900",
    green: "bg-emerald-100 border-emerald-300 text-emerald-900",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-stone-50/95 to-amber-50/95 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200/60 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-amber-200/80 text-amber-800 shadow-sm">
              <Pin className="size-4" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-800 text-sm">Papan Catatan Dinding (Corkboard)</h3>
              <p className="text-xs text-neutral-500">Kumpulan sticky notes rencana & pesan Gio - Almeira</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-200/60 hover:text-neutral-700 transition"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Add Form */}
          <form
            onSubmit={handleAddNote}
            className="rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur-md"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setAuthor("gio")}
                  className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                    author === "gio"
                      ? "bg-slate-800 text-white"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  }`}
                >
                  👨‍💻 Gio
                </button>
                <button
                  type="button"
                  onClick={() => setAuthor("almeira")}
                  className={`rounded-xl px-2.5 py-1 text-xs font-medium transition ${
                    author === "almeira"
                      ? "bg-orange-600 text-white"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  }`}
                >
                  👩‍🎨 Almeira
                </button>
              </div>

              {/* Color picks */}
              <div className="ml-auto flex gap-1.5">
                {(["yellow", "pink", "blue", "green"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`size-5 rounded-full border border-black/10 transition ${
                      c === "yellow"
                        ? "bg-amber-300"
                        : c === "pink"
                        ? "bg-pink-300"
                        : c === "blue"
                        ? "bg-sky-300"
                        : "bg-emerald-300"
                    } ${color === c ? "scale-125 ring-2 ring-neutral-400" : ""}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tulis catatan atau to-do baru..."
                className="flex-1 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-800 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-amber-600 active:scale-95 transition"
              >
                <Plus className="size-3.5" />
                Tempel
              </button>
            </div>
          </form>

          {/* Sticky Notes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {notes.map((n) => (
              <div
                key={n.id}
                className={`group relative flex flex-col justify-between rounded-2xl border p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${
                  colorStyles[n.color]
                }`}
              >
                {/* Pin visual */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 size-4 rounded-full bg-rose-400 border-2 border-white shadow-sm" />

                <p className="font-sans text-xs leading-relaxed whitespace-pre-wrap pt-1">
                  {n.text}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-black/5 pt-2 text-[10px] opacity-75">
                  <span className="font-semibold">
                    {n.author === "gio" ? "👨‍💻 Gio" : "👩‍🎨 Almeira"} · {n.date}
                  </span>
                  <button
                    onClick={() => handleDelete(n.id)}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-600 transition"
                    title="Hapus Catatan"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
