import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, Timer, Sparkles, CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";
import { audioService } from "../diorama/audioService";

interface Props {
  onSyncStudyState: () => void;
  onSyncBreakState: () => void;
  onTimerComplete: () => void;
}

export const PomodoroWidget: React.FC<Props> = ({
  onSyncStudyState,
  onSyncBreakState,
  onTimerComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [totalTime, setTotalTime] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let interval: number | null = null;
    if (isRunning && timeLeft > 0) {
      interval = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      audioService.playChime();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });

      if (mode === "focus") {
        onTimerComplete();
        setMode("break");
        setTimeLeft(5 * 60);
        setTotalTime(5 * 60);
        onSyncBreakState();
      } else {
        setMode("focus");
        setTimeLeft(25 * 60);
        setTotalTime(25 * 60);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, mode, onTimerComplete, onSyncBreakState]);

  const toggleStart = () => {
    const next = !isRunning;
    setIsRunning(next);
    if (next && mode === "focus") {
      onSyncStudyState();
      audioService.playPop();
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(totalTime);
  };

  const setPreset = (seconds: number, newMode: "focus" | "break") => {
    setIsRunning(false);
    setMode(newMode);
    setTotalTime(seconds);
    setTimeLeft(seconds);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;

  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  return (
    <div className="relative">
      {/* Trigger pill */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-2xl px-3.5 py-1.5 text-xs font-medium shadow-md backdrop-blur-md transition ${
          isRunning
            ? "bg-rose-500 text-white shadow-rose-500/25 ring-2 ring-rose-300"
            : "bg-white/75 text-neutral-700 hover:bg-white/90"
        }`}
      >
        <Timer className={`size-3.5 ${isRunning ? "animate-spin" : ""}`} />
        <span className="font-mono font-semibold">{timeFormatted}</span>
        <span className="text-[10px] opacity-80 uppercase tracking-wider">
          {mode === "focus" ? "Belajar" : "Istirahat"}
        </span>
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-64 overflow-hidden rounded-3xl border border-white/60 bg-white/90 p-4 shadow-xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150 z-40">
          <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
              <Sparkles className="size-3.5 text-rose-500" />
              <span>Study Together Timer</span>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                mode === "focus" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {mode === "focus" ? "Mode Fokus" : "Mode Break"}
            </span>
          </div>

          {/* Progress bar */}
          <div className="my-3">
            <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1">
              <span>Waktu Sisa</span>
              <span className="font-mono font-bold text-neutral-700 text-sm">{timeFormatted}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-2 my-2">
            <button
              onClick={toggleStart}
              className={`flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold text-white shadow transition active:scale-95 ${
                isRunning
                  ? "bg-amber-500 hover:bg-amber-600"
                  : "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20"
              }`}
            >
              {isRunning ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {isRunning ? "Jeda" : "Mulai Belajar"}
            </button>
            <button
              onClick={resetTimer}
              className="flex items-center justify-center size-8 rounded-2xl border border-neutral-200 text-neutral-600 hover:bg-neutral-100 transition"
              title="Reset"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>

          {/* Presets */}
          <div className="mt-3 pt-2.5 border-t border-neutral-100">
            <div className="text-[10px] text-neutral-400 mb-1.5 uppercase tracking-wider">
              Pilihan Durasi
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => setPreset(25 * 60, "focus")}
                className={`rounded-xl py-1 text-center text-[11px] font-medium transition ${
                  totalTime === 25 * 60
                    ? "bg-pink-100 text-pink-700 font-semibold"
                    : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                25 Menit
              </button>
              <button
                onClick={() => setPreset(5 * 60, "break")}
                className={`rounded-xl py-1 text-center text-[11px] font-medium transition ${
                  totalTime === 5 * 60
                    ? "bg-emerald-100 text-emerald-700 font-semibold"
                    : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                5m Break
              </button>
              <button
                onClick={() => setPreset(15, "focus")}
                className={`rounded-xl py-1 text-center text-[11px] font-medium transition ${
                  totalTime === 15
                    ? "bg-amber-100 text-amber-800 font-semibold"
                    : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                }`}
                title="Cepat untuk uji coba demo"
              >
                15 Detik ✨
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
