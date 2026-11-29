import React from "react";
import { X, Sparkles, Shirt, Palette } from "lucide-react";
import type { GioOutfit, AlmeiraOutfit, SofaColor, CounterMaterial } from "../diorama/types";
import { audioService } from "../diorama/audioService";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  gioOutfit: GioOutfit;
  almeiraOutfit: AlmeiraOutfit;
  sofaColor: SofaColor;
  counterMaterial: CounterMaterial;
  onSelectGioOutfit: (outfit: GioOutfit) => void;
  onSelectAlmeiraOutfit: (outfit: AlmeiraOutfit) => void;
  onSelectSofaColor: (col: SofaColor) => void;
  onSelectCounterMaterial: (mat: CounterMaterial) => void;
}

export const WardrobeModal: React.FC<Props> = ({
  isOpen,
  onClose,
  gioOutfit,
  almeiraOutfit,
  sofaColor,
  counterMaterial,
  onSelectGioOutfit,
  onSelectAlmeiraOutfit,
  onSelectSofaColor,
  onSelectCounterMaterial,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-b from-stone-50/95 to-amber-50/95 p-6 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 shadow-sm">
              <Shirt className="size-4" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-800 text-sm">Lemari Pakaian & Dekorasi</h3>
              <p className="text-xs text-neutral-500">Kustomisasi gaya pakaian & perabot 3D</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-200/60 hover:text-neutral-700 transition"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto space-y-5 py-4">
          {/* GIO WARDROBE */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mb-2">
              <span>👨‍💻 Pakaian Varel Giovano</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "hoodie", label: "Cozy Slate Hoodie", color: "bg-slate-600" },
                { id: "tee", label: "Casual White Tee", color: "bg-neutral-100 border border-neutral-300" },
                { id: "sweater", label: "Emerald Knit + Headset", color: "bg-emerald-700" },
                { id: "pajamas", label: "Striped Blue Pajamas", color: "bg-blue-400" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectGioOutfit(item.id as GioOutfit);
                    audioService.playPop();
                  }}
                  className={`flex items-center gap-2 rounded-2xl border p-2.5 text-left text-xs font-medium transition ${
                    gioOutfit === item.id
                      ? "border-pink-500 bg-pink-50 text-pink-700 ring-2 ring-pink-300"
                      : "border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700"
                  }`}
                >
                  <span className={`size-4 rounded-full shadow-sm shrink-0 ${item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ALMEIRA WARDROBE */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mb-2">
              <span>👩‍🎨 Pakaian Almeira Dewi</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "knit", label: "Warm Peach Knit", color: "bg-orange-300" },
                { id: "cardigan", label: "Pastel Lilac Cardigan", color: "bg-purple-300" },
                { id: "dress", label: "Sky Blue Sundress", color: "bg-sky-300" },
                { id: "pajamas", label: "Soft Pink Pajamas", color: "bg-pink-300" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectAlmeiraOutfit(item.id as AlmeiraOutfit);
                    audioService.playPop();
                  }}
                  className={`flex items-center gap-2 rounded-2xl border p-2.5 text-left text-xs font-medium transition ${
                    almeiraOutfit === item.id
                      ? "border-orange-500 bg-orange-50 text-orange-700 ring-2 ring-orange-300"
                      : "border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700"
                  }`}
                >
                  <span className={`size-4 rounded-full shadow-sm shrink-0 ${item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* SOFA COLOR */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mb-2">
              <Palette className="size-3.5 text-sky-500" />
              <span>Warna Sofa Ruang Keluarga</span>
            </div>
            <div className="flex items-center gap-2">
              {[
                { id: "cyan", label: "Dusty Cyan", color: "bg-[#93b5c6]" },
                { id: "pink", label: "Rose Pink", color: "bg-[#f4a6b6]" },
                { id: "sage", label: "Sage Green", color: "bg-[#84a98c]" },
                { id: "navy", label: "Velvet Navy", color: "bg-[#2b3a4a]" },
                { id: "cream", label: "Warm Cream", color: "bg-[#f5ebe0] border border-neutral-300" },
              ].map((col) => (
                <button
                  key={col.id}
                  onClick={() => {
                    onSelectSofaColor(col.id as SofaColor);
                    audioService.playPop();
                  }}
                  className={`flex items-center gap-1.5 rounded-xl border p-1.5 text-xs transition ${
                    sofaColor === col.id
                      ? "border-sky-500 bg-sky-50 text-sky-700 ring-2 ring-sky-300 font-semibold"
                      : "border-neutral-200 bg-white hover:bg-neutral-50"
                  }`}
                  title={col.label}
                >
                  <span className={`size-4 rounded-full ${col.color}`} />
                  <span className="hidden sm:inline text-[11px]">{col.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* COUNTER MATERIAL */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mb-2">
              <Sparkles className="size-3.5 text-amber-500" />
              <span>Permukaan Meja Dapur</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "marble", label: "Marmer Putih", color: "bg-white border border-neutral-300" },
                { id: "slate", label: "Granit Hitam", color: "bg-neutral-800" },
                { id: "oak", label: "Kayu Oak Alami", color: "bg-[#c39066]" },
              ].map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => {
                    onSelectCounterMaterial(mat.id as CounterMaterial);
                    audioService.playPop();
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs transition ${
                    counterMaterial === mat.id
                      ? "border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-300 font-semibold"
                      : "border-neutral-200 bg-white hover:bg-neutral-50"
                  }`}
                >
                  <span className={`size-3 rounded-full ${mat.color}`} />
                  <span className="text-[11px]">{mat.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
