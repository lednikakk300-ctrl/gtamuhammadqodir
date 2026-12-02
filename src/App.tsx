import React, { useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { GarageModal } from './components/GarageModal';
import { MainMenu } from './components/MainMenu';
import { ShopModal } from './components/ShopModal';
import { soundEngine } from './game/audio';
import { GameEngine } from './game/GameEngine';
import {
  HudSnapshot,
  InteractZone,
  RemotePlayerSnapshot,
  VehicleKind,
  VehicleTuning,
  WeaponId,
} from './game/types';
import { WORLD_MISSIONS } from './game/worldBuilder';

const INITIAL_HUD: HudSnapshot = {
  playerName: "O'yinchi",
  hp: 100,
  maxHp: 100,
  armor: 40,
  cash: 2500,
  wantedStars: 0,
  weapon: 'ak47',
  outfitId: 'cj_sa',
  ownedOutfits: ['cj_sa'],
  mode: 'walk',
  speedKmh: 0,
  fuel: 100,
  altitudeMeters: 0,
  spacePhase: 'earth',
  vehicleBrand: null,
  vehicleFlipped: false,
  districtName: 'Vice Beach (Mayami)',
  timeOfDayHours: 17.5,
  inPrison: false,
  prisonSleepProgress: null,
  uzbekFlagPlanted: false,
  activeMission: null,
  nearbyPrompt: null,
  bannerMessage: null,
  playerPos: { x: -35, z: 25, ry: 0 },
  minimapEntities: [],
  roomCode: null,
  friendCount: 0,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [inGame, setInGame] = useState(false);
  const [playerName, setPlayerName] = useState("O'yinchi");
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [localPlayerId, setLocalPlayerId] = useState<string | null>(null);
  const [initialPlayers, setInitialPlayers] = useState<RemotePlayerSnapshot[]>([]);
  const [connecting, setConnecting] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);

  const [activeModal, setActiveModal] = useState<null | 'garage' | 'shop' | 'restaurant' | 'clothes' | 'missions' | 'cars'>(null);
  const [pauseMenuOpen, setPauseMenuOpen] = useState(false);
  const [activeZone, setActiveZone] = useState<InteractZone | null>(null);
  const [garageTuning, setGarageTuning] = useState<VehicleTuning | null>(null);
  const [garageBrand, setGarageBrand] = useState<string | null>(null);

  const connectWebSocketAndSend = (
    name: string,
    payload: Record<string, unknown>
  ) => {
    setConnecting(true);
    setMenuError(null);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify(payload));
    };

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'room_joined') {
          setConnecting(false);
          setPlayerName(name);
          setRoomCode(msg.roomCode);
          setLocalPlayerId(msg.playerId);
          setInitialPlayers(msg.players || []);
          setInGame(true);
        } else if (msg.type === 'room_error') {
          setConnecting(false);
          setMenuError(msg.error || 'Xonaga ulanishda xatolik');
          ws.close();
        }
      } catch {
        // ignore
      }
    };

    ws.onerror = () => {
      setConnecting(false);
      setMenuError("Server bilan bog'lanib bo'lmadi");
    };
  };

  const handleStartSolo = (name: string) => {
    setPlayerName(name);
    setRoomCode(null);
    setLocalPlayerId(null);
    setInitialPlayers([]);
    setInGame(true);
  };

  const handleCreateRoom = (name: string) => {
    connectWebSocketAndSend(name, { type: 'create_room', name });
  };

  const handleJoinRoom = (name: string, code: string) => {
    connectWebSocketAndSend(name, { type: 'join_room', name, roomCode: code });
  };

  // Mount Three.js GameEngine once when entering game
  useEffect(() => {
    if (!inGame || !canvasMountRef.current) return;

    const engine = new GameEngine(
      canvasMountRef.current,
      playerName,
      wsRef.current,
      roomCode,
      localPlayerId,
      initialPlayers,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onOpenZone: (zone, tuning, brand) => {
          setActiveZone(zone);
          if (zone.type === 'garage') {
            setGarageTuning(tuning);
            setGarageBrand(brand);
            setActiveModal('garage');
            engine.setModalOpen(true);
          } else if (zone.type === 'shop_weapons') {
            setActiveModal('shop');
            engine.setModalOpen(true);
          } else if (zone.type === 'shop_clothes') {
            setActiveModal('clothes');
            engine.setModalOpen(true);
          } else if (zone.type === 'restaurant') {
            setActiveModal('restaurant');
            engine.setModalOpen(true);
          }
        },
        onShowBanner: () => {},
      }
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Intentionally initialize once per game session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inGame]);

  const closeModal = () => {
    setActiveModal(null);
    engineRef.current?.setModalOpen(false);
  };

  const handleExitToMenu = () => {
    setPauseMenuOpen(false);
    setActiveModal(null);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setRoomCode(null);
    setLocalPlayerId(null);
    setInitialPlayers([]);
    setHud(INITIAL_HUD);
    setInGame(false);
  };

  useEffect(() => {
    if (!inGame) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (activeModal) {
          setActiveModal(null);
          engineRef.current?.setModalOpen(false);
        } else {
          setPauseMenuOpen((prev) => {
            const next = !prev;
            engineRef.current?.setModalOpen(next);
            return next;
          });
        }
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [inGame, activeModal]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  if (!inGame) {
    return (
      <MainMenu
        onStartSolo={handleStartSolo}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        errorMsg={menuError}
        connecting={connecting}
      />
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0a0814]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Semantic HUD Overlay */}
      <GameHUD
        hud={hud}
        muted={muted}
        onToggleMute={handleToggleMute}
        onExitToMenu={handleExitToMenu}
        onAdvanceTime={() => engineRef.current?.advanceTimeOfDay()}
        onOpenMissions={() => {
          setActiveModal('missions');
          engineRef.current?.setModalOpen(true);
        }}
        onOpenCarSpawner={() => {
          setActiveModal('cars');
          engineRef.current?.setModalOpen(true);
        }}
        onOpenClothes={() => {
          setActiveModal('clothes');
          engineRef.current?.setModalOpen(true);
        }}
        onSelectWeapon={(w: WeaponId) => {
          engineRef.current?.selectWeapon(w);
        }}
      />

      {pauseMenuOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm bg-[#120d26] border border-white/15 rounded-2xl p-6 text-white text-center space-y-4">
            <h2 className="font-display font-bold text-xl">O&apos;yin pauzada</h2>
            <p className="text-xs text-slate-300">
              Davom etishingiz yoki asosiy menyuga qaytishingiz mumkin.
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPauseMenuOpen(false);
                  engineRef.current?.setModalOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-colors"
              >
                Davom ettirish
              </button>
              <button
                type="button"
                onClick={handleExitToMenu}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition-colors"
              >
                Menyuga chiqish
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'garage' && (
        <GarageModal
          vehicleBrand={garageBrand}
          tuning={garageTuning}
          cash={hud.cash}
          onApplyTuning={(patch, cost) => {
            const ok = engineRef.current?.applyVehicleTuning(patch, cost);
            if (ok && garageTuning) {
              setGarageTuning({ ...garageTuning, ...patch });
            }
          }}
          onClose={closeModal}
        />
      )}

      {(activeModal === 'shop' ||
        activeModal === 'restaurant' ||
        activeModal === 'clothes' ||
        activeModal === 'missions' ||
        activeModal === 'cars') && (
        <ShopModal
          mode={activeModal}
          zone={activeZone}
          missions={WORLD_MISSIONS}
          cash={hud.cash}
          currentOutfitId={hud.outfitId}
          ownedOutfits={hud.ownedOutfits}
          onBuyItem={(itemId, price) => engineRef.current?.buyShopItem(itemId, price)}
          onBuyOrEquipOutfit={(outfitId) => engineRef.current?.buyOrEquipOutfit(outfitId)}
          onStartMission={(id) => engineRef.current?.startMission(id)}
          onSpawnCar={(kind: VehicleKind) => engineRef.current?.spawnCustomBrandCar(kind)}
          onClose={closeModal}
        />
      )}
    </div>
  );
}
