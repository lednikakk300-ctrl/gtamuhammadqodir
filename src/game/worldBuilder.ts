import * as THREE from 'three';
import { createBuildingFacadeTexture, createEarthTexture, createMoonTexture, createRoadTexture, createSignTexture } from './textures';
import { DistrictId, InteractZone, MissionDef } from './types';

export interface BuildingBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  mesh: THREE.Object3D;
}

export interface TrafficLightMaterials {
  nsRed: THREE.MeshStandardMaterial;
  nsYellow: THREE.MeshStandardMaterial;
  nsGreen: THREE.MeshStandardMaterial;
  ewRed: THREE.MeshStandardMaterial;
  ewYellow: THREE.MeshStandardMaterial;
  ewGreen: THREE.MeshStandardMaterial;
}

export interface WorldData {
  buildings: BuildingBox[];
  webAnchorMeshes: THREE.Object3D[];
  interactZones: InteractZone[];
  missions: MissionDef[];
  roadCoords: number[];
  trafficIntersections: number[];
  trafficLightMats: TrafficLightMaterials;
  oceanMesh: THREE.Mesh;
  earthSurfaceGroup: THREE.Group;
  spaceGroup: THREE.Group;
  earthGeoidMesh: THREE.Mesh;
  earthCloudsMesh: THREE.Mesh;
  moonGroup: THREE.Group;
  moonCenter: THREE.Vector3;
  moonRadius: number;
  clouds: THREE.Group[];
  nightGlowMaterials: THREE.MeshStandardMaterial[];
  islandMin: number;
  islandMax: number;
  railRadius: number;
  stationAngles: number[];
  prisonCenter: { x: number; z: number };
}

export const WORLD_MISSIONS: MissionDef[] = [
  {
    id: 'vice_race',
    title: 'Vice Beachdan Parijgacha Poyga',
    district: 'vice',
    reward: 3500,
    description: "Sport mashinaga o'tiring va Vice Beachdan Nyu-York hamda Parijgacha nazorat nuqtalarini bosib o'ting!",
    steps: [
      { title: 'Ocean Drive start chizig\'iga boring', description: "Vice Beach markazidagi nuqtaga yetib boring", targetX: -140, targetY: 0, targetZ: 140, radius: 12, kind: 'vehicle_reach' },
      { title: 'Nyu-York Manhetten orqali o\'ting', description: "Ozodlik haykali yonidan tezlikda o'ting", targetX: -280, targetY: 0, targetZ: 0, radius: 14, kind: 'vehicle_reach' },
      { title: 'Eyfel Minorasi finishiga yeting', description: "Parij kvartalidagi finish chizig'ini kesib o'ting", targetX: -210, targetY: 0, targetZ: -140, radius: 14, kind: 'vehicle_reach' },
    ],
  },
  {
    id: 'paris_heist',
    title: 'Parij & Rim Banki Qaroqchiligi',
    district: 'paris',
    reward: 6500,
    description: "Parijdagi bank seyfidan pullarni oling va Dubay garajiga yetkazing!",
    steps: [
      { title: 'Parij Bankiga kiring', description: "Eyfel yaqinidagi bank eshigiga boring", targetX: -175, targetY: 0, targetZ: -175, radius: 10, kind: 'reach' },
      { title: 'Yukni Dubay Garajiga yashiring', description: "Politsiyadan qochib Dubay garajiga yeting", targetX: 190, targetY: 0, targetZ: 70, radius: 14, kind: 'vehicle_reach' },
    ],
  },
  {
    id: 'ocean_smuggle',
    title: 'Okean Layneri Kontrabandasi',
    district: 'ocean',
    reward: 5500,
    description: "Kema turargohidan katta kema yoki katerga chiqing va okean nuqtalarini aylanib chiqing!",
    steps: [
      { title: 'Kema Turargohiga (Port) boring', description: "Kema va katerlarga chiqish uchun G'arbiy portga boring", targetX: -522, targetY: 0, targetZ: 80, radius: 18, kind: 'reach' },
      { title: 'Janubiy Okean mayoqchasiga suzing', description: "Kemada janubiy okean nuqtasiga yeting", targetX: -580, targetY: 0, targetZ: 340, radius: 24, kind: 'boat_reach' },
      { title: 'Sharqiy portga qayting', description: "Yukni sharqiy okean nuqtasiga yetkazing", targetX: 570, targetY: 0, targetZ: 280, radius: 24, kind: 'boat_reach' },
    ],
  },
  {
    id: 'dubai_flight',
    title: 'Dubay va Qohira Osmon Parvozi',
    district: 'airport',
    reward: 8500,
    description: "Aeroportdan katta samolyotni Q tugmasi bilan ko'taring va Dubay hamda Qohira ustidan uchib o'ting!",
    steps: [
      { title: 'Aeroport uchish yo\'lagiga boring', description: "Katta samolyotga (E) chiqib Q bilan havoga ko'tariling", targetX: 390, targetY: 0, targetZ: 260, radius: 20, kind: 'reach' },
      { title: 'Dubay osmon halqasidan o\'ting', description: "Burj Dubay ustidagi havo halqasidan uching", targetX: 235, targetY: 55, targetZ: 35, radius: 30, kind: 'fly_ring' },
      { title: 'Qohira Piramidalari ustidan uching', description: "Giza piramidalari ustidan uchib o'ting", targetX: 360, targetY: 48, targetZ: -350, radius: 30, kind: 'fly_ring' },
    ],
  },
  {
    id: 'prison_escape',
    title: 'Qamoqdan Qochish (Maxsus Missiya)',
    district: 'prison',
    reward: 7500,
    description: "3D qamoqxona kameralaridan yashirin kalitni toping, tizimni o'chiring va ozodlikka chiqing!",
    steps: [
      { title: 'Kamera ventilyatsiyasidan kalit toping', description: "Qamoq hovlisidagi yashirin ventilyatsiya nuqtasiga boring", targetX: -14, targetY: 0, targetZ: -458, radius: 6, kind: 'escape_prison' },
      { title: 'Xavfsizlik terminalini buzing', description: "Qo'riqchi minorasi yonidagi terminalni o'chiring", targetX: 16, targetY: 0, targetZ: -438, radius: 6, kind: 'escape_prison' },
      { title: 'Darvozadan qochib shaharga chiqing', description: "Qamoqxona darvozasidan tashqaridagi qochish nuqtasiga yeting!", targetX: 0, targetY: 0, targetZ: -395, radius: 10, kind: 'escape_prison' },
    ],
  },
];

export function getDistrictAt(x: number, z: number): DistrictId {
  if (Math.abs(x) > 520 || Math.abs(z) > 520) return 'ocean';
  if (Math.abs(x) < 42 && z < -415 && z > -495) return 'prison';
  if (x > 255 && z > 130) return 'airport';
  if (x < -270 && z < -240) return 'rome';
  if (x > 270 && z < -240) return 'cairo';
  if (x > -100 && x < 160 && z > 240) return 'istanbul';
  if (x < -265 && z >= -130 && z <= 145) return 'newyork';
  if (x > -210 && x < 80 && z < -245) return 'london';
  if (x < -80 && z > 120) return 'vice';
  if (x < -80 && z < -110) return 'paris';
  if (x > 80 && z < -110) return 'tokyo';
  if (x > 110 && z >= -110 && z <= 140) return 'dubai';
  return 'tashkent';
}

export function buildOpenWorld(scene: THREE.Scene, maxAnisotropy: number): WorldData {
  const buildings: BuildingBox[] = [];
  const webAnchorMeshes: THREE.Object3D[] = [];
  const interactZones: InteractZone[] = [];
  const nightGlowMaterials: THREE.MeshStandardMaterial[] = [];
  const clouds: THREE.Group[] = [];

  const islandMin = -520;
  const islandMax = 520;
  const roadCoords = [-420, -280, -140, 0, 140, 280, 420];
  const trafficIntersections = [-280, -140, 0, 140, 280];
  const initialSceneChildCount = scene.children.length;

  const earthSurfaceGroup = new THREE.Group();
  const flatSurfaceGroup = earthSurfaceGroup;

  // 1. Vast Tropical Ocean
  const oceanGeo = new THREE.PlaneGeometry(3800, 3800, 48, 48);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: 0x06b6d4,
    roughness: 0.16,
    metalness: 0.25,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = -0.6;
  oceanMesh.receiveShadow = true;
  flatSurfaceGroup.add(oceanMesh);

  // Sandy Beach Rim & Solid 1040x1040 Urban Island
  const beach = new THREE.Mesh(
    new THREE.BoxGeometry(1068, 1.4, 1068),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.92, metalness: 0.02 })
  );
  beach.position.set(0, -0.78, 0);
  beach.receiveShadow = true;
  flatSurfaceGroup.add(beach);

  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(1040, 1.4, 1040),
    new THREE.MeshStandardMaterial({ color: 0x263238, roughness: 0.88, metalness: 0.05 })
  );
  ground.position.set(0, -0.7, 0);
  ground.receiveShadow = true;
  flatSurfaceGroup.add(ground);

  const addDistrictPad = (x: number, z: number, w: number, d: number, color: number) => {
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.88,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(x, 0.015, z);
    pad.receiveShadow = true;
    scene.add(pad);
  };

  addDistrictPad(-210, 220, 260, 260, 0x3b2f4a); // Vice Beach
  addDistrictPad(-210, -210, 240, 240, 0x3f3f46); // Paris
  addDistrictPad(210, -210, 240, 240, 0x1e1b2e); // Tokyo
  addDistrictPad(230, 35, 220, 190, 0x334155); // Dubai
  addDistrictPad(0, 0, 160, 160, 0x2c4a3e); // Tashkent green plaza
  addDistrictPad(-360, 20, 160, 220, 0x1f2937); // New York
  addDistrictPad(-360, -350, 180, 180, 0x57534e); // Rome stone
  addDistrictPad(360, -350, 200, 200, 0xd6b588); // Cairo desert sand
  addDistrictPad(40, 350, 220, 180, 0x374151); // Istanbul
  addDistrictPad(-40, -350, 180, 160, 0x334155); // London

  // =========================================================================
  // KEMA TURARGOHI (Real Multi-Slip Harbor Port & Lighthouse on West Coast)
  // =========================================================================
  const harborMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
  const woodPierMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });

  // Sea wall promenade
  const quay = new THREE.Mesh(new THREE.BoxGeometry(18, 0.8, 130), harborMat);
  quay.position.set(-516, 0.25, 85);
  quay.receiveShadow = true;
  scene.add(quay);

  // 3 Wooden/Concrete Mooring Piers extending into the Ocean
  [45, 85, 125].forEach((pz) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(58, 0.55, 10), woodPierMat);
    pier.position.set(-548, 0.22, pz);
    pier.receiveShadow = true;
    scene.add(pier);

    // Mooring bollards
    [-528, -545, -562, -574].forEach((bx) => {
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.35, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.3 })
      );
      bollard.position.set(bx, 0.85, pz - 4);
      scene.add(bollard);
    });
  });

  // Port Cargo Crane
  const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.6, roughness: 0.35 });
  const craneMast = new THREE.Mesh(new THREE.BoxGeometry(2.4, 24, 2.4), craneMat);
  craneMast.position.set(-515, 12, 135);
  const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(22, 1.8, 2.0), craneMat);
  craneBoom.position.set(-524, 23, 135);
  scene.add(craneMast, craneBoom);

  // Harbor Lighthouse with Glowing Beacon
  const lhBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 4.5, 22, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  lhBase.position.set(-515, 11, 32);
  const lhStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(3.5, 3.9, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  lhStripe.position.set(-515, 12, 32);
  const lhLight = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 2.0 })
  );
  lhLight.position.set(-515, 23.5, 32);
  scene.add(lhBase, lhStripe, lhLight);

  // =========================================================================
  // 2. PAVED ROAD GRID
  // =========================================================================
  const roadTex = createRoadTexture(maxAnisotropy);
  roadCoords.forEach((coord) => {
    const texNS = roadTex.clone();
    texNS.needsUpdate = true;
    texNS.repeat.set(1, 44);
    const roadNS = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 1020),
      new THREE.MeshStandardMaterial({
        map: texNS,
        roughness: 0.82,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    roadNS.rotation.x = -Math.PI / 2;
    roadNS.position.set(coord, 0.03, 0);
    roadNS.receiveShadow = true;
    scene.add(roadNS);

    const texEW = roadTex.clone();
    texEW.needsUpdate = true;
    texEW.repeat.set(1, 44);
    const roadEW = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 1020),
      new THREE.MeshStandardMaterial({
        map: texEW,
        roughness: 0.82,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    roadEW.rotation.x = -Math.PI / 2;
    roadEW.rotation.z = Math.PI / 2;
    roadEW.position.set(0, 0.035, coord);
    roadEW.receiveShadow = true;
    scene.add(roadEW);
  });

  // Helper to add solid collidable Empire-State / Art-Deco stepped skyscraper or building
  const addBuilding = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    baseHex: string,
    accentHex: string,
    neonStripHex?: number
  ) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const facadeTex = createBuildingFacadeTexture(baseHex, accentHex, true, maxAnisotropy);
    facadeTex.repeat.set(Math.max(1, Math.round(w / 14)), Math.max(1, Math.round(h / 18)));
    const bMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      roughness: 0.56,
      metalness: 0.16,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45, metalness: 0.38 });

    if (h >= 28) {
      // Empire State Art-Deco Stepped Skyscraper Format (Image 3)
      const podH = Math.min(8.5, h * 0.18);
      const midH = h * 0.62;
      const topH = h * 0.2;

      const podium = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, podH, d * 1.06), bMat);
      podium.position.set(0, podH / 2, 0);
      podium.castShadow = true;
      podium.receiveShadow = true;
      group.add(podium);

      const mainShaft = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, midH, d * 0.88), bMat);
      mainShaft.position.set(0, podH + midH / 2, 0);
      mainShaft.castShadow = true;
      mainShaft.receiveShadow = true;
      group.add(mainShaft);

      const setback1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.66, topH, d * 0.66), bMat);
      setback1.position.set(0, podH + midH + topH / 2, 0);
      setback1.castShadow = true;
      group.add(setback1);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 4.2, d * 0.42), trimMat);
      crown.position.set(0, podH + midH + topH + 2.1, 0);
      group.add(crown);

      if (h >= 42) {
        const spireMast = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.95, 16, 8),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.2 })
        );
        spireMast.position.set(0, podH + midH + topH + 12.2, 0);
        group.add(spireMast);
      }

      if (neonStripHex) {
        const neonMat = new THREE.MeshStandardMaterial({
          color: neonStripHex,
          emissive: neonStripHex,
          emissiveIntensity: 0.75,
          roughness: 0.2,
        });
        nightGlowMaterials.push(neonMat);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, 0.45, d * 0.68), neonMat);
        strip.position.set(0, podH + midH + topH - 0.3, 0);
        group.add(strip);
      }

      scene.add(group);
      webAnchorMeshes.push(mainShaft, setback1);
      buildings.push({
        minX: x - (w * 1.06) / 2,
        maxX: x + (w * 1.06) / 2,
        minZ: z - (d * 1.06) / 2,
        maxZ: z + (d * 1.06) / 2,
        height: h,
        mesh: mainShaft,
      });
      return group;
    }

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
    body.position.set(0, h / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), trimMat);
    roof.position.set(0, h + 0.4, 0);
    group.add(roof);

    if (neonStripHex) {
      const neonMat = new THREE.MeshStandardMaterial({
        color: neonStripHex,
        emissive: neonStripHex,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      });
      nightGlowMaterials.push(neonMat);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.48, d + 0.35), neonMat);
      strip.position.set(0, h - 0.6, 0);
      group.add(strip);
    }

    scene.add(group);
    webAnchorMeshes.push(body);
    buildings.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      height: h,
      mesh: body,
    });
    return group;
  };

  // Helper to add a 3D Sofa (Devan) inside buildings
  const add3DSofa = (parent: THREE.Group, sx: number, sz: number, rotY: number, colorHex = 0xe11d48) => {
    const sofa = new THREE.Group();
    sofa.position.set(sx, 0, sz);
    sofa.rotation.y = rotY;
    const fabMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.3), fabMat);
    base.position.y = 0.35;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.32), fabMat);
    back.position.set(0, 0.85, -0.48);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 1.3), fabMat);
    armL.position.set(-1.45, 0.6, 0);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 1.3), fabMat);
    armR.position.set(1.45, 0.6, 0);
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.9), woodMat);
    table.position.set(0, 0.25, 1.5);
    sofa.add(base, back, armL, armR, table);
    parent.add(sofa);
  };

  // Helper to build a Walk-In Enterable Building with open front door + walls + roof + furniture!
  const addWalkInBuilding = (
    cx: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    wallHex: number,
    trimHex: number,
    title: string
  ) => {
    const grp = new THREE.Group();
    grp.position.set(cx, 0, cz);
    const wallMat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.65 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
      depthWrite: false,
    });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });

    // Tiled Floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), floorMat);
    floor.position.y = 0.08;
    floor.receiveShadow = true;
    grp.add(floor);

    // Back Wall
    const backW = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.5), wallMat);
    backW.position.set(0, h / 2, -d / 2);
    grp.add(backW);
    buildings.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2 - 0.3, maxZ: cz - d / 2 + 0.3, height: h, mesh: backW });

    // Left & Right Walls (glass upper + solid lower)
    [-w / 2, w / 2].forEach((wx) => {
      const sideLow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.4, d), wallMat);
      sideLow.position.set(wx, 0.7, 0);
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.2, h - 1.4, d), glassMat);
      sideGlass.position.set(wx, 1.4 + (h - 1.4) / 2, 0);
      grp.add(sideLow, sideGlass);
      buildings.push({ minX: cx + wx - 0.3, maxX: cx + wx + 0.3, minZ: cz - d / 2, maxZ: cz + d / 2, height: h, mesh: sideLow });
    });

    // Front Left & Right wing walls leaving wide 6m center doorway OPEN to walk inside!
    const wingW = (w - 6) / 2;
    if (wingW > 0.5) {
      [-w / 2 + wingW / 2, w / 2 - wingW / 2].forEach((fx) => {
        const fw = new THREE.Mesh(new THREE.BoxGeometry(wingW, h, 0.5), wallMat);
        fw.position.set(fx, h / 2, d / 2);
        grp.add(fw);
        buildings.push({ minX: cx + fx - wingW / 2, maxX: cx + fx + wingW / 2, minZ: cz + d / 2 - 0.3, maxZ: cz + d / 2 + 0.3, height: h, mesh: fw });
      });
    }

    // Roof + Signboard
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.7, d + 0.8), new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.4 }));
    roof.position.set(0, h + 0.35, 0);
    grp.add(roof);
    webAnchorMeshes.push(roof);

    const signTex = createSignTexture(title, '#0f172a', '#ffffff');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(14, w * 0.85), 2.5), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, h + 1.8, d / 2 + 0.2);
    grp.add(sign);

    // Interior warm ceiling light
    const lightBulb = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.5, 0.15, 0.8),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.4 })
    );
    lightBulb.position.set(0, h - 0.2, 0);
    grp.add(lightBulb);

    scene.add(grp);
    return grp;
  };

  // =========================================================================
  // ENTERABLE HOTEL WITH 3D SOFAS & GUEST ROOMS (Mehmonxona & Devanlar)
  // =========================================================================
  const hotel = addWalkInBuilding(-55, 25, 22, 6.2, 18, 0xfdf2f8, 0xff3b9a, 'VICE GRAND MEHMONXONA');
  // Reception desk
  const desk = new THREE.Mesh(new THREE.BoxGeometry(5, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 }));
  desk.position.set(5.5, 0.6, 2);
  hotel.add(desk);
  // 3D Sofas (Devanlar) in lobby!
  add3DSofa(hotel, -5.5, 1.5, Math.PI / 2, 0xff3b9a);
  add3DSofa(hotel, 0, -4.5, 0, 0x06b6d4);
  // 2 Furnished Guest Beds (Mehmonxona yotoq xonalari)
  [-6.8, 6.8].forEach((bx) => {
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 4.2), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 }));
    bedFrame.position.set(bx, 0.35, -5.8);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.35, 3.8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
    mattress.position.set(bx, 0.7, -5.8);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.75), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.8 }));
    pillow.position.set(bx, 0.95, -7.1);
    hotel.add(bedFrame, mattress, pillow);
  });
  interactZones.push({
    id: 'hotel_lounge',
    type: 'hotel_sofa',
    title: 'Mehmonxona & Devan',
    subtitle: 'Dam olish va jonni 100% tiklash',
    x: -55,
    y: 0,
    z: 22,
    radius: 6.5,
    district: 'tashkent',
  });

  // =========================================================================
  // ENTERABLE CLOTHING STORE (Kiyim Do'koni - Sotib olish mumkin!)
  // =========================================================================
  const boutique = addWalkInBuilding(-22, 58, 16, 5.5, 14, 0xeff6ff, 0x06b6d4, "KIYIM DO'KONI (FASHION)");
  add3DSofa(boutique, -4, -3.5, 0, 0xa855f7);
  // Clothing display racks inside
  [0xff3b9a, 0x06b6d4, 0xfacc15, 0x10b981].forEach((col, i) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
    rack.position.set(-4.5 + i * 3, 1.1, -1.5);
    boutique.add(rack);
  });
  interactZones.push({
    id: 'shop_clothes_vice',
    type: 'shop_clothes',
    title: "VICE KIYIM DO'KONI",
    subtitle: 'Pulga yangi kiyimlar sotib olish',
    x: -22,
    y: 0,
    z: 58,
    radius: 6.5,
    district: 'tashkent',
  });

  // =========================================================================
  // ENTERABLE AMMU-NATION & RESTAURANTS (Inside Interiors)
  // =========================================================================
  const gunShop = addWalkInBuilding(-65, 65, 16, 5.8, 14, 0x450a0a, 0xef4444, "AMMU-NATION QUROL DO'KONI");
  const gunCounter = new THREE.Mesh(new THREE.BoxGeometry(8, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  gunCounter.position.set(0, 0.6, -2.5);
  gunShop.add(gunCounter);
  interactZones.push({
    id: 'shop_ammu',
    type: 'shop_weapons',
    title: "AMMU-NATION DO'KONI",
    subtitle: 'Qurollar va zirh sotib olish',
    x: -65,
    y: 0,
    z: 65,
    radius: 6.5,
    district: 'vice',
  });

  const burgerRest = addWalkInBuilding(-110, 65, 16, 5.5, 14, 0x7c2d12, 0xfacc15, 'BURGER SHOT RESTORAN');
  add3DSofa(burgerRest, -4, -2, 0, 0xf97316);
  add3DSofa(burgerRest, 4, -2, 0, 0xf97316);
  interactZones.push({
    id: 'rest_burger',
    type: 'restaurant',
    title: 'BURGER SHOT RESTORAN',
    subtitle: 'Ovqatlanish va jon tiklash (+HP)',
    x: -110,
    y: 0,
    z: 65,
    radius: 6.5,
    district: 'vice',
  });

  // =========================================================================
  // VICE MARKAZIY PARKI (Park with Lawns, Fountain, Benches & Trees)
  // =========================================================================
  const parkGroup = new THREE.Group();
  parkGroup.position.set(68, 0, 68);
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(88, 88),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.025;
  lawn.receiveShadow = true;
  parkGroup.add(lawn);

  // Paved cross walkways
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8 });
  const pathH = new THREE.Mesh(new THREE.PlaneGeometry(88, 7), pathMat);
  pathH.rotation.x = -Math.PI / 2;
  pathH.position.y = 0.032;
  const pathV = new THREE.Mesh(new THREE.PlaneGeometry(7, 88), pathMat);
  pathV.rotation.x = -Math.PI / 2;
  pathV.position.y = 0.033;
  parkGroup.add(pathH, pathV);

  // Park center fountain
  const pFountain = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 1.1, 20), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
  pFountain.position.y = 0.55;
  const pWater = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1.2, 20), new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, clearcoat: 1 }));
  pWater.position.y = 0.58;
  parkGroup.add(pFountain, pWater);

  // 8 3D Park Benches (Skameykalar)
  const benchWood = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
  const benchIron = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7 });
  [
    [-16, -6, 0],
    [16, -6, 0],
    [-16, 6, Math.PI],
    [16, 6, Math.PI],
    [-6, -18, Math.PI / 2],
    [6, -18, -Math.PI / 2],
    [-6, 18, Math.PI / 2],
    [6, 18, -Math.PI / 2],
  ].forEach(([bx, bz, ry]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = ry;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.9), benchWood);
    seat.position.y = 0.55;
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.16), benchWood);
    back.position.set(0, 0.9, -0.4);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.8), benchIron);
    legL.position.set(-1.3, 0.28, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.8), benchIron);
    legR.position.set(1.3, 0.28, 0);
    bench.add(seat, back, legL, legR);
    parkGroup.add(bench);
  });
  scene.add(parkGroup);

  // =========================================================================
  // 12 CITIES & DENSE REALISTIC SKYLINE FILLING EMPTY BLOCKS
  // =========================================================================
  const viceColors = [
    ['#f472b6', '#06b6d4', 0xff3b9a],
    ['#38bdf8', '#fde047', 0x00e5ff],
    ['#fb923c', '#f43f5e', 0xfacc15],
    ['#a78bfa', '#22d3ee', 0xe879f9],
  ] as const;

  // Vice Beach buildings
  [
    [-210, 210, 28, 42, 26],
    [-210, 350, 26, 36, 24],
    [-350, 210, 26, 48, 26],
    [-350, 350, 28, 38, 26],
    [-70, 210, 24, 34, 24],
    [-470, 210, 24, 32, 24],
    [-470, 350, 24, 44, 24],
    [-350, 470, 26, 34, 24],
    [-210, 470, 26, 30, 24],
    [-70, 470, 26, 36, 24],
  ].forEach(([bx, bz, bw, bh, bd], i) => {
    const [b, a, n] = viceColors[i % viceColors.length];
    addBuilding(bx, bz, bw, bh, bd, b, a, n);
  });

  // Paris Eiffel Tower + Haussmann fill
  const eiffel = new THREE.Group();
  eiffel.position.set(-210, 0, -210);
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x78553a, metalness: 0.72, roughness: 0.35 });
  const eiffelGlow = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 });
  nightGlowMaterials.push(eiffelGlow);
  [
    [-8, -8],
    [8, -8],
    [-8, 8],
    [8, 8],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 28, 2.8), ironMat);
    leg.position.set(lx * 0.65, 13, lz * 0.65);
    leg.lookAt(0, 30, 0);
    leg.castShadow = true;
    eiffel.add(leg);
  });
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(13, 1.6, 13), ironMat);
  deck1.position.set(0, 24, 0);
  const midShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 5.2, 30, 4), ironMat);
  midShaft.rotation.y = Math.PI / 4;
  midShaft.position.set(0, 40, 0);
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(7, 1.4, 7), eiffelGlow);
  deck2.position.set(0, 55, 0);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.0, 36, 4), ironMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, 73, 0);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 10), eiffelGlow);
  beacon.position.set(0, 91, 0);
  eiffel.add(deck1, midShaft, deck2, spire, beacon);
  scene.add(eiffel);
  webAnchorMeshes.push(midShaft, spire);
  buildings.push({ minX: -220, maxX: -200, minZ: -220, maxZ: -200, height: 92, mesh: midShaft });

  [
    [-210, -70, 26, 26, 26],
    [-70, -210, 26, 28, 26],
    [-350, -210, 28, 26, 24],
    [-210, -350, 26, 24, 26],
    [-470, -210, 24, 26, 24],
    [-210, -470, 26, 24, 24],
    [-70, -70, 24, 28, 24],
  ].forEach(([bx, bz, bw, bh, bd]) => {
    addBuilding(bx, bz, bw, bh, bd, '#d6cfc2', '#52525b', 0xfbbf24);
  });

  // Tokyo Tower + Neon skyscrapers filling empty Tokyo/North-East blocks
  const tokyoTower = new THREE.Group();
  tokyoTower.position.set(210, 0, -210);
  const redSteel = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.6, roughness: 0.35 });
  const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5, roughness: 0.4 });
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(5, 10, 28, 4), redSteel);
  tBase.position.y = 14;
  const tMid = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 5, 28, 4), whiteSteel);
  tMid.position.y = 42;
  const tTop = new THREE.Mesh(new THREE.ConeGeometry(2.6, 32, 4), redSteel);
  tTop.position.y = 72;
  tokyoTower.add(tBase, tMid, tTop);
  scene.add(tokyoTower);
  webAnchorMeshes.push(tBase, tMid);
  buildings.push({ minX: 200, maxX: 220, minZ: -220, maxZ: -200, height: 88, mesh: tMid });

  [
    [210, -70, 26, 52, 26],
    [350, -210, 28, 62, 26],
    [70, -210, 26, 48, 26],
    [210, -350, 26, 56, 26],
    [470, -210, 24, 46, 24],
    [210, -470, 24, 44, 24],
    [70, -470, 24, 38, 24],
    [470, -70, 24, 42, 24],
  ].forEach(([bx, bz, bw, bh, bd], idx) => {
    addBuilding(bx, bz, bw, bh, bd, '#1e1b4b', '#ec4899', idx % 2 === 0 ? 0x00e5ff : 0xff3b9a);
  });

  // Dubai Burj + Gold Skyline
  const burj = new THREE.Group();
  burj.position.set(235, 0, 35);
  const glassGold = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.12, clearcoat: 1.0 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(10, 12.5, 34, 6), glassGold);
  tier1.position.y = 17;
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 9.5, 36, 6), glassGold);
  tier2.position.y = 52;
  const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 6.2, 36, 6), glassGold);
  tier3.position.y = 88;
  const burjSpire = new THREE.Mesh(new THREE.ConeGeometry(2.8, 38, 6), goldTrim);
  burjSpire.position.set(0, 125, 0);
  burj.add(tier1, tier2, tier3, burjSpire);
  scene.add(burj);
  webAnchorMeshes.push(tier1, tier2, tier3);
  buildings.push({ minX: 223, maxX: 247, minZ: 23, maxZ: 47, height: 144, mesh: tier1 });

  [
    [350, -70, 28, 56, 26],
    [350, 70, 28, 64, 26],
    [470, 0, 24, 52, 24],
    [470, 70, 24, 48, 24],
    [210, 210, 26, 44, 26],
    [210, 350, 26, 40, 26],
    [210, 470, 24, 34, 24],
  ].forEach(([bx, bz, bw, bh, bd]) => {
    addBuilding(bx, bz, bw, bh, bd, '#0f172a', '#eab308', 0xfacc15);
  });

  // Tashkent Registon + TV Tower
  const registon = new THREE.Group();
  registon.position.set(-48, 0, -48);
  const sandStone = new THREE.MeshStandardMaterial({ color: 0xe7d3b1, roughness: 0.75 });
  const turquoiseDome = new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, metalness: 0.35, roughness: 0.22, clearcoat: 0.85 });
  const rBase = new THREE.Mesh(new THREE.BoxGeometry(22, 13, 18), sandStone);
  rBase.position.y = 6.5;
  const rPortal = new THREE.Mesh(new THREE.BoxGeometry(11, 17, 4), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }));
  rPortal.position.set(0, 8.5, 8.5);
  const rDome = new THREE.Mesh(new THREE.SphereGeometry(6.2, 18, 14), turquoiseDome);
  rDome.position.set(0, 17, -1);
  registon.add(rBase, rPortal, rDome);
  scene.add(registon);
  webAnchorMeshes.push(rBase);
  buildings.push({ minX: -59, maxX: -37, minZ: -57, maxZ: -39, height: 23, mesh: rBase });

  const tvTower = new THREE.Group();
  tvTower.position.set(48, 0, -48);
  const tvShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4.5, 58, 8), whiteSteel);
  tvShaft.position.y = 29;
  const tvPod = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 5.2, 6, 12), turquoiseDome);
  tvPod.position.y = 48;
  const tvNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.2, 26, 8), goldTrim);
  tvNeedle.position.y = 71;
  tvTower.add(tvShaft, tvPod, tvNeedle);
  scene.add(tvTower);
  webAnchorMeshes.push(tvShaft, tvPod);
  buildings.push({ minX: 42, maxX: 54, minZ: -54, maxZ: -42, height: 84, mesh: tvShaft });

  const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
  fountainBase.position.set(0, 0.6, 0);
  const fountainWater = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 1.3, 24), new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, roughness: 0.1, clearcoat: 1 }));
  fountainWater.position.set(0, 0.62, 0);
  scene.add(fountainBase, fountainWater);

  // London Big Ben + London Eye + Surrounding Buildings
  const bigBen = new THREE.Group();
  bigBen.position.set(-70, 0, -350);
  const benStone = new THREE.MeshStandardMaterial({ color: 0xc2a878, roughness: 0.72 });
  const benShaft = new THREE.Mesh(new THREE.BoxGeometry(10, 44, 10), benStone);
  benShaft.position.y = 22;
  const clockFaceMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.7 });
  nightGlowMaterials.push(clockFaceMat);
  const clockBox = new THREE.Mesh(new THREE.BoxGeometry(10.5, 7.5, 10.5), clockFaceMat);
  clockBox.position.y = 42;
  const benRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 14, 4), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 }));
  benRoof.rotation.y = Math.PI / 4;
  benRoof.position.y = 53;
  bigBen.add(benShaft, clockBox, benRoof);
  scene.add(bigBen);
  webAnchorMeshes.push(benShaft);
  buildings.push({ minX: -75, maxX: -65, minZ: -355, maxZ: -345, height: 60, mesh: benShaft });

  const eye = new THREE.Group();
  eye.position.set(70, 0, -350);
  const eyeRing = new THREE.Mesh(
    new THREE.TorusGeometry(24, 1.1, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x38bdf8, emissiveIntensity: 0.55 })
  );
  eyeRing.position.y = 28;
  const eyeLegL = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 30, 8), whiteSteel);
  eyeLegL.position.set(-7, 14, 0);
  eyeLegL.rotation.z = -0.25;
  const eyeLegR = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 30, 8), whiteSteel);
  eyeLegR.position.set(7, 14, 0);
  eyeLegR.rotation.z = 0.25;
  eye.add(eyeRing, eyeLegL, eyeLegR);
  scene.add(eye);
  webAnchorMeshes.push(eyeRing);

  // New York Statue of Liberty + Manhattan Towers
  const liberty = new THREE.Group();
  liberty.position.set(-360, 0, 70);
  const pedMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.45, metalness: 0.35 });
  const ped = new THREE.Mesh(new THREE.BoxGeometry(14, 18, 14), pedMat);
  ped.position.y = 9;
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.8, 22, 10), copperMat);
  robe.position.y = 29;
  const libHead = new THREE.Mesh(new THREE.SphereGeometry(2.1, 12, 12), copperMat);
  libHead.position.y = 42;
  const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 10, 8), goldTrim);
  torch.position.set(3.2, 45, 0);
  liberty.add(ped, robe, libHead, torch);
  scene.add(liberty);
  webAnchorMeshes.push(ped, robe);
  buildings.push({ minX: -367, maxX: -353, minZ: 63, maxZ: 77, height: 50, mesh: ped });

  // New York Empire State Building (1931 Image 3 Format) + Manhattan Towers
  addBuilding(-355, -55, 28, 98, 28, '#9ca3af', '#cbd5e1', 0xfef08a);

  [
    [-350, -95, 24, 62, 24],
    [-470, -70, 24, 68, 24],
    [-470, 70, 24, 58, 24],
    [-350, -470, 24, 46, 24],
    [-470, -350, 24, 42, 24],
    [-470, -470, 24, 48, 24],
  ].forEach(([bx, bz, bw, bh, bd]) => {
    addBuilding(bx, bz, bw, bh, bd, '#94a3b8', '#e2e8f0', 0x38bdf8);
  });

  // Rome Colosseum
  const colosseum = new THREE.Group();
  colosseum.position.set(-360, 0, -350);
  const travertine = new THREE.MeshStandardMaterial({ color: 0xe7d3b1, roughness: 0.78 });
  const colWall = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 18, 24, 1, true), travertine);
  colWall.material.side = THREE.DoubleSide;
  colWall.position.y = 9;
  const colTier = new THREE.Mesh(new THREE.TorusGeometry(28, 2.2, 8, 24), travertine);
  colTier.rotation.x = Math.PI / 2;
  colTier.position.y = 18;
  colosseum.add(colWall, colTier);
  scene.add(colosseum);
  webAnchorMeshes.push(colWall);
  buildings.push({ minX: -386, maxX: -334, minZ: -376, maxZ: -324, height: 19, mesh: colWall });

  // Cairo Pyramids
  const pyramidMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 });
  [
    [350, -350, 34, 46],
    [435, -370, 24, 32],
    [380, -440, 18, 24],
  ].forEach(([px, pz, rad, h]) => {
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 4), pyramidMat);
    pyr.rotation.y = Math.PI / 4;
    pyr.position.set(px, h / 2, pz);
    pyr.castShadow = true;
    scene.add(pyr);
    webAnchorMeshes.push(pyr);
    const half = rad * 0.68;
    buildings.push({ minX: px - half, maxX: px + half, minZ: pz - half, maxZ: pz + half, height: h, mesh: pyr });
  });

  // Istanbul Blue Mosque + Residential Blocks
  const mosque = new THREE.Group();
  mosque.position.set(45, 0, 350);
  const mBase = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 26), sandStone);
  mBase.position.y = 6;
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(9, 18, 12), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }));
  mDome.position.y = 14;
  mosque.add(mBase, mDome);
  [
    [-14, -12],
    [14, -12],
    [-14, 12],
    [14, 12],
  ].forEach(([mx, mz]) => {
    const minaret = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 28, 10), whiteSteel);
    minaret.position.set(mx, 14, mz);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(1.2, 5, 10), goldTrim);
    tip.position.set(mx, 30.5, mz);
    mosque.add(minaret, tip);
  });
  scene.add(mosque);
  webAnchorMeshes.push(mBase);
  buildings.push({ minX: 30, maxX: 60, minZ: 337, maxZ: 363, height: 22, mesh: mBase });

  addBuilding(-70, 350, 24, 34, 24, '#be185d', '#facc15', 0xfacc15);
  addBuilding(170, 350, 24, 38, 24, '#0f766e', '#f8fafc', 0x2dd4bf);
  addBuilding(70, 470, 26, 32, 24, '#334155', '#38bdf8', 0x38bdf8);

  // =========================================================================
  // AIRPORT RUNWAY, TOWER & HANGARS
  // =========================================================================
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 250),
    new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(390, 0.045, 310);
  runway.receiveShadow = true;
  scene.add(runway);

  for (let rz = 200; rz <= 425; rz += 18) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 8), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(390, 0.055, rz);
    scene.add(stripe);
  }
  addBuilding(325, 350, 20, 34, 20, '#334155', '#38bdf8', 0x38bdf8);
  addBuilding(325, 220, 32, 14, 26, '#475569', '#facc15');
  addBuilding(470, 350, 22, 16, 28, '#334155', '#f97316');

  // =========================================================================
  // 3D QAMOQ XONALARI (Walk-In 3D Prison Cells with Steel Bars & Bunk Beds)
  // =========================================================================
  const prisonCenter = { x: 0, z: -455 };
  const prisonWallMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const steelBarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const prisonFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(68, 64),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  prisonFloor.rotation.x = -Math.PI / 2;
  prisonFloor.position.set(0, 0.02, -455);
  scene.add(prisonFloor);

  const addPrisonWall = (wx: number, wz: number, ww: number, wd: number, wh = 8) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), prisonWallMat);
    wall.position.set(wx, wh / 2, wz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);
    webAnchorMeshes.push(wall);
    buildings.push({ minX: wx - ww / 2, maxX: wx + ww / 2, minZ: wz - wd / 2, maxZ: wz + wd / 2, height: wh, mesh: wall });
  };
  addPrisonWall(0, -487, 68, 2.4);
  addPrisonWall(-34, -455, 2.4, 64);
  addPrisonWall(34, -455, 2.4, 64);
  addPrisonWall(-21, -423, 26, 2.4);
  addPrisonWall(21, -423, 26, 2.4);

  // 4 Detailed 3D Cell Rooms (Qamoq xonalari) along North cellblock (-475)
  const cellRoof = new THREE.Mesh(new THREE.BoxGeometry(42, 0.6, 13), prisonWallMat);
  cellRoof.position.set(0, 5.2, -475);
  scene.add(cellRoof);
  const cellBack = new THREE.Mesh(new THREE.BoxGeometry(42, 5, 0.6), prisonWallMat);
  cellBack.position.set(0, 2.5, -481);
  scene.add(cellBack);
  buildings.push({ minX: -21, maxX: 21, minZ: -481.4, maxZ: -480.6, height: 5, mesh: cellBack });

  const rightEndDiv = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 12), prisonWallMat);
  rightEndDiv.position.set(20, 2.5, -475);
  scene.add(rightEndDiv);
  buildings.push({ minX: 19.7, maxX: 20.3, minZ: -481, maxZ: -469, height: 5, mesh: rightEndDiv });

  const sofaMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.78 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const cellLampMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.3 });

  [-15, -5, 5, 15].forEach((cx, idx) => {
    // Divider walls between cells with collision
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 12), prisonWallMat);
    div.position.set(cx - 5, 2.5, -475);
    scene.add(div);
    buildings.push({ minX: cx - 5.3, maxX: cx - 4.7, minZ: -481, maxZ: -469, height: 5, mesh: div });

    // Front steel bars leaving a clean 2.6m walk-in doorway in each cell
    for (let bx = -4; bx <= 4; bx += 1.0) {
      if (Math.abs(bx) < 1.5) continue;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 8), steelBarMat);
      bar.position.set(cx + bx, 2.5, -469);
      scene.add(bar);
    }
    buildings.push({ minX: cx - 4.8, maxX: cx - 1.5, minZ: -469.3, maxZ: -468.7, height: 5, mesh: div });
    buildings.push({ minX: cx + 1.5, maxX: cx + 4.8, minZ: -469.3, maxZ: -468.7, height: 5, mesh: div });

    // Realistic 3D Prison Sofa/Bed (Devan / Yotoq) + Mattress + Blanket + Pillow
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.48, 4.4), steelBarMat);
    bedFrame.position.set(cx - 2.6, 0.45, -476.2);
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 4.1), sofaMat);
    cushion.position.set(cx - 2.6, 0.82, -476.2);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 4.1), sofaMat);
    sofaBack.position.set(cx - 3.6, 1.15, -476.2);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.14, 2.4), blanketMat);
    blanket.position.set(cx - 2.6, 0.99, -475.3);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.85), mattressMat);
    pillow.position.set(cx - 2.6, 1.04, -477.7);
    const upperBunk = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.26, 4.2), sofaMat);
    upperBunk.position.set(cx - 2.6, 2.45, -476.2);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.4), cellLampMat);
    lamp.position.set(cx, 4.82, -475);
    scene.add(bedFrame, cushion, sofaBack, blanket, pillow, upperBunk, lamp);

    interactZones.push({
      id: `prison_bed_${idx}`,
      type: 'prison_bed',
      title: `Qamoq xonasi #${idx + 1} devani`,
      subtitle: 'Devanga yotish — 1 kundan keyin qamoqdan chiqish',
      x: cx - 1.5,
      y: 0,
      z: -475.8,
      radius: 5.2,
      district: 'prison',
    });
  });

  // Guard Watchtowers
  [
    [-31, -426],
    [31, -426],
  ].forEach(([tx, tz]) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(5, 13, 5), prisonWallMat);
    tower.position.set(tx, 6.5, tz);
    const spot = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.5 })
    );
    spot.position.set(tx, 13.5, tz);
    scene.add(tower, spot);
  });

  // =========================================================================
  // 3D VOLUMETRIC CLOUDS IN THE SKY (Osmon bulutlari 3D)
  // =========================================================================
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.92,
  });
  for (let i = 0; i < 28; i++) {
    const cGrp = new THREE.Group();
    const puffs = 4 + (i % 4);
    for (let p = 0; p < puffs; p++) {
      const r = 7 + ((i + p) % 5) * 2.4;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.scale.set(1.4, 0.72, 1.15);
      puff.position.set((p - puffs / 2) * 8.5, ((p % 2) * 2.5), ((p % 3) - 1) * 4.5);
      cGrp.add(puff);
    }
    const cx = -650 + ((i * 193) % 1300);
    const cz = -650 + ((i * 277) % 1300);
    const cy = 105 + (i % 6) * 14;
    cGrp.position.set(cx, cy, cz);
    scene.add(cGrp);
    clouds.push(cGrp);
  }

  // =========================================================================
  // RAILWAY LOOP & 8 TRAIN STATIONS
  // =========================================================================
  const railRadius = 445;
  const railGeo = new THREE.TorusGeometry(railRadius, 0.65, 8, 120);
  railGeo.rotateX(Math.PI / 2);
  const railMesh = new THREE.Mesh(railGeo, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 }));
  railMesh.position.y = 0.25;
  scene.add(railMesh);

  const stationAngles = [0.2, 0.85, 1.55, 2.35, 3.15, 3.9, 4.7, 5.5];
  const stationNames = [
    'Dubay Bekati',
    'Aeroport Bekati',
    'Istanbul Bekati',
    'Vice Beach Bekati',
    'Nyu-York Bekati',
    'Rim & Parij Bekati',
    'London Bekati',
    'Qohira & Tokio Bekati',
  ];
  const stationDistricts: DistrictId[] = ['dubai', 'airport', 'istanbul', 'vice', 'newyork', 'rome', 'london', 'cairo'];

  stationAngles.forEach((ang, idx) => {
    const sx = Math.cos(ang) * (railRadius - 12);
    const sz = Math.sin(ang) * (railRadius - 12);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(12, 1.0, 24), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
    plat.position.set(sx, 0.5, sz);
    plat.rotation.y = -ang;
    scene.add(plat);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.35, 20),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.45 })
    );
    canopy.position.set(sx, 4.5, sz);
    canopy.rotation.y = -ang;
    scene.add(canopy);

    interactZones.push({
      id: `station_${idx}`,
      type: 'station',
      title: stationNames[idx],
      subtitle: 'Poyezd bekati — E bosib poyezdga chiqing',
      x: sx,
      y: 0,
      z: sz,
      radius: 12,
      district: stationDistricts[idx],
    });
  });

  // =========================================================================
  // ADDITIONAL SHOPS, RESTAURANTS & GARAGES
  // =========================================================================
  const addInteractiveLandmark = (
    id: string,
    type: InteractZone['type'],
    title: string,
    subtitle: string,
    x: number,
    z: number,
    colorHex: string,
    markerHex: number,
    district: DistrictId
  ) => {
    const grp = addBuilding(x, z, 15, 8, 12, colorHex, '#ffffff', markerHex);
    const signTex = createSignTexture(title, '#0f172a', '#ffffff');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.8), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 6.5, 6.2);
    grp.add(sign);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.8, 3.6, 28),
      new THREE.MeshBasicMaterial({ color: markerHex, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.08, z + 10);
    scene.add(ring);

    interactZones.push({
      id,
      type,
      title,
      subtitle,
      x,
      y: 0,
      z: z + 10,
      radius: 6.5,
      district,
    });
  };

  addInteractiveLandmark('shop_tokyo', 'shop_weapons', 'TOKIO TECH QUROL', 'Qurol va zaryad do\'koni', 175, -175, '#4c1d95', 0xa855f7, 'tokyo');
  addInteractiveLandmark('shop_ny', 'shop_weapons', 'NYU-YORK ARSENAL', 'Qurol va zirh do\'koni', -315, 25, '#1e3a8a', 0x3b82f6, 'newyork');
  addInteractiveLandmark('rest_plov', 'restaurant', 'TOSHKENT OSH MARKAZI', 'Milliy osh va jon tiklash (+HP)', 22, -88, '#047857', 0x10b981, 'tashkent');
  addInteractiveLandmark('rest_paris', 'restaurant', 'PARIS CAFE BISTRO', 'Fransuz taomlari (+HP)', -165, -165, '#be185d', 0xf472b6, 'paris');
  addInteractiveLandmark('rest_rome', 'restaurant', 'ROMA PIZZERIA', 'Italyan taomlari (+HP)', -315, -315, '#b45309', 0xf97316, 'rome');
  addInteractiveLandmark('garage_vice', 'garage', 'VICE CUSTOMS GARAJ', 'Mashina tyuningi, rang va nitro', -65, 115, '#0e7490', 0x00e5ff, 'vice');
  addInteractiveLandmark('garage_dubai', 'garage', 'DUBAI VIP GARAGE', 'Superkar tyuning markazi', 180, 65, '#b45309', 0xfacc15, 'dubai');

  interactZones.push(
    { id: 'prison_vent', type: 'prison_vent', title: 'Yashirin Ventilyatsiya', subtitle: 'Qamoq kalitini olish', x: -14, y: 0, z: -458, radius: 5, district: 'prison' },
    { id: 'prison_term', type: 'prison_terminal', title: 'Xavfsizlik Terminali', subtitle: 'Darvozani ochish', x: 16, y: 0, z: -438, radius: 5, district: 'prison' }
  );

  // =========================================================================
  // INSTANCED PALM & PARK TREES + STREETLAMPS
  // =========================================================================
  const palmPositions: [number, number][] = [];
  for (let i = -480; i <= 480; i += 48) {
    if (Math.abs(i) > 35) {
      palmPositions.push([-502, i], [i, 502], [502, i]);
    }
  }
  for (let z = 75; z <= 420; z += 46) {
    palmPositions.push([-155, z], [-125, z]);
  }
  // Park trees around Vice Markaziy Parki (68, 68)
  [
    [35, 35],
    [100, 35],
    [35, 100],
    [100, 100],
    [45, 85],
    [90, 45],
    [-24, 24],
    [24, -24],
  ].forEach(([tx, tz]) => palmPositions.push([tx, tz]));

  const trunkGeo = new THREE.CylinderGeometry(0.3, 0.48, 8, 7);
  trunkGeo.translate(0, 4, 0);
  const trunksInst = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }), palmPositions.length);
  trunksInst.castShadow = true;

  const crownGeo = new THREE.ConeGeometry(3.4, 2.6, 7);
  crownGeo.translate(0, 8.6, 0);
  const crownsInst = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }), palmPositions.length);
  crownsInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  palmPositions.forEach(([px, pz], idx) => {
    const s = 0.85 + (idx % 5) * 0.08;
    dummy.position.set(px, 0, pz);
    dummy.rotation.y = idx * 0.7;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunksInst.setMatrixAt(idx, dummy.matrix);
    crownsInst.setMatrixAt(idx, dummy.matrix);
    cColor.setHSL(0.35 + (idx % 3) * 0.02, 0.72, 0.36);
    crownsInst.setColorAt(idx, cColor);
  });
  trunksInst.computeBoundingSphere();
  crownsInst.computeBoundingSphere();
  scene.add(trunksInst, crownsInst);

  // Streetlamps
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });
  const lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.8 });
  nightGlowMaterials.push(lampBulbMat);

  const lampPositions: [number, number][] = [];
  for (let c = -360; c <= 360; c += 120) {
    lampPositions.push([-128, c], [128, c], [c, -128], [c, 128]);
  }
  const poleGeo = new THREE.CylinderGeometry(0.12, 0.18, 6.2, 6);
  poleGeo.translate(0, 3.1, 0);
  const bulbGeo = new THREE.SphereGeometry(0.42, 8, 8);
  bulbGeo.translate(0, 6.3, 0);

  const polesInst = new THREE.InstancedMesh(poleGeo, lampPoleMat, lampPositions.length);
  const bulbsInst = new THREE.InstancedMesh(bulbGeo, lampBulbMat, lampPositions.length);
  lampPositions.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 0, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    polesInst.setMatrixAt(i, dummy.matrix);
    bulbsInst.setMatrixAt(i, dummy.matrix);
  });
  polesInst.computeBoundingSphere();
  bulbsInst.computeBoundingSphere();
  scene.add(polesInst, bulbsInst);

  // =========================================================================
  // REALISTIC 3D TRAFFIC LIGHTS & CROSSWALKS AT ROAD INTERSECTIONS (Svetaforlar)
  // =========================================================================
  const trafficLightMats: TrafficLightMaterials = {
    nsRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.15 }),
    nsYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.15 }),
    nsGreen: new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.4 }),
    ewRed: new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.4 }),
    ewYellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.15 }),
    ewGreen: new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.15 }),
  };

  const gantrySteelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.35 });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.5, metalness: 0.5 });
  const crosswalkMat = new THREE.MeshBasicMaterial({
    color: 0xf1f5f9,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });

  trafficIntersections.forEach((ix) => {
    trafficIntersections.forEach((iz) => {
      // Crosswalk zebra markings on 4 road approaches
      for (let s = -6; s <= 6; s += 2.4) {
        const zN = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.2), crosswalkMat);
        zN.rotation.x = -Math.PI / 2;
        zN.position.set(ix + s, 0.055, iz - 11);
        const zS = zN.clone();
        zS.position.set(ix + s, 0.055, iz + 11);
        const zW = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.1), crosswalkMat);
        zW.rotation.x = -Math.PI / 2;
        zW.position.set(ix - 11, 0.055, iz + s);
        const zE = zW.clone();
        zE.position.set(ix + 11, 0.055, iz + s);
        scene.add(zN, zS, zW, zE);
      }

      // Corner 1: Controls North-South (Z-axis) traffic
      const nsPole = new THREE.Group();
      nsPole.position.set(ix + 10.2, 0, iz - 10.2);
      const vPostNS = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.4, 8), gantrySteelMat);
      vPostNS.position.y = 3.2;
      const armNS = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.22, 0.22), gantrySteelMat);
      armNS.position.set(-3.3, 6.2, 0);
      const boxNS = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.85, 0.55), housingMat);
      boxNS.position.set(-4.8, 5.4, 0);
      const rLensNS = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trafficLightMats.nsRed);
      rLensNS.position.set(-4.8, 5.95, 0);
      const yLensNS = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trafficLightMats.nsYellow);
      yLensNS.position.set(-4.8, 5.4, 0);
      const gLensNS = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trafficLightMats.nsGreen);
      gLensNS.position.set(-4.8, 4.85, 0);
      nsPole.add(vPostNS, armNS, boxNS, rLensNS, yLensNS, gLensNS);
      scene.add(nsPole);

      // Corner 2: Controls East-West (X-axis) traffic
      const ewPole = new THREE.Group();
      ewPole.position.set(ix - 10.2, 0, iz + 10.2);
      const vPostEW = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 6.4, 8), gantrySteelMat);
      vPostEW.position.y = 3.2;
      const armEW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 6.8), gantrySteelMat);
      armEW.position.set(0, 6.2, -3.3);
      const boxEW = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.85, 0.7), housingMat);
      boxEW.position.set(0, 5.4, -4.8);
      const rLensEW = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trafficLightMats.ewRed);
      rLensEW.position.set(0, 5.95, -4.8);
      const yLensEW = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trafficLightMats.ewYellow);
      yLensEW.position.set(0, 5.4, -4.8);
      const gLensEW = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), trafficLightMats.ewGreen);
      gLensEW.position.set(0, 4.85, -4.8);
      ewPole.add(vPostEW, armEW, boxEW, rLensEW, yLensEW, gLensEW);
      scene.add(ewPole);
    });
  });

  // =========================================================================
  // 4 REALISTIC GAS STATIONS (AYoQSH - Yoqilg'i quyish shoxobchalari, [N] benzin)
  // =========================================================================
  const addGasStation = (id: string, title: string, gx: number, gz: number, district: DistrictId) => {
    const grp = new THREE.Group();
    grp.position.set(gx, 0, gz);

    // Concrete forecourt pad
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
    );
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    grp.add(pad);

    // Steel Canopy Pillars & Illuminated Roof
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.4, roughness: 0.35 });
    [-6.5, 6.5].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.6, 0.9), pillarMat);
      pil.position.set(px, 2.8, 0);
      pil.castShadow = true;
      grp.add(pil);
    });

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.85, 13),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
    );
    canopy.position.set(0, 5.9, 0);
    canopy.castShadow = true;
    grp.add(canopy);

    const canopyTrim = new THREE.Mesh(
      new THREE.BoxGeometry(20.3, 0.32, 13.3),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.0 })
    );
    canopyTrim.position.set(0, 5.6, 0);
    grp.add(canopyTrim);

    const signTex = createSignTexture('BENZIN · AYoQSH 24/7', '#052e16', '#4ade80');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), new THREE.MeshBasicMaterial({ map: signTex }));
    sign.position.set(0, 7.2, 6.6);
    const signBack = sign.clone();
    signBack.rotation.y = Math.PI;
    signBack.position.z = -6.6;
    grp.add(sign, signBack);

    // 3 Detailed Fuel Pump Dispensers with Screens & Hoses
    const pumpBodyMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.3, metalness: 0.25 });
    const screenMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.7 });
    [-4.2, 0, 4.2].forEach((px) => {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.75), pumpBodyMat);
      pump.position.set(px, 1.15, 0);
      const disp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.82), screenMat);
      disp.position.set(px, 1.65, 0);
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), gantrySteelMat);
      nozzle.position.set(px + 0.65, 1.45, 0);
      grp.add(pump, disp, nozzle);
    });

    // Glowing fuel zone ring on asphalt
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.6, 5.4, 32),
      new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.18, 3.6);
    grp.add(ring);

    scene.add(grp);
    webAnchorMeshes.push(canopy);
    interactZones.push({
      id,
      type: 'gas_station',
      title,
      subtitle: '[N] bosib mashinaga benzin to\'ldiring ($35)',
      x: gx,
      y: 0,
      z: gz + 3.6,
      radius: 15,
      district,
    });
  };

  addGasStation('gas_tashkent', 'TOSHKENT MARKAZ AYoQSH', -95, -26, 'tashkent');
  addGasStation('gas_paris', 'PARIJ & NY AYoQSH', -210, -108, 'paris');
  addGasStation('gas_dubai', 'DUBAY VIP SHELL AYoQSH', 158, -108, 'dubai');
  addGasStation('gas_airport', 'AEROPORT AVTO BENZIN', 298, 178, 'airport');

  // =========================================================================
  // KOSMODROM (SPACE LAUNCHPAD AT 455, 75)
  // =========================================================================
  const launchpad = new THREE.Group();
  launchpad.position.set(455, 0, 75);
  const padSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 18, 0.8, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
  );
  padSlab.position.y = 0.4;
  padSlab.receiveShadow = true;
  const padHazardRing = new THREE.Mesh(
    new THREE.RingGeometry(11.5, 13.5, 28),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  padHazardRing.rotation.x = -Math.PI / 2;
  padHazardRing.position.y = 0.82;
  const gantryMast = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 26, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.35 })
  );
  gantryMast.position.set(-9, 13, 0);
  gantryMast.castShadow = true;
  const gantryArm = new THREE.Mesh(new THREE.BoxGeometry(8, 1.0, 2.2), gantrySteelMat);
  gantryArm.position.set(-4.5, 18, 0);
  const gantryBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 })
  );
  gantryBeacon.position.set(-9, 26.6, 0);
  const padSign = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 2.6),
    new THREE.MeshBasicMaterial({ map: createSignTexture('KOSMODROM · RAKETA', '#020617', '#38bdf8') })
  );
  padSign.position.set(-9, 22, 1.8);
  launchpad.add(padSlab, padHazardRing, gantryMast, gantryArm, gantryBeacon, padSign);
  scene.add(launchpad);

  // Move all built Earth-surface objects into earthSurfaceGroup for seamless Space/Geoid transition
  const earthObjs = scene.children.slice(initialSceneChildCount);
  earthObjs.forEach((obj) => earthSurfaceGroup.add(obj));
  scene.add(earthSurfaceGroup);

  // =========================================================================
  // DEEP SPACE, 3D GEOID EARTH & LANDABLE MOON (KOINOT, GEOID YER VA OY)
  // =========================================================================
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  scene.add(spaceGroup);

  // 2,200 3D Stars Surrounding Space
  const starCount = 2200;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const rad = 1150 + Math.random() * 650;
    starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
    starPositions[i * 3 + 1] = 350 + Math.cos(phi) * rad;
    starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 3.4, sizeAttenuation: true })
  );
  spaceGroup.add(starPoints);

  // 3D Geoid Earth (Genuine undulating oblate geoid shape + continents + atmosphere halo)
  const earthGeo = new THREE.SphereGeometry(165, 56, 42);
  const ePos = earthGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < ePos.count; i++) {
    const vx = ePos.getX(i);
    const vy = ePos.getY(i);
    const vz = ePos.getZ(i);
    const r = Math.hypot(vx, vy, vz);
    if (r > 0.001) {
      const nx = vx / r;
      const ny = vy / r;
      const nz = vz / r;
      // Subtle gravitational geoid undulation + continental ridges + oblate flattening
      const geoidDelta =
        1.0 +
        0.024 * Math.sin(nx * 5.0) * Math.cos(nz * 4.0) +
        0.015 * Math.cos(ny * 6.0 + nx * 3.0);
      ePos.setXYZ(i, vx * geoidDelta * 1.03, vy * geoidDelta * 0.93, vz * geoidDelta * 1.03);
    }
  }
  earthGeo.computeVertexNormals();

  const earthTex = createEarthTexture();
  const earthGeoidMesh = new THREE.Mesh(
    earthGeo,
    new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.62,
      metalness: 0.1,
    })
  );
  earthGeoidMesh.position.set(0, -15, 0);
  spaceGroup.add(earthGeoidMesh);

  // Swirling Cloud Layer Shell over Geoid Earth
  const earthCloudsMesh = new THREE.Mesh(
    new THREE.SphereGeometry(173, 40, 28),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.24,
      roughness: 0.9,
      depthWrite: false,
    })
  );
  earthCloudsMesh.scale.set(1.03, 0.93, 1.03);
  earthCloudsMesh.position.copy(earthGeoidMesh.position);
  spaceGroup.add(earthCloudsMesh);

  // Blue Atmospheric Halo Shell around Geoid Earth
  const earthAtmo = new THREE.Mesh(
    new THREE.SphereGeometry(182, 40, 28),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  earthAtmo.scale.set(1.03, 0.93, 1.03);
  earthAtmo.position.copy(earthGeoidMesh.position);
  spaceGroup.add(earthAtmo);

  // Landable 3D Moon (Oy) at high space altitude!
  const moonCenter = new THREE.Vector3(0, 520, -160);
  const moonRadius = 105;
  const moonTex = createMoonTexture();
  const moonGroup = new THREE.Group();
  moonGroup.position.copy(moonCenter);

  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(moonRadius, 48, 36),
    new THREE.MeshStandardMaterial({
      map: moonTex,
      roughness: 0.92,
      metalness: 0.04,
    })
  );
  moonSphere.receiveShadow = true;
  moonGroup.add(moonSphere);

  // Lunar Crater Rim Rocks + Landing Pad Beacon + Apollo Lunar Flag on the Top Plateau
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  [
    [-18, -12, 3.2],
    [22, 14, 4.1],
    [-26, 20, 2.8],
    [16, -24, 3.6],
    [0, 32, 4.5],
  ].forEach(([rx, rz, rs]) => {
    const distSq = rx * rx + rz * rz;
    const ry = Math.sqrt(Math.max(0, moonRadius * moonRadius - distSq));
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), rockMat);
    rock.position.set(rx, ry + rs * 0.35, rz);
    moonGroup.add(rock);
  });

  // Lunar Landing Pad & Guidance Ring at Moon North Pole (0, moonRadius, 0)
  const lunarPad = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 13, 0.8, 28),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.4 })
  );
  lunarPad.position.set(0, moonRadius - 0.1, 0);
  const lunarPadRing = new THREE.Mesh(
    new THREE.RingGeometry(13.5, 15.5, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  lunarPadRing.rotation.x = -Math.PI / 2;
  lunarPadRing.position.set(0, moonRadius + 0.35, 0);
  moonGroup.add(lunarPad, lunarPadRing);

  spaceGroup.add(moonGroup);

  return {
    buildings,
    webAnchorMeshes,
    interactZones,
    missions: WORLD_MISSIONS,
    roadCoords,
    trafficIntersections,
    trafficLightMats,
    oceanMesh,
    earthSurfaceGroup,
    spaceGroup,
    earthGeoidMesh,
    earthCloudsMesh,
    moonGroup,
    moonCenter,
    moonRadius,
    clouds,
    nightGlowMaterials,
    islandMin,
    islandMax,
    railRadius,
    stationAngles,
    prisonCenter,
  };
}
