import * as THREE from 'three';
import { COMPOUND_BOUNDS, STRUCTURES } from '../game/zones';
import type { EnvironmentState } from '../game/types';
import type { TextureLibrary } from './textures';
import { buildRimeForest } from './rimeForest';

export interface HomesteadRig {
  root: THREE.Group;
  chimneyTip: THREE.Vector3;
  fireLight: THREE.PointLight;
  houseGlowLight: THREE.PointLight;
  update: (elapsed: number, dt: number, env: EnvironmentState) => void;
  dispose: () => void;
}

function buildCompositeCalf(x: number, z: number, rotY: number, coatColor: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const fur = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b241f, roughness: 0.7 });
  const nose = new THREE.MeshStandardMaterial({ color: 0x8f7068, roughness: 0.75 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 1.24), fur);
  body.position.y = 0.72;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.48), fur);
  head.position.set(0, 0.96, 0.72);
  head.castShadow = true;
  g.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.18), nose);
  snout.position.set(0, 0.87, 0.98);
  g.add(snout);

  const earGeo = new THREE.BoxGeometry(0.18, 0.08, 0.12);
  const earL = new THREE.Mesh(earGeo, dark);
  earL.position.set(-0.26, 1.06, 0.66);
  const earR = new THREE.Mesh(earGeo, dark);
  earR.position.set(0.26, 1.06, 0.66);
  g.add(earL, earR);

  const legGeo = new THREE.BoxGeometry(0.14, 0.48, 0.14);
  const legPositions: [number, number][] = [
    [-0.24, 0.42],
    [0.24, 0.42],
    [-0.24, -0.42],
    [0.24, -0.42],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(legGeo, dark);
    leg.position.set(lx, 0.24, lz);
    leg.castShadow = true;
    g.add(leg);
  }
  return g;
}

export function buildHomestead(textures: TextureLibrary): HomesteadRig {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  // Shared calibrated PBR materials (matte rammed earth, dark fieldstone, weathered timber)
  const earthWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.rammedEarthMap,
    bumpMap: textures.rammedEarthBump,
    bumpScale: 0.12,
    roughness: 0.94,
    metalness: 0.0,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.roofTileMap,
    bumpMap: textures.roofTileBump,
    bumpScale: 0.12,
    roughness: 0.86,
    metalness: 0.04,
  });
  const roofSlopeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.roofSlopeMap,
    bumpMap: textures.roofTileBump,
    bumpScale: 0.12,
    roughness: 0.86,
    metalness: 0.04,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stoneWallMap,
    bumpMap: textures.stoneWallBump,
    bumpScale: 0.18,
    roughness: 0.93,
    metalness: 0.02,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.woodMap,
    roughness: 0.88,
    metalness: 0.02,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.woodDarkMap,
    roughness: 0.9,
    metalness: 0.02,
  });
  const courtyardMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.courtyardMap,
    roughness: 0.92,
    metalness: 0.0,
  });
  const strawMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.strawMap,
    roughness: 0.96,
  });
  const tarpMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.tarpMap,
    roughness: 0.45,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const frostPatchMat = new THREE.MeshStandardMaterial({
    color: 0xcbd8e3,
    roughness: 0.65,
    metalness: 0.04,
  });
  const warmWindowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xd9963e,
    emissive: 0xe68d2e,
    emissiveIntensity: 0.65,
    roughness: 0.42,
  });
  const roofSlabMats = [
    darkWoodMat,
    darkWoodMat,
    roofSlopeMat,
    darkWoodMat,
    darkWoodMat,
    darkWoodMat,
  ];
  const sootFlueMat = new THREE.MeshStandardMaterial({
    color: 0x2c2f32,
    roughness: 0.96,
    metalness: 0.04,
  });
  disposables.push(
    earthWallMat,
    roofMat,
    roofSlopeMat,
    stoneMat,
    woodMat,
    darkWoodMat,
    courtyardMat,
    strawMat,
    tarpMat,
    frostPatchMat,
    warmWindowGlowMat,
    sootFlueMat
  );

  // =========================================================================
  // 1. TERRAIN: Exact flat 550 m² plateau + sloping mountain skirt + distant peaks
  // =========================================================================
  const plateauGeo = new THREE.PlaneGeometry(25, 22);
  const plateauMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.grassGroundMap,
    roughness: 0.95,
    metalness: 0.0,
  });
  const plateau = new THREE.Mesh(plateauGeo, plateauMat);
  plateau.rotation.x = -Math.PI / 2;
  plateau.position.y = 0;
  plateau.receiveShadow = true;
  root.add(plateau);
  disposables.push(plateauGeo, plateauMat);

  // Sloping highland skirt around the 25×22m plateau + raised "tựa sơn" backdrop hillside behind the house
  const skirtGeo = new THREE.PlaneGeometry(180, 180, 48, 48);
  skirtGeo.rotateX(-Math.PI / 2);
  const posAttr = skirtGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dx = Math.max(0, Math.abs(x) - 12.6);
    const dz = Math.max(0, Math.abs(z) - 11.1);
    const distOut = Math.hypot(dx, dz);
    if (distOut < 0.01) {
      posAttr.setY(i, -0.05);
    } else if (z < -11.2) {
      // Raised mountain slope behind the house ("tựa sơn")
      const backDist = -11.2 - z;
      const climb = Math.min(20, Math.pow(backDist, 1.05) * 0.42);
      const ridgeWave = Math.sin(x * 0.11) * Math.cos(z * 0.09) * 1.6;
      const sideBlend = Math.min(1, Math.max(0, 1 - Math.max(0, Math.abs(x) - 20) / 28));
      const drop = -Math.pow(distOut, 1.15) * 0.22;
      posAttr.setY(i, sideBlend * (climb + ridgeWave) + (1 - sideBlend) * drop - 0.15);
    } else {
      const drop = -Math.pow(distOut, 1.18) * 0.28;
      const ridgeWave = Math.sin(x * 0.09) * Math.cos(z * 0.08) * Math.min(3.5, distOut * 0.12);
      posAttr.setY(i, drop + ridgeWave - 0.15);
    }
  }
  skirtGeo.computeVertexNormals();
  const skirtMat = new THREE.MeshStandardMaterial({
    color: 0x1c271f,
    roughness: 0.96,
    metalness: 0.0,
  });
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.receiveShadow = true;
  root.add(skirt);
  disposables.push(skirtGeo, skirtMat);

  // Natural rocky taluy boulders backing right behind the north wall (wet dark slate + thin frost dusting)
  const taluyGeo = new THREE.DodecahedronGeometry(1.15, 0);
  const taluyMat = new THREE.MeshStandardMaterial({ color: 0x2f363a, roughness: 0.92, metalness: 0.04 });
  const taluyFrostMat = new THREE.MeshStandardMaterial({
    color: 0xeaf2f9,
    roughness: 0.45,
    emissive: 0xc8dff5,
    emissiveIntensity: 0.08,
  });
  for (let i = 0; i < 14; i++) {
    const bx = -12 + i * 1.9 + Math.sin(i * 2.1) * 0.35;
    const bz = -12.6 - (i % 3) * 0.8;
    const rock = new THREE.Mesh(taluyGeo, taluyMat);
    const py = 0.45 + (i % 4) * 0.28;
    const sx = 1.1 + (i % 3) * 0.35;
    const sy = 0.72 + (i % 2) * 0.32;
    const sz = 0.9 + (i % 3) * 0.22;
    rock.position.set(bx, py, bz);
    rock.scale.set(sx, sy, sz);
    rock.rotation.set(i * 0.4, i * 1.1, i * 0.2);
    rock.castShadow = true;
    rock.receiveShadow = true;
    root.add(rock);

    // Thin windward hoarfrost cap on boulders
    const cap = new THREE.Mesh(taluyGeo, taluyFrostMat);
    cap.position.set(bx + 0.14, py + sy * 0.42, bz + 0.06);
    cap.scale.set(sx * 0.82, sy * 0.34, sz * 0.78);
    root.add(cap);
  }
  disposables.push(taluyGeo, taluyMat, taluyFrostMat);

  // Distant layered mountain ridges fading into bright silvery-white fog
  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0xc2d0dc,
    roughness: 0.97,
    metalness: 0.0,
  });
  const ridgeGeo = new THREE.ConeGeometry(18, 22, 7);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + 0.18;
    const dist = 56 + (i % 3) * 14;
    const peak = new THREE.Mesh(ridgeGeo, ridgeMat);
    peak.position.set(Math.cos(ang) * dist, -5 + (i % 4) * 3.8, Math.sin(ang) * dist);
    peak.scale.set(1.25 + (i % 3) * 0.45, 0.85 + (i % 3) * 0.35, 1.15);
    peak.rotation.y = i * 0.7;
    root.add(peak);
  }
  disposables.push(ridgeGeo, ridgeMat);

  // Flagstone path sloping out the south gate
  const pathStoneGeo = new THREE.BoxGeometry(1.1, 0.08, 0.85);
  const pathStoneMat = new THREE.MeshStandardMaterial({ color: 0x62686b, roughness: 0.92 });
  for (let i = 0; i < 10; i++) {
    const stone = new THREE.Mesh(pathStoneGeo, pathStoneMat);
    const z = 9.4 + i * 1.1;
    const x = -2.2 + Math.sin(i * 0.45) * 0.35;
    const y = z > 11.1 ? -Math.pow(z - 11.1, 1.18) * 0.28 + 0.02 : 0.03;
    stone.position.set(x, y, z);
    stone.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.08;
    stone.receiveShadow = true;
    root.add(stone);
  }
  disposables.push(pathStoneGeo, pathStoneMat);

  // =========================================================================
  // 2. LOW DRY-STACKED FIELDSTONE PERIMETER WALL (Exact 25m × 22m, uneven crest)
  // =========================================================================
  const wallH = 0.84;
  const wallT = 0.50;
  const capStoneGeo = new THREE.DodecahedronGeometry(0.24, 0);
  const capStoneMat = new THREE.MeshStandardMaterial({ color: 0x5c6265, roughness: 0.94 });
  const addWallSegment = (cx: number, cz: number, sx: number, sz: number) => {
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(sx, wallH, sz), stoneMat);
    wMesh.position.set(cx, wallH / 2, cz);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    root.add(wMesh);

    // Uneven rough cap stones along top edge instead of flat bright white strip
    const horizontal = sx >= sz;
    const length = horizontal ? sx : sz;
    const steps = Math.max(4, Math.floor(length / 0.85));
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps - 0.5;
      const cs = new THREE.Mesh(capStoneGeo, capStoneMat);
      const jitter = Math.sin(i * 3.7 + cx + cz) * 0.06;
      const px = horizontal ? cx + t * length : cx + jitter * 0.3;
      const pz = horizontal ? cz + jitter * 0.3 : cz + t * length;
      cs.position.set(px, wallH + 0.03 + jitter * 0.8, pz);
      cs.scale.set(
        horizontal ? 1.85 + Math.abs(Math.sin(i * 1.9)) * 0.45 : 1.15,
        0.52 + Math.abs(Math.cos(i * 2.3)) * 0.35,
        horizontal ? 1.15 : 1.85 + Math.abs(Math.sin(i * 1.9)) * 0.45
      );
      cs.rotation.y = (i % 3) * 0.25;
      cs.castShadow = true;
      cs.receiveShadow = true;
      root.add(cs);
    }
  };
  // North wall
  addWallSegment(0, COMPOUND_BOUNDS.minZ, 25.4, wallT);
  // West wall
  addWallSegment(COMPOUND_BOUNDS.minX, 0, wallT, 22.0);
  // East wall
  addWallSegment(COMPOUND_BOUNDS.maxX, 0, wallT, 22.0);
  // South wall split for the gate opening at X ∈ [-3.6, -0.8]
  addWallSegment(-8.05, COMPOUND_BOUNDS.maxZ, 8.9, wallT);
  addWallSegment(5.85, COMPOUND_BOUNDS.maxZ, 13.3, wallT);
  disposables.push(capStoneGeo, capStoneMat);

  // Stone gate pillars (weathered dark stacked stone)
  const pillarGeo = new THREE.BoxGeometry(0.68, 1.32, 0.68);
  const pL = new THREE.Mesh(pillarGeo, stoneMat);
  pL.position.set(-3.7, 0.66, COMPOUND_BOUNDS.maxZ);
  pL.castShadow = true;
  const pR = new THREE.Mesh(pillarGeo, stoneMat);
  pR.position.set(-0.7, 0.66, COMPOUND_BOUNDS.maxZ);
  pR.castShadow = true;
  root.add(pL, pR);
  disposables.push(pillarGeo);

  // =========================================================================
  // 3. MAIN TRÌNH TƯỜNG HOUSE (10m × 6m at X: [-8, +2], Z: [-9.2, -3.2])
  // =========================================================================
  const houseGroup = new THREE.Group();
  const houseW = 10;
  const houseD = 6;
  const houseH = 3.2;
  const houseCX = (STRUCTURES.house.minX + STRUCTURES.house.maxX) / 2; // -3
  const houseCZ = (STRUCTURES.house.minZ + STRUCTURES.house.maxZ) / 2; // -6.2
  houseGroup.position.set(houseCX, 0, houseCZ);

  // Stone plinth foundation
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.3, 0.36, houseD + 0.3), stoneMat);
  plinth.position.y = 0.18;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  houseGroup.add(plinth);

  // Thick rammed-earth main body
  const houseBody = new THREE.Mesh(new THREE.BoxGeometry(houseW, houseH, houseD), earthWallMat);
  houseBody.position.y = 0.36 + houseH / 2;
  houseBody.castShadow = true;
  houseBody.receiveShadow = true;
  houseGroup.add(houseBody);

  // Rammed-earth triangular gable prism under the yin-yang roof
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-houseD / 2, 0);
  gableShape.lineTo(0, 2.25);
  gableShape.lineTo(houseD / 2, 0);
  gableShape.closePath();
  const roofGableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: houseW,
    bevelEnabled: false,
  });
  roofGableGeo.center();
  roofGableGeo.rotateY(Math.PI / 2);
  const houseGable = new THREE.Mesh(roofGableGeo, earthWallMat);
  houseGable.position.y = 0.36 + houseH + 1.12;
  houseGable.castShadow = true;
  houseGable.receiveShadow = true;
  houseGroup.add(houseGable);
  disposables.push(roofGableGeo);

  // Two crisp yin-yang roof slabs seated flush on the gable prism with dark wood fascia edges
  const mainPitch = Math.atan2(2.25, houseD / 2); // ~36.87°
  const slabLen = Math.hypot(houseD / 2, 2.25) + 0.78;
  const slabGeo = new THREE.BoxGeometry(houseW + 1.25, 0.16, slabLen);
  const frontSlab = new THREE.Mesh(slabGeo, roofSlabMats);
  frontSlab.position.set(0, 4.51, 1.86);
  frontSlab.rotation.x = mainPitch;
  frontSlab.castShadow = true;
  frontSlab.receiveShadow = true;
  const backSlab = new THREE.Mesh(slabGeo, roofSlabMats);
  backSlab.position.set(0, 4.51, -1.86);
  backSlab.rotation.x = -mainPitch;
  backSlab.castShadow = true;
  backSlab.receiveShadow = true;
  houseGroup.add(frontSlab, backSlab);
  disposables.push(slabGeo);

  // Ridge beam capping the yin-yang roof crest
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(houseW + 1.32, 0.22, 0.28), darkWoodMat);
  ridgeBeam.position.y = 5.90;
  houseGroup.add(ridgeBeam);

  // Front porch roof overhang & timber posts
  const porchBase = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.2, 0.16, 1.35), stoneMat);
  porchBase.position.set(0, 0.08, houseD / 2 + 0.65);
  porchBase.receiveShadow = true;
  houseGroup.add(porchBase);

  const postGeo = new THREE.BoxGeometry(0.18, 2.55, 0.18);
  for (const px of [-4.4, -1.6, 1.6, 4.4]) {
    const post = new THREE.Mesh(postGeo, darkWoodMat);
    post.position.set(px, 1.38, houseD / 2 + 1.05);
    post.castShadow = true;
    houseGroup.add(post);
  }
  disposables.push(postGeo);

  // Horizontal front porch beam + sloped lean-to porch awning roof connecting the 4 posts
  const porchBeam = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.3, 0.2, 0.24), darkWoodMat);
  porchBeam.position.set(0, 2.68, houseD / 2 + 1.05);
  porchBeam.castShadow = true;
  houseGroup.add(porchBeam);

  const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(houseW + 0.85, 0.14, 1.65), roofSlabMats);
  porchAwning.position.set(0, 2.94, houseD / 2 + 0.68);
  porchAwning.rotation.x = 0.26;
  porchAwning.castShadow = true;
  porchAwning.receiveShadow = true;
  houseGroup.add(porchAwning);

  // Main wooden double door
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.28, 0.18), darkWoodMat);
  doorFrame.position.set(0, 1.48, houseD / 2 + 0.03);
  houseGroup.add(doorFrame);

  const doorPanelL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.1, 0.12), woodMat);
  doorPanelL.position.set(-0.4, 1.46, houseD / 2 + 0.08);
  const doorPanelR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.1, 0.12), woodMat);
  doorPanelR.position.set(0.4, 1.46, houseD / 2 + 0.08);
  houseGroup.add(doorPanelL, doorPanelR);

  // Smaller deeply-recessed front windows (~28% smaller) with thick dark timber frames & wooden mullions
  const windowShutters: { left: THREE.Group; right: THREE.Group }[] = [];
  for (const wx of [-2.85, 2.85]) {
    // Deep recessed outer casing simulating thick rammed-earth wall depth
    const recessBack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.86, 0.16), new THREE.MeshStandardMaterial({ color: 0x261c14, roughness: 0.95 }));
    recessBack.position.set(wx, 1.94, houseD / 2 - 0.03);
    houseGroup.add(recessBack);

    const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.66, 0.04), warmWindowGlowMat);
    wGlass.position.set(wx, 1.94, houseD / 2 + 0.02);
    houseGroup.add(wGlass);

    // Thick dark wood window frame jambs projecting out around the recessed pane
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.11, 0.24), darkWoodMat);
    sill.position.set(wx, 1.50, houseD / 2 + 0.06);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.22), darkWoodMat);
    lintel.position.set(wx, 2.38, houseD / 2 + 0.05);
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.22), darkWoodMat);
    jambL.position.set(wx - 0.45, 1.94, houseD / 2 + 0.05);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.22), darkWoodMat);
    jambR.position.set(wx + 0.45, 1.94, houseD / 2 + 0.05);
    houseGroup.add(sill, lintel, jambL, jambR);

    // Traditional wooden vertical bars (song gỗ) across recessed pane
    for (const bx of [-0.18, 0, 0.18]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.05), darkWoodMat);
      bar.position.set(wx + bx, 1.94, houseD / 2 + 0.06);
      houseGroup.add(bar);
    }

    // Aged dark wooden shutters hinged cleanly outside the jambs
    const sLeftPivot = new THREE.Group();
    sLeftPivot.position.set(wx - 0.42, 1.94, houseD / 2 + 0.15);
    const sLeftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.74, 0.055), woodMat);
    sLeftLeaf.position.x = 0.205;
    sLeftPivot.add(sLeftLeaf);

    const sRightPivot = new THREE.Group();
    sRightPivot.position.set(wx + 0.42, 1.94, houseD / 2 + 0.15);
    const sRightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.74, 0.055), woodMat);
    sRightLeaf.position.x = -0.205;
    sRightPivot.add(sRightLeaf);

    houseGroup.add(sLeftPivot, sRightPivot);
    windowShutters.push({ left: sLeftPivot, right: sRightPivot });
  }

  // Stacked dry firewood bundles neatly layered right against the rammed-earth porch wall
  const logGeo = new THREE.CylinderGeometry(0.068, 0.075, 0.62, 7);
  logGeo.rotateZ(Math.PI / 2);
  const logBarkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.94 });
  const logCutEndMat = new THREE.MeshStandardMaterial({ color: 0x9c7650, roughness: 0.88 });
  const logMats = [logBarkMat, logCutEndMat, logCutEndMat];
  for (let stack = 0; stack < 2; stack++) {
    const sx = stack === 0 ? -3.15 : 3.15;
    for (let row = 0; row < 5; row++) {
      const cols = 7 - (row % 2);
      for (let col = 0; col < cols; col++) {
        const log = new THREE.Mesh(logGeo, logMats);
        log.position.set(
          sx + (col - (cols - 1) / 2) * 0.145,
          0.22 + row * 0.125,
          houseD / 2 + 0.44
        );
        log.rotation.y = Math.PI / 2 + (Math.random() - 0.5) * 0.09;
        log.castShadow = true;
        houseGroup.add(log);
      }
    }
  }
  disposables.push(logGeo, logBarkMat, logCutEndMat);

  // Subtle warm interior light spilling softly out the small recessed windows
  const houseGlowLight = new THREE.PointLight(0xffaa44, 1.35, 9, 1.8);
  houseGlowLight.position.set(0, 1.9, houseD / 2 + 0.9);
  houseGroup.add(houseGlowLight);

  root.add(houseGroup);

  // =========================================================================
  // 4. ADJACENT KITCHEN KHU BẾP (5m × 4m at X: [2, 7], Z: [-8.2, -4.2])
  // =========================================================================
  const kitchenGroup = new THREE.Group();
  const kW = 5;
  const kD = 4;
  const kH = 2.6;
  const kCX = (STRUCTURES.kitchen.minX + STRUCTURES.kitchen.maxX) / 2; // 4.5
  const kCZ = (STRUCTURES.kitchen.minZ + STRUCTURES.kitchen.maxZ) / 2; // -6.2
  kitchenGroup.position.set(kCX, 0, kCZ);

  const kPlinth = new THREE.Mesh(new THREE.BoxGeometry(kW + 0.2, 0.24, kD + 0.2), stoneMat);
  kPlinth.position.y = 0.12;
  kPlinth.receiveShadow = true;
  kitchenGroup.add(kPlinth);

  // Back wall, east wall, and half-open front framing so glowing stove is visible!
  const kBack = new THREE.Mesh(new THREE.BoxGeometry(kW, kH, 0.35), earthWallMat);
  kBack.position.set(0, 0.24 + kH / 2, -kD / 2 + 0.17);
  kBack.castShadow = true;
  kBack.receiveShadow = true;
  const kEast = new THREE.Mesh(new THREE.BoxGeometry(0.35, kH, kD), earthWallMat);
  kEast.position.set(kW / 2 - 0.17, 0.24 + kH / 2, 0);
  kEast.castShadow = true;
  const kFrontLeft = new THREE.Mesh(new THREE.BoxGeometry(1.5, kH, 0.35), earthWallMat);
  kFrontLeft.position.set(-1.75, 0.24 + kH / 2, kD / 2 - 0.17);
  kFrontLeft.castShadow = true;
  const kFrontRight = new THREE.Mesh(new THREE.BoxGeometry(1.1, kH, 0.35), earthWallMat);
  kFrontRight.position.set(1.95, 0.24 + kH / 2, kD / 2 - 0.17);
  kFrontRight.castShadow = true;
  const kHeader = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 0.35), earthWallMat);
  kHeader.position.set(0.15, 0.24 + kH - 0.32, kD / 2 - 0.17);
  kitchenGroup.add(kBack, kEast, kFrontLeft, kFrontRight, kHeader);

  // Dark kitchen floor
  const kFloor = new THREE.Mesh(
    new THREE.BoxGeometry(kW, 0.08, kD),
    new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.9 })
  );
  kFloor.position.y = 0.26;
  kFloor.receiveShadow = true;
  kitchenGroup.add(kFloor);

  // Steeper authentic lean-to yin-yang kitchen roof seated cleanly ABOVE kHeader (no wall poke-through or white edge)
  const kRoofPitch = 0.40;
  const kRoof = new THREE.Mesh(new THREE.BoxGeometry(kW + 0.95, 0.18, kD + 1.25), roofSlabMats);
  kRoof.position.set(0.22, 3.74, 0.14);
  kRoof.rotation.x = kRoofPitch;
  kRoof.castShadow = true;
  kRoof.receiveShadow = true;
  kitchenGroup.add(kRoof);

  // Back wall upper extension + east side triangular gable wedge sealing gaps under raised roof rear
  const kBackExtra = new THREE.Mesh(new THREE.BoxGeometry(kW, 1.72, 0.35), earthWallMat);
  kBackExtra.position.set(0, 0.24 + kH + 0.82, -kD / 2 + 0.17);
  kBackExtra.castShadow = true;
  kitchenGroup.add(kBackExtra);

  const kSideWedgeShape = new THREE.Shape();
  kSideWedgeShape.moveTo(kD / 2, 0);
  kSideWedgeShape.lineTo(-kD / 2, 0);
  kSideWedgeShape.lineTo(kD / 2, kD * Math.tan(kRoofPitch) - 0.08);
  kSideWedgeShape.closePath();
  const kSideWedgeGeo = new THREE.ExtrudeGeometry(kSideWedgeShape, { depth: 0.35, bevelEnabled: false });
  kSideWedgeGeo.rotateY(Math.PI / 2);
  const kEastWedge = new THREE.Mesh(kSideWedgeGeo, earthWallMat);
  kEastWedge.position.set(kW / 2 - 0.35, 0.24 + kH, 0);
  kEastWedge.castShadow = true;
  kitchenGroup.add(kEastWedge);
  disposables.push(kSideWedgeGeo);

  // Compact soot-stained dark stone smoke flue nestled cleanly through the raised roof slope
  const smokeFlue = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.52, 8), sootFlueMat);
  smokeFlue.position.set(0.95, 4.38, -1.05);
  smokeFlue.castShadow = true;
  kitchenGroup.add(smokeFlue);

  // Hinged wooden ventilation window on the east side (cracks open on Q2 correct!)
  const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 1.06), darkWoodMat);
  ventFrame.position.set(kW / 2 + 0.03, 1.65, 0.45);
  kitchenGroup.add(ventFrame);

  const ventGlow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.86), warmWindowGlowMat);
  ventGlow.position.set(kW / 2 - 0.04, 1.65, 0.45);
  kitchenGroup.add(ventGlow);

  const kitchenVentPivot = new THREE.Group();
  kitchenVentPivot.position.set(kW / 2 + 0.12, 1.65, -0.02);
  const kitchenVentLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.92), woodMat);
  kitchenVentLeaf.position.set(0, 0, 0.46);
  kitchenVentPivot.add(kitchenVentLeaf);
  kitchenGroup.add(kitchenVentPivot);

  // Glowing wood stove (bếp củi) visible inside the doorway
  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.76, 0.48, 10), stoneMat);
  hearth.position.set(0.15, 0.48, -0.15);
  kitchenGroup.add(hearth);

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
  const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 7), flameMat);
  flameOuter.position.set(0.15, 0.92, -0.15);
  const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 6), flameInnerMat);
  flameInner.position.set(0.15, 0.82, -0.15);
  kitchenGroup.add(flameOuter, flameInner);

  const fireLight = new THREE.PointLight(0xff7d26, 5.8, 11, 1.7);
  fireLight.position.set(0.15, 1.3, 0.25);
  kitchenGroup.add(fireLight);

  root.add(kitchenGroup);
  const chimneyTip = new THREE.Vector3(kCX + 0.95, 4.70, kCZ - 1.05);
  disposables.push(flameMat, flameInnerMat);

  // =========================================================================
  // 5. COURTYARD (10m × 7m at X: [-10, 0], Z: [-2.2, 4.8])
  // =========================================================================
  const courtCX = (STRUCTURES.courtyard.minX + STRUCTURES.courtyard.maxX) / 2; // -5
  const courtCZ = (STRUCTURES.courtyard.minZ + STRUCTURES.courtyard.maxZ) / 2; // 1.3
  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(10, 0.04, 7), courtyardMat);
  courtyard.position.set(courtCX, 0.02, courtCZ);
  courtyard.receiveShadow = true;
  root.add(courtyard);

  // Large easily readable 4°C Thermometer Post
  const thGroup = new THREE.Group();
  thGroup.position.set(STRUCTURES.thermometerPos.x, STRUCTURES.thermometerPos.y, STRUCTURES.thermometerPos.z);
  thGroup.rotation.y = -0.35;

  const thPost = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.96, 0.18), darkWoodMat);
  thPost.position.y = 0.48;
  thPost.castShadow = true;
  thGroup.add(thPost);

  const thHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 1.76, 0.20),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.2 })
  );
  thHousing.position.y = 1.74;
  thHousing.castShadow = true;
  thGroup.add(thHousing);

  const thFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.thermometerMap,
    roughness: 0.35,
  });
  const thFace = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.66), thFaceMat);
  thFace.position.set(0, 1.74, 0.106);
  thGroup.add(thFace);
  // Reverse side face so readable from any 360° orbit angle
  const thFaceBack = thFace.clone();
  thFaceBack.position.z = -0.106;
  thFaceBack.rotation.y = Math.PI;
  thGroup.add(thFaceBack);
  root.add(thGroup);
  disposables.push(thFaceMat);

  // Wood-chopping stump block with small lodged axe & scattered split firewood chips (replaces ambiguous tub)
  const stumpGroup = new THREE.Group();
  stumpGroup.position.set(STRUCTURES.frozenBasinPos.x, STRUCTURES.frozenBasinPos.y, STRUCTURES.frozenBasinPos.z);

  const stumpBarkMat = new THREE.MeshStandardMaterial({ color: 0x4b3624, roughness: 0.94 });
  const stumpTopMat = new THREE.MeshStandardMaterial({ color: 0x9b7a55, roughness: 0.88 });
  const stump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.56, 11),
    [stumpBarkMat, stumpTopMat, stumpBarkMat]
  );
  stump.position.y = 0.28;
  stump.castShadow = true;
  stump.receiveShadow = true;
  stumpGroup.add(stump);

  // Small axe wedged obliquely into the chopping block
  const axeGroup = new THREE.Group();
  axeGroup.position.set(0.08, 0.62, 0.02);
  axeGroup.rotation.set(0.25, 0.4, -0.58);
  const axeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.04), darkWoodMat);
  axeHandle.position.y = 0.26;
  axeHandle.castShadow = true;
  const axeHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.14, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.45, metalness: 0.65 })
  );
  axeHead.position.set(-0.07, -0.02, 0);
  axeGroup.add(axeHandle, axeHead);
  stumpGroup.add(axeGroup);

  // Scattered split firewood chunks resting cleanly beside the chopping stump
  const chipGeo = new THREE.CylinderGeometry(0.06, 0.072, 0.46, 5);
  for (const [cx, cz, ry] of [
    [0.86, 0.36, 0.55],
    [-0.84, 0.48, -0.45],
    [0.52, -0.82, 1.18],
    [-0.42, 0.84, 0.82],
  ] as [number, number, number][]) {
    const chip = new THREE.Mesh(chipGeo, [stumpBarkMat, stumpTopMat, stumpTopMat]);
    chip.position.set(cx, 0.068, cz);
    chip.rotation.set(Math.PI / 2, ry, 0);
    chip.castShadow = true;
    stumpGroup.add(chip);
  }
  root.add(stumpGroup);
  disposables.push(stumpBarkMat, stumpTopMat, chipGeo);

  // =========================================================================
  // 6. LIVESTOCK BARN CHUỒNG GIA SÚC (6m × 4m at X: [-11.8, -5.8], Z: [5.6, 9.6])
  // =========================================================================
  const barnGroup = new THREE.Group();
  const bW = 6;
  const bD = 4;
  const bCX = (STRUCTURES.barn.minX + STRUCTURES.barn.maxX) / 2; // -8.8
  const bCZ = (STRUCTURES.barn.minZ + STRUCTURES.barn.maxZ) / 2; // 7.6
  barnGroup.position.set(bCX, 0, bCZ);

  const barnFloorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.barnFloorMap,
    roughness: 0.96,
  });
  const barnFloor = new THREE.Mesh(new THREE.BoxGeometry(bW, 0.06, bD), barnFloorMat);
  barnFloor.position.y = 0.03;
  barnFloor.receiveShadow = true;
  barnGroup.add(barnFloor);
  disposables.push(barnFloorMat);

  // Weathered dark timber frame posts
  const bPostGeo = new THREE.BoxGeometry(0.18, 2.35, 0.18);
  for (const px of [-bW / 2 + 0.12, 0, bW / 2 - 0.12]) {
    for (const pz of [-bD / 2 + 0.12, bD / 2 - 0.12]) {
      const hScale = pz < 0 ? 1.25 : 0.92;
      const p = new THREE.Mesh(bPostGeo, darkWoodMat);
      p.scale.y = hScale;
      p.position.set(px, (2.35 * hScale) / 2, pz);
      p.castShadow = true;
      barnGroup.add(p);
    }
  }
  disposables.push(bPostGeo);

  // Aged dark wood horizontal guard rails
  const railLong = new THREE.BoxGeometry(bW, 0.1, 0.08);
  const railShort = new THREE.BoxGeometry(0.08, 0.1, bD);
  for (const ry of [0.55, 1.05]) {
    const backR = new THREE.Mesh(railLong, darkWoodMat);
    backR.position.set(0, ry, -bD / 2 + 0.1);
    const frontR = new THREE.Mesh(railLong, darkWoodMat);
    frontR.position.set(0, ry, bD / 2 - 0.1);
    const leftR = new THREE.Mesh(railShort, darkWoodMat);
    leftR.position.set(-bW / 2 + 0.1, ry, 0);
    const rightR = new THREE.Mesh(railShort, darkWoodMat);
    rightR.position.set(bW / 2 - 0.1, ry, 0);
    barnGroup.add(backR, frontR, leftR, rightR);
  }

  // Fine-frosted slanted yin-yang barn roof with dark wood fascia edges
  const barnRoof = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.7, 0.18, bD + 0.8), roofSlabMats);
  barnRoof.position.set(0, 2.68, 0);
  barnRoof.rotation.x = 0.22;
  barnRoof.castShadow = true;
  barnRoof.receiveShadow = true;
  barnGroup.add(barnRoof);

  // Two cute highland calves inside the barn
  barnGroup.add(buildCompositeCalf(-1.25, 0.1, 0.45, 0x8f6239));
  barnGroup.add(buildCompositeCalf(1.15, -0.15, -0.65, 0x514135));

  // Toggleable Blue Windproof Tarp + Thick Dry Straw Bedding (Q4 correct!)
  const barnTarpGroup = new THREE.Group();
  barnTarpGroup.visible = false;
  const tarpBack = new THREE.Mesh(new THREE.PlaneGeometry(bW + 0.06, 2.38), tarpMat);
  tarpBack.position.set(0, 1.24, -bD / 2 + 0.02);
  const tarpLeft = new THREE.Mesh(new THREE.PlaneGeometry(bD + 0.06, 2.25), tarpMat);
  tarpLeft.rotation.y = Math.PI / 2;
  tarpLeft.position.set(-bW / 2 + 0.02, 1.18, 0);
  const tarpRight = new THREE.Mesh(new THREE.PlaneGeometry(bD + 0.06, 2.25), tarpMat);
  tarpRight.rotation.y = Math.PI / 2;
  tarpRight.position.set(bW / 2 - 0.02, 1.18, 0);
  // Front wind flap partially wrapped leaving viewing opening
  const tarpFront = new THREE.Mesh(new THREE.PlaneGeometry(bW + 0.06, 1.0), tarpMat);
  tarpFront.position.set(0, 0.56, bD / 2 - 0.02);
  // Thick dry straw bedding layer
  const strawBed = new THREE.Mesh(new THREE.BoxGeometry(bW - 0.35, 0.18, bD - 0.35), strawMat);
  strawBed.position.set(0, 0.12, 0);
  strawBed.receiveShadow = true;
  barnTarpGroup.add(tarpBack, tarpLeft, tarpRight, tarpFront, strawBed);
  barnGroup.add(barnTarpGroup);

  root.add(barnGroup);

  // =========================================================================
  // 7. HIGHLAND GARDEN VƯỜN NHỎ (12m × 8m at X: [0.2, 12.2], Z: [2.0, 10.0])
  // =========================================================================
  const gardenGroup = new THREE.Group();
  const gCX = (STRUCTURES.garden.minX + STRUCTURES.garden.maxX) / 2; // 6.2
  const gCZ = (STRUCTURES.garden.minZ + STRUCTURES.garden.maxZ) / 2; // 6.0
  gardenGroup.position.set(gCX, 0, gCZ);

  // Four raised winter cabbage (rau cải) beds
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.soilBedMap,
    roughness: 0.94,
  });
  const cabbageMat = new THREE.MeshStandardMaterial({ color: 0x265432, roughness: 0.84 });
  const cabbageIceMat = new THREE.MeshStandardMaterial({ color: 0x8cb8e8, roughness: 0.28, metalness: 0.1 });
  const cabbageMeshes: THREE.Mesh[] = [];
  const gardenMulchGroup = new THREE.Group();
  gardenMulchGroup.visible = false;

  const bedOffsets: [number, number][] = [
    [-3.6, -1.6],
    [-3.6, 1.4],
    [0.1, -1.6],
    [0.1, 1.4],
  ];
  const nylonMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.56,
    roughness: 0.2,
    side: THREE.DoubleSide,
  });
  disposables.push(soilMat, cabbageMat, cabbageIceMat, nylonMat);

  for (const [bx, bz] of bedOffsets) {
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 1.7), soilMat);
    bed.position.set(bx, 0.11, bz);
    bed.receiveShadow = true;
    gardenGroup.add(bed);

    for (let r = -0.45; r <= 0.46; r += 0.9) {
      for (let c = -0.9; c <= 0.91; c += 0.6) {
        const cab = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), cabbageMat);
        cab.position.set(bx + c, 0.34, bz + r);
        cab.scale.set(1, 0.75, 1);
        cab.castShadow = true;
        gardenGroup.add(cab);
        cabbageMeshes.push(cab);
      }
    }

    // Toggleable straw base mulch + low arched nylon frost cover tunnel
    const mulchStraw = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.08, 1.76), strawMat);
    mulchStraw.position.set(bx, 0.24, bz);
    gardenMulchGroup.add(mulchStraw);

    const archGeo = new THREE.CylinderGeometry(0.88, 0.88, 2.75, 10, 1, true, 0, Math.PI);
    archGeo.rotateZ(Math.PI / 2);
    const arch = new THREE.Mesh(archGeo, nylonMat);
    arch.position.set(bx, 0.22, bz);
    gardenMulchGroup.add(arch);
  }
  gardenGroup.add(gardenMulchGroup);

  root.add(gardenGroup);

  // =========================================================================
  // 8. PROCEDURAL RIME-ICE FOREST, BRANCHING SHRUBS, HERO PEACH & BARBED WIRE
  //    (Replaces all ConeGeometry pines with dark wet #14181a branching stems
  //     and wind-swept horizontal #f4f9ff rime-ice feathers via InstancedMesh)
  // =========================================================================
  const rimeForest = buildRimeForest();
  root.add(rimeForest.group);

  // Smooth interactive state variables
  let shutterTargetAngle = 0.05;
  let currentShutterAngle = 0.05;
  let kitchenVentTarget = 0.02;
  let currentKitchenVent = 0.02;

  const update = (elapsed: number, dt: number, env: EnvironmentState) => {
    // Flickering hearth flames
    const flicker = 1 + Math.sin(elapsed * 13) * 0.14 + Math.cos(elapsed * 21) * 0.08;
    flameOuter.scale.set(1, flicker, 1);
    flameInner.scale.set(1, flicker * 1.12, 1);
    fireLight.intensity = 5.4 + Math.sin(elapsed * 11) * 1.1 + env.warmthLevel * 2.2;
    houseGlowLight.intensity = 1.4 + env.warmthLevel * 2.8;

    // Gentle wind sway on frosted peach tree
    rimeForest.heroPeachPivot.rotation.z = Math.sin(elapsed * 1.7) * 0.026 + 0.016;
    rimeForest.heroPeachPivot.rotation.x = Math.cos(elapsed * 1.2) * 0.014;

    // Toggle main house shutters (open outward to reveal warm windows initially; close softly on Q1 correct)
    shutterTargetAngle = env.houseShuttersClosed ? 0.04 : 2.35;
    currentShutterAngle = THREE.MathUtils.damp(currentShutterAngle, shutterTargetAngle, 5.5, dt);
    for (const s of windowShutters) {
      s.left.rotation.y = -currentShutterAngle;
      s.right.rotation.y = currentShutterAngle;
    }

    // Kitchen ventilation window (cracks open safely on Q2 correct)
    kitchenVentTarget = env.kitchenVentOpen ? 0.92 : 0.02;
    currentKitchenVent = THREE.MathUtils.damp(currentKitchenVent, kitchenVentTarget, 5.5, dt);
    kitchenVentPivot.rotation.y = currentKitchenVent;

    // Barn tarp & garden mulch toggles (Q4 correct)
    barnTarpGroup.visible = env.barnTarpActive;
    gardenMulchGroup.visible = env.gardenMulchActive;

    // If wrong watering happened, cabbages turn icy blue-glazed
    for (const c of cabbageMeshes) {
      c.material = env.gardenIceDamage ? cabbageIceMat : cabbageMat;
    }
  };

  return {
    root,
    chimneyTip,
    fireLight,
    houseGlowLight,
    update,
    dispose: () => {
      rimeForest.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
