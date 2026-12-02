import React from 'react';
import { Sparkles, Wrench, X } from 'lucide-react';
import { VehicleTuning } from '../game/types';

interface GarageModalProps {
  vehicleBrand: string | null;
  tuning: VehicleTuning | null;
  cash: number;
  onApplyTuning: (patch: Partial<VehicleTuning>, cost: number) => void;
  onClose: () => void;
}

const PAINT_SWATCHES = [
  { name: 'Vice Pushti', hex: '#ff3b9a' },
  { name: 'Ferrari Qizil', hex: '#e11d48' },
  { name: 'Oltin', hex: '#facc15' },
  { name: 'Neon Moviy', hex: '#00e5ff' },
  { name: 'Zumrad', hex: '#10b981' },
  { name: 'Qora Karbon', hex: '#18181b' },
  { name: 'Oq Pearl', hex: '#f8fafc' },
];

const NEON_SWATCHES = [
  { name: "O'chirish", hex: null },
  { name: 'Cyan', hex: '#00e5ff' },
  { name: 'Pushti', hex: '#ff3b9a' },
  { name: 'Olov', hex: '#f97316' },
  { name: 'Yashil', hex: '#22c55e' },
];

export const GarageModal: React.FC<GarageModalProps> = ({
  vehicleBrand,
  tuning,
  cash,
  onApplyTuning,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg bg-[#120d26] border border-cyan-400/35 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="font-display font-bold text-lg">Vice Customs Tyuning Garaji</h2>
              <p className="text-xs text-slate-300">
                {vehicleBrand ? `Tanlangan: ${vehicleBrand}` : 'Mashina ichida emassiz — avval mashinaga chiqing'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs">
          <span className="text-slate-300">Sizning mablag&apos;ingiz:</span>
          <span className="font-mono-num font-bold text-base text-emerald-400">${cash.toLocaleString()}</span>
        </div>

        {!tuning ? (
          <div className="mt-5 p-4 rounded-xl bg-amber-950/50 border border-amber-500/30 text-sm text-amber-200">
            Tyuning qilish uchun mashinaga [E] bilan o&apos;tiring va garajga kiring.
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Body Paint */}
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-2">Kuzov rangi ($300)</p>
              <div className="flex flex-wrap gap-2">
                {PAINT_SWATCHES.map((s) => (
                  <button
                    key={s.hex}
                    type="button"
                    onClick={() => onApplyTuning({ color: s.hex }, 300)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                      tuning.color === s.hex
                        ? 'border-cyan-400 bg-cyan-950/60'
                        : 'border-white/15 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-white/30" style={{ backgroundColor: s.hex }} />
                    <span>{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Neon Underglow */}
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-2">Tagki Neon Yoritish ($500)</p>
              <div className="flex flex-wrap gap-2">
                {NEON_SWATCHES.map((n) => (
                  <button
                    key={n.name}
                    type="button"
                    onClick={() => onApplyTuning({ neonColor: n.hex }, n.hex ? 500 : 0)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                      tuning.neonColor === n.hex
                        ? 'border-pink-400 bg-pink-950/60'
                        : 'border-white/15 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    {n.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Engine & Spoiler */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={tuning.engineLevel >= 3}
                onClick={() => onApplyTuning({ engineLevel: Math.min(3, tuning.engineLevel + 1) }, 1200)}
                className="flex flex-col items-start p-3 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 border border-white/15 text-left"
              >
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Turbo Motor (Lv.{tuning.engineLevel}/3)</span>
                </span>
                <span className="text-[11px] text-slate-300 mt-1">
                  {tuning.engineLevel >= 3 ? 'Maksimal daraja' : 'Tezlikni oshirish · $1,200'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onApplyTuning({ hasSpoiler: !tuning.hasSpoiler }, 450)}
                className="flex flex-col items-start p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-left"
              >
                <span className="text-xs font-bold text-cyan-300">
                  GT Spoyler ({tuning.hasSpoiler ? 'O\'rnatilgan' : 'Yo\'q'})
                </span>
                <span className="text-[11px] text-slate-300 mt-1">O&apos;rnatish / yechish · $450</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
