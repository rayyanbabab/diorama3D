import React, { useState, useEffect } from "react";
import type { RoomType, WeatherMode } from "../diorama/types";
import { DIALOGUES, WEATHER_DIALOGUES, type DialogueEntry } from "../diorama/dialogues";
import { MessageCircle, X, ChevronRight } from "lucide-react";

interface Props {
  activeRoom: RoomType;
  weather: WeatherMode;
}

export const SpeechBubble: React.FC<Props> = ({ activeRoom, weather }) => {
  const [current, setCurrent] = useState<DialogueEntry | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Pick initial dialogue for the room
    const list = DIALOGUES[activeRoom] || DIALOGUES.workspaces;
    const randomEntry = list[Math.floor(Math.random() * list.length)];
    setCurrent(randomEntry);
    setVisible(true);

    const interval = setInterval(() => {
      // 30% chance to show weather dialogue, 70% room dialogue
      const isWeather = Math.random() < 0.35 && WEATHER_DIALOGUES[weather];
      const pool = isWeather ? WEATHER_DIALOGUES[weather] : DIALOGUES[activeRoom];
      const entry = pool[Math.floor(Math.random() * pool.length)];
      setCurrent(entry);
      setVisible(true);
    }, 14000);

    return () => clearInterval(interval);
  }, [activeRoom, weather]);

  const nextDialogue = () => {
    const pool = DIALOGUES[activeRoom] || DIALOGUES.workspaces;
    const entry = pool[Math.floor(Math.random() * pool.length)];
    setCurrent(entry);
  };

  if (!current || !visible) return null;

  const isGio = current.speaker === "gio";

  return (
    <div
      className={`pointer-events-auto fixed bottom-24 z-30 flex max-w-sm items-center gap-2.5 rounded-3xl border border-white/70 bg-white/90 p-3 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
        isGio ? "left-6" : "right-6"
      }`}
    >
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-2xl text-lg shadow-sm ${
          isGio ? "bg-pink-100" : "bg-orange-100"
        }`}
      >
        <span>{current.emoji}</span>
      </div>

      <div className="flex-1 pr-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider ${
              isGio ? "text-pink-600" : "text-orange-600"
            }`}
          >
            {isGio ? "Varel Giovano" : "Almeira Dewi"}
          </span>
          <span className="text-[10px] text-neutral-400">· Bicara</span>
        </div>
        <p className="font-serif text-xs leading-snug text-neutral-800 italic pt-0.5">
          "{current.text}"
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <button
          onClick={nextDialogue}
          className="flex size-6 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition"
          title="Obrolan Berikutnya"
        >
          <ChevronRight className="size-3.5" />
        </button>
        <button
          onClick={() => setVisible(false)}
          className="flex size-6 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition"
          title="Tutup Balon"
        >
          <X className="size-3" />
        </button>
      </div>
    </div>
  );
};
