import React, { useState } from 'react';
import { Car, Compass, Crosshair, Play, Shield, Users, Waves } from 'lucide-react';

interface MainMenuProps {
  onStartSolo: (name: string) => void;
  onCreateRoom: (name: string) => void;
  onJoinRoom: (name: string, code: string) => void;
  errorMsg: string | null;
  connecting: boolean;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartSolo,
  onCreateRoom,
  onJoinRoom,
  errorMsg,
  connecting,
}) => {
  const [name, setName] = useState('Jasur');
  const [roomInput, setRoomInput] = useState('');
  const [modeTab, setModeTab] = useState<'solo' | 'coop'>('solo');

  const safeName = name.trim() || "O'yinchi";

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#090616] overflow-hidden">
      {/* Vice City Sunset Gradient Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 75% 22%, rgba(255, 59, 154, 0.28), transparent 46%), radial-gradient(circle at 20% 78%, rgba(6, 182, 212, 0.25), transparent 50%), linear-gradient(160deg, #0b071c 0%, #1d1035 52%, #0a1428 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Brand & Controls Overview */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-[#120d26]/90 border border-white/10 rounded-2xl p-8">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-400 mb-2">
              Ochiq Dunyo · Vice City Atmosferasi
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Vice World <span className="text-pink-500">3D</span>
            </h1>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Parij, Tokio, Dubay, Toshkent maydoni va Vice Beach bo&apos;ylab sayohat qiling. Zamonaviy superkarlar, kemalar, samolyotlar, poyezdlar va o&apos;rgimchak to&apos;ri bilan shaharni zabt eting.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-slate-200">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 font-semibold text-pink-400 mb-1">
                <Car className="w-4 h-4 shrink-0" />
                <span>Harakat va Benzin</span>
              </div>
              <p className="text-slate-300">Sichqoncha burilish · WASD · Space sakrash · E chiqish · N benzin</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 font-semibold text-cyan-400 mb-1">
                <Crosshair className="w-4 h-4 shrink-0" />
                <span>Qurol va O&apos;rgimchak to&apos;ri</span>
              </div>
              <p className="text-slate-300">Enter / O&apos;ng sichqoncha otish · Q to&apos;r otish · 1-4 qurollar</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 font-semibold text-amber-400 mb-1">
                <Waves className="w-4 h-4 shrink-0" />
                <span>Koinot, Raketa va Oy</span>
              </div>
              <p className="text-slate-300">Raketada Space: Oyga qo&apos;nish · M: O&apos;zbekiston bayrog&apos;i · G: Yerga qaytish</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 font-semibold text-emerald-400 mb-1">
                <Shield className="w-4 h-4 shrink-0" />
                <span>Militsiya va Qamoqxona</span>
              </div>
              <p className="text-slate-300">Svetaforlar · Qamoqda Y: devanga yotish (1 kun) · Esc menyu</p>
            </div>
          </div>
        </div>

        {/* Right Entry Form */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-[#15102c]/95 border border-pink-500/25 rounded-2xl p-8">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              O&apos;yinchi ismi (Nik)
            </label>
            <input
              type="text"
              maxLength={18}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ismingizni kiriting..."
              className="w-full px-4 py-3 rounded-xl bg-[#0a0717] border border-white/15 text-white font-semibold focus:outline-none focus:border-cyan-400 transition-colors"
            />

            {/* Segmented Mode Selector */}
            <div className="mt-5 grid grid-cols-2 gap-2 p-1 bg-[#0a0717] rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setModeTab('solo')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  modeTab === 'solo'
                    ? 'bg-pink-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>Yolg&apos;iz o&apos;ynash</span>
              </button>
              <button
                type="button"
                onClick={() => setModeTab('coop')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  modeTab === 'coop'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>Do&apos;st bilan (Kod)</span>
              </button>
            </div>

            {modeTab === 'solo' ? (
              <div className="mt-6 space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Darhol ochiq dunyoga kiring. Istalgan vaqtda do&apos;konlardan qurol oling, garajda mashinani tyuning qiling va missiyalarni bajaring.
                </p>
                <button
                  type="button"
                  onClick={() => onStartSolo(safeName)}
                  className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 hover:from-pink-400 hover:to-amber-400 text-white font-display font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-[0.99] whitespace-nowrap"
                >
                  <Play className="w-5 h-5 fill-current shrink-0" />
                  <span>O&apos;yinni boshlash</span>
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <button
                  type="button"
                  disabled={connecting}
                  onClick={() => onCreateRoom(safeName)}
                  className="w-full py-3 px-5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white font-display font-bold text-sm transition-colors whitespace-nowrap"
                >
                  {connecting ? 'Ulanmoqda...' : 'Yangi xona yaratish (Kod olish)'}
                </button>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <div className="flex-1 h-px bg-white/10" />
                  <span>yoki do&apos;stingiz kodini kiriting</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={8}
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                    placeholder="Masalan: VC7492"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#0a0717] border border-white/15 text-white font-mono-num uppercase tracking-widest focus:outline-none focus:border-pink-400"
                  />
                  <button
                    type="button"
                    disabled={connecting || !roomInput.trim()}
                    onClick={() => onJoinRoom(safeName, roomInput.trim())}
                    className="px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
                  >
                    Qo&apos;shilish
                  </button>
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-rose-400 bg-rose-950/60 border border-rose-500/30 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}
              </div>
            )}
          </div>

          <p className="mt-6 text-xs text-slate-400">
            Do&apos;stingiz bilan bir xonaga kirganda uning niki 3D xaritada boshi ustida ko&apos;rinib turadi.
          </p>
        </div>
      </div>
    </div>
  );
};
