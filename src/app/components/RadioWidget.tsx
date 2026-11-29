import React, { useState } from "react";
import { Radio, Play, Pause, Volume2, VolumeX, Sparkles } from "lucide-react";
import { audioService } from "../diorama/audioService";

interface Props {
  lofiOn: boolean;
  onToggleLofi: () => void;
}

export const RadioWidget: React.FC<Props> = ({ lofiOn, onToggleLofi }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [channel, setChannel] = useState<1 | 2 | 3>(audioService.getChannel());

  const handleSelectChannel = (ch: 1 | 2 | 3) => {
    setChannel(ch);
    audioService.setChannel(ch);
    if (!lofiOn) {
      onToggleLofi();
    }
  };

  const channelNames: Record<1 | 2 | 3, { name: string; desc: string; freq: string; color: string }> = {
    1: { name: "Morning Brew", desc: "Acoustic chill chords", freq: "88.5 FM", color: "text-amber-500" },
    2: { name: "Rainy Midnight", desc: "Mellow Rhodes piano", freq: "94.2 FM", color: "text-sky-500" },
    3: { name: "Sunset Chill", desc: "Dreamy synthwave", freq: "102.7 FM", color: "text-rose-500" },
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 rounded-2xl px-2.5 py-1.5 text-xs font-semibold shadow-md backdrop-blur-md transition ${
          lofiOn
            ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-rose-500/25 ring-2 ring-pink-300"
            : "bg-white/80 text-neutral-700 hover:bg-white"
        }`}
        title="Radio Vintage Lo-Fi"
      >
        <Radio className={`size-3.5 ${lofiOn ? "animate-pulse" : ""}`} />
        <span className="hidden sm:inline">Radio</span>
        <span className="text-[10px] opacity-80 font-mono">
          {channelNames[channel].freq}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-[#2e1c14] to-[#1a0f0a] p-4 text-white shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2 z-40">
          {/* Vintage Radio Header */}
          <div className="flex items-center justify-between border-b border-amber-900/60 pb-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-amber-300">
              <Radio className="size-3.5" />
              <span>LO-FI VINTAGE TUNER</span>
            </div>
            <span className="flex size-2 rounded-full bg-emerald-400 animate-ping" />
          </div>

          {/* Analog Frequency Dial Screen */}
          <div className="my-3 rounded-2xl border border-amber-700/40 bg-black/60 p-3 shadow-inner">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-amber-400 font-bold">{channelNames[channel].name}</span>
              <span className="text-amber-200/70">{channelNames[channel].freq}</span>
            </div>
            <div className="text-[10px] text-neutral-400 font-sans mt-0.5">
              {channelNames[channel].desc}
            </div>

            {/* Simulated Animated Frequency Line */}
            <div className="relative mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
              <div
                className={`h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-400 transition-all duration-500 ${
                  lofiOn ? "animate-pulse" : ""
                }`}
                style={{
                  width: channel === 1 ? "30%" : channel === 2 ? "60%" : "95%",
                }}
              />
            </div>
          </div>

          {/* Channels Selection */}
          <div className="space-y-1.5 my-2">
            {([1, 2, 3] as const).map((ch) => (
              <button
                key={ch}
                onClick={() => handleSelectChannel(ch)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  channel === ch
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "text-neutral-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>CH {ch}: {channelNames[ch].name}</span>
                <span className="font-mono text-[10px] opacity-70">{channelNames[ch].freq}</span>
              </button>
            ))}
          </div>

          {/* Play / Pause Toggle Button */}
          <div className="mt-3 pt-2.5 border-t border-amber-900/60 flex items-center justify-between">
            <button
              onClick={onToggleLofi}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold transition shadow ${
                lofiOn
                  ? "bg-rose-500 text-white hover:bg-rose-600"
                  : "bg-amber-500 text-white hover:bg-amber-600"
              }`}
            >
              {lofiOn ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {lofiOn ? "Hentikan Musik" : "Putar Musik"}
            </button>
            <span className="text-[10px] text-amber-200/50 font-mono">3 Moods</span>
          </div>
        </div>
      )}
    </div>
  );
};
