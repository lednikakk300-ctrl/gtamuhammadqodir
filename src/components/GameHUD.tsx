import React, { useEffect, useRef, useState } from 'react';
import {
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Flag,
  Fuel,
  LogOut,
  Rocket,
  Shirt,
  Star,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HudSnapshot, WEAPONS, WeaponId } from '../game/types';

interface GameHUDProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onExitToMenu: () => void;
  onAdvanceTime: () => void;
  onOpenMissions: () => void;
  onOpenCarSpawner: () => void;
  onOpenClothes: () => void;
  onSelectWeapon: (w: WeaponId) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  muted,
  onToggleMute,
  onExitToMenu,
  onAdvanceTime,
  onOpenMissions,
  onOpenCarSpawner,
  onOpenClothes,
  onSelectWeapon,
}) => {
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);

  // Render clean 2D Minimap
  useEffect(() => {
    const canvas = minimapRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 148;
    const half = size / 2;
    const scale = 0.14;

    ctx.clearRect(0, 0, size, size);
    // Ocean background
    ctx.fillStyle = '#083344';
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(half, half);

    // Island rectangle relative to player (-520..520)
    const px = hud.playerPos.x;
    const pz = hud.playerPos.z;
    const islX = (-520 - px) * scale;
    const islZ = (-520 - pz) * scale;
    const islW = 1040 * scale;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(islX, islZ, islW, islW);

    // Road lines
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    [-420, -280, -140, 0, 140, 280, 420].forEach((c) => {
      const rx = (c - px) * scale;
      const rz = (c - pz) * scale;
      ctx.beginPath();
      ctx.moveTo(rx, islZ);
      ctx.lineTo(rx, islZ + islW);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(islX, rz);
      ctx.lineTo(islX + islW, rz);
      ctx.stroke();
    });

    // Entity blips
    for (const ent of hud.minimapEntities) {
      const ex = (ent.x - px) * scale;
      const ez = (ent.z - pz) * scale;
      if (Math.abs(ex) > half - 4 || Math.abs(ez) > half - 4) continue;

      ctx.beginPath();
      ctx.fillStyle =
        ent.kind === 'mission'
          ? '#facc15'
          : ent.kind === 'police'
          ? '#ef4444'
          : ent.kind === 'friend'
          ? '#00e5ff'
          : ent.kind === 'garage'
          ? '#22d3ee'
          : ent.kind === 'shop'
          ? '#fb7185'
          : ent.kind === 'restaurant'
          ? '#34d399'
          : ent.kind === 'station'
          ? '#a855f7'
          : ent.kind === 'gas'
          ? '#22c55e'
          : ent.kind === 'rocket'
          ? '#f97316'
          : ent.kind === 'hotel'
          ? '#ec4899'
          : '#f8fafc';
      const r = ent.kind === 'mission' || ent.kind === 'friend' || ent.kind === 'rocket' ? 4.5 : 3;
      ctx.arc(ex, ez, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player arrow at center
    ctx.rotate(-hud.playerPos.ry);
    ctx.fillStyle = '#ff3b9a';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-4.5, -5);
    ctx.lineTo(4.5, -5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }, [hud]);

  const formatTime = (hours: number) => {
    const h = Math.floor(hours) % 24;
    const m = Math.floor((hours - Math.floor(hours)) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const handleCopyCode = () => {
    if (!hud.roomCode) return;
    navigator.clipboard?.writeText(hud.roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      {/* TOP BAR ROW */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Player Stats, Cash, Stars, Time */}
        <div className="pointer-events-auto bg-[#0c091c]/90 border border-white/15 rounded-xl px-4 py-3 min-w-[235px]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display font-bold text-sm text-white truncate max-w-[130px]">
              {hud.playerName}
            </span>
            <button
              type="button"
              onClick={onAdvanceTime}
              title="Vaqtni o'zgartirish (Kun / Tun)"
              className="flex items-center gap-1.5 text-xs font-mono-num text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{formatTime(hud.timeOfDayHours)}</span>
            </button>
          </div>

          <p className="text-xs text-cyan-300 mt-0.5 truncate">{hud.districtName}</p>

          {/* HP & Armor */}
          <div className="mt-2.5 space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono-num text-rose-300 w-7">HP</span>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-150"
                  style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }}
                />
              </div>
              <span className="text-[11px] font-mono-num text-slate-300 w-7 text-right">{hud.hp}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono-num text-sky-300 w-7">ZIRH</span>
              <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-400 transition-all duration-150"
                  style={{ width: `${hud.armor}%` }}
                />
              </div>
              <span className="text-[11px] font-mono-num text-slate-300 w-7 text-right">{hud.armor}</span>
            </div>
            {(hud.mode === 'drive' || hud.mode === 'boat' || hud.mode === 'fly') && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono-num text-emerald-300 w-7">YOQ</span>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.fuel < 20 ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${hud.fuel}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono-num text-slate-300 w-7 text-right">{hud.fuel}%</span>
              </div>
            )}
          </div>

          {/* Cash & Wanted Stars */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="font-mono-num font-bold text-base text-emerald-400">
              ${hud.cash.toLocaleString()}
            </span>
            <div className="flex items-center gap-0.5" aria-label={`Qidiruv darajasi ${hud.wantedStars}`}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${
                    s <= hud.wantedStars
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-white/15'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Top-Center: Active Mission + Multiplayer Room Code + Banner */}
        <div className="flex flex-col items-center gap-2 max-w-md">
          <div className="pointer-events-auto flex items-center gap-2">
            {hud.roomCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                className="flex items-center gap-2 bg-[#0c091c]/90 border border-cyan-400/40 rounded-xl px-3 py-1.5 text-xs font-semibold text-white hover:border-cyan-300 whitespace-nowrap shrink-0"
              >
                <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Kod:</span>
                <span className="font-mono-num text-cyan-300 tracking-wider">{hud.roomCode}</span>
                <span className="text-slate-400">·</span>
                <span className="font-mono-num text-slate-200">{hud.friendCount + 1} kishi</span>
                <Copy className="w-3 h-3 text-slate-400 shrink-0" />
                {copiedCode && <span className="text-emerald-400">Nusxalandi</span>}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              className="bg-[#0c091c]/90 border border-white/15 rounded-xl p-2 text-slate-200 hover:text-white shrink-0"
              title={muted ? 'Ovozni yoqish' : "Ovozni o'chirish"}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onExitToMenu}
              className="flex items-center gap-1.5 bg-[#0c091c]/90 border border-white/15 hover:border-rose-400/50 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white whitespace-nowrap shrink-0"
              title="Bosh menyuga chiqish (Esc)"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>Menyuga chiqish</span>
            </button>
          </div>

          {hud.activeMission && (
            <div className="bg-[#0c091c]/90 border border-amber-400/40 rounded-xl px-4 py-2 text-center">
              <p className="text-xs font-bold text-amber-300">
                {hud.activeMission.title} ({hud.activeMission.stepIndex + 1}/{hud.activeMission.totalSteps})
              </p>
              <p className="text-xs text-white mt-0.5">{hud.activeMission.stepTitle}</p>
            </div>
          )}

          {hud.bannerMessage && (
            <div className="bg-pink-600/95 border border-pink-300/40 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg">
              {hud.bannerMessage}
            </div>
          )}
        </div>

        {/* Top-Right: Minimap */}
        <div className="pointer-events-auto bg-[#0c091c]/90 border border-white/15 rounded-xl p-2 flex flex-col items-center">
          <canvas
            ref={minimapRef}
            width={148}
            height={148}
            className="rounded-lg border border-white/10"
          />
          <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-300 whitespace-nowrap">
            <span className="text-amber-300">● Missiya</span>
            <span className="text-cyan-300">● Garaj/Do&apos;st</span>
            <span className="text-rose-400">● Politsiya</span>
          </div>
        </div>
      </div>

      {/* BOTTOM AREA: Contextual Prompts + Collapsible Control Dock */}
      <div className="flex flex-col items-center gap-2.5">
        {/* Contextual Prompts */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {hud.vehicleFlipped && (
            <div className="bg-amber-500 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl">
              Mashina ag&apos;darildi! [X] bosib tiklang
            </div>
          )}
          {hud.nearbyPrompt && (
            <div className="bg-[#0c091c]/95 border border-cyan-400/50 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2">
              {hud.nearbyPrompt.zoneType === 'gas_station' && <Fuel className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              <span>
                [{hud.nearbyPrompt.key}] {hud.nearbyPrompt.label}
                {hud.nearbyPrompt.zoneType === 'gas_station'
                  ? " — Benzin to'ldirish ($35)"
                  : hud.nearbyPrompt.zoneType === 'prison_bed'
                  ? " — Devanga yotish (1 kundan keyin chiqish)"
                  : ''}
              </span>
            </div>
          )}
          {hud.prisonSleepProgress !== null && (
            <div className="bg-slate-950/95 border border-amber-400/60 text-amber-200 text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-3">
              <span>Qamoq muddati o&apos;tmoqda (1 kun)...</span>
              <div className="w-28 h-2 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-100"
                  style={{ width: `${Math.round(hud.prisonSleepProgress * 100)}%` }}
                />
              </div>
              <span className="font-mono-num">{Math.round(hud.prisonSleepProgress * 24)} soat</span>
            </div>
          )}
          {(hud.mode === 'drive' || hud.mode === 'boat') && hud.fuel <= 15 && (
            <div className="bg-amber-500 text-slate-950 font-bold text-xs px-4 py-1.5 rounded-xl">
              Yoqilg&apos;i tugamoqda ({hud.fuel}%)! [N] bosib benzin quying
            </div>
          )}
          {hud.mode === 'swim' && (
            <div className="bg-cyan-950/90 border border-cyan-400/40 text-cyan-200 text-xs font-semibold px-4 py-1.5 rounded-xl">
              Suvda suzyapsiz · WASD suzish · Space sho&apos;ng&apos;ish/sakrash
            </div>
          )}
          {hud.mode === 'fly' && (
            <div className="bg-indigo-950/90 border border-indigo-400/40 text-indigo-200 text-xs font-semibold px-4 py-1.5 rounded-xl">
              Samolyot · W gaz · Q yoki Space ko&apos;tarilish · C pasayish · A/D burilish
            </div>
          )}
          {hud.mode === 'rocket' && (
            <div className="bg-slate-950/95 border border-amber-400/50 text-amber-200 text-xs font-semibold px-4 py-1.5 rounded-xl flex items-center gap-2">
              <Rocket className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                Raketa · Space: Koinot/Oyga uchish · {hud.spacePhase === 'moon' ? "M: O'zbekiston bayrog'i · " : ''}G: Yerga qaytish · {hud.altitudeMeters} m
              </span>
            </div>
          )}
          {hud.spacePhase === 'moon' && (
            <div className="bg-slate-950/95 border border-emerald-400/50 text-emerald-200 text-xs font-semibold px-4 py-1.5 rounded-xl">
              {hud.uzbekFlagPlanted
                ? "O'zbekiston bayrog'i Oyga o'rnatildi! · Space: Sakrash · G: Yerga qaytish"
                : "Oy yuzasi · [M] bosib O'zbekiston bayrog'ini o'rnating · [G] Yerga qaytish"}
            </div>
          )}
          {hud.mode === 'train' && (
            <div className="bg-purple-950/90 border border-purple-400/40 text-purple-200 text-xs font-semibold px-4 py-1.5 rounded-xl">
              Poyezd boshqaruvi · W oldinga · S orqaga · Space tormoz · E tushish
            </div>
          )}
        </div>

        {/* Collapsible Bottom Control Dock */}
        <div className="pointer-events-auto flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="bg-[#0c091c]/90 border border-b-0 border-white/15 rounded-t-lg px-3 py-1 text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 whitespace-nowrap"
          >
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            <span>{dockOpen ? 'Boshqaruvni yashirish' : 'Boshqaruvni ochish'}</span>
          </button>

          {dockOpen && (
            <div className="bg-[#0c091c]/92 border border-white/15 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-center gap-3 max-w-[94vw]">
              {/* Weapon Switcher */}
              <div className="flex items-center gap-1.5">
                {(['pistol', 'ak47', 'shotgun', 'web'] as WeaponId[]).map((wId, idx) => (
                  <button
                    key={wId}
                    type="button"
                    onClick={() => onSelectWeapon(wId)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      hud.weapon === wId
                        ? 'bg-pink-600 text-white'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {idx + 1}. {WEAPONS[wId].name}
                  </button>
                ))}
                <span className="text-[11px] text-slate-400 px-1.5 hidden md:inline whitespace-nowrap">
                  Enter / O&apos;ng tugma: Otish
                </span>
              </div>

              <div className="h-5 w-px bg-white/10 hidden sm:block" />

              {/* Speedometer */}
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono-num font-bold text-cyan-300">{hud.speedKmh} km/h</span>
                {hud.vehicleBrand && (
                  <span className="text-slate-300 truncate max-w-[140px]">{hud.vehicleBrand}</span>
                )}
              </div>

              <div className="h-5 w-px bg-white/10 hidden sm:block" />

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenMissions}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap shrink-0"
                >
                  <Flag className="w-3.5 h-3.5 shrink-0" />
                  <span>Missiyalar</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenClothes}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs whitespace-nowrap shrink-0"
                >
                  <Shirt className="w-3.5 h-3.5 shrink-0" />
                  <span>Kiyimlar</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCarSpawner}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs whitespace-nowrap shrink-0"
                >
                  <Car className="w-3.5 h-3.5 shrink-0" />
                  <span>Avtopark</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
