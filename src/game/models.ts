import * as THREE from 'three';
import { createCruiseBalconyTexture, createPlaneLiveryTexture, createSignTexture } from './textures';
import { VehicleKind, WeaponId } from './types';

export interface CharacterRig {
  group: THREE.Group;
  head: THREE.Mesh;
  torso: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  weaponMount: THREE.Group;
  shirtMat: THREE.MeshStandardMaterial;
  sleeveMat: THREE.MeshStandardMaterial;
  pantsMat: THREE.MeshStandardMaterial;
  shoeMat: THREE.MeshStandardMaterial;
  skinColorHex: string;
  hatGroup: THREE.Group;
  cuffMeshes: THREE.Mesh[];
}

export function createWeaponModel(weaponId: WeaponId): THREE.Group {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.88, roughness: 0.24 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65, metalness: 0.08 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });

  if (weaponId === 'ak47') {
    // Receiver
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.1, 0.34), metalMat);
    receiver.position.set(0, 0, 0.12);
    // Wooden Stock
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.24), woodMat);
    stock.position.set(0, -0.02, -0.15);
    // Wooden Handguard
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.075, 0.2), woodMat);
    handguard.position.set(0, 0.01, 0.36);
    // Long Barrel & Gas Tube
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.42, 8), metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.025, 0.48);
    // Front sight post
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.045, 0.02), metalMat);
    sight.position.set(0, 0.055, 0.65);
    // Curved Banana Magazine
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.08), metalMat);
    mag.position.set(0, -0.14, 0.2);
    mag.rotation.x = 0.28;
    // Pistol grip
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.055), woodMat);
    grip.position.set(0, -0.09, 0.02);
    grip.rotation.x = -0.25;

    g.add(receiver, stock, handguard, barrel, sight, mag, grip);
  } else if (weaponId === 'shotgun') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.38), metalMat);
    body.position.set(0, 0, 0.14);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 8), metalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.03, 0.44);
    const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 8), gripMat);
    pump.rotation.x = Math.PI / 2;
    pump.position.set(0, -0.01, 0.42);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.22), gripMat);
    stock.position.set(0, -0.02, -0.12);
    g.add(body, barrel, pump, stock);
  } else if (weaponId === 'pistol') {
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.24), metalMat);
    slide.position.set(0, 0.02, 0.1);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.055), gripMat);
    grip.position.set(0, -0.06, 0.02);
    grip.rotation.x = -0.2;
    g.add(slide, grip);
  } else {
    // Spider-Web Wrist Gauntlet
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.6, roughness: 0.3 })
    );
    cuff.position.set(0, 0.05, 0);
    const nozzle = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x38bdf8, emissiveIntensity: 0.5 })
    );
    nozzle.position.set(0, 0.02, 0.08);
    g.add(cuff, nozzle);
  }
  return g;
}

export function applyOutfitToRig(
  rig: CharacterRig,
  shirtHex: string,
  pantsHex: string,
  shoeHex: string,
  sleeveless = false,
  hasHat = false
) {
  rig.shirtMat.color.set(shirtHex);
  rig.sleeveMat.color.set(sleeveless ? rig.skinColorHex : shirtHex);
  rig.pantsMat.color.set(pantsHex);
  rig.shoeMat.color.set(shoeHex);
  rig.hatGroup.visible = hasHat;
  rig.cuffMeshes.forEach((m) => {
    m.visible = !sleeveless;
  });
}

export function createCharacterGroup(
  shirtHex: string,
  role: 'player' | 'police' | 'prisoner' | 'rich' | 'tourist' | 'gangster' | 'citizen' = 'player',
  sleevelessDefault = false
): CharacterRig {
  const group = new THREE.Group();

  // GTA San Andreas realistic warm bronze/tan skin tones
  const skinColorHex =
    role === 'player'
      ? '#9b603b'
      : role === 'gangster'
      ? '#8a5232'
      : role === 'rich'
      ? '#b97e56'
      : '#c68b61';
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColorHex, roughness: 0.56, metalness: 0.04 });

  const isTank = role === 'player' ? sleevelessDefault : role === 'citizen';
  const isGreenBig = role === 'gangster';

  const shirtColor =
    role === 'police'
      ? '#1d4ed8'
      : role === 'prisoner'
      ? '#f97316'
      : role === 'rich'
      ? '#111827'
      : isGreenBig
      ? '#15803d'
      : isTank && role === 'player'
      ? '#f8fafc'
      : shirtHex;
  const pantsColor =
    role === 'police'
      ? '#0f172a'
      : role === 'prisoner'
      ? '#ea580c'
      : role === 'rich'
      ? '#1f2937'
      : role === 'player'
      ? '#1d4ed8'
      : '#293548';

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65, metalness: 0.05 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: isTank ? skinColorHex : shirtColor, roughness: 0.62, metalness: 0.05 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.82, metalness: 0.03 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.42, metalness: 0.2 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: role === 'police' ? '#1e3a8a' : '#141414', roughness: 0.78 });
  const whiteBandMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.7 });
  const leatherBeltMat = new THREE.MeshStandardMaterial({ color: '#5c2d16', roughness: 0.5, metalness: 0.15 });

  // Muscular GTA SA Sculpted Chest & Waist Taper
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isGreenBig ? 0.31 : 0.28, isGreenBig ? 0.28 : 0.21, 0.62, 16),
    shirtMat
  );
  torso.scale.set(1.16, 1, 0.74);
  torso.position.set(0, 1.16, 0);
  torso.castShadow = true;
  group.add(torso);

  // Sculpted shoulder deltoids
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.44, 6, 12), sleeveMat);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 1.4, 0);
  shoulders.castShadow = true;
  group.add(shoulders);

  // Shirt neckline / collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.032, 8, 14), shirtMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.45, 0.01);
  group.add(collar);

  // Visible white waistband above leather belt & gold buckle (classic CJ style!)
  const waistband = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.055, 14), whiteBandMat);
  waistband.scale.set(1.09, 1, 0.73);
  waistband.position.set(0, 0.9, 0);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.228, 0.07, 14), leatherBeltMat);
  belt.scale.set(1.1, 1, 0.74);
  belt.position.set(0, 0.85, 0);

  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.06, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.92, roughness: 0.18 })
  );
  buckle.position.set(0, 0.85, 0.172);
  group.add(waistband, belt, buckle);

  // Muscular Neck & Trapezius
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.115, 0.16, 12), skinMat);
  neck.position.set(0, 1.53, 0);
  group.add(neck);

  // Realistic Sculpted GTA SA Head + Strong Jawline + Ears + Nose + Eyes + Goatee
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 16), skinMat);
  head.scale.set(0.88, 1.1, 0.98);
  head.position.set(0, 1.72, 0);
  head.castShadow = true;
  group.add(head);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.16), skinMat);
  jaw.position.set(0, 1.62, 0.04);
  group.add(jaw);

  [-0.165, 0.165].forEach((earX) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), skinMat);
    ear.scale.set(0.45, 1, 0.7);
    ear.position.set(earX, 1.72, -0.01);
    group.add(ear);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.075, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.71, 0.185);
  group.add(nose);

  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.1 });
  [-0.058, 0.058].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.023, 8, 8), eyeWhiteMat);
    sclera.position.set(ex, 1.75, 0.158);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), pupilMat);
    pupil.position.set(ex, 1.75, 0.175);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.016, 0.024), hairMat);
    brow.position.set(ex, 1.792, 0.165);
    group.add(sclera, pupil, brow);
  });

  // Mustache / Goatee accent
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.02), hairMat);
  mustache.position.set(0, 1.675, 0.178);
  group.add(mustache);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.192, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    hairMat
  );
  hairCap.scale.set(0.89, 1.05, 0.99);
  hairCap.position.set(0, 1.755, -0.015);
  group.add(hairCap);

  // Removable Black Fedora Hat (Big Smoke / Gangster style!)
  const hatGroup = new THREE.Group();
  const hatMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.65 });
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.032, 18), hatMat);
  hatBrim.position.set(0, 1.84, 0);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.195, 0.15, 16), hatMat);
  hatCrown.position.set(0, 1.92, 0);
  hatGroup.add(hatBrim, hatCrown);
  hatGroup.visible = isGreenBig;
  group.add(hatGroup);

  if (role === 'police') {
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 12, 1, false, -0.9, 1.8), shoeMat);
    visor.position.set(0, 1.82, 0.05);
    group.add(visor);
    const badge = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.045, 0),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
    );
    badge.position.set(-0.12, 1.28, 0.18);
    group.add(badge);
  } else if (role === 'gangster' || role === 'rich') {
    const glasses = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color: '#020617', roughness: 0.1, metalness: 0.85 })
    );
    glasses.position.set(0, 1.75, 0.17);
    group.add(glasses);
  }

  if (role === 'tourist') {
    const backpack = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.7 })
    );
    backpack.position.set(0, 1.18, -0.2);
    group.add(backpack);
  }

  // Sculpted 3D Legs (jeans + sneakers, pivot at hip y = 0.84, soles flush at y = 0.00)
  const makeLeg = (xOff: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.84, 0);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.098, 0.24, 6, 12), pantsMat);
    thigh.position.set(0, -0.2, 0);
    thigh.castShadow = true;

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.26, 6, 12), pantsMat);
    calf.position.set(0, -0.54, 0);
    calf.castShadow = true;

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.084, 0.13, 6, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.75, 0.05);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.036, 0.27), soleMat);
    sole.position.set(0, -0.82, 0.05);

    pivot.add(thigh, calf, shoe, sole);
    return pivot;
  };

  const leftLegPivot = makeLeg(-0.135);
  const rightLegPivot = makeLeg(0.135);
  group.add(leftLegPivot, rightLegPivot);

  // Muscular 3D Arms (with optional rolled white sleeve cuff like Big Smoke!)
  const cuffMeshes: THREE.Mesh[] = [];
  const makeArm = (xOff: number, isRight: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 1.4, 0);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.21, 6, 10), sleeveMat);
    upperArm.position.set(0, -0.15, 0);
    upperArm.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.088, 0.055, 10), whiteBandMat);
    cuff.position.set(0, -0.27, 0);
    cuff.visible = !isTank;
    cuffMeshes.push(cuff);

    const foreArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.2, 6, 10), skinMat);
    foreArm.position.set(0, -0.4, 0);
    foreArm.castShadow = true;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 10), skinMat);
    hand.position.set(0, -0.56, 0);

    pivot.add(upperArm, cuff, foreArm, hand);

    if (isRight && role === 'rich') {
      const briefcase = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.28, 0.36),
        new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.45, metalness: 0.3 })
      );
      briefcase.position.set(0.04, -0.7, 0);
      pivot.add(briefcase);
    }
    return pivot;
  };

  const leftArmPivot = makeArm(-0.34, false);
  const rightArmPivot = makeArm(0.34, true);

  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.56, 0.04);
  if (role === 'player' || role === 'police') {
    weaponMount.add(createWeaponModel(role === 'police' ? 'pistol' : 'ak47'));
  }
  rightArmPivot.add(weaponMount);

  group.add(leftArmPivot, rightArmPivot);

  return {
    group,
    head,
    torso,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    weaponMount,
    shirtMat,
    sleeveMat,
    pantsMat,
    shoeMat,
    skinColorHex,
    hatGroup,
    cuffMeshes,
  };
}

export interface VehicleModelParts {
  group: THREE.Group;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  wheels: THREE.Group[];
  headlights: THREE.Mesh[];
  taillights: THREE.Mesh[];
  neonMesh: THREE.Mesh | null;
  spoilerMesh: THREE.Mesh | null;
  propeller?: THREE.Group;
  rocketFlame?: THREE.Group;
  sirenRed?: THREE.Mesh;
  sirenBlue?: THREE.Mesh;
}

function createWheel(radius: number, width: number): THREE.Group {
  const wGroup = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3, metalness: 0.5 });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;

  const brakeDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width * 0.4, 14),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 })
  );
  brakeDisc.rotation.z = Math.PI / 2;

  const caliper = new THREE.Mesh(new THREE.BoxGeometry(width * 0.55, radius * 0.34, radius * 0.24), caliperMat);
  caliper.position.set(0, radius * 0.22, radius * 0.22);

  // Outer alloy ring + 5 metallic spokes
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, radius * 0.07, 8, 18), rimMat);
  rimRing.rotation.y = Math.PI / 2;
  const rimRingL = rimRing.clone();
  rimRing.position.x = width * 0.48;
  rimRingL.position.x = -width * 0.48;

  for (let s = 0; s < 5; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, radius * 1.18, radius * 0.13), rimMat);
    spoke.rotation.x = (s * Math.PI) / 5;
    wGroup.add(spoke);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.04, 10), rimMat);
  hub.rotation.z = Math.PI / 2;

  wGroup.add(tire, brakeDisc, caliper, rimRing, rimRingL, hub);
  return wGroup;
}

export function createVehicleModel(
  kind: VehicleKind,
  colorHex: string,
  hasSpoiler = false,
  neonColor: string | null = null
): VehicleModelParts {
  const group = new THREE.Group();
  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    metalness: kind === 'cybertruck' ? 0.92 : 0.72,
    roughness: kind === 'cybertruck' ? 0.24 : 0.2,
    clearcoat: kind === 'cybertruck' ? 0.3 : 1.0,
    clearcoatRoughness: 0.07,
  });

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.4 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.4 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.25 });

  const wheels: THREE.Group[] = [];
  const headlights: THREE.Mesh[] = [];
  const taillights: THREE.Mesh[] = [];
  let neonMesh: THREE.Mesh | null = null;
  let spoilerMesh: THREE.Mesh | null = null;
  let propeller: THREE.Group | undefined;
  let rocketFlame: THREE.Group | undefined;
  let sirenRed: THREE.Mesh | undefined;
  let sirenBlue: THREE.Mesh | undefined;

  // MULTI-STAGE 3D SPACE ROCKET (Apollo / Starship)
  if (kind === 'rocket') {
    const whiteMat = bodyMaterial;
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.78, roughness: 0.3 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.25 });

    // Main Booster Core Stage
    const core = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 11.5, 22), whiteMat);
    core.position.set(0, 7.2, 0);
    core.castShadow = true;
    group.add(core);

    // Black & Orange Interstage Stripes
    const stripe1 = new THREE.Mesh(new THREE.CylinderGeometry(1.49, 1.49, 1.4, 22), darkSteel);
    stripe1.position.set(0, 11.2, 0);
    const stripe2 = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.9, 22), orangeMat);
    stripe2.position.set(0, 3.8, 0);
    group.add(stripe1, stripe2);

    // Upper Crew Stage + Viewport Window + Nosecone + Escape Spire
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.46, 4.2, 22), whiteMat);
    upper.position.set(0, 14.9, 0);
    upper.castShadow = true;
    const viewport = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), glassMat);
    viewport.position.set(0, 15.2, 1.05);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.12, 3.2, 22), whiteMat);
    nose.position.set(0, 18.6, 0);
    const escapeTower = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.2, 8), orangeMat);
    escapeTower.position.set(0, 21.0, 0);
    group.add(upper, viewport, nose, escapeTower);

    // Twin Side Solid Rocket Boosters (SRBs)
    [-1.95, 1.95].forEach((bx) => {
      const srb = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 8.2, 16), whiteMat);
      srb.position.set(bx, 5.4, 0);
      srb.castShadow = true;
      const srbCone = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.8, 16), orangeMat);
      srbCone.position.set(bx, 10.4, 0);
      const srbBell = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 14, 1, true), darkSteel);
      srbBell.position.set(bx, 1.1, 0);
      group.add(srb, srbCone, srbBell);
    });

    // 4 Aerodynamic Delta Fins + Landing Pads
    for (let f = 0; f < 4; f++) {
      const ang = (f * Math.PI) / 2 + Math.PI / 4;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 1.75), darkSteel);
      fin.position.set(Math.cos(ang) * 1.9, 2.2, Math.sin(ang) * 1.9);
      fin.rotation.y = -ang + Math.PI / 2;
      group.add(fin);
    }

    // Main Thruster Nozzle Bell
    const mainNozzle = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.7, 18, 1, true), darkSteel);
    mainNozzle.position.set(0, 0.9, 0);
    group.add(mainNozzle);

    // Dynamic Thruster Exhaust Flame Group
    rocketFlame = new THREE.Group();
    rocketFlame.position.set(0, 0.3, 0);
    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 5.2, 14),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 })
    );
    outerFlame.rotation.x = Math.PI;
    outerFlame.position.y = -2.6;
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 3.6, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    innerFlame.rotation.x = Math.PI;
    innerFlame.position.y = -1.8;
    rocketFlame.add(outerFlame, innerFlame);
    rocketFlame.visible = false;
    group.add(rocketFlame);

    return { group, bodyMaterial, wheels, headlights, taillights, neonMesh, spoilerMesh, rocketFlame };
  }

  // WONDER OF THE SEAS MEGA CRUISE LINER & SUPERYACHT & SPEEDBOAT (Image 5)
  if (kind === 'cruiseship' || kind === 'yacht' || kind === 'speedboat') {
    const isCruise = kind === 'cruiseship';
    const isYacht = kind === 'yacht';
    const len = isCruise ? 44 : isYacht ? 20 : 7.5;
    const wid = isCruise ? 11.8 : isYacht ? 6.0 : 2.6;
    const hullH = isCruise ? 3.8 : isYacht ? 2.1 : 1.1;

    const hullShape = new THREE.Shape();
    hullShape.moveTo(-wid / 2, 0.5);
    hullShape.lineTo(0, -0.7);
    hullShape.lineTo(wid / 2, 0.5);
    hullShape.lineTo(wid / 2 - 0.25, hullH);
    hullShape.lineTo(-wid / 2 + 0.25, hullH);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: len,
      bevelEnabled: true,
      bevelThickness: 0.45,
      bevelSize: 0.25,
      bevelSegments: 2,
    });
    hullGeo.translate(0, 0.4, -len / 2);
    const hull = new THREE.Mesh(hullGeo, bodyMaterial);
    hull.castShadow = true;
    group.add(hull);

    // Sharp Raked Flared Bow
    const bow = new THREE.Mesh(new THREE.ConeGeometry(wid * 0.46, len * 0.25, 6), bodyMaterial);
    bow.rotation.x = Math.PI / 2;
    bow.scale.set(1, 1, 0.55);
    bow.position.set(0, hullH * 0.62, len / 2 + len * 0.09);
    group.add(bow);

    // Navy Blue Waterline Band
    if (isCruise) {
      const waterHull = new THREE.Mesh(
        new THREE.BoxGeometry(wid * 0.96, 0.8, len * 0.98),
        new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.45 })
      );
      waterHull.position.set(0, 0.65, 0.4);
      group.add(waterHull);

      // Anchor hawse recess near bow
      [-wid * 0.46, wid * 0.46].forEach((hx) => {
        const hawse = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.9, 1.1), trimMat);
        hawse.position.set(hx, 1.5, len * 0.42);
        group.add(hawse);
      });

      // Ship Nameplate "WONDER OF THE SEAS" on both sides of bow
      const nameTex = createSignTexture('WONDER OF THE SEAS', '#f8fafc', '#0f172a');
      [-wid * 0.49, wid * 0.49].forEach((nx, sideIdx) => {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.25), new THREE.MeshBasicMaterial({ map: nameTex }));
        sign.position.set(nx, hullH * 0.72, len * 0.28);
        sign.rotation.y = sideIdx === 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(sign);
      });
    }

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(wid * 0.9, 0.24, len * 0.92),
      new THREE.MeshStandardMaterial({ color: isCruise || isYacht ? 0x0284c7 : 0xf1f5f9, roughness: 0.6 })
    );
    deck.position.set(0, hullH + 0.45, -0.2);
    group.add(deck);

    if (isCruise) {
      const balconyTex = createCruiseBalconyTexture();
      balconyTex.repeat.set(3, 1);
      const balconyMat = new THREE.MeshStandardMaterial({ map: balconyTex, roughness: 0.35 });
      const whiteDeckMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.22, clearcoat: 0.75 });

      // 3 Massive Oasis-Class Stacked Balcony Tiers (12+ deck lines)
      for (let d = 0; d < 3; d++) {
        const dW = wid * (0.88 - d * 0.08);
        const dL = len * (0.76 - d * 0.08);
        const dY = hullH + 1.9 + d * 2.4;
        const deckBox = new THREE.Mesh(new THREE.BoxGeometry(dW, 2.25, dL), [
          balconyMat,
          balconyMat,
          whiteDeckMat,
          whiteDeckMat,
          whiteDeckMat,
          balconyMat,
        ]);
        deckBox.position.set(0, dY, -1.2);
        deckBox.castShadow = true;
        group.add(deckBox);
      }

      // Row of Bright Yellow Lifeboats along Lower Promenade (8 per side!)
      const lifeboatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.15 });
      for (let lb = 0; lb < 7; lb++) {
        const lz = -len * 0.32 + lb * 3.8;
        [-wid * 0.47, wid * 0.47].forEach((lx) => {
          const boat = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.8, 6, 8), lifeboatMat);
          boat.rotation.x = Math.PI / 2;
          boat.position.set(lx, hullH + 0.9, lz);
          group.add(boat);
        });
      }

      // Protruding Navigation Bridge Wings overlooking the bow
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(wid * 1.06, 1.35, 3.4), glassMat);
      bridge.position.set(0, hullH + 8.6, len * 0.25);
      const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(wid * 1.08, 0.28, 3.6), whiteDeckMat);
      bridgeRoof.position.set(0, hullH + 9.35, len * 0.25);
      group.add(bridge, bridgeRoof);

      // Iconic Curved Glass AquaDome / Solarium crowning the top forward deck
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(wid * 0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, metalness: 0.3, roughness: 0.12, clearcoat: 1.0 })
      );
      dome.scale.set(1.1, 0.72, 1.35);
      dome.position.set(0, hullH + 8.9, len * 0.14);
      group.add(dome);

      // Twin Aft Exhaust Stacks
      [-wid * 0.22, wid * 0.22].forEach((fx) => {
        const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.3, 3.8, 14), trimMat);
        funnel.position.set(fx, hullH + 9.8, -len * 0.26);
        const topBlue = new THREE.Mesh(
          new THREE.CylinderGeometry(1.05, 1.05, 0.65, 14),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 })
        );
        topBlue.position.set(fx, hullH + 11.8, -len * 0.26);
        group.add(funnel, topBlue);
      });

      // Top Sun Pool Deck
      const pool = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.25, 7.5),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.55 })
      );
      pool.position.set(0, hullH + 8.0, -len * 0.08);
      group.add(pool);
    } else if (isYacht) {
      const whiteSuper = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.2, clearcoat: 0.85 });
      const lowerCabin = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.78, 1.8, len * 0.56), whiteSuper);
      lowerCabin.position.set(0, hullH + 1.4, -0.6);
      const glassBand = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.8, 0.85, len * 0.48), glassMat);
      glassBand.position.set(0, hullH + 1.5, -0.4);
      const flyBridge = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.64, 1.25, len * 0.36), whiteSuper);
      flyBridge.position.set(0, hullH + 2.85, -1.2);
      const radarArch = new THREE.Mesh(
        new THREE.BoxGeometry(wid * 0.7, 0.25, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.5 })
      );
      radarArch.position.set(0, hullH + 4.1, -1.8);
      group.add(lowerCabin, glassBand, flyBridge, radarArch);
    } else {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.72, 0.65, len * 0.3), glassMat);
      cabin.position.set(0, hullH + 0.65, 0.2);
      group.add(cabin);
      [-0.48, 0.48].forEach((ox) => {
        const eng = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.48), trimMat);
        eng.position.set(ox, 1.0, -len / 2 - 0.15);
        group.add(eng);
      });
    }

    return { group, bodyMaterial, wheels, headlights, taillights, neonMesh, spoilerMesh };
  }

  // REALISTIC 3D PLANES (Pan Am Boeing 747 Airbus, Private Jet, Stunt Plane - Image 4)
  if (kind === 'airbus' || kind === 'jet' || kind === 'stunt') {
    const isAirbus = kind === 'airbus';
    const isJet = kind === 'jet';
    const fuseLen = isAirbus ? 32 : isJet ? 13 : 7.2;
    const fuseRad = isAirbus ? 2.15 : isJet ? 0.98 : 0.56;
    const baseY = isAirbus ? 3.1 : 1.65;

    const liveryMat = isAirbus
      ? new THREE.MeshPhysicalMaterial({
          map: createPlaneLiveryTexture(),
          roughness: 0.22,
          metalness: 0.18,
          clearcoat: 0.9,
        })
      : bodyMaterial;

    // Smooth Lathe Fuselage Body for authentic Pan Am 747 silhouette
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(fuseRad * 0.88, fuseRad, fuseLen, 24), liveryMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.set(0, baseY, 0);
    fuselage.castShadow = true;
    group.add(fuselage);

    // Sculpted Nose Radome & Tapered Tailcone
    const nose = new THREE.Mesh(new THREE.SphereGeometry(fuseRad * 0.92, 18, 16), bodyMaterial);
    nose.scale.set(0.95, 0.88, 2.5);
    nose.position.set(0, baseY - 0.18, fuseLen / 2 + 0.9);
    group.add(nose);

    const tailCone = new THREE.Mesh(new THREE.ConeGeometry(fuseRad * 0.88, fuseLen * 0.28, 18), bodyMaterial);
    tailCone.rotation.x = -Math.PI / 2;
    tailCone.position.set(0, baseY + 0.18, -fuseLen / 2 - fuseLen * 0.13);
    group.add(tailCone);

    // Boeing 747 Signature Upper-Deck Hump behind cockpit
    if (isAirbus) {
      const humpShape = new THREE.Shape();
      humpShape.moveTo(-4.8, 0);
      humpShape.lineTo(4.2, 0);
      humpShape.lineTo(3.4, 1.35);
      humpShape.lineTo(0.8, 1.55);
      humpShape.lineTo(-4.6, 0.35);
      humpShape.closePath();
      const humpGeo = new THREE.ExtrudeGeometry(humpShape, { depth: fuseRad * 1.35, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.2, bevelSegments: 2 });
      humpGeo.rotateY(Math.PI / 2);
      humpGeo.translate(-fuseRad * 0.675, baseY + fuseRad * 0.45, fuseLen * 0.22);
      const hump = new THREE.Mesh(humpGeo, bodyMaterial);
      hump.castShadow = true;
      group.add(hump);
    }

    // Dark Cockpit Windshield
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(fuseRad * 1.1, fuseRad * 0.42, isAirbus ? 1.8 : 1.6),
      new THREE.MeshPhysicalMaterial({ color: 0x020617, roughness: 0.08, clearcoat: 1.0 })
    );
    canopy.position.set(0, baseY + (isAirbus ? 1.55 : fuseRad * 0.65), fuseLen * 0.37);
    canopy.rotation.x = 0.22;
    group.add(canopy);

    // Swept Airfoil Main Wings (ExtrudeGeometry for realistic swept jet wings!)
    const wingSpan = isAirbus ? 30 : isJet ? 13.5 : 8.6;
    if (isAirbus || isJet) {
      const halfSpan = wingSpan / 2;
      const rootC = isAirbus ? 5.6 : 2.6;
      const tipC = isAirbus ? 1.8 : 0.95;
      const sweep = isAirbus ? 6.2 : 2.8;
      [-1, 1].forEach((side) => {
        const wShape = new THREE.Shape();
        wShape.moveTo(0, -rootC / 2);
        wShape.lineTo(side * halfSpan, -sweep - tipC / 2);
        wShape.lineTo(side * halfSpan, -sweep + tipC / 2);
        wShape.lineTo(0, rootC / 2);
        wShape.closePath();
        const wGeo = new THREE.ExtrudeGeometry(wShape, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06 });
        wGeo.rotateX(-Math.PI / 2);
        const wingMesh = new THREE.Mesh(wGeo, bodyMaterial);
        wingMesh.position.set(0, baseY - 0.5, 1.4);
        wingMesh.rotation.z = side * 0.045;
        wingMesh.castShadow = true;
        group.add(wingMesh);
      });
    } else {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(wingSpan, 0.22, 1.45), bodyMaterial);
      wing.position.set(0, baseY - 0.35, 0.4);
      wing.castShadow = true;
      group.add(wing);
    }

    // Swept Vertical Tail Fin + Pan Am Blue Globe Emblem
    const tailH = isAirbus ? 6.6 : isJet ? 2.8 : 1.5;
    const tailFin = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, tailH, isAirbus ? 4.2 : 1.8),
      isAirbus
        ? bodyMaterial
        : new THREE.MeshStandardMaterial({ color: 0xff3b9a, roughness: 0.3, metalness: 0.45 })
    );
    tailFin.position.set(0, baseY + tailH * 0.52, -fuseLen / 2 + 1.0);
    tailFin.rotation.x = -0.32;
    group.add(tailFin);

    if (isAirbus) {
      const globeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
      [-0.14, 0.14].forEach((gx) => {
        const globe = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.06, 20), globeMat);
        globe.rotation.z = Math.PI / 2;
        globe.position.set(gx, baseY + tailH * 0.56, -fuseLen / 2 + 0.9);
        group.add(globe);
      });
    }

    // Horizontal Stabilizers
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(isAirbus ? 11.5 : isJet ? 4.8 : 2.8, 0.16, isAirbus ? 2.2 : 1.0), bodyMaterial);
    hStab.position.set(0, baseY + 0.35, -fuseLen / 2 + 0.4);
    group.add(hStab);

    // 4 Realistic High-Bypass Underwing Turbofans (Image 4)
    if (isAirbus) {
      [
        [-5.6, -1.3, 0.6],
        [-10.4, -0.95, -1.6],
        [5.6, -1.3, 0.6],
        [10.4, -0.95, -1.6],
      ].forEach(([ex, ey, ez]) => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.75, 2.2), bodyMaterial);
        pylon.position.set(ex, baseY + ey + 0.55, ez);
        const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 3.1, 18), bodyMaterial);
        nacelle.rotation.x = Math.PI / 2;
        nacelle.position.set(ex, baseY + ey, ez + 0.3);
        const intakeRim = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.09, 10, 18), chromeMat);
        intakeRim.position.set(ex, baseY + ey, ez + 1.85);
        const fanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.3, 14), trimMat);
        fanCore.rotation.x = Math.PI / 2;
        fanCore.position.set(ex, baseY + ey, ez + 1.65);
        const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 14), trimMat);
        exhaust.rotation.x = -Math.PI / 2;
        exhaust.position.set(ex, baseY + ey, ez - 1.4);
        group.add(pylon, nacelle, intakeRim, fanCore, exhaust);
      });
    } else if (isJet) {
      [-2.8, 2.8].forEach((ex) => {
        const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 1.9, 12), trimMat);
        turbine.rotation.x = Math.PI / 2;
        turbine.position.set(ex, baseY - 0.55, 0.6);
        group.add(turbine);
      });
    } else {
      propeller = new THREE.Group();
      propeller.position.set(0, baseY, fuseLen / 2 + 2.2);
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.05), trimMat);
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.05), trimMat);
      propeller.add(blade1, blade2);
      group.add(propeller);
    }

    // Landing Gear Struts & Wheels
    const wheelR = isAirbus ? 0.65 : 0.35;
    const gearOffsets: [number, number][] = isAirbus
      ? [
          [0, fuseLen * 0.36],
          [-3.4, -0.8],
          [3.4, -0.8],
        ]
      : [
          [0, fuseLen * 0.32],
          [-1.3, -0.5],
          [1.3, -0.5],
        ];
    gearOffsets.forEach(([wx, wz]) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, baseY - wheelR, 8), trimMat);
      strut.position.set(wx, (baseY + wheelR) / 2, wz);
      const w = createWheel(wheelR, isAirbus ? 0.42 : 0.22);
      w.position.set(wx, wheelR, wz);
      wheels.push(w);
      group.add(strut, w);
    });

    return { group, bodyMaterial, wheels, headlights, taillights, neonMesh, spoilerMesh, propeller };
  }

  // GROUND CARS — SCULPTED GTA V / CHEVROLET HATCHBACK & SUPERCARS (Image 2)
  const isSUV = kind === 'gwagon' || kind === 'cybertruck';
  const isSuper = kind === 'ferrari' || kind === 'lamborghini' || kind === 'bugatti' || kind === 'porsche';
  const isHatch = kind === 'chevrolet';
  const len = isHatch ? 4.3 : isSUV ? 4.85 : isSuper ? 4.6 : 4.7;
  const wid = isHatch ? 1.92 : isSUV ? 2.15 : isSuper ? 2.08 : 1.98;
  const bodyH = isSUV ? 0.85 : isSuper ? 0.5 : 0.62;
  const chassisY = isSUV ? 0.48 : 0.34;

  // Lower rocker skirt
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.98, 0.18, len * 0.96), trimMat);
  skirt.position.set(0, chassisY, 0);
  group.add(skirt);

  if (kind === 'cybertruck') {
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-len / 2, 0);
    wedgeShape.lineTo(len / 2, 0);
    wedgeShape.lineTo(len / 2 - 0.2, 0.55);
    wedgeShape.lineTo(0.2, 1.32);
    wedgeShape.lineTo(-len / 2 + 0.1, 0.85);
    wedgeShape.closePath();
    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: wid, bevelEnabled: false });
    wedgeGeo.rotateY(Math.PI / 2);
    wedgeGeo.translate(-wid / 2, chassisY + 0.05, 0);
    const cyberBody = new THREE.Mesh(wedgeGeo, bodyMaterial);
    cyberBody.castShadow = true;
    group.add(cyberBody);
  } else {
    // Aerodynamic Sculpted Lower Body Profile (ExtrudeGeometry along width with sloped hood + rounded bumpers)
    const lowerProfile = new THREE.Shape();
    const hl = len / 2;
    lowerProfile.moveTo(-hl, 0);
    lowerProfile.lineTo(hl - 0.1, 0);
    lowerProfile.lineTo(hl, 0.28);
    lowerProfile.lineTo(hl - 0.18, bodyH * 0.78);
    lowerProfile.lineTo(hl * 0.32, bodyH);
    lowerProfile.lineTo(-hl * 0.85, bodyH);
    lowerProfile.lineTo(-hl, bodyH * 0.68);
    lowerProfile.closePath();

    const lowerGeo = new THREE.ExtrudeGeometry(lowerProfile, {
      depth: wid * 0.92,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    lowerGeo.rotateY(Math.PI / 2);
    lowerGeo.translate(-wid * 0.46, chassisY + 0.06, 0);
    const lowerMesh = new THREE.Mesh(lowerGeo, bodyMaterial);
    lowerMesh.castShadow = true;
    lowerMesh.receiveShadow = true;
    group.add(lowerMesh);

    // Sculpted Cabin Greenhouse Roof Pillars & Curved Roof
    const cabH = isHatch ? 0.62 : isSUV ? 0.7 : isSuper ? 0.44 : 0.54;
    const cabFront = isHatch ? 0.95 : isSuper ? 0.75 : 0.88;
    const cabBack = isHatch ? -hl * 0.88 : isSUV ? -hl * 0.9 : -hl * 0.68;

    const cabBaseY = chassisY + bodyH + 0.04;
    // Transparent side/front/rear windows shell so seats inside show through!
    const cabLen = cabFront - cabBack;
    const cabCenterZ = (cabFront + cabBack) / 2;
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.8, cabH, cabLen), glassMat);
    cabinGlass.position.set(0, cabBaseY + cabH / 2, cabCenterZ);
    group.add(cabinGlass);

    // Painted A/B/C Pillars & Roof Cap matching Image 2
    const roof = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.78, 0.09, cabLen * 0.78), bodyMaterial);
    roof.position.set(0, cabBaseY + cabH + 0.03, cabCenterZ - 0.14);
    roof.castShadow = true;
    group.add(roof);

    // Sloped A-pillars (windshield frame)
    [-wid * 0.39, wid * 0.39].forEach((px) => {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, cabH * 1.15, 0.1), bodyMaterial);
      aPillar.position.set(px, cabBaseY + cabH * 0.52, cabFront - 0.25);
      aPillar.rotation.x = -0.58;
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, cabH, 0.12), trimMat);
      bPillar.position.set(px, cabBaseY + cabH * 0.5, cabCenterZ);
      const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, cabH * 1.05, 0.16), bodyMaterial);
      cPillar.position.set(px, cabBaseY + cabH * 0.5, cabBack + 0.15);
      cPillar.rotation.x = isHatch ? 0.32 : 0.55;
      group.add(aPillar, bPillar, cPillar);
    });

    // Visible 3D Interior: Two Bucket Seats, Steering Wheel & Dashboard!
    const interiorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    [-0.36, 0.36].forEach((sx) => {
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.55, 0.12), interiorMat);
      seatBack.position.set(sx, cabBaseY + 0.28, cabCenterZ - 0.15);
      seatBack.rotation.x = -0.15;
      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.1), interiorMat);
      headrest.position.set(sx, cabBaseY + 0.58, cabCenterZ - 0.2);
      group.add(seatBack, headrest);
    });
    const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 6, 12), trimMat);
    steeringWheel.position.set(-0.36, cabBaseY + 0.32, cabFront - 0.42);
    steeringWheel.rotation.x = -0.4;
    group.add(steeringWheel);

    // Side Wing Mirrors & Roof Antenna (Image 2 details!)
    [-wid * 0.48, wid * 0.48].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.14), bodyMaterial);
      mirror.position.set(mx, cabBaseY + 0.08, cabFront - 0.18);
      group.add(mirror);
    });
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.48, 6), trimMat);
    antenna.position.set(0, cabBaseY + cabH + 0.28, cabFront - 0.55);
    antenna.rotation.x = -0.35;
    group.add(antenna);
  }

  // Detailed Front Radiator Grille, Emblem, Fog Lights & License Plate (Image 2)
  const frontZ = len / 2 + 0.03;
  if (kind === 'bugatti') {
    const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 16), trimMat);
    grille.rotation.x = Math.PI / 2;
    grille.position.set(0, chassisY + 0.32, frontZ);
    group.add(grille);
  } else if (kind === 'bmw') {
    [-0.24, 0.24].forEach((gx) => {
      const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.08), trimMat);
      kidney.position.set(gx, chassisY + 0.34, frontZ);
      group.add(kidney);
    });
  } else if (kind !== 'cybertruck') {
    const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.48, 0.28, 0.06), trimMat);
    grilleBg.position.set(0, chassisY + 0.32, frontZ);
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.5, 0.04, 0.08), chromeMat);
    grilleFrame.position.set(0, chassisY + 0.45, frontZ);
    const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), chromeMat);
    emblem.position.set(0, chassisY + 0.36, frontZ + 0.02);
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.16, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    plate.position.set(0, chassisY + 0.14, frontZ + 0.02);
    group.add(grilleBg, grilleFrame, emblem, plate);
  }

  if (kind === 'gwagon') {
    const spare = createWheel(0.38, 0.24);
    spare.rotation.y = Math.PI / 2;
    spare.position.set(0, chassisY + 0.82, -len / 2 - 0.14);
    group.add(spare);
  } else if (kind === 'police') {
    const whiteDoors = new THREE.Mesh(
      new THREE.BoxGeometry(wid + 0.02, bodyH * 0.82, len * 0.42),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    whiteDoors.position.set(0, chassisY + bodyH / 2 + 0.06, -0.05);
    group.add(whiteDoors);

    sirenRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.16, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 })
    );
    sirenRed.position.set(-0.35, chassisY + bodyH + 0.68, -0.2);
    sirenBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.16, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2.2 })
    );
    sirenBlue.position.set(0.35, chassisY + bodyH + 0.68, -0.2);
    group.add(sirenRed, sirenBlue);
  }

  // Swept Headlights + Lower Fog Lights + Rear Taillights
  [-wid * 0.35, wid * 0.35].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(kind === 'porsche' ? 0.28 : 0.4, 0.15, 0.12), headMat);
    hl.position.set(lx, chassisY + 0.38, frontZ - 0.02);
    hl.rotation.y = lx < 0 ? -0.24 : 0.24;
    headlights.push(hl);

    const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 10), headMat);
    fog.rotation.x = Math.PI / 2;
    fog.position.set(lx * 1.02, chassisY + 0.16, frontZ - 0.02);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), tailMat);
    tl.position.set(lx, chassisY + 0.42, -len / 2 - 0.02);
    taillights.push(tl);
    group.add(hl, fog, tl);
  });

  [-0.55, 0.55].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, chassisY + 0.08, -len / 2 - 0.06);
    group.add(pipe);
  });

  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.94, 0.08, 0.38), trimMat);
  spoiler.position.set(0, chassisY + bodyH + 0.35, -len / 2 + 0.25);
  spoiler.visible = hasSpoiler || kind === 'lamborghini' || kind === 'porsche';
  spoilerMesh = spoiler;
  group.add(spoiler);

  const neonMat = new THREE.MeshBasicMaterial({
    color: neonColor || '#00e5ff',
    transparent: true,
    opacity: neonColor ? 0.82 : 0,
    side: THREE.DoubleSide,
  });
  neonMesh = new THREE.Mesh(new THREE.PlaneGeometry(wid * 1.15, len * 0.92), neonMat);
  neonMesh.rotation.x = -Math.PI / 2;
  neonMesh.position.set(0, 0.05, 0);
  neonMesh.visible = Boolean(neonColor);
  group.add(neonMesh);

  const wheelR = isSUV ? 0.44 : 0.36;
  const wheelW = 0.28;
  const wheelPositions: [number, number, number][] = [
    [-wid / 2 - 0.02, wheelR, len * 0.32],
    [wid / 2 + 0.02, wheelR, len * 0.32],
    [-wid / 2 - 0.02, wheelR, -len * 0.32],
    [wid / 2 + 0.02, wheelR, -len * 0.32],
  ];
  wheelPositions.forEach(([wx, wy, wz]) => {
    const w = createWheel(wheelR, wheelW);
    w.position.set(wx, wy, wz);
    wheels.push(w);
    group.add(w);
  });

  return {
    group,
    bodyMaterial,
    wheels,
    headlights,
    taillights,
    neonMesh,
    spoilerMesh,
    sirenRed,
    sirenBlue,
  };
}

export function createTrainModel(style: 'express' | 'bullet' | 'cargo'): THREE.Group {
  const train = new THREE.Group();
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.5 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.7 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 });
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const carCount = 3;
  for (let i = 0; i < carCount; i++) {
    const zOff = -i * 15.8;
    const car = new THREE.Group();
    car.position.set(0, 0, zOff);

    const bodyColor =
      style === 'bullet'
        ? 0xf8fafc
        : style === 'express'
        ? i === 0
          ? 0xff3b9a
          : 0x06b6d4
        : i === 0
        ? 0xd97706
        : i === 1
        ? 0x059669
        : 0x2563eb;

    const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyColor, metalness: 0.55, roughness: 0.28, clearcoat: 0.7 });

    // Undercarriage & 3D Bogie Wheels
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 14.4), trimMat);
    chassis.position.set(0, 0.52, 0);
    car.add(chassis);

    [-4.8, 4.8].forEach((bz) => {
      [-1.3, 1.3].forEach((bx) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.2, 12), trimMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(bx, 0.36, bz);
        car.add(w);
      });
    });

    if (style === 'cargo' && i > 0) {
      // Cargo container car
      const container = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 13.6), bodyMat);
      container.position.set(0, 2.15, 0);
      container.castShadow = true;
      car.add(container);
    } else {
      // Passenger Cabin Floor, Lower Side Panels, Roof, Glass Windows & 3D Interior Seats!
      const floor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 14.2), floorMat);
      floor.position.set(0, 0.82, 0);
      const lowerLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 14.2), bodyMat);
      lowerLeft.position.set(-1.55, 1.35, 0);
      const lowerRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 14.2), bodyMat);
      lowerRight.position.set(1.55, 1.35, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.25, 14.4), bodyMat);
      roof.position.set(0, 3.45, 0);

      // Transparent panoramic glass walls so seats inside are clearly visible!
      const glassLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 13.6), glassWallMat);
      glassLeft.position.set(-1.56, 2.55, 0);
      const glassRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 13.6), glassWallMat);
      glassRight.position.set(1.56, 2.55, 0);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.5, 0.1), glassWallMat);
      frontGlass.position.set(0, 2.55, 7.0);

      car.add(floor, lowerLeft, lowerRight, roof, glassLeft, glassRight, frontGlass);

      // 3D Interior Passenger Seats (o'tirg'ichlar) in rows!
      for (let sz = -5.2; sz <= 4.4; sz += 2.4) {
        [-0.95, 0.95].forEach((sx) => {
          const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.2, 0.72), seatMat);
          seatBase.position.set(sx, 1.25, sz);
          const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.82, 0.18), seatMat);
          seatBack.position.set(sx, 1.7, sz - 0.28);
          car.add(seatBase, seatBack);
        });
      }

      if (i === 0) {
        // Driver console & twin glowing headlights
        const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.65, 0.6), trimMat);
        consoleBox.position.set(0, 1.35, 6.4);
        car.add(consoleBox);

        [-0.9, 0.9].forEach((hx) => {
          const hl = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 1.8 })
          );
          hl.position.set(hx, 1.25, 7.15);
          car.add(hl);
        });

        // Overhead pantograph
        const panto = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 1.2), trimMat);
        panto.position.set(0, 3.85, 0);
        car.add(panto);
      }
    }

    if (style === 'bullet' && i === 0) {
      const nose = new THREE.Mesh(new THREE.ConeGeometry(1.7, 4.2, 12), bodyMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.9, 9.0);
      car.add(nose);
    }

    train.add(car);
  }
  return train;
}
