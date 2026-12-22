import * as THREE from 'three';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, anisotropy);
  tex.needsUpdate = true;
  return tex;
}

export interface TextureLibrary {
  rammedEarthMap: THREE.CanvasTexture;
  rammedEarthBump: THREE.CanvasTexture;
  roofTileMap: THREE.CanvasTexture;
  roofSlopeMap: THREE.CanvasTexture;
  roofTileBump: THREE.CanvasTexture;
  courtyardMap: THREE.CanvasTexture;
  stoneWallMap: THREE.CanvasTexture;
  stoneWallBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodDarkMap: THREE.CanvasTexture;
  barnFloorMap: THREE.CanvasTexture;
  grassGroundMap: THREE.CanvasTexture;
  strawMap: THREE.CanvasTexture;
  tarpMap: THREE.CanvasTexture;
  iceMap: THREE.CanvasTexture;
  thermometerMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  soilBedMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createTextureLibrary(maxAnisotropy: number): TextureLibrary {
  const rand = mulberry32(20261221);
  const all: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Authentic rammed-earth (trình tường) muted ochre-clay (#8A6B46 → #6E5438) + damp moss base
  const earthC = document.createElement('canvas');
  earthC.width = 512;
  earthC.height = 512;
  const earthCtx = earthC.getContext('2d')!;
  const earthBumpC = document.createElement('canvas');
  earthBumpC.width = 512;
  earthBumpC.height = 512;
  const earthBCtx = earthBumpC.getContext('2d')!;

  earthCtx.fillStyle = '#7e6140';
  earthCtx.fillRect(0, 0, 512, 512);
  earthBCtx.fillStyle = '#808080';
  earthBCtx.fillRect(0, 0, 512, 512);

  // Subtle organic compacted earth lifts (non-uniform heights, soft transitions)
  let ey = 0;
  while (ey < 512) {
    const h = 28 + Math.floor(rand() * 24);
    const tone = Math.floor((rand() - 0.5) * 20);
    earthCtx.fillStyle = `rgb(${124 + tone}, ${96 + Math.floor(tone * 0.8)}, ${63 + Math.floor(tone * 0.55)})`;
    earthCtx.fillRect(0, ey, 512, h);

    const bTone = 108 + Math.floor(rand() * 38);
    earthBCtx.fillStyle = `rgb(${bTone},${bTone},${bTone})`;
    earthBCtx.fillRect(0, ey, 512, h);

    // Very soft wavy lift boundary (hand-tamped clay, not wood siding)
    earthCtx.fillStyle = 'rgba(66, 48, 30, 0.22)';
    for (let x = 0; x < 512; x += 12) {
      earthCtx.fillRect(x, ey + Math.floor((rand() - 0.5) * 3), 13, 3);
    }
    earthBCtx.fillStyle = 'rgba(60, 60, 60, 0.45)';
    earthBCtx.fillRect(0, ey, 512, 2);
    ey += h;
  }

  // Broad clay mottling & weather streaks
  for (let i = 0; i < 65; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const rad = 24 + rand() * 52;
    const dark = rand() > 0.45;
    const mg = earthCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    mg.addColorStop(0, dark ? 'rgba(84, 62, 38, 0.22)' : 'rgba(154, 122, 82, 0.16)');
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    earthCtx.fillStyle = mg;
    earthCtx.beginPath();
    earthCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    earthCtx.fill();
  }

  // Fine mineral grain, straw bits & pebble pits
  for (let i = 0; i < 3600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const s = 1 + rand() * 2.6;
    const pick = rand();
    if (pick < 0.45) {
      earthCtx.fillStyle = 'rgba(62, 46, 28, 0.26)';
      earthBCtx.fillStyle = '#505050';
    } else if (pick < 0.85) {
      earthCtx.fillStyle = 'rgba(160, 128, 86, 0.2)';
      earthBCtx.fillStyle = '#adadad';
    } else {
      // tiny dried clay-straw fleck
      earthCtx.fillStyle = 'rgba(138, 114, 72, 0.28)';
      earthBCtx.fillStyle = '#999999';
    }
    earthCtx.fillRect(x, y, s, s * (pick > 0.85 ? 0.4 : 0.85));
    earthBCtx.fillRect(x, y, s, s * 0.8);
  }

  // Damp moss & soil splash gradient along bottom 20–30cm of the wall
  const dampGrad = earthCtx.createLinearGradient(0, 416, 0, 512);
  dampGrad.addColorStop(0, 'rgba(54, 52, 38, 0)');
  dampGrad.addColorStop(0.55, 'rgba(48, 52, 36, 0.32)');
  dampGrad.addColorStop(1, 'rgba(38, 44, 30, 0.62)');
  earthCtx.fillStyle = dampGrad;
  earthCtx.fillRect(0, 416, 512, 96);
  for (let i = 0; i < 160; i++) {
    const mx = rand() * 512;
    const my = 445 + rand() * 67;
    earthCtx.fillStyle = `rgba(62, 74, 48, ${0.15 + rand() * 0.25})`;
    earthCtx.beginPath();
    earthCtx.arc(mx, my, 3 + rand() * 9, 0, Math.PI * 2);
    earthCtx.fill();
  }

  const rammedEarthMap = track(finalizeTexture(earthC, true, maxAnisotropy, 1.5, 1));
  const rammedEarthBump = track(finalizeTexture(earthBumpC, false, maxAnisotropy, 1.5, 1));

  // Helper to paint crisp yin-yang (ngói âm dương) slate tiles
  const drawBaseRoofTiles = (ctx: CanvasRenderingContext2D, bCtx?: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#1b1f24';
    ctx.fillRect(0, 0, 512, 512);
    if (bCtx) {
      bCtx.fillStyle = '#606060';
      bCtx.fillRect(0, 0, 512, 512);
    }
    const cols = 20;
    const colW = 512 / cols;
    for (let c = 0; c < cols; c++) {
      const x = c * colW;
      const toneShift = Math.floor((rand() - 0.5) * 10);
      const g = ctx.createLinearGradient(x, 0, x + colW, 0);
      g.addColorStop(0, '#13161b');
      g.addColorStop(0.5, `rgb(${48 + toneShift}, ${53 + toneShift}, ${60 + toneShift})`);
      g.addColorStop(1, '#121519');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, colW, 512);

      if (bCtx) {
        const bg = bCtx.createLinearGradient(x, 0, x + colW, 0);
        bg.addColorStop(0, '#2a2a2a');
        bg.addColorStop(0.5, '#e6e6e6');
        bg.addColorStop(1, '#2a2a2a');
        bCtx.fillStyle = bg;
        bCtx.fillRect(x, 0, colW, 512);
      }

      for (let y = 0; y < 512; y += 28) {
        ctx.fillStyle = 'rgba(8, 10, 14, 0.72)';
        ctx.fillRect(x, y, colW, 2.5);
        if (bCtx) {
          bCtx.fillStyle = '#1c1c1c';
          bCtx.fillRect(x, y, colW, 3);
        }
        // Subtle fine frost rim along some tile lips (not loud paint blobs)
        if (rand() > 0.62) {
          ctx.fillStyle = `rgba(196, 212, 226, ${0.14 + rand() * 0.22})`;
          ctx.fillRect(x + 2, y + 2, colW - 4, 2 + rand() * 4);
        }
      }
    }
  };

  // 2a. Main yin-yang roof tiles with fine directional frost grain along windward ridges
  const roofC = document.createElement('canvas');
  roofC.width = 512;
  roofC.height = 512;
  const rCtx = roofC.getContext('2d')!;
  const roofBC = document.createElement('canvas');
  roofBC.width = 512;
  roofBC.height = 512;
  const rBCtx = roofBC.getContext('2d')!;
  drawBaseRoofTiles(rCtx, rBCtx);

  // Crisp hoarfrost dusting along tile ridges & grooves
  for (let i = 0; i < 2200; i++) {
    const fx = rand() * 512;
    const fy = rand() * 512;
    if (rand() > 0.42 && Math.sin(fx * 0.04 + fy * 0.015) < -0.15) continue;
    const s = 1.6 + rand() * 3.8;
    rCtx.fillStyle = `rgba(232, 242, 250, ${0.18 + rand() * 0.34})`;
    rCtx.fillRect(fx, fy, s, s * 0.72);
  }
  const roofTileMap = track(finalizeTexture(roofC, true, maxAnisotropy, 3, 2));
  const roofTileBump = track(finalizeTexture(roofBC, false, maxAnisotropy, 3, 2));

  // 2b. Kitchen & barn roof texture: frost concentrates subtly along ridge (top) & eave (bottom) + windward streaks
  const roofSC = document.createElement('canvas');
  roofSC.width = 512;
  roofSC.height = 512;
  const rsCtx = roofSC.getContext('2d')!;
  drawBaseRoofTiles(rsCtx);

  const ridgeFrost = rsCtx.createLinearGradient(0, 0, 0, 88);
  ridgeFrost.addColorStop(0, 'rgba(205, 220, 234, 0.38)');
  ridgeFrost.addColorStop(1, 'rgba(205, 220, 234, 0)');
  rsCtx.fillStyle = ridgeFrost;
  rsCtx.fillRect(0, 0, 512, 88);

  const eaveFrost = rsCtx.createLinearGradient(0, 420, 0, 512);
  eaveFrost.addColorStop(0, 'rgba(205, 220, 234, 0)');
  eaveFrost.addColorStop(1, 'rgba(210, 224, 238, 0.38)');
  rsCtx.fillStyle = eaveFrost;
  rsCtx.fillRect(0, 420, 512, 92);

  // Subtle wind-swept fine hoarfrost streaks across tile channels
  for (let i = 0; i < 1600; i++) {
    const fx = rand() * 512;
    const fy = rand() * 512;
    const edgeWeight = fy < 100 || fy > 405 ? 0.9 : 0.32;
    if (rand() > edgeWeight && Math.cos(fx * 0.035) < 0.25) continue;
    rsCtx.fillStyle = `rgba(212, 226, 238, ${0.11 + rand() * 0.2})`;
    rsCtx.fillRect(fx, fy, 1.5 + rand() * 3, 2 + rand() * 5);
  }
  const roofSlopeMap = track(finalizeTexture(roofSC, true, maxAnisotropy, 2.5, 1));
  roofSlopeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 3. Muted damp winter courtyard (no harsh white glare)
  const courtC = document.createElement('canvas');
  courtC.width = 512;
  courtC.height = 512;
  const cCtx = courtC.getContext('2d')!;
  cCtx.fillStyle = '#6e7375';
  cCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const s = 2 + rand() * 5;
    const v = 90 + Math.floor(rand() * 38);
    cCtx.fillStyle = `rgba(${v},${v + 2},${v + 2},0.28)`;
    cCtx.fillRect(x, y, s, s);
  }
  // Worn earth-stone mottling
  for (let i = 0; i < 36; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const rad = 24 + rand() * 58;
    const fg = cCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    const earthy = rand() > 0.55;
    fg.addColorStop(0, earthy ? 'rgba(92, 82, 68, 0.24)' : 'rgba(182, 196, 208, 0.16)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    cCtx.fillStyle = fg;
    cCtx.beginPath();
    cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    cCtx.fill();
  }
  // Faint slab joints
  cCtx.strokeStyle = 'rgba(42, 46, 50, 0.34)';
  cCtx.lineWidth = 2;
  for (let p = 0; p < 512; p += 128) {
    cCtx.beginPath();
    cCtx.moveTo(p, 0);
    cCtx.lineTo(p, 512);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(0, p);
    cCtx.lineTo(512, p);
    cCtx.stroke();
  }
  const courtyardMap = track(finalizeTexture(courtC, true, maxAnisotropy, 3, 2));

  // 4. Rough dark mossy fieldstone (đá hộc xếp thủ công #4F5356–#666B6E)
  const stoneC = document.createElement('canvas');
  stoneC.width = 512;
  stoneC.height = 256;
  const sCtx = stoneC.getContext('2d')!;
  const stoneBC = document.createElement('canvas');
  stoneBC.width = 512;
  stoneBC.height = 256;
  const sBCtx = stoneBC.getContext('2d')!;

  sCtx.fillStyle = '#25292b';
  sCtx.fillRect(0, 0, 512, 256);
  sBCtx.fillStyle = '#181818';
  sBCtx.fillRect(0, 0, 512, 256);

  const rows = 5;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    let x = r % 2 === 0 ? -12 : -36;
    while (x < 524) {
      const w = 42 + rand() * 54;
      const base = 76 + Math.floor(rand() * 34); // 76..110 → #4C..#6E dark fieldstone
      const mossShift = rand() > 0.66 ? 10 : 0;
      const jitter = () => (rand() - 0.5) * 6;
      const x0 = x + 3 + jitter() * 0.4;
      const x1 = x + w - 3 + jitter() * 0.4;
      const y0 = r * rowH + 3 + jitter() * 0.5;
      const y1 = (r + 1) * rowH - 3 + jitter() * 0.5;

      const drawStonePoly = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(x0 + 4, y0);
        ctx.lineTo((x0 + x1) * 0.5 + jitter(), y0 - 1.5);
        ctx.lineTo(x1 - 3, y0 + 2);
        ctx.lineTo(x1 + 2, (y0 + y1) * 0.5);
        ctx.lineTo(x1 - 4, y1 - 1);
        ctx.lineTo((x0 + x1) * 0.5 + jitter(), y1 + 1.5);
        ctx.lineTo(x0 + 2, y1 - 2);
        ctx.lineTo(x0 - 2, (y0 + y1) * 0.5);
        ctx.closePath();
      };

      sCtx.fillStyle = `rgb(${base - Math.floor(mossShift * 0.4)}, ${base + 3 + mossShift}, ${base + 5})`;
      drawStonePoly(sCtx);
      sCtx.fill();

      const bg = 148 + Math.floor(rand() * 82);
      sBCtx.fillStyle = `rgb(${bg},${bg},${bg})`;
      drawStonePoly(sBCtx);
      sBCtx.fill();

      // Subtle lichen/moss patch on damp stones
      if (rand() > 0.58) {
        sCtx.fillStyle = `rgba(74, 88, 66, ${0.22 + rand() * 0.25})`;
        sCtx.beginPath();
        sCtx.arc(x0 + w * 0.35, y1 - 6, 4 + rand() * 9, 0, Math.PI * 2);
        sCtx.fill();
      }
      // Faint fine frost edge on top lip
      if (rand() > 0.52) {
        sCtx.fillStyle = 'rgba(186, 200, 212, 0.22)';
        sCtx.fillRect(x0 + 6, y0 + 1, Math.max(8, w - 18), 3);
      }
      x += w;
    }
  }
  const stoneWallMap = track(finalizeTexture(stoneC, true, maxAnisotropy, 3.5, 1));
  const stoneWallBump = track(finalizeTexture(stoneBC, false, maxAnisotropy, 3.5, 1));

  // 5a. Aged dark wood planks (doors, barn rails, weathered timber)
  const woodC = document.createElement('canvas');
  woodC.width = 256;
  woodC.height = 256;
  const wCtx = woodC.getContext('2d')!;
  wCtx.fillStyle = '#473324';
  wCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const shade = Math.floor((rand() - 0.5) * 20);
    wCtx.fillStyle = `rgb(${71 + shade}, ${51 + Math.floor(shade * 0.72)}, ${36 + Math.floor(shade * 0.55)})`;
    wCtx.fillRect(0, y, 256, 3);
  }
  wCtx.strokeStyle = 'rgba(24, 15, 9, 0.58)';
  wCtx.lineWidth = 2;
  for (let x = 64; x < 256; x += 64) {
    wCtx.beginPath();
    wCtx.moveTo(x, 0);
    wCtx.lineTo(x, 256);
    wCtx.stroke();
  }
  const woodMap = track(finalizeTexture(woodC, true, maxAnisotropy, 1, 1));

  // 5b. Deep weathered dark wood (#3E2D20) for porch posts, beams, frames & barn structure
  const woodDC = document.createElement('canvas');
  woodDC.width = 256;
  woodDC.height = 256;
  const wdCtx = woodDC.getContext('2d')!;
  wdCtx.fillStyle = '#3e2d20';
  wdCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    const shade = Math.floor((rand() - 0.5) * 18);
    wdCtx.fillStyle = `rgb(${62 + shade}, ${45 + Math.floor(shade * 0.75)}, ${32 + Math.floor(shade * 0.5)})`;
    wdCtx.fillRect(0, y, 256, 4);
  }
  for (let i = 0; i < 380; i++) {
    wdCtx.fillStyle = 'rgba(26, 18, 12, 0.32)';
    wdCtx.fillRect(rand() * 256, rand() * 256, 14 + rand() * 26, 1.5);
  }
  const woodDarkMap = track(finalizeTexture(woodDC, true, maxAnisotropy, 1, 1));

  // 5c. Damp dark barn dirt floor
  const bfC = document.createElement('canvas');
  bfC.width = 256;
  bfC.height = 256;
  const bfCtx = bfC.getContext('2d')!;
  bfCtx.fillStyle = '#3d3328';
  bfCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const p = rand();
    bfCtx.fillStyle =
      p < 0.5
        ? 'rgba(40, 32, 24, 0.55)'
        : p < 0.85
          ? 'rgba(84, 68, 50, 0.35)'
          : 'rgba(138, 114, 68, 0.25)';
    bfCtx.fillRect(rand() * 256, rand() * 256, 3 + rand() * 6, 2 + rand() * 5);
  }
  const barnFloorMap = track(finalizeTexture(bfC, true, maxAnisotropy, 2, 2));

  // 6. Dark wet alpine moss turf (#182419) with slate pebbles & thin scattered hoarfrost patches
  const grassC = document.createElement('canvas');
  grassC.width = 512;
  grassC.height = 512;
  const gCtx = grassC.getContext('2d')!;
  gCtx.fillStyle = '#182419';
  gCtx.fillRect(0, 0, 512, 512);
  // Dark damp moss & cold mud patches
  for (let i = 0; i < 2600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1.2 + rand() * 5.2;
    const pick = rand();
    if (pick < 0.38) gCtx.fillStyle = 'rgba(33, 49, 36, 0.52)';
    else if (pick < 0.70) gCtx.fillStyle = 'rgba(20, 26, 22, 0.58)';
    else if (pick < 0.88) gCtx.fillStyle = 'rgba(54, 62, 66, 0.45)';
    else gCtx.fillStyle = 'rgba(220, 234, 245, 0.36)';
    gCtx.fillRect(x, y, r * 1.5, r);
  }
  // Organic elongated wind-streaked hoarfrost patches (avoiding polka-dot circles)
  const frostWindAngle = 0.45;
  for (let i = 0; i < 18; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const lobes = 4 + Math.floor(rand() * 4);
    for (let l = 0; l < lobes; l++) {
      const lx = cx + (rand() - 0.5) * 68;
      const ly = cy + (rand() - 0.5) * 28;
      const lenX = 20 + rand() * 46;
      const lenY = 5 + rand() * 14;
      gCtx.save();
      gCtx.translate(lx, ly);
      gCtx.rotate(frostWindAngle + (rand() - 0.5) * 0.22);
      gCtx.scale(lenX / lenY, 1);
      const fg = gCtx.createRadialGradient(0, 0, 0.5, 0, 0, lenY);
      fg.addColorStop(0, `rgba(226, 238, 248, ${0.14 + rand() * 0.1})`);
      fg.addColorStop(0.55, `rgba(218, 232, 244, ${0.07 + rand() * 0.06})`);
      fg.addColorStop(1, 'rgba(218, 232, 244, 0)');
      gCtx.fillStyle = fg;
      gCtx.beginPath();
      gCtx.arc(0, 0, lenY, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.restore();
    }
    // Crisp micro hoarfrost grains clustered inside each windward streak
    for (let s = 0; s < 38; s++) {
      const sx = cx + (rand() - 0.5) * 76;
      const sy = cy + (rand() - 0.5) * 32;
      gCtx.fillStyle = `rgba(235, 244, 252, ${0.16 + rand() * 0.2})`;
      gCtx.fillRect(sx, sy, 1.4 + rand() * 3.2, 0.9 + rand() * 1.4);
    }
  }
  const grassGroundMap = track(finalizeTexture(grassC, true, maxAnisotropy, 7, 7));

  // 7. Dry golden straw
  const strawC = document.createElement('canvas');
  strawC.width = 256;
  strawC.height = 256;
  const stCtx = strawC.getContext('2d')!;
  stCtx.fillStyle = '#c89e47';
  stCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 18 + rand() * 34;
    const ang = rand() * Math.PI;
    stCtx.strokeStyle = rand() > 0.5 ? '#e4c26f' : '#9c752b';
    stCtx.lineWidth = 2;
    stCtx.beginPath();
    stCtx.moveTo(x, y);
    stCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    stCtx.stroke();
  }
  const strawMap = track(finalizeTexture(strawC, true, maxAnisotropy, 2, 2));

  // 8. Woven blue windproof tarp
  const tarpC = document.createElement('canvas');
  tarpC.width = 256;
  tarpC.height = 256;
  const tCtx = tarpC.getContext('2d')!;
  tCtx.fillStyle = '#1d5fa8';
  tCtx.fillRect(0, 0, 256, 256);
  tCtx.strokeStyle = 'rgba(147, 197, 253, 0.25)';
  tCtx.lineWidth = 1;
  for (let p = 0; p < 256; p += 8) {
    tCtx.beginPath();
    tCtx.moveTo(p, 0);
    tCtx.lineTo(p, 256);
    tCtx.stroke();
    tCtx.beginPath();
    tCtx.moveTo(0, p);
    tCtx.lineTo(256, p);
    tCtx.stroke();
  }
  // Reinforced grommet seam
  tCtx.strokeStyle = '#133e70';
  tCtx.lineWidth = 6;
  tCtx.strokeRect(3, 3, 250, 250);
  const tarpMap = track(finalizeTexture(tarpC, true, maxAnisotropy, 2, 1));

  // 9. Frozen basin ice cracks
  const iceC = document.createElement('canvas');
  iceC.width = 256;
  iceC.height = 256;
  const iCtx = iceC.getContext('2d')!;
  const ig = iCtx.createRadialGradient(128, 128, 12, 128, 128, 128);
  ig.addColorStop(0, '#c8e7f8');
  ig.addColorStop(0.65, '#9ed0ec');
  ig.addColorStop(1, '#e7f5fd');
  iCtx.fillStyle = ig;
  iCtx.fillRect(0, 0, 256, 256);
  iCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  iCtx.lineWidth = 2;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + rand() * 0.3;
    iCtx.beginPath();
    iCtx.moveTo(128, 128);
    iCtx.lineTo(128 + Math.cos(a) * 55, 128 + Math.sin(a) * 55);
    iCtx.lineTo(128 + Math.cos(a + 0.25) * 112, 128 + Math.sin(a + 0.25) * 112);
    iCtx.stroke();
  }
  const iceMap = track(finalizeTexture(iceC, true, maxAnisotropy, 1, 1));

  // 10. Giant readable thermometer board texture (shows 4°C!)
  const thC = document.createElement('canvas');
  thC.width = 256;
  thC.height = 512;
  const thCtx = thC.getContext('2d')!;
  thCtx.fillStyle = '#f8fafc';
  thCtx.fillRect(0, 0, 256, 512);
  thCtx.strokeStyle = '#1e3a5f';
  thCtx.lineWidth = 10;
  thCtx.strokeRect(5, 5, 246, 502);

  // Header band
  thCtx.fillStyle = '#1e3a5f';
  thCtx.fillRect(10, 10, 236, 98);
  thCtx.fillStyle = '#e0f2fe';
  thCtx.font = 'bold 28px sans-serif';
  thCtx.textAlign = 'center';
  thCtx.fillText('MẪU SƠN', 128, 48);
  thCtx.fillStyle = '#38bdf8';
  thCtx.font = '800 44px sans-serif';
  thCtx.fillText('4°C', 128, 96);

  // Warning strip
  thCtx.fillStyle = '#dbeafe';
  thCtx.fillRect(16, 118, 224, 34);
  thCtx.fillStyle = '#1d4ed8';
  thCtx.font = 'bold 19px sans-serif';
  thCtx.fillText('CẢNH BÁO RÉT HẠI', 128, 142);

  // Mercury tube background
  thCtx.fillStyle = '#e2e8f0';
  thCtx.beginPath();
  thCtx.roundRect(104, 174, 48, 255, 24);
  thCtx.fill();

  // Scale ticks (-10 to 40°C)
  thCtx.strokeStyle = '#334155';
  thCtx.fillStyle = '#0f172a';
  thCtx.font = 'bold 18px sans-serif';
  thCtx.textAlign = 'right';
  const temps = [40, 30, 20, 10, 7, 0, -10];
  for (const t of temps) {
    const norm = (t + 10) / 50;
    const py = 414 - norm * 224;
    thCtx.lineWidth = t === 7 ? 4 : 2;
    thCtx.strokeStyle = t === 7 ? '#dc2626' : '#334155';
    thCtx.beginPath();
    thCtx.moveTo(80, py);
    thCtx.lineTo(100, py);
    thCtx.stroke();
    thCtx.fillStyle = t === 7 ? '#dc2626' : '#0f172a';
    thCtx.fillText(`${t}°`, 74, py + 6);
  }
  thCtx.textAlign = 'left';
  thCtx.fillStyle = '#dc2626';
  thCtx.font = 'bold 16px sans-serif';
  thCtx.fillText('RÉT HẠI', 160, 414 - ((7 + 10) / 50) * 224 + 5);

  // Mercury liquid at 4°C
  const norm4 = (4 + 10) / 50;
  const top4 = 414 - norm4 * 224;
  thCtx.fillStyle = '#2563eb';
  thCtx.beginPath();
  thCtx.roundRect(114, top4, 28, 434 - top4, 14);
  thCtx.fill();
  thCtx.beginPath();
  thCtx.arc(128, 444, 34, 0, Math.PI * 2);
  thCtx.fill();
  thCtx.fillStyle = '#60a5fa';
  thCtx.beginPath();
  thCtx.arc(118, 434, 10, 0, Math.PI * 2);
  thCtx.fill();

  const thermometerMap = track(finalizeTexture(thC, true, maxAnisotropy, 1, 1));
  thermometerMap.wrapS = THREE.ClampToEdgeWrapping;
  thermometerMap.wrapT = THREE.ClampToEdgeWrapping;

  // 11. Radial contact shadow disc
  const shC = document.createElement('canvas');
  shC.width = 128;
  shC.height = 128;
  const shCtx = shC.getContext('2d')!;
  const sg = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sg.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
  sg.addColorStop(0.6, 'rgba(15, 23, 42, 0.2)');
  sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
  shCtx.fillStyle = sg;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = track(finalizeTexture(shC, true, maxAnisotropy, 1, 1));

  // 12. Dark moist garden soil bed
  const soilC = document.createElement('canvas');
  soilC.width = 256;
  soilC.height = 256;
  const slCtx = soilC.getContext('2d')!;
  slCtx.fillStyle = '#4a3b2c';
  slCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    slCtx.fillStyle = rand() > 0.5 ? 'rgba(58, 44, 30, 0.6)' : 'rgba(110, 88, 68, 0.35)';
    slCtx.fillRect(x, y, 4, 3);
  }
  // Subtle frost along ridges
  for (let i = 0; i < 80; i++) {
    slCtx.fillStyle = 'rgba(218, 234, 245, 0.22)';
    slCtx.fillRect(rand() * 256, rand() * 256, 6 + rand() * 10, 3);
  }
  const soilBedMap = track(finalizeTexture(soilC, true, maxAnisotropy, 2, 1));

  return {
    rammedEarthMap,
    rammedEarthBump,
    roofTileMap,
    roofSlopeMap,
    roofTileBump,
    courtyardMap,
    stoneWallMap,
    stoneWallBump,
    woodMap,
    woodDarkMap,
    barnFloorMap,
    grassGroundMap,
    strawMap,
    tarpMap,
    iceMap,
    thermometerMap,
    contactShadowMap,
    soilBedMap,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
