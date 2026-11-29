import React, { useState } from "react";
import { Send, X, Heart, Sparkles, Coffee, Laptop, Flower2, Moon } from "lucide-react";
import type { PaperNote } from "../diorama/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSend: (note: PaperNote) => void;
  defaultSender?: "gio" | "almeira";
}

const PRESET_MESSAGES = [
  "Semangat belajarnya ya, jangan lupa istirahat! 💖",
  "Nanti istirahat bareng yuk, mau kopi atau teh? ☕",
  "Keren banget progress belajarnya hari ini! ✨",
  "Kalau capek tidur sebentar ya, jangan dipaksain 😴",
  "Sending you virtual hugs and positive energy! 🌸",
];

const STICKERS = [
  { icon: Heart, label: "💖" },
  { icon: Sparkles, label: "✨" },
  { icon: Coffee, label: "☕" },
  { icon: Laptop, label: "💻" },
  { icon: Flower2, label: "🌸" },
  { icon: Moon, label: "🌙" },
];

export const PaperPlaneModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSend,
  defaultSender = "gio",
}) => {
  const [sender, setSender] = useState<"gio" | "almeira">(defaultSender);
  const [message, setMessage] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("💖");

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const note: PaperNote = {
      id: "note_" + Date.now(),
      sender,
      recipient: sender === "gio" ? "almeira" : "gio",
      message: message.trim(),
      emoji: selectedEmoji,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    onSend(note);
    setMessage("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/50 bg-white/90 p-6 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-pink-100 text-lg">
              ✈️
            </span>
            <div>
              <h3 className="font-semibold text-neutral-800">Kirim Pesawat Kertas</h3>
              <p className="text-xs text-neutral-500">Kirim pesan manis melintasi kamar</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSend} className="mt-4 space-y-4">
          {/* Sender Switcher */}
          <div>
            <label className="text-xs font-medium text-neutral-600">Pengirim Surat</label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSender("gio")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition ${
                  sender === "gio"
                    ? "border-pink-400 bg-pink-50 text-pink-700 shadow-sm"
                    : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                <span>👨‍💻</span> Varel Giovano
              </button>
              <button
                type="button"
                onClick={() => setSender("almeira")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition ${
                  sender === "almeira"
                    ? "border-orange-400 bg-orange-50 text-orange-700 shadow-sm"
                    : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                <span>👩‍🎨</span> Almeira Dewi
              </button>
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <label className="text-xs font-medium text-neutral-600">Pilih Pesan Cepat</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {PRESET_MESSAGES.map((msg, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setMessage(msg)}
                  className="rounded-lg bg-neutral-100 px-2.5 py-1 text-[11px] text-neutral-700 hover:bg-pink-100 hover:text-pink-800 transition text-left"
                >
                  {msg.length > 28 ? msg.slice(0, 28) + "..." : msg}
                </button>
              ))}
            </div>
          </div>

          {/* Message Area */}
          <div>
            <label className="text-xs font-medium text-neutral-600">Tulis Catatan / Pesan</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis pesan penyemangat untuk si dia..."
              rows={3}
              className="mt-1.5 w-full resize-none rounded-2xl border border-neutral-200 bg-white/70 p-3 text-xs text-neutral-800 placeholder-neutral-400 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-200"
              required
            />
          </div>

          {/* Sticker Emoji */}
          <div>
            <label className="text-xs font-medium text-neutral-600">Tempelkan Stiker</label>
            <div className="mt-1.5 flex gap-2">
              {STICKERS.map((stk) => (
                <button
                  key={stk.label}
                  type="button"
                  onClick={() => setSelectedEmoji(stk.label)}
                  className={`flex size-8 items-center justify-center rounded-xl text-base transition ${
                    selectedEmoji === stk.label
                      ? "scale-110 bg-pink-200 ring-2 ring-pink-400"
                      : "bg-neutral-100 hover:bg-neutral-200"
                  }`}
                >
                  {stk.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 py-3 text-xs font-semibold text-white shadow-lg shadow-pink-500/25 hover:from-pink-600 hover:to-rose-500 active:scale-[0.98] transition"
          >
            <Send className="size-3.5" />
            Luncurkan Pesawat Kertas 🚀
          </button>
        </form>
      </div>
    </div>
  );
};
