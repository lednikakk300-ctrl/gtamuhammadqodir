import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from './audio';
import {
  CharacterRig,
  VehicleModelParts,
  applyOutfitToRig,
  createCharacterGroup,
  createTrainModel,
  createVehicleModel,
  createWeaponModel,
} from './models';
import { createContactShadowTexture, createNameTagSprite, createUzbekistanFlagTexture } from './textures';
import {
  DISTRICT_LABELS,
  HudSnapshot,
  InteractZone,
  MissionDef,
  OUTFITS,
  PedestrianPersonality,
  RemotePlayerSnapshot,
  VEHICLE_SPECS,
  VehicleKind,
  VehicleTuning,
  WEAPONS,
  WeaponId,
} from './types';
import { WorldData, buildOpenWorld, getDistrictAt } from './worldBuilder';

interface VehicleEntity {
  id: string;
  kind: VehicleKind;
  parts: VehicleModelParts;
  x: number;
  y: number;
  z: number;
  ry: number;
  roll: number;
  pitch: number;
  speed: number;
  vy: number;
  fuel: number;
  tuning: VehicleTuning;
  isAI: boolean;
  isPolice: boolean;
  aiLaneCoord?: number;
  aiDir?: 1 | -1;
  aiAxis?: 'x' | 'z';
  waterBaseAngle?: number;
  officerDeployed?: boolean;
}

interface PedestrianEntity {
  id: string;
  personality: PedestrianPersonality;
  rig: CharacterRig;
  x: number;
  y: number;
  z: number;
  ry: number;
  speed: number;
  hp: number;
  cashCarry: number;
  alive: boolean;
  respawnTimer: number;
  fleeing: boolean;
  walkPhase: number;
  turnTimer: number;
  isPoliceOfficer?: boolean;
}

interface CashDrop {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  amount: number;
  life: number;
}

interface BulletTracer {
  line: THREE.Line;
  life: number;
}

interface TrainEntity {
  style: 'express' | 'bullet' | 'cargo';
  group: THREE.Group;
  angle: number;
  speed: number;
  stopTimer: number;
}

interface RemotePlayerEntity {
  id: string;
  name: string;
  rig: CharacterRig;
  nameSprite: THREE.Sprite;
  carParts: VehicleModelParts | null;
  carKind: string | null;
  targetX: number;
  targetY: number;
  targetZ: number;
  targetRy: number;
  curX: number;
  curY: number;
  curZ: number;
  curRy: number;
  mode: RemotePlayerSnapshot['mode'];
  walkPhase: number;
}

export interface GameEngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onOpenZone: (zone: InteractZone, currentVehicleTuning: VehicleTuning | null, vehicleBrand: string | null) => void;
  onShowBanner: (msg: string) => void;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _skyDay = new THREE.Color(0x52c7f2);
const _skySunset = new THREE.Color(0xf97316);
const _skyNight = new THREE.Color(0x0b071c);
const _skySpace = new THREE.Color(0x02040a);
const _fogColor = new THREE.Color();

export class GameEngine {
  private container: HTMLElement;
  private callbacks: GameEngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private world!: WorldData;
  private isSoftwareGl = false;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  // Lighting
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private timeOfDayHours = 17.5; // Starts at iconic Vice City golden sunset!

  // Player state
  private playerName: string;
  private playerRig!: CharacterRig;
  private playerShadow!: THREE.Mesh;
  private playerPos = new THREE.Vector3(-35, 0.04, 25);
  private playerVel = new THREE.Vector3(0, 0, 0);
  private playerRy = 0;
  private onGround = true;
  private isSwimming = false;
  private hp = 100;
  private maxHp = 100;
  private armor = 40;
  private cash = 2500;
  private wantedStars = 0;
  private wantedDecayTimer = 0;
  private weapon: WeaponId = 'ak47';
  private ownedWeapons = new Set<WeaponId>(['pistol', 'ak47', 'web']);
  private currentOutfitId = 'cj_sa';
  private ownedOutfits = new Set<string>(['cj_sa']);
  private lastFireTime = 0;
  private walkPhase = 0;
  private inPrison = false;
  private prisonKeycard = false;
  private prisonTerminalHacked = false;

  // Vehicle state
  private vehicles: VehicleEntity[] = [];
  private activeVehicle: VehicleEntity | null = null;
  private activeTrain: TrainEntity | null = null;
  private trains: TrainEntity[] = [];

  // Spider-Web Grapple
  private webActive = false;
  private webAnchor = new THREE.Vector3();
  private webLine!: THREE.Line;
  private raycaster = new THREE.Raycaster();

  // World Actors
  private pedestrians: PedestrianEntity[] = [];
  private cashDrops: CashDrop[] = [];
  private tracers: BulletTracer[] = [];

  // Missions
  private activeMission: MissionDef | null = null;
  private missionStepIdx = 0;
  private missionBeacon!: THREE.Group;

  // Camera orbit
  private camYaw = Math.PI;
  private camPitch = 0.28;
  private camCurrentPos = new THREE.Vector3(-35, 6, 36);
  private camLookTarget = new THREE.Vector3(-35, 1.5, 25);
  private isDraggingCamera = false;
  private lastMouseX: number | null = null;
  private lastMouseY: number | null = null;
  private camManualTimer = 0;

  // Traffic lights & space / prison / arrest state
  private trafficTimer = 0;
  private nsLightState: 'green' | 'yellow' | 'red' = 'green';
  private ewLightState: 'green' | 'yellow' | 'red' = 'red';
  private moonLandedNotified = false;
  private rocketPhase: 'ground' | 'ascending' | 'landing' | 'landed' = 'ground';
  private uzbekFlagMesh: THREE.Group | null = null;
  private uzbekFlagCloth: THREE.Mesh | null = null;
  private uzbekFlagBasePositions: Float32Array | null = null;
  private parachuteMesh: THREE.Group | null = null;
  private sleepingInPrison = false;
  private prisonSleepTimer = 0;
  private readonly prisonSleepDuration = 4.5;
  private prisonSleepBedPos = new THREE.Vector3(-7.6, 1.12, -475.8);
  private arrestProgress = 0;

  // Input
  private keys = new Set<string>();
  private rightMouseDown = false;
  private enterDown = false;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private hudSyncTimer = 0;

  // Multiplayer
  private ws: WebSocket | null = null;
  private roomCode: string | null = null;
  private localPlayerId: string | null = null;
  private remotePlayers = new Map<string, RemotePlayerEntity>();
  private netSendTimer = 0;

  // Audio / Pause
  private uiModalOpen = false;

  constructor(
    container: HTMLElement,
    playerName: string,
    ws: WebSocket | null,
    roomCode: string | null,
    localPlayerId: string | null,
    initialPlayers: RemotePlayerSnapshot[],
    callbacks: GameEngineCallbacks
  ) {
    this.container = container;
    this.playerName = playerName || 'O\'yinchi';
    this.ws = ws;
    this.roomCode = roomCode;
    this.localPlayerId = localPlayerId;
    this.callbacks = callbacks;

    this.initRendererAndScene();
    this.spawnWorldVehicles();
    this.spawnTrains();
    this.spawnPedestrians();
    this.initPlayer();
    this.initMissionBeacon();
    this.bindEvents();

    // Register initial multiplayer friends
    initialPlayers.forEach((p) => {
      if (p.id !== this.localPlayerId) {
        this.upsertRemotePlayer(p);
      }
    });
    this.setupWebSocketListeners();

    this.startLoop();
  }

  private detectSoftwareWebGL(): boolean {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  }

  private initRendererAndScene() {
    this.isSoftwareGl = this.detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = _skySunset.clone();
    this.scene.fog = new THREE.FogExp2(0xf97316, 0.0022);

    this.camera = new THREE.PerspectiveCamera(
      65,
      this.container.clientWidth / Math.max(1, this.container.clientHeight),
      0.3,
      2600
    );

    // Mandatory studio environment map for metallic car clearcoat & ocean reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm key sun + cool hemisphere fill
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x3f2e26, 0.72);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffedd5, 1.55);
    this.sunLight.position.set(140, 120, 80);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 420;
    const d = 160;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.world = buildOpenWorld(this.scene, maxAniso);

    // Web-sling line
    const webGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const webMat = new THREE.LineBasicMaterial({ color: 0xf8fafc, linewidth: 2 });
    this.webLine = new THREE.Line(webGeo, webMat);
    this.webLine.visible = false;
    this.scene.add(this.webLine);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private initPlayer() {
    this.playerRig = createCharacterGroup('#f8fafc', 'player', true);
    this.playerRig.group.position.copy(this.playerPos);
    const myTag = createNameTagSprite(this.playerName, '#00e5ff');
    this.playerRig.group.add(myTag);
    this.attachWeaponMeshToPlayer();
    this.scene.add(this.playerRig.group);

    // Soft radial contact shadow
    const shTex = createContactShadowTexture();
    this.playerShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.4),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.45 })
    );
    this.playerShadow.rotation.x = -Math.PI / 2;
    this.playerShadow.position.set(this.playerPos.x, 0.06, this.playerPos.z);
    this.scene.add(this.playerShadow);

    // 3D Parachute Canopy for realistic high-altitude plane exits
    const para = new THREE.Group();
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xff3b9a, side: THREE.DoubleSide, roughness: 0.7 })
    );
    canopy.position.y = 3.2;
    para.add(canopy);
    const cordMat = new THREE.LineBasicMaterial({ color: 0xf8fafc });
    [
      [-1.5, -0.8],
      [1.5, -0.8],
      [-1.5, 0.8],
      [1.5, 0.8],
    ].forEach(([cx, cz]) => {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.35, 0),
        new THREE.Vector3(cx, 3.2, cz),
      ]);
      para.add(new THREE.Line(geo, cordMat));
    });
    para.visible = false;
    this.parachuteMesh = para;
    this.playerRig.group.add(para);
  }

  private attachWeaponMeshToPlayer() {
    if (!this.playerRig?.weaponMount) return;
    while (this.playerRig.weaponMount.children.length > 0) {
      this.playerRig.weaponMount.remove(this.playerRig.weaponMount.children[0]);
    }
    this.playerRig.weaponMount.add(createWeaponModel(this.weapon));
  }

  private initMissionBeacon() {
    this.missionBeacon = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.5, 5.8, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 42, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff3b9a, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    beam.position.y = 21;
    this.missionBeacon.add(ring, beam);
    this.missionBeacon.visible = false;
    this.scene.add(this.missionBeacon);
  }

  private spawnVehicle(
    id: string,
    kind: VehicleKind,
    x: number,
    z: number,
    ry: number,
    isAI = false,
    customColor?: string
  ): VehicleEntity {
    const spec = VEHICLE_SPECS[kind];
    const color = customColor || spec.defaultColor;
    const parts = createVehicleModel(kind, color, false, null);
    const y = spec.category === 'boat' ? -0.2 : 0;
    parts.group.position.set(x, y, z);
    parts.group.rotation.y = ry;
    this.scene.add(parts.group);

    const entity: VehicleEntity = {
      id,
      kind,
      parts,
      x,
      y,
      z,
      ry,
      roll: 0,
      pitch: 0,
      speed: 0,
      vy: 0,
      fuel: 100,
      tuning: {
        color,
        neonColor: null,
        engineLevel: 1,
        hasSpoiler: kind === 'lamborghini' || kind === 'porsche',
        nitroReady: true,
      },
      isAI,
      isPolice: kind === 'police',
    };
    this.vehicles.push(entity);
    return entity;
  }

  private spawnWorldVehicles() {
    // Iconic Brand Supercars & Modern Cars parked across the cities
    this.spawnVehicle('car_ferrari_1', 'ferrari', -28, 28, Math.PI * 0.25);
    this.spawnVehicle('car_lambo_1', 'lamborghini', -42, 18, -Math.PI * 0.4);
    this.spawnVehicle('car_bugatti_1', 'bugatti', 16, 12, 0);
    this.spawnVehicle('car_porsche_1', 'porsche', -150, 150, Math.PI * 0.5);
    this.spawnVehicle('car_gwagon_1', 'gwagon', 160, 40, -Math.PI * 0.5);
    this.spawnVehicle('car_bmw_1', 'bmw', -180, -160, 0);
    this.spawnVehicle('car_chevy_1', 'chevrolet', -15, -30, Math.PI, false, '#94a3b8');
    this.spawnVehicle('car_cyber_1', 'cybertruck', 160, -160, Math.PI * 0.5);
    this.spawnVehicle('car_ferrari_2', 'ferrari', -310, 20, Math.PI, false, '#00e5ff');
    this.spawnVehicle('car_lambo_2', 'lamborghini', 310, -290, 0, false, '#ff3b9a');
    this.spawnVehicle('car_police_parked', 'police', -4, -405, 0);

    // Giant Cruise Liner, Mega-Yacht & Speedboats moored at Western Ocean Harbor Pier (-536, 80)
    this.spawnVehicle('ship_cruise_1', 'cruiseship', -572, 80, 0);
    this.spawnVehicle('boat_yacht_1', 'yacht', -548, 118, Math.PI * 0.75);
    this.spawnVehicle('boat_speed_1', 'speedboat', -546, 52, Math.PI);
    this.spawnVehicle('boat_speed_2', 'speedboat', -558, 60, -Math.PI * 0.5);

    // AI Giant Cruise Ships & Yachts cruising around the vast Ocean
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const rad = 640 + (i % 2) * 70;
      const b = this.spawnVehicle(
        `ai_boat_${i}`,
        i % 2 === 0 ? 'cruiseship' : 'yacht',
        Math.cos(ang) * rad,
        Math.sin(ang) * rad,
        ang + Math.PI / 2,
        true
      );
      b.waterBaseAngle = ang;
    }

    // Planes at Vice International Airport (x: 390, z: 220..360)
    this.spawnVehicle('plane_jet_1', 'jet', 390, 235, 0);
    this.spawnVehicle('plane_stunt_1', 'stunt', 355, 290, 0);
    this.spawnVehicle('plane_airbus_1', 'airbus', 390, 330, 0);

    // Space Rocket at Kosmodrom Launchpad (x: 455, z: 75)
    this.spawnVehicle('rocket_apollo_1', 'rocket', 455, 75, 0);

    // AI City Traffic Cars moving along the expanded road grid
    const trafficKinds: VehicleKind[] = ['chevrolet', 'bmw', 'porsche', 'gwagon', 'cybertruck', 'ferrari', 'lamborghini'];
    const lanes = this.world.roadCoords;
    for (let i = 0; i < 24; i++) {
      const isX = i % 2 === 0;
      const lane = lanes[i % lanes.length];
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const offset = -440 + ((i * 73) % 880);
      const x = isX ? offset : lane + (dir === 1 ? 4.2 : -4.2);
      const z = isX ? lane + (dir === 1 ? -4.2 : 4.2) : offset;
      const ry = isX ? (dir === 1 ? Math.PI / 2 : -Math.PI / 2) : dir === 1 ? 0 : Math.PI;

      const v = this.spawnVehicle(`ai_car_${i}`, trafficKinds[i % trafficKinds.length], x, z, ry, true);
      v.aiAxis = isX ? 'x' : 'z';
      v.aiLaneCoord = lane;
      v.aiDir = dir;
      v.speed = 15 + (i % 4) * 3;
    }
  }

  private spawnTrains() {
    const styles: ('express' | 'bullet' | 'cargo')[] = ['express', 'bullet', 'cargo'];
    styles.forEach((style, idx) => {
      const grp = createTrainModel(style);
      const ang = (idx / styles.length) * Math.PI * 2;
      this.scene.add(grp);
      this.trains.push({
        style,
        group: grp,
        angle: ang,
        speed: style === 'bullet' ? 0.08 : style === 'express' ? 0.055 : 0.04,
        stopTimer: 0,
      });
    });
  }

  private spawnPedestrians() {
    const personalities: PedestrianPersonality[] = ['citizen', 'rich', 'tourist', 'gangster'];
    const shirts = ['#ec4899', '#06b6d4', '#facc15', '#a855f7', '#10b981', '#f97316'];

    for (let i = 0; i < 60; i++) {
      const p = personalities[i % personalities.length];
      const rig = createCharacterGroup(shirts[i % shirts.length], p);
      const road = this.world.roadCoords[i % this.world.roadCoords.length];
      const onX = i % 2 === 0;
      const along = -440 + ((i * 61) % 880);
      const x = onX ? along : road + (i % 3 === 0 ? 11.5 : -11.5);
      const z = onX ? road + (i % 3 === 0 ? 11.5 : -11.5) : along;

      rig.group.position.set(x, 0.04, z);
      this.scene.add(rig.group);

      this.pedestrians.push({
        id: `ped_${i}`,
        personality: p,
        rig,
        x,
        y: 0.04,
        z,
        ry: Math.random() * Math.PI * 2,
        speed: p === 'rich' ? 2.1 : p === 'tourist' ? 1.8 : p === 'gangster' ? 2.8 : 2.3,
        hp: p === 'gangster' ? 90 : 50,
        cashCarry: p === 'rich' ? 450 : p === 'gangster' ? 250 : p === 'tourist' ? 180 : 95,
        alive: true,
        respawnTimer: 0,
        fleeing: false,
        walkPhase: Math.random() * Math.PI * 2,
        turnTimer: 2 + Math.random() * 4,
      });
    }
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    const dom = this.renderer.domElement;
    dom.addEventListener('mousedown', this.onMouseDown);
    dom.addEventListener('mouseleave', this.onMouseLeave);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    dom.addEventListener('contextmenu', this.onContextMenu);
  }

  private onMouseLeave = () => {
    this.lastMouseX = null;
    this.lastMouseY = null;
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onResize = () => {
    if (!this.renderer || !this.camera) return;
    const w = this.container.clientWidth;
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.uiModalOpen) return;
    const code = e.code;
    this.keys.add(code);

    if (code === 'Space') {
      if (!this.activeVehicle && !this.activeTrain) {
        if (this.webActive) {
          // Release web swing with boost!
          this.releaseWeb(true);
        } else if (this.isSwimming) {
          this.playerVel.y = 4.5;
        } else if (this.onGround) {
          this.playerVel.y = 9.6;
          this.onGround = false;
          soundEngine.playJump();
        }
      }
    } else if (code === 'KeyE') {
      this.toggleVehicleEntry();
    } else if (code === 'KeyX') {
      this.flipActiveVehicleUpright();
    } else if (code === 'KeyF') {
      this.triggerNearbyInteract();
    } else if (code === 'KeyN') {
      this.refillFuel();
    } else if (code === 'KeyM') {
      this.plantUzbekFlagOnMoon();
    } else if (code === 'KeyY') {
      this.trySleepInPrisonBed();
    } else if (code === 'KeyG') {
      this.returnToEarth();
    } else if (code === 'KeyQ') {
      if (!this.activeVehicle && !this.activeTrain) {
        this.fireSpiderWeb();
      }
    } else if (code === 'Digit1') {
      this.selectWeapon('pistol');
    } else if (code === 'Digit2') {
      this.selectWeapon('ak47');
    } else if (code === 'Digit3') {
      this.selectWeapon('shotgun');
    } else if (code === 'Digit4') {
      this.selectWeapon('web');
    } else if (code === 'Enter' || code === 'NumpadEnter') {
      e.preventDefault();
      this.enterDown = true;
      if (this.weapon === 'web') {
        this.fireSpiderWeb();
      } else {
        this.fireWeapon();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
    if (e.code === 'KeyQ' && this.webActive) {
      this.releaseWeb(false);
    } else if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      this.enterDown = false;
      if (this.weapon === 'web' && this.webActive) {
        this.releaseWeb(false);
      }
    }
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.uiModalOpen) return;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    if (e.button === 2) {
      // Right-click = Shoot weapon
      this.rightMouseDown = true;
      if (this.weapon === 'web') {
        this.fireSpiderWeb();
      } else {
        this.fireWeapon();
      }
    } else if (e.button === 0) {
      if (this.weapon === 'web') {
        this.fireSpiderWeb();
      } else {
        this.isDraggingCamera = true;
      }
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 2) {
      this.rightMouseDown = false;
      if (this.weapon === 'web' && this.webActive) {
        this.releaseWeb(false);
      }
    } else if (e.button === 0) {
      this.isDraggingCamera = false;
      if (this.weapon === 'web' && this.webActive) {
        this.releaseWeb(false);
      }
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.uiModalOpen) return;

    // Seamless laptop trackpad & mouse look (no click required!)
    let dx = 0;
    let dy = 0;
    if (document.pointerLockElement === this.renderer.domElement) {
      dx = e.movementX;
      dy = e.movementY;
    } else {
      if (this.lastMouseX !== null && this.lastMouseY !== null) {
        dx = THREE.MathUtils.clamp(e.clientX - this.lastMouseX, -60, 60);
        dy = THREE.MathUtils.clamp(e.clientY - this.lastMouseY, -60, 60);
      }
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    }

    if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
      const sens = this.isDraggingCamera ? 0.0052 : 0.0058;
      this.camYaw -= dx * sens;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0038, 0.04, 1.05);
      this.camManualTimer = 2.4;
    }
  };

  // --- PUBLIC ACTIONS FOR UI MODALS ---
  public setModalOpen(open: boolean) {
    this.uiModalOpen = open;
    if (open) {
      this.keys.clear();
      this.rightMouseDown = false;
      this.enterDown = false;
      this.isDraggingCamera = false;
      this.lastMouseX = null;
      this.lastMouseY = null;
    }
  }

  public advanceTimeOfDay() {
    this.timeOfDayHours = (this.timeOfDayHours + 5) % 24;
    const h = Math.floor(this.timeOfDayHours);
    this.showBanner(`Vaqt o'zgartirildi: ${String(h).padStart(2, '0')}:00`);
  }

  public startMission(missionId: string) {
    const def = this.world.missions.find((m) => m.id === missionId);
    if (!def) return;
    this.activeMission = def;
    this.missionStepIdx = 0;
    this.updateMissionBeacon();
    this.showBanner(`Missiya boshlandi: ${def.title}`);

    if (missionId === 'prison_escape' && !this.inPrison) {
      this.sendToPrison(false);
    }
  }

  public selectWeapon(w: WeaponId) {
    if (!this.ownedWeapons.has(w)) {
      this.showBanner("Bu qurolni Qurol Do'konidan sotib oling!");
      return;
    }
    this.weapon = w;
    this.attachWeaponMeshToPlayer();
  }

  public buyOrEquipOutfit(outfitId: string): boolean {
    const def = OUTFITS.find((o) => o.id === outfitId);
    if (!def) return false;
    if (this.ownedOutfits.has(outfitId)) {
      this.currentOutfitId = outfitId;
      applyOutfitToRig(
        this.playerRig,
        def.shirtColor,
        def.pantsColor,
        def.shoeColor,
        Boolean(def.sleeveless),
        Boolean(def.hasHat)
      );
      this.showBanner(`Kiyim kiyildi: ${def.name}`);
      return true;
    }
    if (this.cash < def.price) {
      this.showBanner("Mablag' yetarli emas!");
      return false;
    }
    this.cash -= def.price;
    this.ownedOutfits.add(outfitId);
    this.currentOutfitId = outfitId;
    applyOutfitToRig(
      this.playerRig,
      def.shirtColor,
      def.pantsColor,
      def.shoeColor,
      Boolean(def.sleeveless),
      Boolean(def.hasHat)
    );
    soundEngine.playCashPickup();
    this.showBanner(`Yangi kiyim sotib olindi: ${def.name}`);
    return true;
  }

  public buyShopItem(itemId: string, price: number): boolean {
    if (this.cash < price) {
      this.showBanner('Mablag\' yetarli emas!');
      return false;
    }
    this.cash -= price;
    if (itemId === 'ak47') {
      this.ownedWeapons.add('ak47');
      this.selectWeapon('ak47');
      this.showBanner('AK-47 Avtomat sotib olindi!');
    } else if (itemId === 'shotgun') {
      this.ownedWeapons.add('shotgun');
      this.selectWeapon('shotgun');
      this.showBanner('SPAS-12 Drobovik sotib olindi!');
    } else if (itemId === 'armor') {
      this.armor = 100;
      this.showBanner('Zirh (100%) to\'ldirildi!');
    } else if (itemId === 'food') {
      this.hp = this.maxHp;
      this.showBanner('Mazali taom — Jon to\'liq tiklandi!');
    }
    soundEngine.playCashPickup();
    return true;
  }

  public applyVehicleTuning(tuning: Partial<VehicleTuning>, cost: number): boolean {
    if (!this.activeVehicle) {
      this.showBanner('Avval mashinaga chiqing!');
      return false;
    }
    if (this.cash < cost) {
      this.showBanner('Mablag\' yetarli emas!');
      return false;
    }
    this.cash -= cost;
    const v = this.activeVehicle;
    v.tuning = { ...v.tuning, ...tuning };

    if (tuning.color) {
      v.parts.bodyMaterial.color.set(tuning.color);
    }
    if (tuning.neonColor !== undefined && v.parts.neonMesh) {
      const mat = v.parts.neonMesh.material as THREE.MeshBasicMaterial;
      if (tuning.neonColor) {
        mat.color.set(tuning.neonColor);
        mat.opacity = 0.85;
        v.parts.neonMesh.visible = true;
      } else {
        v.parts.neonMesh.visible = false;
      }
    }
    if (tuning.hasSpoiler !== undefined && v.parts.spoilerMesh) {
      v.parts.spoilerMesh.visible = tuning.hasSpoiler;
    }
    soundEngine.playMissionSuccess();
    this.showBanner('Tyuning muvaffaqiyatli o\'rnatildi!');
    return true;
  }

  public spawnCustomBrandCar(kind: VehicleKind) {
    if (this.activeVehicle) {
      this.exitVehicle();
    }
    const isBoat = VEHICLE_SPECS[kind].category === 'boat';
    const isRocket = VEHICLE_SPECS[kind].category === 'rocket';
    const px = isRocket
      ? 455
      : isBoat && !this.isWaterAt(this.playerPos.x, this.playerPos.z)
      ? -570
      : this.playerPos.x + Math.sin(this.playerRy) * 6;
    const pz = isRocket
      ? 75
      : isBoat && !this.isWaterAt(this.playerPos.x, this.playerPos.z)
      ? 80
      : this.playerPos.z + Math.cos(this.playerRy) * 6;
    const v = this.spawnVehicle(`vip_${Date.now()}`, kind, px, pz, this.playerRy);
    this.enterVehicle(v);
    this.showBanner(`${VEHICLE_SPECS[kind].brandName} chaqirildi!`);
  }

  public refillFuel() {
    let targetV = this.activeVehicle;
    if (!targetV) {
      // Find nearest non-AI vehicle within 12m
      let bestDist = 12;
      for (const v of this.vehicles) {
        if (v.isAI) continue;
        const d = Math.hypot(v.x - this.playerPos.x, v.z - this.playerPos.z);
        if (d < bestDist) {
          bestDist = d;
          targetV = v;
        }
      }
    }
    if (!targetV) {
      this.showBanner("Yoqilg'i quyish uchun mashina yonida bo'ling!");
      return;
    }
    const zone = this.findNearbyInteractZone();
    const atStation = zone?.type === 'gas_station';
    const cost = atStation ? 35 : 95;
    if (this.cash >= cost) {
      this.cash -= cost;
    }
    targetV.fuel = 100;
    soundEngine.playCashPickup();
    this.showBanner(
      atStation
        ? `AYoQSH: Benzin 100% to'ldirildi! (-$${cost})`
        : `Ko'chma benzin quyildi: 100%!`
    );
  }

  public returnToEarth() {
    this.moonLandedNotified = false;
    this.rocketPhase = 'ground';
    if (this.activeVehicle) {
      const v = this.activeVehicle;
      v.x = v.kind === 'rocket' ? 455 : -35;
      v.y = 0.05;
      v.z = v.kind === 'rocket' ? 75 : 25;
      v.vy = 0;
      v.speed = 0;
      v.pitch = 0;
      v.roll = 0;
      v.parts.group.position.set(v.x, v.y, v.z);
      v.parts.group.rotation.set(0, v.ry, 0);
      if (v.parts.rocketFlame) v.parts.rocketFlame.visible = false;
      this.playerPos.set(v.x, v.y, v.z);
    } else {
      this.playerPos.set(455, 0.05, 92);
      this.playerVel.set(0, 0, 0);
      this.onGround = true;
    }
    this.world.earthSurfaceGroup.visible = true;
    this.world.spaceGroup.visible = false;
    soundEngine.playMissionSuccess();
    this.showBanner("Yerga muvaffaqiyatli qaytdingiz! [G]");
  }

  public plantUzbekFlagOnMoon() {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const py = this.activeVehicle ? this.activeVehicle.y : this.playerPos.y;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const moonSurf = py > 440 ? this.getMoonSurfaceY(px, pz) : null;
    if (moonSurf === null) {
      this.showBanner("O'zbekiston bayrog'ini o'rnatish uchun avval Oyga chiqing!");
      return;
    }

    const offsetDist = this.activeVehicle ? 5.6 : 2.1;
    const dirRy = this.activeVehicle ? this.activeVehicle.ry + Math.PI * 0.5 : this.playerRy;
    const wx = px + Math.sin(dirRy) * offsetDist;
    const wz = pz + Math.cos(dirRy) * offsetDist;

    let lx = wx - this.world.moonCenter.x;
    let lz = wz - this.world.moonCenter.z;
    const maxHoriz = this.world.moonRadius * 0.88;
    const dHoriz = Math.hypot(lx, lz);
    if (dHoriz > maxHoriz) {
      lx = (lx / dHoriz) * maxHoriz;
      lz = (lz / dHoriz) * maxHoriz;
    }
    const ly = Math.sqrt(Math.max(0, this.world.moonRadius * this.world.moonRadius - lx * lx - lz * lz));

    if (this.uzbekFlagMesh) {
      this.world.moonGroup.remove(this.uzbekFlagMesh);
    }

    const flagGrp = new THREE.Group();
    flagGrp.position.set(lx, ly, lz);

    // Align flagpole perpendicular to spherical Moon terrain normal
    const normal = new THREE.Vector3(lx, ly, lz).normalize();
    flagGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.22 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.18 });

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.58, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
    );
    collar.position.y = 0.08;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 5.4, 12), metalMat);
    pole.position.y = 2.7;

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), goldMat);
    finial.position.y = 5.48;

    const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.0, 8), metalMat);
    crossArm.rotation.z = Math.PI / 2;
    crossArm.position.set(1.5, 5.28, 0);

    const flagGeo = new THREE.PlaneGeometry(2.9, 1.5, 14, 6);
    const flagTex = createUzbekistanFlagTexture();
    const flagMat = new THREE.MeshStandardMaterial({
      map: flagTex,
      emissiveMap: flagTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.28,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const cloth = new THREE.Mesh(flagGeo, flagMat);
    cloth.position.set(1.5, 4.5, 0);

    this.uzbekFlagBasePositions = new Float32Array((flagGeo.attributes.position as THREE.BufferAttribute).array);
    this.uzbekFlagCloth = cloth;
    flagGrp.add(collar, pole, finial, crossArm, cloth);
    this.world.moonGroup.add(flagGrp);
    this.uzbekFlagMesh = flagGrp;

    if (!this.activeVehicle) {
      this.playerRy = Math.atan2(wx - this.playerPos.x, wz - this.playerPos.z);
    }
    soundEngine.playMissionSuccess();
    this.showBanner("O'zbekiston bayrog'i Oyga muvaffaqiyatli o'rnatildi!");
  }

  public trySleepInPrisonBed() {
    if (this.activeVehicle || this.activeTrain || this.sleepingInPrison) return;

    const px = this.playerPos.x;
    const pz = this.playerPos.z;
    const inCellBlock = Math.abs(px) < 22 && pz < -466 && pz > -484;
    const zone = this.findNearbyInteractZone();

    if (!inCellBlock && zone?.type !== 'prison_bed') {
      if (this.inPrison) {
        this.showBanner("Qamoq xonasidagi devan yoniga kiring va [Y] bosing!");
      }
      return;
    }

    // Snap onto the nearest of the 4 cell sofas (-15, -5, 5, 15)
    const cells = [-15, -5, 5, 15];
    let nearestCell = -5;
    let bestD = Infinity;
    for (const cx of cells) {
      const d = Math.abs(px - cx);
      if (d < bestD) {
        bestD = d;
        nearestCell = cx;
      }
    }

    this.sleepingInPrison = true;
    this.prisonSleepTimer = 0;
    this.prisonSleepBedPos.set(nearestCell - 2.6, 1.12, -475.8);
    this.playerPos.copy(this.prisonSleepBedPos);
    this.playerVel.set(0, 0, 0);
    this.showBanner("Qamoq devaniga yotdingiz — 1 kun o'tib ozodlikka chiqasiz...");
  }

  private showBanner(msg: string) {
    this.bannerText = msg;
    this.bannerTimer = 3.6;
    this.callbacks.onShowBanner(msg);
  }

  // --- VEHICLE / TRAIN ENTRY & FLIP RECOVERY ---
  private flipActiveVehicleUpright() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    v.roll = 0;
    v.pitch = 0;
    v.y = Math.max(v.y, 0.6);
    v.vy = 2.5;
    v.parts.group.rotation.z = 0;
    v.parts.group.rotation.x = 0;
    this.showBanner('Mashina tiklandi!');
  }

  private toggleVehicleEntry() {
    if (this.activeTrain) {
      this.activeTrain = null;
      this.playerRig.group.visible = true;
      this.playerPos.y = 0;
      this.showBanner('Poyezddan tushdingiz');
      return;
    }

    if (this.activeVehicle) {
      this.exitVehicle();
      return;
    }

    // Check nearby train first
    for (const t of this.trains) {
      const dist = Math.hypot(t.group.position.x - this.playerPos.x, t.group.position.z - this.playerPos.z);
      if (dist < 18) {
        this.activeTrain = t;
        this.playerRig.group.visible = false;
        this.showBanner('Poyezd boshqaruvidasiz — W tezlashtirish · S tormoz · E tushish');
        return;
      }
    }

    // Find closest vehicle (larger radius for massive ships, planes & rocket)
    let best: VehicleEntity | null = null;
    let bestDist = Infinity;
    for (const v of this.vehicles) {
      const maxReach =
        v.kind === 'cruiseship' || v.kind === 'airbus'
          ? 28
          : v.kind === 'rocket'
          ? 22
          : v.kind === 'yacht' || v.kind === 'jet' || v.kind === 'stunt'
          ? 16
          : 9.5;
      const d = Math.hypot(v.x - this.playerPos.x, v.z - this.playerPos.z);
      if (d < maxReach && d < bestDist) {
        bestDist = d;
        best = v;
      }
    }

    if (best) {
      this.enterVehicle(best);
    }
  }

  private enterVehicle(v: VehicleEntity) {
    v.isAI = false;
    this.activeVehicle = v;
    this.isSwimming = false;
    this.webActive = false;
    this.webLine.visible = false;
    this.playerRig.group.visible = false;
    this.playerShadow.visible = false;

    if (v.isPolice) {
      this.addWantedStars(1);
    }
    this.showBanner(
      v.kind === 'rocket'
        ? "Raketa boshqaruvi: [Space] uchish · [WASD] yo'nalish · [G] Yerga qaytish"
        : `${VEHICLE_SPECS[v.kind].brandName} boshqarilmoqda`
    );
  }

  private exitVehicle() {
    if (!this.activeVehicle) return;
    const v = this.activeVehicle;
    const isPlane = VEHICLE_SPECS[v.kind].category === 'plane';
    this.activeVehicle = null;
    if (v.parts.rocketFlame) v.parts.rocketFlame.visible = false;
    const sideOffset = v.kind === 'cruiseship' ? 6.5 : v.kind === 'rocket' ? 5.2 : v.kind === 'yacht' ? 4.2 : 2.6;
    const sideX = Math.cos(v.ry) * sideOffset;
    const sideZ = -Math.sin(v.ry) * sideOffset;
    const nx = v.x + sideX;
    const nz = v.z + sideZ;
    const moonY = this.getMoonSurfaceY(nx, nz);
    const onMoon = v.y > 460 && moonY !== null;
    const onLand = onMoon || !this.isWaterAt(nx, nz);

    if (isPlane && v.y > 3.5) {
      v.vy = Math.min(v.vy, -4.5);
      this.playerVel.set(Math.sin(v.ry) * 4, -2, Math.cos(v.ry) * 4);
      this.onGround = false;
      this.showBanner("Samolyotdan parashyutda sakradingiz — samolyot pastga qo'nmoqda!");
    } else {
      this.playerVel.set(0, 0, 0);
    }

    this.playerPos.set(nx, onMoon ? moonY! + 0.05 : onLand ? Math.max(0.04, v.y) : Math.max(-0.35, v.y), nz);
    this.playerRig.group.visible = true;
    this.playerShadow.visible = onLand && !onMoon;
  }

  private triggerNearbyInteract() {
    const zone = this.findNearbyInteractZone();
    if (!zone) return;

    if (zone.type === 'prison_vent') {
      this.prisonKeycard = true;
      this.showBanner('Yashirin kalit topildi! Endi terminalga boring!');
      if (this.activeMission?.id === 'prison_escape' && this.missionStepIdx === 0) {
        this.advanceMissionStep();
      }
      return;
    }

    if (zone.type === 'prison_terminal') {
      if (!this.prisonKeycard) {
        this.showBanner('Avval ventilyatsiyadan kalitni toping!');
        return;
      }
      this.prisonTerminalHacked = true;
      this.showBanner('Xavfsizlik tizimi o\'chirildi! Darvozadan qoching!');
      if (this.activeMission?.id === 'prison_escape' && this.missionStepIdx === 1) {
        this.advanceMissionStep();
      }
      return;
    }

    if (zone.type === 'station') {
      // Board nearest train at station
      const t = this.trains[0];
      if (t) {
        this.activeTrain = t;
        this.playerRig.group.visible = false;
        this.showBanner(`${zone.title}: Poyezdni W/S bilan boshqaring, [E] bilan tushing!`);
      }
      return;
    }

    if (zone.type === 'hotel_sofa') {
      this.hp = this.maxHp;
      this.armor = Math.max(this.armor, 50);
      soundEngine.playCashPickup();
      this.showBanner(`${zone.title}: Mehmonxona devanida dam oldingiz — Jon 100% tiklandi!`);
      return;
    }

    if (zone.type === 'gas_station') {
      this.refillFuel();
      return;
    }

    if (zone.type === 'prison_bed') {
      this.trySleepInPrisonBed();
      return;
    }

    this.callbacks.onOpenZone(
      zone,
      this.activeVehicle ? this.activeVehicle.tuning : null,
      this.activeVehicle ? VEHICLE_SPECS[this.activeVehicle.kind].brandName : null
    );
  }

  private findNearbyInteractZone(): InteractZone | null {
    for (const z of this.world.interactZones) {
      const dist = Math.hypot(z.x - this.playerPos.x, z.z - this.playerPos.z);
      if (dist <= z.radius) return z;
    }
    return null;
  }

  // --- WEAPONS & SPIDER-WEB SLINGING ---
  private fireWeapon() {
    if (this.activeVehicle || this.activeTrain) return;
    const now = performance.now();
    const spec = WEAPONS[this.weapon];
    if (now - this.lastFireTime < spec.fireRateMs) return;
    this.lastFireTime = now;

    if (this.weapon === 'web') {
      this.fireSpiderWeb();
      return;
    }

    soundEngine.playGunshot(this.weapon);

    // Aim direction follows camera yaw
    const aimYaw = this.camYaw + Math.PI;
    this.playerRy = aimYaw;

    _rayOrigin.set(this.playerPos.x, this.playerPos.y + 1.45, this.playerPos.z);

    for (let p = 0; p < spec.pellets; p++) {
      const spreadX = (Math.random() - 0.5) * spec.spread;
      const spreadY = (Math.random() - 0.5) * spec.spread;
      _rayDir.set(Math.sin(aimYaw + spreadX), -0.04 + spreadY, Math.cos(aimYaw + spreadX)).normalize();

      const endPoint = _vec3A.copy(_rayOrigin).addScaledVector(_rayDir, spec.range);

      // Check pedestrian hits
      let hitPed: PedestrianEntity | null = null;
      let bestT = spec.range;
      for (const ped of this.pedestrians) {
        if (!ped.alive) continue;
        _vec3B.set(ped.x, ped.y + 1.1, ped.z).sub(_rayOrigin);
        const proj = _vec3B.dot(_rayDir);
        if (proj < 0 || proj > bestT) continue;
        const perpSq = _vec3B.lengthSq() - proj * proj;
        if (perpSq < 0.85) {
          bestT = proj;
          hitPed = ped;
        }
      }

      if (hitPed) {
        endPoint.copy(_rayOrigin).addScaledVector(_rayDir, bestT);
        this.damagePedestrian(hitPed, spec.damage);
      }

      this.spawnTracer(_rayOrigin, endPoint, spec.color);
      this.sendNetShot(_rayOrigin, endPoint, this.weapon);
    }

    // Panic nearby pedestrians
    for (const ped of this.pedestrians) {
      if (ped.alive && Math.hypot(ped.x - this.playerPos.x, ped.z - this.playerPos.z) < 28) {
        ped.fleeing = true;
      }
    }
  }

  private spawnTracer(from: THREE.Vector3, to: THREE.Vector3, colorHex: string) {
    const geo = new THREE.BufferGeometry().setFromPoints([from.clone(), to.clone()]);
    const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    this.scene.add(line);
    this.tracers.push({ line, life: 0.1 });
  }

  private fireSpiderWeb() {
    if (this.activeVehicle || this.activeTrain) return;
    const aimYaw = this.camYaw + Math.PI;
    _rayOrigin.set(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z);
    _rayDir.set(Math.sin(aimYaw), 0.32, Math.cos(aimYaw)).normalize();

    this.raycaster.set(_rayOrigin, _rayDir);
    this.raycaster.far = 135;
    const hits = this.raycaster.intersectObjects(this.world.webAnchorMeshes, false);

    if (hits.length > 0) {
      this.webAnchor.copy(hits[0].point);
      this.webActive = true;
      this.onGround = false;
      soundEngine.playWebThwip();
    } else {
      // Fallback high sky web point along direction if near tall towers
      this.webAnchor.set(
        this.playerPos.x + _rayDir.x * 45,
        Math.max(22, this.playerPos.y + 24),
        this.playerPos.z + _rayDir.z * 45
      );
      this.webActive = true;
      this.onGround = false;
      soundEngine.playWebThwip();
    }
  }

  private releaseWeb(boost: boolean) {
    this.webActive = false;
    this.webLine.visible = false;
    if (boost) {
      this.playerVel.y = Math.max(this.playerVel.y, 11.5);
    }
  }

  private damagePedestrian(ped: PedestrianEntity, dmg: number) {
    ped.hp -= dmg;
    ped.fleeing = true;
    if (ped.hp <= 0 && ped.alive) {
      ped.alive = false;
      ped.rig.group.visible = false;
      ped.respawnTimer = 18;
      this.spawnCashDrop(ped.x, ped.z, ped.cashCarry);
      this.addWantedStars(ped.isPoliceOfficer ? 2 : 1);
    }
  }

  private spawnCashDrop(x: number, z: number, amount: number) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.3, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 0.7, roughness: 0.3 })
    );
    mesh.position.set(x, 0.35, z);
    this.scene.add(mesh);
    this.cashDrops.push({ mesh, x, z, amount, life: 35 });
  }

  private addWantedStars(delta: number) {
    const prev = this.wantedStars;
    this.wantedStars = Math.min(5, this.wantedStars + delta);
    this.wantedDecayTimer = 22;
    this.spawnPoliceWave();
    if (this.wantedStars > prev) {
      this.showBanner(`Qotillik! Militsiya yetib kelmoqda (${'★'.repeat(this.wantedStars)})`);
    }
  }

  private spawnPoliceOfficerNear(x: number, z: number) {
    const rig = createCharacterGroup('#1d4ed8', 'police');
    rig.group.position.set(x, 0.04, z);
    this.scene.add(rig.group);
    this.pedestrians.push({
      id: `cop_ped_${Date.now()}_${Math.random()}`,
      personality: 'citizen',
      rig,
      x,
      y: 0.04,
      z,
      ry: Math.atan2(this.playerPos.x - x, this.playerPos.z - z),
      speed: 5.4,
      hp: 110,
      cashCarry: 200,
      alive: true,
      respawnTimer: 25,
      fleeing: false,
      walkPhase: 0,
      turnTimer: 1,
      isPoliceOfficer: true,
    });
  }

  private spawnPoliceWave() {
    const activePoliceCars = this.vehicles.filter((v) => v.isPolice && v.isAI).length;
    const neededCars = Math.min(4, Math.max(1, this.wantedStars));
    for (let i = activePoliceCars; i < neededCars; i++) {
      const ang = (i * Math.PI * 0.6) + Math.random() * 0.8;
      const sx = THREE.MathUtils.clamp(this.playerPos.x + Math.cos(ang) * 34, -490, 490);
      const sz = THREE.MathUtils.clamp(this.playerPos.z + Math.sin(ang) * 34, -490, 490);
      this.spawnVehicle(`cop_car_${Date.now()}_${i}`, 'police', sx, sz, ang + Math.PI, true);
    }

    // Spawn chasing 3D police officers on foot nearby so arrest feels immediate & realistic
    const activeCops = this.pedestrians.filter((p) => p.isPoliceOfficer && p.alive).length;
    const neededCops = Math.min(5, Math.max(2, this.wantedStars * 2));
    for (let i = activeCops; i < neededCops; i++) {
      const ang = Math.random() * Math.PI * 2;
      const cx = THREE.MathUtils.clamp(this.playerPos.x + Math.cos(ang) * 24, -495, 495);
      const cz = THREE.MathUtils.clamp(this.playerPos.z + Math.sin(ang) * 24, -495, 495);
      this.spawnPoliceOfficerNear(cx, cz);
    }
  }

  private sendToPrison(busted: boolean) {
    if (this.activeVehicle) this.exitVehicle();
    this.activeTrain = null;
    this.sleepingInPrison = false;
    this.prisonSleepTimer = 0;
    this.arrestProgress = 0;
    this.inPrison = true;
    this.prisonKeycard = false;
    this.prisonTerminalHacked = false;
    this.hp = this.maxHp;
    this.wantedStars = 0;

    // Place player right inside 3D Prison Cell #2 next to the bunk sofa/bed!
    this.playerPos.set(-5, 0.04, -473);
    this.playerVel.set(0, 0, 0);
    this.playerRy = 0;
    this.playerRig.group.rotation.set(0, 0, 0);

    // Clear pursuing cop cars and spawned chase officers
    this.vehicles = this.vehicles.filter((v) => {
      if (v.isPolice && v.isAI) {
        this.scene.remove(v.parts.group);
        return false;
      }
      return true;
    });
    this.pedestrians = this.pedestrians.filter((p) => {
      if (p.isPoliceOfficer) {
        this.scene.remove(p.rig.group);
        return false;
      }
      return true;
    });

    if (busted) {
      this.cash = Math.max(0, this.cash - 350);
      this.showBanner("MILITSIYA QAMOQQA TIQDI! [Y] Devanga yotib 1 kunda chiqing yoki qoching!");
      this.activeMission = this.world.missions.find((m) => m.id === 'prison_escape') || null;
      this.missionStepIdx = 0;
      this.updateMissionBeacon();
    }
  }

  private updateMissionBeacon() {
    if (!this.activeMission) {
      this.missionBeacon.visible = false;
      return;
    }
    const step = this.activeMission.steps[this.missionStepIdx];
    if (!step) {
      this.missionBeacon.visible = false;
      return;
    }
    this.missionBeacon.position.set(step.targetX, step.targetY, step.targetZ);
    this.missionBeacon.visible = true;
  }

  private advanceMissionStep() {
    if (!this.activeMission) return;
    this.missionStepIdx++;
    if (this.missionStepIdx >= this.activeMission.steps.length) {
      const reward = this.activeMission.reward;
      this.cash += reward;
      soundEngine.playMissionSuccess();
      this.showBanner(`MISSIYA BAJARILDI! +$${reward.toLocaleString()}`);
      if (this.activeMission.id === 'prison_escape') {
        this.inPrison = false;
        this.wantedStars = 0;
      }
      this.activeMission = null;
      this.missionBeacon.visible = false;
    } else {
      soundEngine.playCashPickup();
      this.updateMissionBeacon();
      this.showBanner(`Keyingi bosqich: ${this.activeMission.steps[this.missionStepIdx].title}`);
    }
  }

  // --- MULTIPLAYER SYNC ---
  private setupWebSocketListeners() {
    if (!this.ws) return;
    this.ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'player_joined' || msg.type === 'player_moved') {
          const p: RemotePlayerSnapshot = msg.player;
          if (p && p.id !== this.localPlayerId) {
            this.upsertRemotePlayer(p);
          }
        } else if (msg.type === 'player_left') {
          const rem = this.remotePlayers.get(msg.playerId);
          if (rem) {
            this.scene.remove(rem.rig.group);
            if (rem.carParts) this.scene.remove(rem.carParts.group);
            this.remotePlayers.delete(msg.playerId);
          }
        } else if (msg.type === 'player_shot' && msg.origin && msg.target) {
          this.spawnTracer(
            new THREE.Vector3(msg.origin.x, msg.origin.y, msg.origin.z),
            new THREE.Vector3(msg.target.x, msg.target.y, msg.target.z),
            '#00e5ff'
          );
        }
      } catch {
        // ignore
      }
    });
  }

  private upsertRemotePlayer(p: RemotePlayerSnapshot) {
    let rem = this.remotePlayers.get(p.id);
    if (!rem) {
      const rig = createCharacterGroup(p.shirtColor || '#00e5ff', 'player');
      const nameSprite = createNameTagSprite(p.name, '#ff3b9a');
      rig.group.add(nameSprite);
      rig.group.position.set(p.x, p.y, p.z);
      this.scene.add(rig.group);

      rem = {
        id: p.id,
        name: p.name,
        rig,
        nameSprite,
        carParts: null,
        carKind: null,
        targetX: p.x,
        targetY: p.y,
        targetZ: p.z,
        targetRy: p.ry,
        curX: p.x,
        curY: p.y,
        curZ: p.z,
        curRy: p.ry,
        mode: p.mode,
        walkPhase: 0,
      };
      this.remotePlayers.set(p.id, rem);
    }

    rem.targetX = p.x;
    rem.targetY = p.y;
    rem.targetZ = p.z;
    rem.targetRy = p.ry;
    rem.mode = p.mode;
    if (p.shirtColor) {
      applyOutfitToRig(rem.rig, p.shirtColor, '#334155', '#09090b');
    }

    if ((p.mode === 'drive' || p.mode === 'boat' || p.mode === 'fly') && p.vehicleType) {
      if (rem.carKind !== p.vehicleType) {
        if (rem.carParts) this.scene.remove(rem.carParts.group);
        const kind = (VEHICLE_SPECS[p.vehicleType as VehicleKind] ? p.vehicleType : 'ferrari') as VehicleKind;
        rem.carParts = createVehicleModel(kind, p.vehicleColor || '#00e5ff');
        this.scene.add(rem.carParts.group);
        rem.carKind = p.vehicleType;
      }
      rem.rig.group.visible = false;
    } else {
      if (rem.carParts) {
        this.scene.remove(rem.carParts.group);
        rem.carParts = null;
        rem.carKind = null;
      }
      rem.rig.group.visible = true;
    }
  }

  private sendNetShot(origin: THREE.Vector3, target: THREE.Vector3, weapon: WeaponId) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomCode) return;
    this.ws.send(
      JSON.stringify({
        type: 'player_shoot',
        origin: { x: origin.x, y: origin.y, z: origin.z },
        target: { x: target.x, y: target.y, z: target.z },
        weapon,
      })
    );
  }

  // --- MAIN GAME LOOP ---
  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private update(dt: number) {
    this.updateDayNight(dt);
    this.updateTrafficLights(dt);
    this.updateClouds(dt);
    this.updateTrains(dt);
    this.updatePlayer(dt);
    this.updateVehicles(dt);
    this.updatePedestrians(dt);
    this.updateCashDrops(dt);
    this.updateTracers(dt);
    this.updateMissions();
    this.updateRemotePlayers(dt);
    this.updateCamera(dt);

    // Continuous AK-47 fire when holding right mouse button or Enter
    if ((this.rightMouseDown || this.enterDown) && !this.uiModalOpen && this.weapon !== 'web') {
      this.fireWeapon();
    }

    if (this.wantedStars > 0) {
      soundEngine.tickPoliceSiren(true);
      this.wantedDecayTimer -= dt;
      if (this.wantedDecayTimer <= 0 && !this.inPrison) {
        this.wantedStars = Math.max(0, this.wantedStars - 1);
        this.wantedDecayTimer = 18;
      }
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerText = null;
    }

    // Network sync ~18 Hz
    this.netSendTimer += dt;
    if (this.netSendTimer >= 0.055 && this.ws && this.ws.readyState === WebSocket.OPEN && this.roomCode) {
      this.netSendTimer = 0;
      const mode = this.activeVehicle
        ? VEHICLE_SPECS[this.activeVehicle.kind].category === 'boat'
          ? 'boat'
          : VEHICLE_SPECS[this.activeVehicle.kind].category === 'plane'
          ? 'fly'
          : 'drive'
        : this.webActive
        ? 'web'
        : this.isSwimming
        ? 'swim'
        : 'walk';
      const activeOutfit = OUTFITS.find((o) => o.id === this.currentOutfitId);

      this.ws.send(
        JSON.stringify({
          type: 'player_update',
          state: {
            x: this.activeVehicle ? this.activeVehicle.x : this.playerPos.x,
            y: this.activeVehicle ? this.activeVehicle.y : this.playerPos.y,
            z: this.activeVehicle ? this.activeVehicle.z : this.playerPos.z,
            ry: this.activeVehicle ? this.activeVehicle.ry : this.playerRy,
            vx: this.playerVel.x,
            vz: this.playerVel.z,
            mode,
            vehicleType: this.activeVehicle?.kind,
            vehicleColor: this.activeVehicle?.tuning.color,
            shirtColor: activeOutfit?.shirtColor || '#f8fafc',
            wantedStars: this.wantedStars,
            hp: this.hp,
          },
        })
      );
    }

    // HUD Snapshot sync ~12 Hz
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.08) {
      this.hudSyncTimer = 0;
      this.emitHudSnapshot();
    }
  }

  private updateDayNight(dt: number) {
    // 1 full day-night cycle every ~4 minutes
    this.timeOfDayHours = (this.timeOfDayHours + dt * 0.1) % 24;
    const h = this.timeOfDayHours;

    // Sun angle
    const sunAngle = ((h - 6) / 24) * Math.PI * 2;
    const sunY = Math.sin(sunAngle) * 160;
    const sunX = Math.cos(sunAngle) * 160;

    const focus = this.activeVehicle ? this.activeVehicle.parts.group.position : this.playerPos;
    this.sunLight.position.set(focus.x + sunX * 0.5, Math.max(25, sunY), focus.z + 60);
    this.sunLight.target.position.set(focus.x, 0, focus.z);

    let nightFactor = 0;
    if (h >= 6 && h < 16) {
      // Bright tropical day
      _fogColor.copy(_skyDay);
      this.sunLight.intensity = 1.65;
      this.hemiLight.intensity = 0.85;
      nightFactor = 0.15;
    } else if (h >= 16 && h < 20) {
      // Iconic Vice City sunset
      const t = (h - 16) / 4;
      _fogColor.copy(_skyDay).lerp(_skySunset, Math.min(1, t * 1.4));
      if (t > 0.65) _fogColor.lerp(_skyNight, (t - 0.65) / 0.35);
      this.sunLight.intensity = THREE.MathUtils.lerp(1.5, 0.55, t);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.8, 0.45, t);
      nightFactor = t;
    } else if (h >= 20 || h < 5) {
      // Neon Vice City night
      _fogColor.copy(_skyNight);
      this.sunLight.intensity = 0.38;
      this.hemiLight.intensity = 0.38;
      nightFactor = 1.0;
    } else {
      // Dawn (5..6)
      const t = h - 5;
      _fogColor.copy(_skyNight).lerp(_skySunset, t * 0.6).lerp(_skyDay, Math.max(0, t - 0.4));
      this.sunLight.intensity = THREE.MathUtils.lerp(0.4, 1.5, t);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.4, 0.8, t);
      nightFactor = 1 - t;
    }

    // Altitude-based Space, 3D Geoid Earth & Moon visibility
    const alt = this.activeVehicle ? this.activeVehicle.y : this.playerPos.y;
    const spaceT = THREE.MathUtils.clamp((alt - 135) / 120, 0, 1);
    const inOrbit = alt >= 250;

    this.world.spaceGroup.visible = alt > 110;
    this.world.earthSurfaceGroup.visible = !inOrbit;
    if (this.world.spaceGroup.visible) {
      this.world.earthGeoidMesh.rotation.y += dt * 0.032;
      this.world.earthCloudsMesh.rotation.y += dt * 0.048;
      if (this.uzbekFlagCloth && this.uzbekFlagBasePositions) {
        const posAttr = this.uzbekFlagCloth.geometry.attributes.position as THREE.BufferAttribute;
        const t = performance.now() * 0.005;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = this.uzbekFlagBasePositions[i * 3];
          const by = this.uzbekFlagBasePositions[i * 3 + 1];
          const pinFactor = THREE.MathUtils.clamp((bx + 1.45) / 2.9, 0, 1);
          const wave = Math.sin(bx * 3.1 - t) * 0.14 * pinFactor;
          posAttr.setXYZ(i, bx, by + wave * 0.18, wave);
        }
        posAttr.needsUpdate = true;
      }
    }

    if (spaceT > 0) {
      _fogColor.lerp(_skySpace, spaceT);
      this.sunLight.intensity = THREE.MathUtils.lerp(this.sunLight.intensity, 1.55, spaceT);
      this.hemiLight.intensity = THREE.MathUtils.lerp(this.hemiLight.intensity, 0.55, spaceT);
    }

    (this.scene.background as THREE.Color).copy(_fogColor);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.copy(_fogColor);
    fog.density = THREE.MathUtils.lerp(0.0022, 0.00014, spaceT);

    for (const mat of this.world.nightGlowMaterials) {
      mat.emissiveIntensity = 0.25 + nightFactor * 1.35;
    }
  }

  private updateTrafficLights(dt: number) {
    this.trafficTimer = (this.trafficTimer + dt) % 13;
    if (this.trafficTimer < 5.0) {
      this.nsLightState = 'green';
      this.ewLightState = 'red';
    } else if (this.trafficTimer < 6.5) {
      this.nsLightState = 'yellow';
      this.ewLightState = 'red';
    } else if (this.trafficTimer < 11.5) {
      this.nsLightState = 'red';
      this.ewLightState = 'green';
    } else {
      this.nsLightState = 'red';
      this.ewLightState = 'yellow';
    }

    const m = this.world.trafficLightMats;
    m.nsRed.emissiveIntensity = this.nsLightState === 'red' ? 2.8 : 0.12;
    m.nsYellow.emissiveIntensity = this.nsLightState === 'yellow' ? 2.8 : 0.12;
    m.nsGreen.emissiveIntensity = this.nsLightState === 'green' ? 2.8 : 0.12;
    m.ewRed.emissiveIntensity = this.ewLightState === 'red' ? 2.8 : 0.12;
    m.ewYellow.emissiveIntensity = this.ewLightState === 'yellow' ? 2.8 : 0.12;
    m.ewGreen.emissiveIntensity = this.ewLightState === 'green' ? 2.8 : 0.12;
  }

  private getMoonSurfaceY(x: number, z: number): number | null {
    const dx = x - this.world.moonCenter.x;
    const dz = z - this.world.moonCenter.z;
    const dSq = dx * dx + dz * dz;
    const rSq = this.world.moonRadius * this.world.moonRadius;
    if (dSq >= rSq) return null;
    return this.world.moonCenter.y + Math.sqrt(rSq - dSq);
  }

  private isWaterAt(x: number, z: number): boolean {
    const inIsland =
      x >= this.world.islandMin &&
      x <= this.world.islandMax &&
      z >= this.world.islandMin &&
      z <= this.world.islandMax;
    return !inIsland;
  }

  private resolveBuildingCollision(x: number, z: number, radius: number): { x: number; z: number } {
    let rx = x;
    let rz = z;
    for (const b of this.world.buildings) {
      if (
        rx + radius > b.minX &&
        rx - radius < b.maxX &&
        rz + radius > b.minZ &&
        rz - radius < b.maxZ
      ) {
        const dx1 = rx + radius - b.minX;
        const dx2 = b.maxX - (rx - radius);
        const dz1 = rz + radius - b.minZ;
        const dz2 = b.maxZ - (rz - radius);
        const minPen = Math.min(dx1, dx2, dz1, dz2);
        if (minPen === dx1) rx = b.minX - radius;
        else if (minPen === dx2) rx = b.maxX + radius;
        else if (minPen === dz1) rz = b.minZ - radius;
        else rz = b.maxZ + radius;
      }
    }
    return { x: rx, z: rz };
  }

  private updatePlayer(dt: number) {
    if (this.sleepingInPrison) {
      this.prisonSleepTimer += dt;
      // Fast-forward a full 24 hours (1 day) smoothly!
      this.timeOfDayHours = (this.timeOfDayHours + (24 / this.prisonSleepDuration) * dt) % 24;
      this.playerRig.group.position.copy(this.prisonSleepBedPos);
      this.playerRig.group.rotation.set(-Math.PI / 2, 0, 0);
      this.playerRig.leftLegPivot.rotation.x = 0;
      this.playerRig.rightLegPivot.rotation.x = 0;
      this.playerRig.leftArmPivot.rotation.x = 0;
      this.playerRig.rightArmPivot.rotation.x = 0;
      this.playerShadow.visible = false;
      if (this.parachuteMesh) this.parachuteMesh.visible = false;

      if (this.prisonSleepTimer >= this.prisonSleepDuration) {
        this.sleepingInPrison = false;
        this.prisonSleepTimer = 0;
        this.inPrison = false;
        this.wantedStars = 0;
        this.arrestProgress = 0;
        this.prisonKeycard = false;
        this.prisonTerminalHacked = false;
        if (this.activeMission?.id === 'prison_escape') {
          this.activeMission = null;
          this.missionBeacon.visible = false;
        }
        this.playerPos.set(0, 0.04, -402);
        this.playerVel.set(0, 0, 0);
        this.playerRy = 0;
        this.onGround = true;
        this.playerRig.group.position.copy(this.playerPos);
        this.playerRig.group.rotation.set(0, 0, 0);
        soundEngine.playMissionSuccess();
        this.showBanner("1 kun o'tdi — Qamoqdan ozodlikka chiqdingiz!");
      }
      return;
    }

    if (this.activeTrain) {
      this.playerPos.copy(this.activeTrain.group.position);
      this.playerPos.y = 3.2;
      if (this.parachuteMesh) this.parachuteMesh.visible = false;
      return;
    }

    if (this.activeVehicle) {
      this.playerPos.set(this.activeVehicle.x, this.activeVehicle.y, this.activeVehicle.z);
      if (this.parachuteMesh) this.parachuteMesh.visible = false;
      return;
    }

    // Spider-Web swinging physics
    if (this.webActive) {
      _vec3A.copy(this.webAnchor).sub(this.playerPos);
      const dist = _vec3A.length();
      if (dist < 4.5) {
        this.releaseWeb(true);
      } else {
        _vec3A.normalize();
        this.playerVel.addScaledVector(_vec3A, 48 * dt);
        this.playerVel.y -= 9.5 * dt;
        this.playerVel.multiplyScalar(0.985);
        this.playerPos.addScaledVector(this.playerVel, dt);
        if (this.playerPos.y < 0.04) {
          this.playerPos.y = 0.04;
          this.playerVel.y = 0;
        }
        this.playerRy = Math.atan2(_vec3A.x, _vec3A.z);

        const posAttr = this.webLine.geometry.getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(0, this.playerPos.x, this.playerPos.y + 1.45, this.playerPos.z);
        posAttr.setXYZ(1, this.webAnchor.x, this.webAnchor.y, this.webAnchor.z);
        posAttr.needsUpdate = true;
        this.webLine.visible = true;
      }
      if (this.parachuteMesh) this.parachuteMesh.visible = false;
    } else {
      let forward = 0;
      let strafe = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafe -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafe += 1;

      const camFwdX = -Math.sin(this.camYaw);
      const camFwdZ = -Math.cos(this.camYaw);
      const camRightX = Math.cos(this.camYaw);
      const camRightZ = -Math.sin(this.camYaw);

      let moveX = camFwdX * forward + camRightX * strafe;
      let moveZ = camFwdZ * forward + camRightZ * strafe;
      const moveLen = Math.hypot(moveX, moveZ);

      const wasSwimming = this.isSwimming;
      const onMoonPlateau = this.playerPos.y > 460 && this.getMoonSurfaceY(this.playerPos.x, this.playerPos.z) !== null;
      const inWater = !onMoonPlateau && this.playerPos.y <= 0.35 && this.isWaterAt(this.playerPos.x, this.playerPos.z);
      this.isSwimming = inWater;
      if (!wasSwimming && inWater) {
        soundEngine.playSplash();
      }

      const speed = this.isSwimming
        ? 8.5
        : this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
        ? 15.5
        : 9.8;

      if (moveLen > 0.01) {
        moveX /= moveLen;
        moveZ /= moveLen;
        this.playerVel.x = moveX * speed;
        this.playerVel.z = moveZ * speed;
        this.playerRy = Math.atan2(moveX, moveZ);
        this.walkPhase += dt * (this.isSwimming ? 7.5 : speed * 1.15);
      } else {
        this.playerVel.x *= Math.pow(0.001, dt);
        this.playerVel.z *= Math.pow(0.001, dt);
        // Smoothly turn character to match laptop mouse/camera yaw when turning on the spot
        if (this.camManualTimer > 0) {
          const targetRy = this.camYaw + Math.PI;
          const diff = Math.atan2(Math.sin(targetRy - this.playerRy), Math.cos(targetRy - this.playerRy));
          this.playerRy += diff * Math.min(1, dt * 10);
        }
      }

      let nextX = THREE.MathUtils.clamp(this.playerPos.x + this.playerVel.x * dt, -820, 820);
      let nextZ = THREE.MathUtils.clamp(this.playerPos.z + this.playerVel.z * dt, -820, 820);

      if (onMoonPlateau) {
        // Keep character safely on upper hemisphere of the Moon so they don't fall into space
        const dxM = nextX - this.world.moonCenter.x;
        const dzM = nextZ - this.world.moonCenter.z;
        const maxWalkR = this.world.moonRadius * 0.88;
        const dM = Math.hypot(dxM, dzM);
        if (dM > maxWalkR) {
          nextX = this.world.moonCenter.x + (dxM / dM) * maxWalkR;
          nextZ = this.world.moonCenter.z + (dzM / dM) * maxWalkR;
        }
      }

      const resolved = onMoonPlateau ? { x: nextX, z: nextZ } : this.resolveBuildingCollision(nextX, nextZ, 0.55);
      this.playerPos.x = resolved.x;
      this.playerPos.z = resolved.z;

      const moonY = this.playerPos.y > 460 ? this.getMoonSurfaceY(this.playerPos.x, this.playerPos.z) : null;
      if (moonY !== null) {
        // Low lunar gravity physics on the Moon!
        this.playerVel.y -= 6.5 * dt;
        this.playerPos.y += this.playerVel.y * dt;
        if (this.playerPos.y <= moonY + 0.04) {
          this.playerPos.y = moonY + 0.04;
          this.playerVel.y = 0;
          this.onGround = true;
        }
        if (this.parachuteMesh) this.parachuteMesh.visible = false;
      } else if (this.isSwimming) {
        this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, -0.35 + Math.sin(performance.now() * 0.004) * 0.08, 6, dt);
        this.playerVel.y = 0;
        if (this.parachuteMesh) this.parachuteMesh.visible = false;
      } else {
        this.playerVel.y -= 24 * dt;
        const highFall = this.playerPos.y > 7.5 && this.playerVel.y < -1.5;
        if (highFall) {
          this.playerVel.y = Math.max(-11.5, this.playerVel.y);
        }
        if (this.parachuteMesh) {
          this.parachuteMesh.visible = highFall;
        }
        this.playerPos.y += this.playerVel.y * dt;
        if (this.playerPos.y <= 0.04) {
          this.playerPos.y = 0.04;
          this.playerVel.y = 0;
          this.onGround = true;
          if (this.parachuteMesh) this.parachuteMesh.visible = false;
        }
      }

      // Guarantee player never clips below solid ground on land
      if (moonY === null && !this.isWaterAt(this.playerPos.x, this.playerPos.z) && this.playerPos.y < 0.04) {
        this.playerPos.y = 0.04;
      }
    }

    // Apply transforms & keep character strictly upright at all times!
    this.playerRig.group.position.copy(this.playerPos);
    this.playerRig.group.rotation.set(0, this.playerRy, 0);
    this.playerShadow.position.set(this.playerPos.x, 0.05, this.playerPos.z);
    this.playerShadow.visible = !this.isSwimming && this.playerPos.y < 10;

    const moving = Math.hypot(this.playerVel.x, this.playerVel.z) > 0.6;
    const swing = moving ? Math.sin(this.walkPhase) * 0.72 : 0;
    this.playerRig.leftLegPivot.rotation.x = swing;
    this.playerRig.rightLegPivot.rotation.x = -swing;
    this.playerRig.leftArmPivot.rotation.x = -swing * 0.8;
    this.playerRig.rightArmPivot.rotation.x =
      this.rightMouseDown || this.enterDown ? -Math.PI / 2 : swing * 0.8;
  }

  private updateVehicles(dt: number) {
    const time = performance.now() * 0.001;

    for (const v of this.vehicles) {
      const spec = VEHICLE_SPECS[v.kind];

      // Police siren flash
      if (v.isPolice && v.parts.sirenRed && v.parts.sirenBlue) {
        const flash = Math.floor(time * 8) % 2 === 0;
        (v.parts.sirenRed.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 2.8 : 0.2;
        (v.parts.sirenBlue.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 0.2 : 2.8;
      }

      if (v === this.activeVehicle) {
        this.updatePlayerDrivenVehicle(v, dt);
      } else if (v.isAI) {
        this.updateAIVehicle(v, dt, time);
      } else if (spec.category === 'plane' && v.y > 0.05) {
        // Abandoned airplane smoothly glides and descends back down to ground!
        v.speed *= Math.pow(0.75, dt);
        v.vy = Math.max(-22, v.vy - 12 * dt);
        v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.ry) * v.speed * dt, -850, 850);
        v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.ry) * v.speed * dt, -850, 850);
        v.y = Math.max(0.05, v.y + v.vy * dt);
        v.pitch = THREE.MathUtils.damp(v.pitch, v.y > 1.5 ? 0.14 : 0, 4, dt);
        v.roll = THREE.MathUtils.damp(v.roll, 0, 4, dt);
        if (v.y <= 0.06) {
          v.y = 0.05;
          v.vy = 0;
          v.speed = 0;
          v.pitch = 0;
          v.roll = 0;
        }
        v.parts.group.position.set(v.x, v.y, v.z);
        v.parts.group.rotation.set(v.pitch, v.ry, v.roll);
      }

      // Spin propeller on stunt plane
      if (v.parts.propeller) {
        v.parts.propeller.rotation.z += (v === this.activeVehicle ? 24 : v.y > 0.2 ? 10 : 1.5) * dt;
      }
    }
  }

  private updatePlayerDrivenVehicle(v: VehicleEntity, dt: number) {
    const spec = VEHICLE_SPECS[v.kind];
    const throttle = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    const steer = (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) - (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0);
    const nitro = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    const engineMult = 1 + (v.tuning.engineLevel - 1) * 0.22 + (nitro ? 0.35 : 0);
    const outOfFuel = spec.category !== 'rocket' && v.fuel <= 0;
    const maxSpd = outOfFuel ? 7.5 : spec.maxSpeed * engineMult;
    const accel = outOfFuel ? 8 : spec.accel * engineMult;

    if (spec.category === 'rocket') {
      const thrustUp = this.keys.has('Space') || this.keys.has('KeyQ');
      const thrustDown = this.keys.has('KeyC');
      const dxM = this.world.moonCenter.x - v.x;
      const dzM = this.world.moonCenter.z - v.z;
      const dM = Math.hypot(dxM, dzM);
      const moonPlateauY = this.world.moonCenter.y + this.world.moonRadius;

      if (v.y < 10 && thrustUp) {
        this.rocketPhase = 'ascending';
        this.moonLandedNotified = false;
      }

      if (this.rocketPhase === 'landing') {
        // Automatic realistic retro-thruster lunar touchdown onto the Moon pad
        if (dM > 1.5) {
          v.x += (dxM / dM) * Math.min(35, dM * 1.4) * dt;
          v.z += (dzM / dM) * Math.min(35, dM * 1.4) * dt;
        }
        v.vy = THREE.MathUtils.damp(v.vy, -20, 4.5, dt);
        v.speed *= Math.pow(0.25, dt);
        if (v.parts.rocketFlame) {
          v.parts.rocketFlame.visible = true;
          v.parts.rocketFlame.scale.set(0.85, 0.55 + Math.sin(performance.now() * 0.04) * 0.15, 0.85);
        }
      } else if (thrustUp) {
        if (this.rocketPhase === 'landed') {
          this.rocketPhase = 'ascending';
        }
        v.vy = Math.min(84, v.vy + 54 * dt);
        if (v.parts.rocketFlame) {
          v.parts.rocketFlame.visible = true;
          const pulse = 0.9 + Math.sin(performance.now() * 0.04) * 0.25;
          v.parts.rocketFlame.scale.set(1, pulse, 1);
        }

        // Arc smoothly through space past the 3D Geoid Earth directly toward the Moon
        if (v.y > 140 && dM > 3) {
          const guideSpeed = v.y > 320 ? 85 : 58;
          v.x += (dxM / dM) * Math.min(guideSpeed, dM * 1.1) * dt;
          v.z += (dzM / dM) * Math.min(guideSpeed, dM * 1.1) * dt;
        }

        // Once rocket climbs above lunar orbit over the Moon, switch automatically to Moon landing!
        if (v.y >= moonPlateauY + 18 && dM < 45) {
          this.rocketPhase = 'landing';
          this.showBanner("Oy orbitasiga yetdingiz — avtomatik qo'nish boshlandi!");
        }
      } else if (thrustDown) {
        v.vy = Math.max(-52, v.vy - 46 * dt);
        if (v.parts.rocketFlame) v.parts.rocketFlame.visible = false;
      } else {
        if (v.parts.rocketFlame) v.parts.rocketFlame.visible = throttle > 0;
        const moonYHover = v.y > 460 ? this.getMoonSurfaceY(v.x, v.z) : null;
        if (moonYHover !== null && v.y <= moonYHover + 0.6) {
          v.vy = 0;
        } else if (v.y > 320) {
          // Coast toward Moon & descend gently onto lunar surface
          if (dM > 3 && dM < 110) {
            v.x += (dxM / dM) * Math.min(38, dM) * dt;
            v.z += (dzM / dM) * Math.min(38, dM) * dt;
          }
          v.vy = THREE.MathUtils.damp(v.vy, -14, 2.5, dt);
        } else if (v.y > 0.5) {
          v.vy -= 14 * dt;
        } else {
          v.vy = 0;
        }
      }

      v.ry += steer * spec.turnSpeed * dt;
      if (throttle !== 0) {
        v.speed = THREE.MathUtils.clamp(v.speed + throttle * 45 * dt, -35, 65);
      } else {
        v.speed *= Math.pow(0.45, dt);
      }
      v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.ry) * v.speed * dt, -750, 750);
      v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.ry) * v.speed * dt, -750, 750);
      v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, 0.05, 720);

      const moonY = v.y > 460 ? this.getMoonSurfaceY(v.x, v.z) : null;
      if (moonY !== null && v.y <= moonY + 0.15) {
        v.y = moonY + 0.05;
        v.vy = 0;
        v.speed = 0;
        this.rocketPhase = 'landed';
        if (v.parts.rocketFlame) v.parts.rocketFlame.visible = false;
        if (!this.moonLandedNotified) {
          this.moonLandedNotified = true;
          soundEngine.playMissionSuccess();
          this.showBanner("OYGA QO'NDINGIZ! [E] tushing va [M] bosib O'zbekiston bayrog'ini o'rnating!");
        }
      }
      v.pitch = THREE.MathUtils.damp(v.pitch, throttle * 0.18, 5, dt);
      v.roll = THREE.MathUtils.damp(v.roll, -steer * 0.22, 5, dt);
    } else if (spec.category === 'plane') {
      // Plane physics: W accelerates, Q or Space climbs/lifts up, C/S descends
      const climbing = this.keys.has('KeyQ') || this.keys.has('Space');
      const descending = this.keys.has('KeyC') || (throttle < 0 && v.y > 0.2);

      if (throttle > 0) {
        v.speed = Math.min(maxSpd, v.speed + accel * dt);
        v.fuel = Math.max(0, v.fuel - 0.38 * dt);
      } else if (climbing && v.speed < 28) {
        v.speed = Math.min(34, v.speed + accel * 0.85 * dt);
      } else if (throttle < 0) {
        v.speed = Math.max(-8, v.speed - accel * 0.9 * dt);
      } else {
        v.speed *= Math.pow(0.84, dt);
      }

      v.ry += steer * spec.turnSpeed * dt;

      if (climbing) {
        v.vy = Math.min(22, v.vy + 26 * dt);
        v.pitch = THREE.MathUtils.damp(v.pitch, -0.26, 5, dt);
      } else if (descending && v.y > 0) {
        v.vy = Math.max(-18, v.vy - 22 * dt);
        v.pitch = THREE.MathUtils.damp(v.pitch, 0.22, 5, dt);
      } else {
        v.vy = v.y > 0.2 ? THREE.MathUtils.damp(v.vy, v.speed > 26 ? 0 : -5.5, 3, dt) : 0;
        v.pitch = THREE.MathUtils.damp(v.pitch, 0, 5, dt);
      }
      v.roll = THREE.MathUtils.damp(v.roll, -steer * 0.42, 5, dt);

      v.x += Math.sin(v.ry) * v.speed * dt;
      v.z += Math.cos(v.ry) * v.speed * dt;
      v.y = Math.max(0, Math.min(135, v.y + v.vy * dt));
    } else if (spec.category === 'boat') {
      // Boat physics on ocean & canal
      if (throttle !== 0) {
        v.speed = THREE.MathUtils.clamp(v.speed + throttle * accel * dt, -14, maxSpd);
        v.fuel = Math.max(0, v.fuel - 0.45 * dt);
      } else v.speed *= Math.pow(0.35, dt);

      if (Math.abs(v.speed) > 1.2) {
        v.ry += steer * spec.turnSpeed * Math.sign(v.speed) * dt;
      }

      const nx = v.x + Math.sin(v.ry) * v.speed * dt;
      const nz = v.z + Math.cos(v.ry) * v.speed * dt;
      if (this.isWaterAt(nx, nz)) {
        v.x = THREE.MathUtils.clamp(nx, -950, 950);
        v.z = THREE.MathUtils.clamp(nz, -950, 950);
      } else {
        v.speed *= -0.35;
      }
      v.y = -0.25 + Math.sin(performance.now() * 0.004) * 0.12;
      v.roll = THREE.MathUtils.damp(v.roll, -steer * 0.12, 5, dt);
    } else {
      // Car physics with fuel usage, realistic drift, wheel rotation & building collision
      if (throttle !== 0) {
        v.speed = THREE.MathUtils.clamp(v.speed + throttle * accel * dt, -maxSpd * 0.4, maxSpd);
        v.fuel = Math.max(0, v.fuel - (nitro ? 1.4 : 0.72) * dt);
      } else {
        v.speed *= Math.pow(0.2, dt);
      }
      if (this.keys.has('Space')) {
        v.speed *= Math.pow(0.04, dt);
      }

      if (Math.abs(v.speed) > 0.8) {
        const turnFactor = Math.min(1, Math.abs(v.speed) / 10);
        v.ry += steer * spec.turnSpeed * turnFactor * Math.sign(v.speed) * dt;
      }

      const nx = THREE.MathUtils.clamp(v.x + Math.sin(v.ry) * v.speed * dt, -514, 514);
      const nz = THREE.MathUtils.clamp(v.z + Math.cos(v.ry) * v.speed * dt, -514, 514);
      const resolved = this.resolveBuildingCollision(nx, nz, 1.8);
      if (Math.abs(resolved.x - nx) > 0.02 || Math.abs(resolved.z - nz) > 0.02) {
        v.speed *= 0.25;
      }
      v.x = resolved.x;
      v.z = resolved.z;

      v.vy -= 22 * dt;
      v.y = Math.max(0.03, v.y + v.vy * dt);
      if (v.y === 0.03) v.vy = 0;

      for (const w of v.parts.wheels) {
        w.rotation.x += v.speed * dt * 1.4;
      }
    }

    v.parts.group.position.set(v.x, v.y, v.z);
    v.parts.group.rotation.set(v.pitch, v.ry, v.roll);
  }

  private updateAIVehicle(v: VehicleEntity, dt: number, time: number) {
    const spec = VEHICLE_SPECS[v.kind];
    const inOrbit = (this.activeVehicle ? this.activeVehicle.y : this.playerPos.y) >= 250;
    v.parts.group.visible = v === this.activeVehicle || !inOrbit;
    if (inOrbit && v !== this.activeVehicle) return;

    if (spec.category === 'boat') {
      v.waterBaseAngle = (v.waterBaseAngle || 0) + dt * 0.03;
      const rad = 640;
      const nx = Math.cos(v.waterBaseAngle) * rad;
      const nz = Math.sin(v.waterBaseAngle) * rad;
      v.ry = Math.atan2(nx - v.x, nz - v.z);
      v.x = nx;
      v.z = nz;
      v.y = -0.22 + Math.sin(time * 2 + v.waterBaseAngle) * 0.14;
      v.parts.group.position.set(v.x, v.y, v.z);
      v.parts.group.rotation.y = v.ry;
      return;
    }

    if (v.isPolice) {
      if (this.wantedStars > 0 && !this.inPrison) {
        const dx = this.playerPos.x - v.x;
        const dz = this.playerPos.z - v.z;
        const dist = Math.hypot(dx, dz);
        const targetRy = Math.atan2(dx, dz);
        v.ry = targetRy;
        const chaseSpd = dist > 6.5 ? 30 + this.wantedStars * 4 : 0;
        const nx = v.x + Math.sin(v.ry) * chaseSpd * dt;
        const nz = v.z + Math.cos(v.ry) * chaseSpd * dt;
        const res = this.resolveBuildingCollision(nx, nz, 1.8);
        v.x = THREE.MathUtils.clamp(res.x, -510, 510);
        v.z = THREE.MathUtils.clamp(res.z, -510, 510);
        v.parts.group.position.set(v.x, 0.03, v.z);
        v.parts.group.rotation.y = v.ry;

        for (const w of v.parts.wheels) w.rotation.x += chaseSpd * dt * 1.4;

        if (dist < 13 && !v.officerDeployed) {
          v.officerDeployed = true;
          this.spawnPoliceOfficerNear(v.x + Math.cos(v.ry) * 2.5, v.z - Math.sin(v.ry) * 2.5);
        }

        const playerSlow = !this.activeVehicle || Math.abs(this.activeVehicle.speed) < 12;
        if (dist < 6.0 && playerSlow) {
          this.arrestProgress += dt * 0.9;
          if (this.arrestProgress >= 1) {
            this.sendToPrison(true);
          }
        }
      }
      return;
    }

    // Standard city traffic obeying intersection traffic lights!
    let waitAtRed = false;
    const dir = v.aiDir || 1;
    if (v.aiAxis === 'x' && this.ewLightState !== 'green') {
      for (const ix of this.world.trafficIntersections) {
        const ahead = (ix - v.x) * dir;
        if (ahead > 12 && ahead < 19) {
          waitAtRed = true;
          break;
        }
      }
    } else if (v.aiAxis === 'z' && this.nsLightState !== 'green') {
      for (const iz of this.world.trafficIntersections) {
        const ahead = (iz - v.z) * dir;
        if (ahead > 12 && ahead < 19) {
          waitAtRed = true;
          break;
        }
      }
    }

    if (!waitAtRed) {
      if (v.aiAxis === 'x') {
        v.x += dir * v.speed * dt;
        if (v.x > 495) v.x = -495;
        if (v.x < -495) v.x = 495;
      } else {
        v.z += dir * v.speed * dt;
        if (v.z > 495) v.z = -495;
        if (v.z < -495) v.z = 495;
      }
      for (const w of v.parts.wheels) w.rotation.x += v.speed * dt * 1.3;
    }
    v.parts.group.position.set(v.x, 0.03, v.z);
  }

  private updateClouds(dt: number) {
    if (!this.world?.clouds) return;
    this.world.clouds.forEach((c, idx) => {
      c.position.x += dt * (2.2 + (idx % 3) * 0.7);
      if (c.position.x > 780) c.position.x = -780;
    });
  }

  private updateTrains(dt: number) {
    const r = this.world.railRadius;
    for (const t of this.trains) {
      if (t === this.activeTrain) {
        const fwd = this.keys.has('KeyW') || this.keys.has('ArrowUp');
        const rev = this.keys.has('KeyS') || this.keys.has('ArrowDown');
        const brake = this.keys.has('Space');
        const targetAngSpd = brake ? 0 : fwd ? 0.125 : rev ? -0.07 : 0.045;
        t.speed = THREE.MathUtils.damp(t.speed, targetAngSpd, 4, dt);
        t.stopTimer = 0;
        t.angle = (t.angle + t.speed * dt + Math.PI * 2) % (Math.PI * 2);
      } else if (t.stopTimer > 0) {
        t.stopTimer -= dt;
      } else {
        const baseSpd = t.style === 'bullet' ? 0.08 : t.style === 'express' ? 0.055 : 0.04;
        t.speed = THREE.MathUtils.damp(t.speed, baseSpd, 3, dt);
        t.angle = (t.angle + t.speed * dt) % (Math.PI * 2);
        for (const sa of this.world.stationAngles) {
          if (Math.abs(t.angle - sa) < 0.008) {
            t.stopTimer = 3.2;
            t.angle = sa + 0.01;
            break;
          }
        }
      }
      const x = Math.cos(t.angle) * r;
      const z = Math.sin(t.angle) * r;
      t.group.position.set(x, 0.35, z);
      t.group.rotation.y = -t.angle;
    }
  }

  private updatePedestrians(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const playerCarSpd = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;

    for (const ped of this.pedestrians) {
      if (!ped.alive) {
        ped.respawnTimer -= dt;
        if (ped.respawnTimer <= 0 && !ped.isPoliceOfficer) {
          ped.alive = true;
          ped.hp = 50;
          ped.fleeing = false;
          ped.rig.group.visible = true;
        }
        continue;
      }

      const dxP = px - ped.x;
      const dzP = pz - ped.z;
      const distP = Math.hypot(dxP, dzP);

      // Vehicle-pedestrian realistic hit check
      if (this.activeVehicle && playerCarSpd > 14 && distP < 2.2) {
        this.damagePedestrian(ped, 100);
        continue;
      }

      if (ped.isPoliceOfficer) {
        if (this.wantedStars > 0 && !this.inPrison && !this.sleepingInPrison) {
          ped.ry = Math.atan2(dxP, dzP);
          const chaseSpd = distP > 1.8 ? 10.6 : 0;
          const nx = THREE.MathUtils.clamp(ped.x + Math.sin(ped.ry) * chaseSpd * dt, -505, 505);
          const nz = THREE.MathUtils.clamp(ped.z + Math.cos(ped.ry) * chaseSpd * dt, -505, 505);
          const res = this.resolveBuildingCollision(nx, nz, 0.45);
          ped.x = res.x;
          ped.z = res.z;
          ped.walkPhase += dt * chaseSpd * 2.1;
          const swing = chaseSpd > 0 ? Math.sin(ped.walkPhase) * 0.72 : 0;
          ped.rig.group.position.set(ped.x, 0.04, ped.z);
          ped.rig.group.rotation.set(0, ped.ry, 0);
          ped.rig.leftLegPivot.rotation.x = swing;
          ped.rig.rightLegPivot.rotation.x = -swing;
          ped.rig.leftArmPivot.rotation.x = -swing * 0.7;
          ped.rig.rightArmPivot.rotation.x = -Math.PI / 2;

          if (distP < 3.4 && (!this.activeVehicle || playerCarSpd < 12)) {
            this.arrestProgress += dt * 1.45;
            if (this.arrestProgress >= 1) {
              this.sendToPrison(true);
              return;
            }
          }
          continue;
        }
      }

      if (ped.fleeing) {
        if (distP > 45) {
          ped.fleeing = false;
        } else {
          ped.ry = Math.atan2(-dxP, -dzP);
        }
      } else {
        ped.turnTimer -= dt;
        if (ped.turnTimer <= 0) {
          ped.turnTimer = 2.5 + Math.random() * 4;
          ped.ry += (Math.random() - 0.5) * Math.PI;
        }
      }

      const spd = ped.fleeing ? ped.speed * 2.1 : ped.speed;
      const nx = THREE.MathUtils.clamp(ped.x + Math.sin(ped.ry) * spd * dt, -505, 505);
      const nz = THREE.MathUtils.clamp(ped.z + Math.cos(ped.ry) * spd * dt, -505, 505);
      const res = this.resolveBuildingCollision(nx, nz, 0.45);
      if (Math.abs(res.x - nx) > 0.01 || Math.abs(res.z - nz) > 0.01) {
        ped.ry += Math.PI * 0.75;
      }
      ped.x = res.x;
      ped.z = res.z;

      ped.walkPhase += dt * spd * 2.1;
      const swing = Math.sin(ped.walkPhase) * 0.68;
      ped.rig.group.position.set(ped.x, 0.04, ped.z);
      ped.rig.group.rotation.set(0, ped.ry, 0);
      ped.rig.leftLegPivot.rotation.x = swing;
      ped.rig.rightLegPivot.rotation.x = -swing;
      ped.rig.leftArmPivot.rotation.x = -swing * 0.7;
      ped.rig.rightArmPivot.rotation.x = swing * 0.7;
    }

    if (this.wantedStars === 0) {
      this.arrestProgress = 0;
    }
  }

  private updateCashDrops(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;

    this.cashDrops = this.cashDrops.filter((drop) => {
      drop.life -= dt;
      drop.mesh.rotation.y += dt * 3;
      const dist = Math.hypot(drop.x - px, drop.z - pz);
      if (dist < 2.8) {
        this.cash += drop.amount;
        soundEngine.playCashPickup();
        this.showBanner(`+$${drop.amount} yig'ib olindi!`);
        this.scene.remove(drop.mesh);
        return false;
      }
      if (drop.life <= 0) {
        this.scene.remove(drop.mesh);
        return false;
      }
      return true;
    });
  }

  private updateTracers(dt: number) {
    this.tracers = this.tracers.filter((tr) => {
      tr.life -= dt;
      if (tr.life <= 0) {
        this.scene.remove(tr.line);
        tr.line.geometry.dispose();
        return false;
      }
      return true;
    });
  }

  private updateMissions() {
    if (!this.activeMission) return;
    const step = this.activeMission.steps[this.missionStepIdx];
    if (!step) return;

    // Spin beacon
    this.missionBeacon.rotation.y += 0.03;

    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const py = this.activeVehicle ? this.activeVehicle.y : this.playerPos.y;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const dist = Math.hypot(px - step.targetX, pz - step.targetZ);

    if (step.kind === 'escape_prison' && this.missionStepIdx < 2) {
      // Steps 0 & 1 require pressing F at the vent/terminal
      return;
    }

    if (step.kind === 'fly_ring') {
      if (dist < step.radius && Math.abs(py - step.targetY) < 28 && this.activeVehicle && VEHICLE_SPECS[this.activeVehicle.kind].category === 'plane') {
        this.advanceMissionStep();
      }
      return;
    }

    if (dist <= step.radius) {
      if (step.kind === 'vehicle_reach' && (!this.activeVehicle || VEHICLE_SPECS[this.activeVehicle.kind].category !== 'car')) {
        return;
      }
      if (step.kind === 'boat_reach' && (!this.activeVehicle || VEHICLE_SPECS[this.activeVehicle.kind].category !== 'boat')) {
        return;
      }
      this.advanceMissionStep();
    }
  }

  private updateRemotePlayers(dt: number) {
    for (const rem of this.remotePlayers.values()) {
      rem.curX = THREE.MathUtils.damp(rem.curX, rem.targetX, 12, dt);
      rem.curY = THREE.MathUtils.damp(rem.curY, rem.targetY, 12, dt);
      rem.curZ = THREE.MathUtils.damp(rem.curZ, rem.targetZ, 12, dt);
      rem.curRy = rem.targetRy;

      if (rem.carParts) {
        rem.carParts.group.position.set(rem.curX, rem.curY, rem.curZ);
        rem.carParts.group.rotation.y = rem.curRy;
      } else {
        const moved = Math.hypot(rem.targetX - rem.curX, rem.targetZ - rem.curZ) > 0.04;
        if (moved) rem.walkPhase += dt * 10;
        const swing = moved ? Math.sin(rem.walkPhase) * 0.7 : 0;
        rem.rig.group.position.set(rem.curX, rem.curY, rem.curZ);
        rem.rig.group.rotation.y = rem.curRy;
        rem.rig.leftLegPivot.rotation.x = swing;
        rem.rig.rightLegPivot.rotation.x = -swing;
        rem.rig.leftArmPivot.rotation.x = -swing * 0.7;
        rem.rig.rightArmPivot.rotation.x = swing * 0.7;
      }
    }
  }

  private updateCamera(dt: number) {
    this.camManualTimer = Math.max(0, this.camManualTimer - dt);

    const target = this.activeTrain
      ? this.activeTrain.group.position
      : this.activeVehicle
      ? this.activeVehicle.parts.group.position
      : this.playerPos;

    // Gentle auto-follow yaw when driving ONLY when mouse hasn't turned recently
    if (this.activeVehicle && this.camManualTimer <= 0 && !this.isDraggingCamera && Math.abs(this.activeVehicle.speed) > 4) {
      const desiredYaw = this.activeVehicle.ry + Math.PI;
      const diff = Math.atan2(Math.sin(desiredYaw - this.camYaw), Math.cos(desiredYaw - this.camYaw));
      this.camYaw += diff * Math.min(1, dt * 2.5);
    }

    const dist = this.activeTrain
      ? 24
      : this.activeVehicle
      ? this.activeVehicle.kind === 'cruiseship' || this.activeVehicle.kind === 'airbus'
        ? 40
        : this.activeVehicle.kind === 'rocket'
        ? 28
        : this.activeVehicle.kind === 'yacht'
        ? 22
        : VEHICLE_SPECS[this.activeVehicle.kind].category === 'plane'
        ? 18
        : 10.5
      : 7.5;
    const yOff =
      this.activeVehicle?.kind === 'rocket'
        ? 10
        : this.activeVehicle?.kind === 'cruiseship' || this.activeVehicle?.kind === 'airbus'
        ? 9
        : 1.8;
    const desiredCamX = target.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist;
    const desiredCamY = target.y + yOff + Math.sin(this.camPitch) * dist;
    const desiredCamZ = target.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist;

    this.camCurrentPos.x = THREE.MathUtils.damp(this.camCurrentPos.x, desiredCamX, 10, dt);
    this.camCurrentPos.y = THREE.MathUtils.damp(this.camCurrentPos.y, Math.max(0.8, desiredCamY), 10, dt);
    this.camCurrentPos.z = THREE.MathUtils.damp(this.camCurrentPos.z, desiredCamZ, 10, dt);

    _vec3C.set(
      target.x,
      target.y + (this.activeVehicle?.kind === 'rocket' ? 8 : this.activeVehicle?.kind === 'cruiseship' || this.activeVehicle?.kind === 'airbus' ? 5 : 1.4),
      target.z
    );
    this.camLookTarget.lerp(_vec3C, Math.min(1, dt * 12));

    // Dynamic FOV boost at high speed
    const spd = this.activeVehicle ? Math.abs(this.activeVehicle.speed) : 0;
    const targetFov = 64 + Math.min(18, spd * 0.25);
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camLookTarget);
  }

  private emitHudSnapshot() {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const py = this.activeVehicle ? this.activeVehicle.y : this.playerPos.y;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const pry = this.activeVehicle ? this.activeVehicle.ry : this.playerRy;

    // Nearby prompt
    let nearbyPrompt: HudSnapshot['nearbyPrompt'] = null;
    const zone = this.findNearbyInteractZone();
    if (zone) {
      nearbyPrompt = {
        key: zone.type === 'gas_station' ? 'N' : zone.type === 'prison_bed' ? 'Y' : 'F',
        label: zone.title,
        zoneType: zone.type,
        zoneId: zone.id,
      };
    } else if (!this.activeVehicle && !this.activeTrain) {
      for (const t of this.trains) {
        if (Math.hypot(t.group.position.x - px, t.group.position.z - pz) < 18) {
          nearbyPrompt = {
            key: 'E',
            label: `Poyezdga (${t.style}) chiqish va boshqarish`,
          };
          break;
        }
      }
      if (!nearbyPrompt) {
        for (const v of this.vehicles) {
          const maxReach =
            v.kind === 'cruiseship' || v.kind === 'airbus'
              ? 28
              : v.kind === 'rocket'
              ? 22
              : v.kind === 'yacht' || v.kind === 'jet' || v.kind === 'stunt'
              ? 16
              : 9.5;
          if (Math.hypot(v.x - px, v.z - pz) < maxReach && Math.abs(v.y - py) < 22) {
            nearbyPrompt = {
              key: 'E',
              label: `${VEHICLE_SPECS[v.kind].brandName}ga chiqish`,
            };
            break;
          }
        }
      }
    }

    // Minimap blips
    const minimapEntities: HudSnapshot['minimapEntities'] = [];
    for (const z of this.world.interactZones) {
      if (z.type === 'garage') minimapEntities.push({ x: z.x, z: z.z, kind: 'garage' });
      else if (z.type === 'shop_weapons') minimapEntities.push({ x: z.x, z: z.z, kind: 'shop' });
      else if (z.type === 'restaurant') minimapEntities.push({ x: z.x, z: z.z, kind: 'restaurant' });
      else if (z.type === 'station') minimapEntities.push({ x: z.x, z: z.z, kind: 'station' });
      else if (z.type === 'gas_station') minimapEntities.push({ x: z.x, z: z.z, kind: 'gas' });
      else if (z.type === 'hotel_sofa' || z.type === 'shop_clothes') minimapEntities.push({ x: z.x, z: z.z, kind: 'hotel' });
    }
    for (const v of this.vehicles) {
      if (v.isPolice && v.isAI && this.wantedStars > 0) {
        minimapEntities.push({ x: v.x, z: v.z, kind: 'police' });
      } else if (!v.isAI && VEHICLE_SPECS[v.kind].category === 'rocket') {
        minimapEntities.push({ x: v.x, z: v.z, kind: 'rocket' });
      } else if (!v.isAI && VEHICLE_SPECS[v.kind].category === 'plane') {
        minimapEntities.push({ x: v.x, z: v.z, kind: 'plane' });
      } else if (!v.isAI && VEHICLE_SPECS[v.kind].category === 'boat') {
        minimapEntities.push({ x: v.x, z: v.z, kind: 'boat' });
      }
    }
    for (const r of this.remotePlayers.values()) {
      minimapEntities.push({ x: r.curX, z: r.curZ, kind: 'friend' });
    }

    const activeStep = this.activeMission?.steps[this.missionStepIdx];
    if (activeStep) {
      minimapEntities.push({ x: activeStep.targetX, z: activeStep.targetZ, kind: 'mission' });
    }

    const onMoon = py > 460 && this.getMoonSurfaceY(px, pz) !== null;
    const spacePhase: HudSnapshot['spacePhase'] = onMoon ? 'moon' : py > 180 ? 'space' : 'earth';
    const district = onMoon ? 'moon' : py > 180 ? 'space' : getDistrictAt(px, pz);
    const mode: HudSnapshot['mode'] = this.activeTrain
      ? 'train'
      : this.activeVehicle
      ? VEHICLE_SPECS[this.activeVehicle.kind].category === 'rocket'
        ? 'rocket'
        : VEHICLE_SPECS[this.activeVehicle.kind].category === 'boat'
        ? 'boat'
        : VEHICLE_SPECS[this.activeVehicle.kind].category === 'plane'
        ? 'fly'
        : 'drive'
      : this.webActive
      ? 'web'
      : this.isSwimming
      ? 'swim'
      : 'walk';

    const trainKmh = this.activeTrain ? Math.round(Math.abs(this.activeTrain.speed) * this.world.railRadius * 3.8) : 0;

    this.callbacks.onHudUpdate({
      playerName: this.playerName,
      hp: Math.max(0, Math.round(this.hp)),
      maxHp: this.maxHp,
      armor: Math.round(this.armor),
      cash: this.cash,
      wantedStars: this.wantedStars,
      weapon: this.weapon,
      outfitId: this.currentOutfitId,
      ownedOutfits: Array.from(this.ownedOutfits),
      mode,
      speedKmh: this.activeTrain
        ? trainKmh
        : this.activeVehicle
        ? Math.round(Math.hypot(this.activeVehicle.speed, this.activeVehicle.vy) * 3.8)
        : Math.round(Math.hypot(this.playerVel.x, this.playerVel.z) * 3.6),
      fuel: this.activeVehicle ? Math.round(this.activeVehicle.fuel) : 100,
      altitudeMeters: Math.max(0, Math.round(py)),
      spacePhase,
      vehicleBrand: this.activeVehicle
        ? VEHICLE_SPECS[this.activeVehicle.kind].brandName
        : this.activeTrain
        ? `Poyezd (${this.activeTrain.style})`
        : null,
      vehicleFlipped: Boolean(this.activeVehicle && this.activeVehicle.kind !== 'rocket' && (Math.abs(this.activeVehicle.roll) > 0.6 || Math.abs(this.activeVehicle.pitch) > 0.6)),
      districtName: DISTRICT_LABELS[district],
      timeOfDayHours: this.timeOfDayHours,
      inPrison: this.inPrison,
      prisonSleepProgress: this.sleepingInPrison
        ? THREE.MathUtils.clamp(this.prisonSleepTimer / this.prisonSleepDuration, 0, 1)
        : null,
      uzbekFlagPlanted: Boolean(this.uzbekFlagMesh),
      activeMission: this.activeMission && activeStep
        ? {
            id: this.activeMission.id,
            title: this.activeMission.title,
            stepTitle: activeStep.title,
            stepIndex: this.missionStepIdx,
            totalSteps: this.activeMission.steps.length,
            targetX: activeStep.targetX,
            targetZ: activeStep.targetZ,
          }
        : null,
      nearbyPrompt,
      bannerMessage: this.bannerText,
      playerPos: { x: px, z: pz, ry: pry },
      minimapEntities,
      roomCode: this.roomCode,
      friendCount: this.remotePlayers.size,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    const dom = this.renderer?.domElement;
    if (dom) {
      dom.removeEventListener('mousedown', this.onMouseDown);
      dom.removeEventListener('mouseleave', this.onMouseLeave);
      dom.removeEventListener('contextmenu', this.onContextMenu);
      dom.remove();
    }
    this.renderer?.dispose();
  }
}
