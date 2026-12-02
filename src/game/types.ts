export type DistrictId =
  | 'vice'
  | 'paris'
  | 'tokyo'
  | 'dubai'
  | 'tashkent'
  | 'london'
  | 'newyork'
  | 'rome'
  | 'cairo'
  | 'istanbul'
  | 'airport'
  | 'prison'
  | 'ocean'
  | 'space'
  | 'moon';

export type VehicleKind =
  | 'ferrari'
  | 'lamborghini'
  | 'bugatti'
  | 'porsche'
  | 'gwagon'
  | 'bmw'
  | 'chevrolet'
  | 'cybertruck'
  | 'police'
  | 'speedboat'
  | 'yacht'
  | 'cruiseship'
  | 'jet'
  | 'stunt'
  | 'airbus'
  | 'rocket';

export type VehicleCategory = 'car' | 'boat' | 'plane' | 'rocket';

export interface VehicleTuning {
  color: string;
  neonColor: string | null;
  engineLevel: number; // 1..3
  hasSpoiler: boolean;
  nitroReady: boolean;
}

export interface VehicleSpec {
  kind: VehicleKind;
  brandName: string;
  category: VehicleCategory;
  maxSpeed: number;
  accel: number;
  turnSpeed: number;
  defaultColor: string;
}

export type WeaponId = 'pistol' | 'ak47' | 'shotgun' | 'web';

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  damage: number;
  fireRateMs: number;
  range: number;
  pellets: number;
  spread: number;
  color: string;
}

export interface OutfitDef {
  id: string;
  name: string;
  price: number;
  shirtColor: string;
  pantsColor: string;
  shoeColor: string;
  sleeveless?: boolean;
  hasHat?: boolean;
}

export const OUTFITS: OutfitDef[] = [
  { id: 'cj_sa', name: 'CJ Klassik (Oq Mayka & Jinsi)', price: 0, shirtColor: '#f8fafc', pantsColor: '#1d4ed8', shoeColor: '#111827', sleeveless: true },
  { id: 'big_smoke', name: 'Big Smoke (Yashil & Shlyapa)', price: 300, shirtColor: '#15803d', pantsColor: '#1e293b', shoeColor: '#09090b', hasHat: true },
  { id: 'vice_pink', name: 'Vice Pushti Kostyum', price: 200, shirtColor: '#ff3b9a', pantsColor: '#f8fafc', shoeColor: '#111827' },
  { id: 'miami_white', name: 'Mayami Oq Klassik', price: 350, shirtColor: '#f8fafc', pantsColor: '#0f172a', shoeColor: '#0284c7' },
  { id: 'cyber_cyan', name: 'Tokio Neon Kurtka', price: 550, shirtColor: '#06b6d4', pantsColor: '#1e1b4b', shoeColor: '#ec4899' },
  { id: 'dubai_gold', name: 'Dubay Oltin VIP', price: 1100, shirtColor: '#eab308', pantsColor: '#18181b', shoeColor: '#facc15' },
  { id: 'tactical_black', name: 'Taktik Qora Forma', price: 800, shirtColor: '#1e293b', pantsColor: '#09090b', shoeColor: '#dc2626' },
  { id: 'emerald_sport', name: 'Sport Zumrad', price: 450, shirtColor: '#10b981', pantsColor: '#334155', shoeColor: '#f8fafc' },
];

export type PedestrianPersonality = 'citizen' | 'rich' | 'tourist' | 'gangster';

export type InteractZoneType =
  | 'shop_weapons'
  | 'shop_clothes'
  | 'restaurant'
  | 'hotel_sofa'
  | 'garage'
  | 'station'
  | 'mission_hub'
  | 'gas_station'
  | 'prison_vent'
  | 'prison_terminal'
  | 'prison_bed';

export interface InteractZone {
  id: string;
  type: InteractZoneType;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  district: DistrictId;
}

export interface MissionStep {
  title: string;
  description: string;
  targetX: number;
  targetY: number;
  targetZ: number;
  radius: number;
  kind: 'reach' | 'vehicle_reach' | 'fly_ring' | 'boat_reach' | 'escape_prison';
}

export interface MissionDef {
  id: string;
  title: string;
  district: DistrictId;
  reward: number;
  description: string;
  steps: MissionStep[];
}

export interface RemotePlayerSnapshot {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  ry: number;
  vx: number;
  vz: number;
  mode: 'walk' | 'swim' | 'drive' | 'boat' | 'fly' | 'web';
  vehicleType?: string;
  vehicleColor?: string;
  wantedStars: number;
  hp: number;
  shirtColor: string;
  webTarget?: { x: number; y: number; z: number } | null;
}

export interface HudSnapshot {
  playerName: string;
  hp: number;
  maxHp: number;
  armor: number;
  cash: number;
  wantedStars: number;
  weapon: WeaponId;
  outfitId: string;
  ownedOutfits: string[];
  mode: 'walk' | 'swim' | 'drive' | 'boat' | 'fly' | 'web' | 'train' | 'rocket';
  speedKmh: number;
  fuel: number;
  altitudeMeters: number;
  spacePhase: 'earth' | 'space' | 'moon';
  vehicleBrand: string | null;
  vehicleFlipped: boolean;
  districtName: string;
  timeOfDayHours: number;
  inPrison: boolean;
  prisonSleepProgress: number | null;
  uzbekFlagPlanted: boolean;
  activeMission: {
    id: string;
    title: string;
    stepTitle: string;
    stepIndex: number;
    totalSteps: number;
    targetX: number;
    targetZ: number;
  } | null;
  nearbyPrompt: {
    key: string;
    label: string;
    zoneType?: InteractZoneType;
    zoneId?: string;
  } | null;
  bannerMessage: string | null;
  playerPos: { x: number; z: number; ry: number };
  minimapEntities: {
    x: number;
    z: number;
    kind: 'police' | 'mission' | 'garage' | 'shop' | 'restaurant' | 'station' | 'friend' | 'plane' | 'boat' | 'hotel' | 'gas' | 'rocket';
  }[];
  roomCode: string | null;
  friendCount: number;
}

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  ferrari: { kind: 'ferrari', brandName: 'Ferrari F8 Vice', category: 'car', maxSpeed: 68, accel: 40, turnSpeed: 2.6, defaultColor: '#e11d48' },
  lamborghini: { kind: 'lamborghini', brandName: 'Lamborghini Aventador', category: 'car', maxSpeed: 72, accel: 44, turnSpeed: 2.5, defaultColor: '#facc15' },
  bugatti: { kind: 'bugatti', brandName: 'Bugatti Chiron', category: 'car', maxSpeed: 78, accel: 48, turnSpeed: 2.4, defaultColor: '#0284c7' },
  porsche: { kind: 'porsche', brandName: 'Porsche 911 GT3', category: 'car', maxSpeed: 64, accel: 38, turnSpeed: 2.8, defaultColor: '#ff4d94' },
  gwagon: { kind: 'gwagon', brandName: 'Mercedes-AMG G63', category: 'car', maxSpeed: 54, accel: 32, turnSpeed: 2.2, defaultColor: '#1e293b' },
  bmw: { kind: 'bmw', brandName: 'BMW M4 Competition', category: 'car', maxSpeed: 62, accel: 36, turnSpeed: 2.7, defaultColor: '#2563eb' },
  chevrolet: { kind: 'chevrolet', brandName: 'Chevrolet Malibu Turbo', category: 'car', maxSpeed: 52, accel: 30, turnSpeed: 2.5, defaultColor: '#f8fafc' },
  cybertruck: { kind: 'cybertruck', brandName: 'Tesla Cybertruck', category: 'car', maxSpeed: 58, accel: 42, turnSpeed: 2.1, defaultColor: '#94a3b8' },
  police: { kind: 'police', brandName: 'Vice PD Interceptor', category: 'car', maxSpeed: 62, accel: 38, turnSpeed: 2.7, defaultColor: '#0f172a' },
  speedboat: { kind: 'speedboat', brandName: 'Vice Cigarette Kater', category: 'boat', maxSpeed: 54, accel: 30, turnSpeed: 2.1, defaultColor: '#06b6d4' },
  yacht: { kind: 'yacht', brandName: 'Azimut Mega-Yaxta', category: 'boat', maxSpeed: 42, accel: 20, turnSpeed: 1.5, defaultColor: '#f8fafc' },
  cruiseship: { kind: 'cruiseship', brandName: 'Oceanic Grand Layner', category: 'boat', maxSpeed: 36, accel: 15, turnSpeed: 1.1, defaultColor: '#f1f5f9' },
  jet: { kind: 'jet', brandName: 'Gulfstream Vice Jet', category: 'plane', maxSpeed: 100, accel: 38, turnSpeed: 1.8, defaultColor: '#f1f5f9' },
  stunt: { kind: 'stunt', brandName: 'RedBull Stunt Aero', category: 'plane', maxSpeed: 82, accel: 42, turnSpeed: 2.4, defaultColor: '#f43f5e' },
  airbus: { kind: 'airbus', brandName: 'Boeing 747 Mega-Samolyot', category: 'plane', maxSpeed: 118, accel: 34, turnSpeed: 1.35, defaultColor: '#f8fafc' },
  rocket: { kind: 'rocket', brandName: 'Apollo Kosmik Raketa', category: 'rocket', maxSpeed: 96, accel: 55, turnSpeed: 1.8, defaultColor: '#f8fafc' },
};

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  pistol: { id: 'pistol', name: 'Pistolet 9mm', damage: 34, fireRateMs: 320, range: 65, pellets: 1, spread: 0.015, color: '#fbbf24' },
  ak47: { id: 'ak47', name: 'Avtomat AK-47', damage: 24, fireRateMs: 110, range: 85, pellets: 1, spread: 0.035, color: '#f97316' },
  shotgun: { id: 'shotgun', name: 'Drobovik SPAS-12', damage: 22, fireRateMs: 650, range: 35, pellets: 6, spread: 0.14, color: '#ef4444' },
  web: { id: 'web', name: "O'rgimchak To'ri", damage: 0, fireRateMs: 250, range: 130, pellets: 1, spread: 0, color: '#e2e8f0' },
};

export const DISTRICT_LABELS: Record<DistrictId, string> = {
  vice: 'Vice Beach (Mayami)',
  paris: 'Parij Kvartali',
  tokyo: 'Tokio Neon Markazi',
  dubai: 'Dubay Marina',
  tashkent: 'Toshkent Markazi',
  london: 'London Siti',
  newyork: 'Nyu-York Manhetten',
  rome: 'Rim (Kolizey)',
  cairo: 'Qohira & Giza',
  istanbul: 'Istanbul (Bosfor)',
  airport: 'Xalqaro Aeroport',
  prison: 'Vice Qamoqxonasi',
  ocean: 'Moviy Okean',
  space: 'Ochiq Koinot',
  moon: 'Oy (Lunar Baza)',
};
