import * as THREE from 'three';

/**
 * Unified Northeast monsoon wind axis across the entire Mẫu Sơn scene.
 * Particles drift along +WIND_DIR; wind-swept rime-ice feathers protrude horizontally
 * along the same parallel axis (-/+X/+Z) like feathered combs in the reference photo.
 */
export const WIND_DIR = new THREE.Vector3(0.89, 0.08, 0.44).normalize();

export interface RimeForestHandle {
  group: THREE.Group;
  heroPeachPivot: THREE.Group;
  dispose: () => void;
}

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

interface Segment {
  start: THREE.Vector3;
  end: THREE.Vector3;
  rBase: number;
  rTip: number;
  featherDensity: number;
  featherScale: number;
}

/**
 * Samples terrain elevation outside the flat 25×22m compound plateau
 * (matches the skirt geometry math in homesteadBuilder.ts exactly).
 */
export function sampleSlopeY(x: number, z: number): number {
  const dx = Math.max(0, Math.abs(x) - 12.6);
  const dz = Math.max(0, Math.abs(z) - 11.1);
  const distOut = Math.hypot(dx, dz);
  if (distOut < 0.01) return 0;
  if (z < -11.2) {
    const backDist = -11.2 - z;
    const climb = Math.min(20, Math.pow(backDist, 1.05) * 0.42);
    const ridgeWave = Math.sin(x * 0.11) * Math.cos(z * 0.09) * 1.6;
    const sideBlend = Math.min(1, Math.max(0, 1 - Math.max(0, Math.abs(x) - 20) / 28));
    const drop = -Math.pow(distOut, 1.15) * 0.22;
    return sideBlend * (climb + ridgeWave) + (1 - sideBlend) * drop - 0.15;
  }
  const drop = -Math.pow(distOut, 1.18) * 0.28;
  const ridgeWave = Math.sin(x * 0.09) * Math.cos(z * 0.08) * Math.min(3.5, distOut * 0.12);
  return drop + ridgeWave - 0.15;
}

function generateShrubSegments(
  origin: THREE.Vector3,
  scale: number,
  stemCount: number,
  rand: () => number,
  out: Segment[],
  featherScaleMul = 1.0
) {
  for (let s = 0; s < stemCount; s++) {
    const az = (s / stemCount) * Math.PI * 2 + (rand() - 0.5) * 0.55;
    const tilt = 0.22 + rand() * 0.62;
    const len = (0.85 + rand() * 1.05) * scale;
    const r0 = (0.022 + rand() * 0.02) * scale;

    const p0 = origin
      .clone()
      .add(new THREE.Vector3((rand() - 0.5) * 0.28 * scale, -0.02, (rand() - 0.5) * 0.28 * scale));
    const dir = new THREE.Vector3(
      Math.cos(az) * Math.sin(tilt) + WIND_DIR.x * 0.18,
      Math.cos(tilt),
      Math.sin(az) * Math.sin(tilt) + WIND_DIR.z * 0.18
    ).normalize();

    const p1 = p0.clone().addScaledVector(dir, len * 0.52);
    const curlDir = dir
      .clone()
      .add(new THREE.Vector3((rand() - 0.5) * 0.45 + WIND_DIR.x * 0.22, 0.2 + (rand() - 0.4) * 0.35, (rand() - 0.5) * 0.45))
      .normalize();
    const p2 = p1.clone().addScaledVector(curlDir, len * 0.5);

    out.push({
      start: p0,
      end: p1,
      rBase: r0,
      rTip: r0 * 0.68,
      featherDensity: 4,
      featherScale: (0.72 + rand() * 0.42) * featherScaleMul * scale,
    });
    out.push({
      start: p1,
      end: p2,
      rBase: r0 * 0.68,
      rTip: r0 * 0.35,
      featherDensity: 5,
      featherScale: (0.88 + rand() * 0.5) * featherScaleMul * scale,
    });

    // Secondary forks radiating outward from mid & upper stem
    const forkCount = rand() > 0.3 ? 2 : 1;
    for (let f = 0; f < forkCount; f++) {
      const fOrigin = f === 0 ? p1 : p1.clone().lerp(p2, 0.48 + rand() * 0.35);
      const fAz = az + (f === 0 ? 1 : -1) * (0.65 + rand() * 0.65);
      const fTilt = 0.35 + rand() * 0.55;
      const fLen = len * (0.36 + rand() * 0.26);
      const fDir = new THREE.Vector3(
        Math.cos(fAz) * Math.sin(fTilt) + WIND_DIR.x * 0.16,
        Math.cos(fTilt) + 0.15,
        Math.sin(fAz) * Math.sin(fTilt) + WIND_DIR.z * 0.16
      ).normalize();
      const fEnd = fOrigin.clone().addScaledVector(fDir, fLen);
      out.push({
        start: fOrigin,
        end: fEnd,
        rBase: r0 * 0.42,
        rTip: r0 * 0.18,
        featherDensity: 4,
        featherScale: (0.68 + rand() * 0.48) * featherScaleMul * scale,
      });
    }
  }
}

function generateTallBareTreeSegments(
  origin: THREE.Vector3,
  height: number,
  rand: () => number,
  out: Segment[]
) {
  let cur = origin.clone();
  let curR = 0.16 + height * 0.018;
  const trunkSteps = 4;
  const stepLen = (height * 0.62) / trunkSteps;

  const branchNodes: { pos: THREE.Vector3; r: number; az: number }[] = [];

  for (let i = 0; i < trunkSteps; i++) {
    const segDir = new THREE.Vector3(
      (rand() - 0.5) * 0.26 + WIND_DIR.x * 0.14,
      1.0,
      (rand() - 0.5) * 0.26 + WIND_DIR.z * 0.08
    ).normalize();
    const next = cur.clone().addScaledVector(segDir, stepLen * (0.9 + rand() * 0.22));
    const nextR = curR * 0.78;
    out.push({
      start: cur,
      end: next,
      rBase: curR,
      rTip: nextR,
      featherDensity: i === 0 ? 3 : 5,
      featherScale: 1.05 + i * 0.22,
    });
    if (i >= 1) {
      const bCount = i === trunkSteps - 1 ? 4 : 3;
      for (let b = 0; b < bCount; b++) {
        branchNodes.push({
          pos: cur.clone().lerp(next, 0.55 + rand() * 0.42),
          r: nextR * 0.66,
          az: (b / bCount) * Math.PI * 2 + rand() * 0.8 + i * 0.9,
        });
      }
    }
    cur = next;
    curR = nextR;
  }

  for (const node of branchNodes) {
    const tilt = 0.52 + rand() * 0.58;
    const bLen = height * (0.24 + rand() * 0.18);
    const bDir = new THREE.Vector3(
      Math.cos(node.az) * Math.sin(tilt) + WIND_DIR.x * 0.2,
      Math.cos(tilt) + 0.18,
      Math.sin(node.az) * Math.sin(tilt) + WIND_DIR.z * 0.16
    ).normalize();
    const mid = node.pos.clone().addScaledVector(bDir, bLen * 0.55);
    const tipDir = bDir
      .clone()
      .add(new THREE.Vector3((rand() - 0.5) * 0.45 + WIND_DIR.x * 0.2, 0.14 + (rand() - 0.4) * 0.35, (rand() - 0.5) * 0.45))
      .normalize();
    const tip = mid.clone().addScaledVector(tipDir, bLen * 0.5);

    out.push({
      start: node.pos,
      end: mid,
      rBase: node.r,
      rTip: node.r * 0.58,
      featherDensity: 5,
      featherScale: 1.05 + rand() * 0.45,
    });
    out.push({
      start: mid,
      end: tip,
      rBase: node.r * 0.58,
      rTip: node.r * 0.24,
      featherDensity: 5,
      featherScale: 1.15 + rand() * 0.48,
    });

    // Sub-twigs coated thickly in windward rime
    for (let t = 0; t < 2; t++) {
      const tAz = node.az + (t === 0 ? 0.72 : -0.78);
      const tDir = new THREE.Vector3(
        Math.cos(tAz) * 0.78 + WIND_DIR.x * 0.18,
        0.42 + rand() * 0.42,
        Math.sin(tAz) * 0.78
      ).normalize();
      const tStart = t === 0 ? mid : mid.clone().lerp(tip, 0.5);
      const tEnd = tStart.clone().addScaledVector(tDir, bLen * (0.34 + rand() * 0.22));
      out.push({
        start: tStart,
        end: tEnd,
        rBase: node.r * 0.34,
        rTip: node.r * 0.14,
        featherDensity: 4,
        featherScale: 0.95 + rand() * 0.45,
      });
    }
  }
}

/**
 * Builds instanced dark-wet branching shrubs & bare rime-ice mountain trees
 * plus the distant frosted barbed-wire hillside fence.
 */
export function buildRimeForest(): RimeForestHandle {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const rand = mulberry32(880123);

  // Dark wet winter bark (#14181a) for maximum crisp contrast against white rime ice
  const wetBarkMat = new THREE.MeshStandardMaterial({
    color: 0x14181a,
    roughness: 0.85,
    metalness: 0.06,
  });

  // Bright luminous ice-white wind-swept rime feathers (#f4f9ff + subtle cool emissive)
  const rimeFeatherMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    roughness: 0.38,
    metalness: 0.05,
    emissive: 0xc8dff5,
    emissiveIntensity: 0.12,
  });

  // Shared tapered branch cylinder (aligned along +Y, unit length 1)
  const branchGeo = new THREE.CylinderGeometry(0.68, 1.0, 1.0, 5);

  // Organic crusty rime-ice plume tuft protruding along +Y (re-oriented to +WIND_DIR)
  const featherGeo = new THREE.ConeGeometry(0.105, 0.36, 5);
  featherGeo.translate(0, 0.16, 0);
  featherGeo.scale(1.0, 1.0, 0.78); // fuller feathery tuft instead of thin picket-comb fin

  const segments: Segment[] = [];

  // 1. Clusters of lush highland rime-ice shrubs (16-24 branching stems each)
  // around the stone perimeter, taluy bank, north hillside, beside barn & south gate
  const shrubPlacements: [number, number, number, number][] = [
    // Inside corners / edges of the 550m² compound (framing without blocking gameplay)
    [-11.1, 1.6, 0.92, 16],
    [-11.0, 4.3, 0.85, 16],
    [10.9, 1.9, 0.95, 18],
    [11.2, 8.7, 0.9, 16],
    [9.4, 9.8, 0.82, 15],
    [-0.2, 9.9, 0.72, 14],
    [-4.3, 9.8, 0.72, 14],
    // Just outside stone wall & gate slopes (dense framing matching reference photo!)
    [-13.8, -5.0, 1.35, 22],
    [-13.9, 0.5, 1.25, 20],
    [-13.7, 6.2, 1.3, 20],
    [-10.2, -12.6, 1.45, 24],
    [-4.8, -13.0, 1.3, 20],
    [1.8, -12.8, 1.35, 22],
    [8.2, -12.5, 1.5, 24],
    [13.6, -7.2, 1.42, 22],
    [13.8, -1.6, 1.36, 22],
    [13.6, 4.8, 1.32, 20],
    [13.3, 9.8, 1.28, 20],
    [-7.8, 12.6, 1.15, 18],
    [4.4, 12.8, 1.18, 18],
    [9.6, 13.0, 1.28, 20],
    // Mid-slope background shrubs fading into silvery mist
    [-16.5, -14.8, 1.65, 18],
    [-9.2, -16.8, 1.75, 18],
    [4.8, -16.4, 1.7, 18],
    [16.2, -13.2, 1.65, 18],
    [17.8, -2.5, 1.55, 16],
    [-18.2, -1.8, 1.55, 16],
  ];
  shrubPlacements.forEach(([sx, sz, sc, stems], i) => {
    const insideCompound = Math.abs(sx) <= 12.5 && Math.abs(sz) <= 11.0;
    const sy = insideCompound ? 0.0 : sampleSlopeY(sx, sz);
    const scaleMul = insideCompound || i < 7 ? 0.76 : 0.96;
    generateShrubSegments(new THREE.Vector3(sx, sy, sz), sc, stems, rand, segments, scaleMul);
  });

  // 2. Tall bare gnarled rime-covered highland trees beyond the fence (NO cones!)
  const tallTreePlacements: [number, number, number][] = [
    [-16.8, -10.5, 7.6],
    [-12.2, -17.5, 8.8],
    [-6.0, -19.2, 9.2],
    [0.5, -18.5, 8.4],
    [7.5, -17.8, 9.6],
    [14.2, -16.2, 8.6],
    [19.2, -9.8, 8.2],
    [19.8, -1.2, 7.8],
    [18.6, 7.8, 7.4],
    [-19.5, -5.8, 8.5],
    [-18.8, 4.2, 7.6],
    [-16.4, 12.5, 7.0],
    [14.8, 14.5, 7.2],
    [-22.5, -15.5, 9.5],
    [22.0, -14.8, 9.4],
    [3.5, -24.5, 10.6],
    [-14.5, -24.2, 10.4],
    [17.5, -22.5, 10.0],
  ];
  for (const [tx, tz, th] of tallTreePlacements) {
    const ty = sampleSlopeY(tx, tz);
    generateTallBareTreeSegments(new THREE.Vector3(tx, ty, tz), th, rand, segments);
  }

  // Estimate total feather count and allocate InstancedMeshes once (super fast 60 FPS!)
  let totalFeathers = 0;
  for (const seg of segments) {
    totalFeathers += seg.featherDensity;
  }

  const branchInst = new THREE.InstancedMesh(branchGeo, wetBarkMat, segments.length);
  const featherInst = new THREE.InstancedMesh(featherGeo, rimeFeatherMat, totalFeathers);
  branchInst.castShadow = true;
  branchInst.receiveShadow = true;
  featherInst.castShadow = false;
  featherInst.receiveShadow = true;

  const up = new THREE.Vector3(0, 1, 0);
  const dirVec = new THREE.Vector3();
  const midVec = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const fQuat = new THREE.Quaternion();
  const fDir = new THREE.Vector3();
  const fPos = new THREE.Vector3();
  const fScale = new THREE.Vector3();
  const mat4 = new THREE.Matrix4();
  const bScale = new THREE.Vector3();

  let fIdx = 0;
  segments.forEach((seg, sIdx) => {
    dirVec.subVectors(seg.end, seg.start);
    const len = Math.max(0.05, dirVec.length());
    dirVec.divideScalar(len);
    midVec.addVectors(seg.start, seg.end).multiplyScalar(0.5);
    quat.setFromUnitVectors(up, dirVec);

    const avgR = (seg.rBase + seg.rTip) * 0.5;
    bScale.set(avgR, len, avgR);
    mat4.compose(midVec, quat, bScale);
    branchInst.setMatrixAt(sIdx, mat4);

    // Shaggy crusty wind-swept rime plumes clinging to the windward face of each branch
    for (let k = 0; k < seg.featherDensity; k++) {
      const t = (k + 0.18 + rand() * 0.68) / seg.featherDensity;
      const clampedT = Math.min(0.98, Math.max(0.04, t));
      fPos.lerpVectors(seg.start, seg.end, clampedT);
      // Offset onto windward face with small organic scatter so tufts merge naturally
      fPos.addScaledVector(WIND_DIR, avgR * (0.45 + rand() * 0.55));
      fPos.x += (rand() - 0.5) * avgR * 1.1;
      fPos.y += (rand() - 0.5) * avgR * 0.9;
      fPos.z += (rand() - 0.5) * avgR * 1.1;

      // Predominantly aligned to +WIND_DIR with natural shaggy crystal tilt & spread
      fDir
        .copy(WIND_DIR)
        .add(new THREE.Vector3((rand() - 0.5) * 0.28, 0.12 + (rand() - 0.5) * 0.48, (rand() - 0.5) * 0.28))
        .normalize();
      fQuat.setFromUnitVectors(up, fDir);

      const fs = seg.featherScale * (0.58 + rand() * 0.68) * (0.82 + clampedT * 0.32);
      fScale.set(
        fs * (0.76 + rand() * 0.52),
        fs * (0.68 + rand() * 0.64),
        fs * (0.74 + rand() * 0.46)
      );
      mat4.compose(fPos, fQuat, fScale);
      featherInst.setMatrixAt(fIdx++, mat4);
    }
  });
  branchInst.count = segments.length;
  featherInst.count = fIdx;
  branchInst.instanceMatrix.needsUpdate = true;
  featherInst.instanceMatrix.needsUpdate = true;
  branchInst.computeBoundingSphere();
  featherInst.computeBoundingSphere();
  group.add(branchInst, featherInst);

  // 3. Hero gnarled curved Mẫu Sơn Peach Tree inside the garden (separate pivot for gentle wind sway)
  const heroPeachPivot = new THREE.Group();
  heroPeachPivot.position.set(10.0, 0, 6.2); // world position corresponding to garden (6.2,6.0) + (3.8,0.2)
  const heroSegs: Segment[] = [];
  const pRand = mulberry32(42991);
  // Build sculptural curved gnarled trunk + spreading boughs
  const pTrunk = [
    new THREE.Vector3(0, -0.06, 0),
    new THREE.Vector3(-0.18, 0.72, 0.08),
    new THREE.Vector3(0.16, 1.48, -0.05),
    new THREE.Vector3(0.32, 2.22, 0.06),
  ];
  for (let i = 0; i < pTrunk.length - 1; i++) {
    heroSegs.push({
      start: pTrunk[i],
      end: pTrunk[i + 1],
      rBase: 0.16 - i * 0.032,
      rTip: 0.128 - i * 0.03,
      featherDensity: 6,
      featherScale: 0.72 + i * 0.12,
    });
  }
  const boughBases: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
    [new THREE.Vector3(0.1, 1.45, -0.02), new THREE.Vector3(-0.55, 2.05, 0.38), new THREE.Vector3(-1.18, 2.68, 0.68)],
    [new THREE.Vector3(0.24, 1.88, 0.0), new THREE.Vector3(0.95, 2.38, 0.3), new THREE.Vector3(1.52, 2.95, 0.18)],
    [new THREE.Vector3(0.18, 1.72, -0.08), new THREE.Vector3(0.02, 2.46, -0.68), new THREE.Vector3(-0.28, 3.08, -1.12)],
    [new THREE.Vector3(0.3, 2.1, 0.05), new THREE.Vector3(0.45, 2.86, 0.42), new THREE.Vector3(0.2, 3.38, 0.82)],
    [new THREE.Vector3(-0.46, 2.02, 0.32), new THREE.Vector3(-0.95, 2.72, -0.22), new THREE.Vector3(-1.26, 3.16, -0.52)],
    [new THREE.Vector3(0.86, 2.36, 0.26), new THREE.Vector3(1.22, 2.76, -0.35), new THREE.Vector3(1.58, 3.18, -0.62)],
  ];
  for (const [b0, b1, b2] of boughBases) {
    heroSegs.push({ start: b0, end: b1, rBase: 0.075, rTip: 0.05, featherDensity: 7, featherScale: 0.78 });
    heroSegs.push({ start: b1, end: b2, rBase: 0.05, rTip: 0.026, featherDensity: 8, featherScale: 0.88 });
    for (let k = 0; k < 3; k++) {
      const anchor = k < 2 ? b2 : b1.clone().lerp(b2, 0.55);
      const tAz = pRand() * Math.PI * 2;
      const tDir = new THREE.Vector3(
        Math.cos(tAz) * 0.72 + WIND_DIR.x * 0.22,
        0.5 + pRand() * 0.38,
        Math.sin(tAz) * 0.72
      ).normalize();
      heroSegs.push({
        start: anchor,
        end: anchor.clone().addScaledVector(tDir, 0.52 + pRand() * 0.32),
        rBase: 0.026,
        rTip: 0.011,
        featherDensity: 6,
        featherScale: 0.74 + pRand() * 0.26,
      });
    }
  }

  let heroFeatherTotal = 0;
  heroSegs.forEach((s) => (heroFeatherTotal += s.featherDensity));
  const heroBranchInst = new THREE.InstancedMesh(branchGeo, wetBarkMat, heroSegs.length);
  const heroFeatherInst = new THREE.InstancedMesh(featherGeo, rimeFeatherMat, heroFeatherTotal);
  heroBranchInst.castShadow = true;
  let hf = 0;
  heroSegs.forEach((seg, idx) => {
    dirVec.subVectors(seg.end, seg.start);
    const len = Math.max(0.05, dirVec.length());
    dirVec.divideScalar(len);
    midVec.addVectors(seg.start, seg.end).multiplyScalar(0.5);
    quat.setFromUnitVectors(up, dirVec);
    const avgR = (seg.rBase + seg.rTip) * 0.5;
    bScale.set(avgR, len, avgR);
    mat4.compose(midVec, quat, bScale);
    heroBranchInst.setMatrixAt(idx, mat4);

    for (let k = 0; k < seg.featherDensity; k++) {
      const t = Math.min(0.98, Math.max(0.06, (k + 0.16 + pRand() * 0.68) / seg.featherDensity));
      fPos.lerpVectors(seg.start, seg.end, t).addScaledVector(WIND_DIR, avgR * (0.45 + pRand() * 0.5));
      fPos.x += (pRand() - 0.5) * avgR * 0.95;
      fPos.y += (pRand() - 0.5) * avgR * 0.85;
      fPos.z += (pRand() - 0.5) * avgR * 0.95;
      fDir
        .copy(WIND_DIR)
        .add(new THREE.Vector3((pRand() - 0.5) * 0.28, 0.12 + (pRand() - 0.5) * 0.44, (pRand() - 0.5) * 0.28))
        .normalize();
      fQuat.setFromUnitVectors(up, fDir);
      const fs = seg.featherScale * (0.62 + pRand() * 0.56);
      fScale.set(
        fs * (0.78 + pRand() * 0.46),
        fs * (0.68 + pRand() * 0.58),
        fs * (0.74 + pRand() * 0.44)
      );
      mat4.compose(fPos, fQuat, fScale);
      heroFeatherInst.setMatrixAt(hf++, mat4);
    }
  });
  heroBranchInst.count = heroSegs.length;
  heroFeatherInst.count = hf;
  heroBranchInst.instanceMatrix.needsUpdate = true;
  heroFeatherInst.instanceMatrix.needsUpdate = true;
  heroBranchInst.computeBoundingSphere();
  heroFeatherInst.computeBoundingSphere();
  heroPeachPivot.add(heroBranchInst, heroFeatherInst);
  group.add(heroPeachPivot);

  // 4. Distant frosted wooden post & barbed-wire hillside fence fading into white mist
  const fencePostGeo = new THREE.CylinderGeometry(0.045, 0.06, 1.45, 5);
  const fenceWireGeo = new THREE.CylinderGeometry(0.014, 0.014, 1.0, 4);
  const fencePostMat = new THREE.MeshStandardMaterial({
    color: 0x3b4045,
    roughness: 0.9,
  });
  const fencePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 11; i++) {
    const fx = -10.5 + i * 2.85;
    const fz = -14.8 - Math.sin(i * 0.35) * 1.6;
    const fy = sampleSlopeY(fx, fz);
    fencePts.push(new THREE.Vector3(fx, fy, fz));
  }
  const postInst = new THREE.InstancedMesh(fencePostGeo, fencePostMat, fencePts.length);
  const postRimeGeo = new THREE.BoxGeometry(0.08, 1.32, 0.07);
  const postRimeInst = new THREE.InstancedMesh(postRimeGeo, rimeFeatherMat, fencePts.length);
  const wireInst = new THREE.InstancedMesh(fenceWireGeo, rimeFeatherMat, (fencePts.length - 1) * 3);

  let wIdx = 0;
  fencePts.forEach((pt, i) => {
    const leanZ = Math.sin(i * 2.3) * 0.06;
    const postCenter = new THREE.Vector3(pt.x, pt.y + 0.65, pt.z);
    quat.setFromEuler(new THREE.Euler(0.03, i * 0.3, leanZ));
    mat4.compose(postCenter, quat, new THREE.Vector3(1, 1, 1));
    postInst.setMatrixAt(i, mat4);

    // Thin rime-ice sheath clinging along windward side of fence post
    const prCenter = postCenter.clone().addScaledVector(WIND_DIR, 0.05);
    mat4.compose(prCenter, quat, new THREE.Vector3(1, 1, 1));
    postRimeInst.setMatrixAt(i, mat4);

    if (i < fencePts.length - 1) {
      const next = fencePts[i + 1];
      for (let strand = 0; strand < 3; strand++) {
        const yOff = 0.38 + strand * 0.36;
        const a = new THREE.Vector3(pt.x, pt.y + yOff, pt.z);
        const b = new THREE.Vector3(next.x, next.y + yOff, next.z);
        dirVec.subVectors(b, a);
        const wLen = dirVec.length();
        dirVec.divideScalar(wLen);
        midVec.addVectors(a, b).multiplyScalar(0.5);
        quat.setFromUnitVectors(up, dirVec);
        mat4.compose(midVec, quat, new THREE.Vector3(1.15, wLen, 1.15));
        wireInst.setMatrixAt(wIdx++, mat4);
      }
    }
  });
  postInst.instanceMatrix.needsUpdate = true;
  postRimeInst.instanceMatrix.needsUpdate = true;
  wireInst.instanceMatrix.needsUpdate = true;
  wireInst.count = wIdx;
  group.add(postInst, postRimeInst, wireInst);

  disposables.push(
    wetBarkMat,
    rimeFeatherMat,
    fencePostMat,
    branchGeo,
    featherGeo,
    fencePostGeo,
    fenceWireGeo,
    postRimeGeo
  );

  return {
    group,
    heroPeachPivot,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
