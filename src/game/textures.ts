import * as THREE from 'three';

export function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e222d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 24 + Math.floor(Math.random() * 22);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Sidewalk curb lines
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 14, 512);
  ctx.fillRect(498, 0, 14, 512);

  // Double yellow center line
  ctx.fillStyle = '#facc15';
  ctx.fillRect(249, 0, 5, 512);
  ctx.fillRect(258, 0, 5, 512);

  // Dashed lane lines
  ctx.fillStyle = '#e2e8f0';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(130, y + 10, 4, 34);
    ctx.fillRect(378, y + 10, 4, 34);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBuildingFacadeTexture(
  baseHex: string,
  accentHex: string,
  litWindows: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle vertical limestone / concrete stone ribs (Empire State Art-Deco rhythm)
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 6, 512);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 26; x < 256; x += 32) {
    ctx.fillRect(x, 0, 4, 512);
  }

  // Horizontal cornice / floor spandrel bands
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 12);
  ctx.fillRect(0, 252, 256, 8);

  const cols = 8;
  const rows = 18;
  const padX = 8;
  const padY = 8;
  const winW = (256 - padX * (cols + 1)) / cols;
  const winH = (512 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * (winW + padX);
      const wy = padY + r * (winH + padY);
      const isLit = litWindows && ((r * 7 + c * 13) % 5 !== 0);
      if (isLit) {
        ctx.fillStyle = (r + c) % 4 === 0 ? '#e0f2fe' : '#334155';
      } else {
        ctx.fillStyle = '#0f172a';
      }
      ctx.fillRect(wx, wy, winW, winH);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(wx, wy, winW, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlaneLiveryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 256);

  // Lower metallic belly shading
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 190, 1024, 66);

  // Classic Pan Am style blue cheatline stripe
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 124, 1024, 20);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, 118, 1024, 4);

  // Passenger window row along cheatline
  ctx.fillStyle = '#0f172a';
  for (let x = 140; x < 900; x += 22) {
    ctx.beginPath();
    ctx.roundRect(x, 128, 10, 12, 3);
    ctx.fill();
  }

  // Upper deck windows near nose
  for (let x = 180; x < 350; x += 22) {
    ctx.beginPath();
    ctx.roundRect(x, 76, 10, 12, 3);
    ctx.fill();
  }

  // Airline title near nose
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 44px "Outfit", sans-serif';
  ctx.fillText('PAN AM 747', 165, 112);

  // Cabin doors
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  [125, 390, 660, 880].forEach((dx) => {
    ctx.strokeRect(dx, 104, 24, 56);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCruiseBalconyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 256);

  // 8 stacked balcony cabin tiers with dark recessed glass + white deck railings
  const tiers = 8;
  const rowH = 256 / tiers;
  for (let r = 0; r < tiers; r++) {
    const y = r * rowH;
    // Recessed cabin shadow
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, y + 6, 1024, rowH - 12);
    // Vertical cabin dividers
    ctx.fillStyle = '#e2e8f0';
    for (let x = 0; x < 1024; x += 28) {
      ctx.fillRect(x, y + 4, 4, rowH - 8);
    }
    // Crisp white balcony deck railing
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, y + rowH - 10, 1024, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, y + rowH - 12, 1024, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function createNameTagSprite(name: string, accentHex = '#ff3b9a'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 128);

  // Rounded dark plate
  const r = 22;
  const x = 24;
  const y = 24;
  const w = 464;
  const h = 80;
  ctx.fillStyle = 'rgba(10, 8, 24, 0.88)';
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 5;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 16), 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.8, 0.95, 1);
  sprite.position.set(0, 2.75, 0);
  sprite.renderOrder = 20;
  return sprite;
}

export function createSignTexture(text: string, bgColor: string, textColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = textColor;
  ctx.font = 'bold 44px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep realistic ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
  oceanGrad.addColorStop(0, '#0c4a6e');
  oceanGrad.addColorStop(0.5, '#0369a1');
  oceanGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Continents (Americas, Eurasia, Africa, Australia) with lush green + desert + mountain shading
  const drawLandBlob = (pts: [number, number][], fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };

  // North America
  drawLandBlob([[130, 95], [270, 80], [320, 145], [260, 225], [190, 220], [140, 165]], '#15803d');
  // South America
  drawLandBlob([[255, 240], [335, 265], [350, 355], [295, 435], [260, 365]], '#166534');
  // Eurasia
  drawLandBlob([[465, 85], [760, 75], [885, 130], [835, 230], [685, 240], [565, 200], [455, 165]], '#15803d');
  // Sahara / Middle East ochre belt
  drawLandBlob([[470, 195], [640, 195], [630, 255], [465, 250]], '#ca8a04');
  // Africa
  drawLandBlob([[460, 225], [585, 230], [600, 345], [535, 420], [485, 345]], '#16a34a');
  // Australia
  drawLandBlob([[760, 315], [875, 310], [890, 395], [775, 395]], '#b45309');

  // Atmospheric cloud wisps
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 45; i++) {
    const cx = (i * 173) % 1024;
    const cy = 40 + ((i * 97) % 430);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 45 + (i % 4) * 18, 9 + (i % 3) * 4, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Polar ice caps
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillRect(0, 478, 1024, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 512, 256);

  // Dark basalt lunar maria
  ctx.fillStyle = '#64748b';
  [
    [130, 95, 58],
    [220, 120, 44],
    [355, 88, 52],
    [410, 150, 38],
  ].forEach(([mx, my, mr]) => {
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  });

  // Crisp impact craters with rim highlights
  for (let i = 0; i < 64; i++) {
    const x = (i * 89 + 23) % 512;
    const y = (i * 53 + 17) % 256;
    const r = 4 + (i % 7) * 2.5;
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x - 1, y - 1, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createUzbekistanFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Blue, thin red fimbriation, white, thin red fimbriation, green
  ctx.fillStyle = '#0099b5';
  ctx.fillRect(0, 0, 512, 81);
  ctx.fillStyle = '#ce1126';
  ctx.fillRect(0, 81, 512, 7);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 88, 512, 80);
  ctx.fillStyle = '#ce1126';
  ctx.fillRect(0, 168, 512, 7);
  ctx.fillStyle = '#1eb53a';
  ctx.fillRect(0, 175, 512, 81);

  // White crescent moon (hilol)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(54, 41, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0099b5';
  ctx.beginPath();
  ctx.arc(62, 41, 20, 0, Math.PI * 2);
  ctx.fill();

  // Helper to draw a crisp 5-pointed star
  const drawStar = (cx: number, cy: number, r: number) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.42;
      const sx = cx + Math.cos(ang) * rad;
      const sy = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
  };

  // 12 stars in 3 rows (3, 4, 5)
  const rowY = [21, 41, 61];
  const counts = [3, 4, 5];
  counts.forEach((cnt, rowIdx) => {
    const startCol = 5 - cnt;
    for (let i = 0; i < cnt; i++) {
      const col = startCol + i;
      drawStar(96 + col * 20, rowY[rowIdx], 6.5);
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
