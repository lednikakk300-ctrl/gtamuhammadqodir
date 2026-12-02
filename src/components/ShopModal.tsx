import React from 'react';
import { Car, Check, Flag, Shirt, ShoppingBag, Utensils, X } from 'lucide-react';
import { InteractZone, MissionDef, OUTFITS, VEHICLE_SPECS, VehicleKind } from '../game/types';

interface ShopModalProps {
  mode: 'shop' | 'restaurant' | 'clothes' | 'missions' | 'cars';
  zone: InteractZone | null;
  missions: MissionDef[];
  cash: number;
  currentOutfitId: string;
  ownedOutfits: string[];
  onBuyItem: (itemId: string, price: number) => void;
  onBuyOrEquipOutfit: (outfitId: string) => void;
  onStartMission: (missionId: string) => void;
  onSpawnCar: (kind: VehicleKind) => void;
  onClose: () => void;
}

const BRAND_GARAGE_LIST: VehicleKind[] = [
  'ferrari',
  'lamborghini',
  'bugatti',
  'porsche',
  'bmw',
  'gwagon',
  'chevrolet',
  'cybertruck',
  'cruiseship',
  'yacht',
  'speedboat',
  'airbus',
  'jet',
  'stunt',
  'rocket',
];

export const ShopModal: React.FC<ShopModalProps> = ({
  mode,
  zone,
  missions,
  cash,
  currentOutfitId,
  ownedOutfits,
  onBuyItem,
  onBuyOrEquipOutfit,
  onStartMission,
  onSpawnCar,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl bg-[#120d26] border border-white/15 rounded-2xl p-6 text-white max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            {mode === 'shop' && <ShoppingBag className="w-5 h-5 text-rose-400" />}
            {mode === 'restaurant' && <Utensils className="w-5 h-5 text-emerald-400" />}
            {mode === 'clothes' && <Shirt className="w-5 h-5 text-pink-400" />}
            {mode === 'missions' && <Flag className="w-5 h-5 text-amber-400" />}
            {mode === 'cars' && <Car className="w-5 h-5 text-cyan-400" />}
            <div>
              <h2 className="font-display font-bold text-lg">
                {mode === 'missions'
                  ? 'Vice World Missiyalari'
                  : mode === 'cars'
                  ? 'Mashhur Brendlar Avtoparki'
                  : mode === 'clothes'
                  ? "Kiyim Do'koni & Garderob"
                  : zone?.title || "Do'kon"}
              </h2>
              <p className="text-xs text-slate-300">
                {mode === 'missions'
                  ? 'Qiziqarli topshiriqlarni tanlang va mukofot yuting'
                  : mode === 'cars'
                  ? 'Zamonaviy superkarlar, kemalar va katta samolyotlarni chaqiring'
                  : mode === 'clothes'
                  ? "Qahramoningiz ustidagi kiyimni pulga sotib oling va almashtiring"
                  : zone?.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-num font-bold text-sm text-emerald-400">${cash.toLocaleString()}</span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-y-auto pr-1 space-y-3">
          {mode === 'shop' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => onBuyItem('ak47', 600)}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left"
              >
                <p className="font-bold text-sm text-amber-300">Avtomat AK-47</p>
                <p className="text-xs text-slate-300 mt-1">Tezkor avtomatik o&apos;q otish</p>
                <p className="font-mono-num font-bold text-emerald-400 mt-3">$600</p>
              </button>
              <button
                type="button"
                onClick={() => onBuyItem('shotgun', 950)}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left"
              >
                <p className="font-bold text-sm text-rose-400">Drobovik SPAS-12</p>
                <p className="text-xs text-slate-300 mt-1">Yaqin masofada kuchli zarba</p>
                <p className="font-mono-num font-bold text-emerald-400 mt-3">$950</p>
              </button>
              <button
                type="button"
                onClick={() => onBuyItem('armor', 450)}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left"
              >
                <p className="font-bold text-sm text-sky-400">Kevlar Zirh (100%)</p>
                <p className="text-xs text-slate-300 mt-1">Politsiya o&apos;qlaridan himoya</p>
                <p className="font-mono-num font-bold text-emerald-400 mt-3">$450</p>
              </button>
            </div>
          )}

          {mode === 'clothes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {OUTFITS.map((outfit) => {
                const owned = ownedOutfits.includes(outfit.id);
                const equipped = currentOutfitId === outfit.id;
                return (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => onBuyOrEquipOutfit(outfit.id)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      equipped
                        ? 'bg-pink-600/20 border-pink-400'
                        : 'bg-white/5 hover:bg-white/10 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: outfit.shirtColor }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: outfit.pantsColor }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: outfit.shoeColor }}
                        />
                      </div>
                      {equipped && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-300">
                          <Check className="w-3.5 h-3.5" /> Kiyilgan
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-sm text-white mt-2.5">{outfit.name}</p>
                    <p className="font-mono-num font-bold text-xs mt-2 text-emerald-400">
                      {equipped ? 'Faol kiyim' : owned ? 'Kiyish (Sotib olingan)' : `$${outfit.price}`}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {mode === 'restaurant' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onBuyItem('food', 120)}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left"
              >
                <p className="font-bold text-sm text-amber-300">Maxsus Combo Taom</p>
                <p className="text-xs text-slate-300 mt-1">Jon (HP) 100% ga tiklanadi</p>
                <p className="font-mono-num font-bold text-emerald-400 mt-3">$120</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  onBuyItem('food', 200);
                  onBuyItem('armor', 0);
                }}
                className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left"
              >
                <p className="font-bold text-sm text-emerald-300">VIP Osh &amp; Energetik</p>
                <p className="text-xs text-slate-300 mt-1">To&apos;liq jon + qo&apos;shimcha quvvat</p>
                <p className="font-mono-num font-bold text-emerald-400 mt-3">$200</p>
              </button>
            </div>
          )}

          {mode === 'missions' &&
            missions.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-white">{m.title}</h3>
                    <span className="text-xs font-mono-num text-emerald-400">+${m.reward.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{m.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onStartMission(m.id);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0"
                >
                  Boshlash
                </button>
              </div>
            ))}

          {mode === 'cars' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BRAND_GARAGE_LIST.map((kind) => {
                const spec = VEHICLE_SPECS[kind];
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      onSpawnCar(kind);
                      onClose();
                    }}
                    className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: spec.defaultColor }}
                      />
                      <span className="text-[11px] font-mono-num text-cyan-300">
                        {spec.category === 'car'
                          ? 'Avto'
                          : spec.category === 'boat'
                          ? 'Kema'
                          : spec.category === 'rocket'
                          ? 'Raketa'
                          : 'Samolyot'}
                      </span>
                    </div>
                    <p className="font-bold text-sm text-white mt-2 truncate">{spec.brandName}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-mono-num">
                      Max: {Math.round(spec.maxSpeed * 3.8)} km/h
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
