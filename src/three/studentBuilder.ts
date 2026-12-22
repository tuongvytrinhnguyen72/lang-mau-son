import * as THREE from 'three';
import type { EnvironmentState } from '../game/types';

export interface StudentRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  thinJacketMeshes: THREE.Mesh[];
  warmCoatGroup: THREE.Group;
  outdoorGearGroup: THREE.Group;
  gloveLeft: THREE.Mesh;
  gloveRight: THREE.Mesh;
  bootLeft: THREE.Mesh;
  bootRight: THREE.Mesh;
  mouthNormal: THREE.Mesh;
  mouthHappy: THREE.Mesh;
  mouthCold: THREE.Mesh;
  blushCold: THREE.Mesh[];
  update: (elapsed: number, dt: number, env: EnvironmentState, isWalking: boolean) => void;
}

export function createStudentCharacter(contactShadowMap: THREE.CanvasTexture): StudentRig {
  const root = new THREE.Group();

  // Contact shadow disc grounded just above floor/courtyard
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowMap,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0;
  root.add(bodyGroup);

  // Materials with varied roughness for clean low-poly PBR readability
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7a1, roughness: 0.65, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.85, metalness: 0.05 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a3c55, roughness: 0.88, metalness: 0.02 });
  const thinCoatMat = new THREE.MeshStandardMaterial({ color: 0x6488a6, roughness: 0.72, metalness: 0.05 });
  const shirtTrimMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.8 });
  const warmPufferMat = new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.46, metalness: 0.08 });
  const pufferAccentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.62 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.92 });
  const beanieMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.92 });
  const beaniePomMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.95 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.9 });
  const maskMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.78 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.68, metalness: 0.1 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x2f6f5e, roughness: 0.82 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 });
  const coldCheekMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.8, transparent: true, opacity: 0.55 });

  // Legs (pivoted at hip y = 0.68)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.68, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.68, 0);
  bodyGroup.add(leftLegPivot, rightLegPivot);

  const legGeo = new THREE.BoxGeometry(0.19, 0.56, 0.21);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.y = -0.28;
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.y = -0.28;
  rightLeg.castShadow = true;
  leftLegPivot.add(leftLeg);
  rightLegPivot.add(rightLeg);

  const shoeGeo = new THREE.BoxGeometry(0.21, 0.13, 0.31);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(0, -0.61, 0.05);
  leftShoe.castShadow = true;
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0, -0.61, 0.05);
  rightShoe.castShadow = true;
  leftLegPivot.add(leftShoe);
  rightLegPivot.add(rightShoe);

  // Heavy non-slip boots (shown for Q3 outdoor gear)
  const bootGeo = new THREE.BoxGeometry(0.24, 0.22, 0.34);
  const bootLeft = new THREE.Mesh(bootGeo, bootMat);
  bootLeft.position.set(0, -0.57, 0.05);
  bootLeft.visible = false;
  const bootRight = new THREE.Mesh(bootGeo, bootMat);
  bootRight.position.set(0, -0.57, 0.05);
  bootRight.visible = false;
  leftLegPivot.add(bootLeft);
  rightLegPivot.add(bootRight);

  // Torso (default thin windbreaker)
  const torsoThin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.30), thinCoatMat);
  torsoThin.position.y = 0.99;
  torsoThin.castShadow = true;
  bodyGroup.add(torsoThin);

  const collarThin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.26), shirtTrimMat);
  collarThin.position.set(0, 1.3, 0.03);
  bodyGroup.add(collarThin);

  const thinJacketMeshes: THREE.Mesh[] = [torsoThin, collarThin];

  // Warm thick puffer jacket + scarf group (activated on Q1+ correct)
  const warmCoatGroup = new THREE.Group();
  warmCoatGroup.visible = false;
  const pufferBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.44), warmPufferMat);
  pufferBody.position.y = 1.0;
  pufferBody.castShadow = true;
  warmCoatGroup.add(pufferBody);

  // Horizontal quilted ribs for tactile low-poly puffer look
  for (let i = 0; i < 3; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.07, 0.46), pufferAccentMat);
    rib.position.y = 0.78 + i * 0.2;
    warmCoatGroup.add(rib);
  }
  // Zipper front strip
  const zipper = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.66, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3, metalness: 0.5 })
  );
  zipper.position.set(0, 1.0, 0.23);
  warmCoatGroup.add(zipper);

  // Cozy wool scarf wrapped around neck + hanging end
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 8, 18), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.34;
  warmCoatGroup.add(scarfRing);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.06), scarfMat);
  scarfTail.position.set(0.14, 1.18, 0.26);
  scarfTail.rotation.z = -0.15;
  warmCoatGroup.add(scarfTail);
  bodyGroup.add(warmCoatGroup);

  // Student backpack
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.18), packMat);
  backpack.position.set(0, 1.02, -0.26);
  backpack.castShadow = true;
  bodyGroup.add(backpack);

  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), pufferAccentMat);
  packPocket.position.set(0, 0.92, -0.35);
  bodyGroup.add(packPocket);

  // Arms (pivoted at shoulders)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.37, 1.24, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.37, 1.24, 0);
  bodyGroup.add(leftArmPivot, rightArmPivot);

  const sleeveGeo = new THREE.BoxGeometry(0.18, 0.48, 0.20);
  const leftSleeve = new THREE.Mesh(sleeveGeo, thinCoatMat);
  leftSleeve.position.y = -0.22;
  leftSleeve.castShadow = true;
  const rightSleeve = new THREE.Mesh(sleeveGeo, thinCoatMat);
  rightSleeve.position.y = -0.22;
  rightSleeve.castShadow = true;
  leftArmPivot.add(leftSleeve);
  rightArmPivot.add(rightSleeve);
  thinJacketMeshes.push(leftSleeve, rightSleeve);

  // Puffer sleeves attached inside arm pivots
  const puffSleeveGeo = new THREE.BoxGeometry(0.24, 0.50, 0.26);
  const leftPuffSleeve = new THREE.Mesh(puffSleeveGeo, warmPufferMat);
  leftPuffSleeve.position.y = -0.21;
  leftPuffSleeve.castShadow = true;
  leftPuffSleeve.visible = false;
  const rightPuffSleeve = new THREE.Mesh(puffSleeveGeo, warmPufferMat);
  rightPuffSleeve.position.y = -0.21;
  rightPuffSleeve.castShadow = true;
  rightPuffSleeve.visible = false;
  leftArmPivot.add(leftPuffSleeve);
  rightArmPivot.add(rightPuffSleeve);

  const handGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.y = -0.5;
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.y = -0.5;
  leftArmPivot.add(leftHand);
  rightArmPivot.add(rightHand);

  // Gloves (Q3 outdoor gear)
  const gloveGeo = new THREE.SphereGeometry(0.115, 10, 10);
  const gloveLeft = new THREE.Mesh(gloveGeo, gloveMat);
  gloveLeft.position.y = -0.5;
  gloveLeft.visible = false;
  const gloveRight = new THREE.Mesh(gloveGeo, gloveMat);
  gloveRight.position.y = -0.5;
  gloveRight.visible = false;
  leftArmPivot.add(gloveLeft);
  rightArmPivot.add(gloveRight);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0);
  bodyGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Low-poly hair cap + bangs
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.22, 0.49), hairMat);
  hairTop.position.set(0, 0.16, -0.02);
  headGroup.add(hairTop);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.34, 0.14), hairMat);
  hairBack.position.set(0, 0.02, -0.2);
  headGroup.add(hairBack);

  // Eyes
  const eyeGeo = new THREE.BoxGeometry(0.065, 0.075, 0.04);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.11, 0.02, 0.22);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.11, 0.02, 0.22);
  headGroup.add(leftEye, rightEye);

  // Subtle rosy/cold cheeks
  const cheekGeo = new THREE.BoxGeometry(0.09, 0.055, 0.02);
  const cheekL = new THREE.Mesh(cheekGeo, coldCheekMat);
  cheekL.position.set(-0.16, -0.06, 0.225);
  const cheekR = new THREE.Mesh(cheekGeo, coldCheekMat);
  cheekR.position.set(0.16, -0.06, 0.225);
  headGroup.add(cheekL, cheekR);

  // Mouths (toggle by emotion)
  const mouthNormal = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.03, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 })
  );
  mouthNormal.position.set(0, -0.11, 0.225);

  const mouthHappy = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.016, 6, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 })
  );
  mouthHappy.rotation.z = Math.PI;
  mouthHappy.position.set(0, -0.08, 0.225);
  mouthHappy.visible = false;

  const mouthCold = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.06, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 })
  );
  mouthCold.position.set(0, -0.12, 0.225);
  mouthCold.visible = false;
  headGroup.add(mouthNormal, mouthHappy, mouthCold);

  // Knit beanie + ear flaps + pom-pom (activated with warm coat or outdoor gear)
  const outdoorGearGroup = new THREE.Group();
  outdoorGearGroup.visible = false;
  const beanieCrown = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.52), beanieMat);
  beanieCrown.position.set(0, 0.22, -0.01);
  const beanieRim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.54), beaniePomMat);
  beanieRim.position.set(0, 0.12, 0);
  const beaniePom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), beaniePomMat);
  beaniePom.position.set(0, 0.39, -0.02);
  const earFlapL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.24), beanieMat);
  earFlapL.position.set(-0.27, 0.02, -0.02);
  const earFlapR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.24), beanieMat);
  earFlapR.position.set(0.27, 0.02, -0.02);
  // Warm face mask
  const maskMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.08), maskMat);
  maskMesh.position.set(0, -0.11, 0.22);
  outdoorGearGroup.add(beanieCrown, beanieRim, beaniePom, earFlapL, earFlapR, maskMesh);
  headGroup.add(outdoorGearGroup);

  const beanieOnlyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.22, 0.51), beanieMat);
  beanieOnlyMesh.position.set(0, 0.22, -0.01);
  const beanieOnlyRim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.53), scarfMat);
  beanieOnlyRim.position.set(0, 0.13, 0);
  beanieOnlyMesh.visible = false;
  beanieOnlyRim.visible = false;
  headGroup.add(beanieOnlyMesh, beanieOnlyRim);

  let walkPhase = 0;
  let lastPose: EnvironmentState['studentPose'] = 'shiver-mild';
  let poseTime = 0;

  const isJumpPose = (pose: EnvironmentState['studentPose']) =>
    pose === 'jump-coat-cheer' ||
    pose === 'jump-fan-warm' ||
    pose === 'jump-gear-ta-da' ||
    pose === 'jump-farm-clap';

  const update = (elapsed: number, dt: number, env: EnvironmentState, isWalking: boolean) => {
    if (env.studentPose !== lastPose) {
      lastPose = env.studentPose;
      poseTime = 0;
    } else {
      poseTime += dt;
    }

    // Sync outfit visibility
    const showWarm = env.hasWarmCoat;
    const showOutdoor = env.hasOutdoorGear;

    warmCoatGroup.visible = showWarm;
    leftPuffSleeve.visible = showWarm;
    rightPuffSleeve.visible = showWarm;
    thinJacketMeshes.forEach((m) => {
      m.visible = !showWarm;
    });

    beanieOnlyMesh.visible = showWarm && !showOutdoor;
    beanieOnlyRim.visible = showWarm && !showOutdoor;
    outdoorGearGroup.visible = showOutdoor;
    gloveLeft.visible = showOutdoor;
    gloveRight.visible = showOutdoor;
    bootLeft.visible = showOutdoor;
    bootRight.visible = showOutdoor;
    leftShoe.visible = !showOutdoor;
    rightShoe.visible = !showOutdoor;

    // Reset default pose targets
    let bodyX = 0;
    let bodyY = 0;
    let bodyRotX = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let scaleX = 1;
    let scaleY = 1;
    let scaleZ = 1;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let lArmX = 0;
    let lArmZ = 0.08;
    let rArmX = 0;
    let rArmZ = -0.08;
    let lLegX = 0;
    let lLegZ = 0;
    let rLegX = 0;
    let rLegZ = 0;
    let scarfWag = -0.15;

    mouthNormal.visible = false;
    mouthHappy.visible = false;
    mouthCold.visible = false;

    if (isWalking) {
      walkPhase += dt * 10;
      bodyY = Math.abs(Math.sin(walkPhase)) * 0.08;
      lLegX = Math.sin(walkPhase) * 0.55;
      rLegX = -Math.sin(walkPhase) * 0.55;
      lArmX = -Math.sin(walkPhase) * 0.45;
      rArmX = Math.sin(walkPhase) * 0.45;
      scarfWag = -0.15 + Math.sin(walkPhase) * 0.14;
      mouthNormal.visible = true;
    } else if (isJumpPose(env.studentPose)) {
      // Rhythmic adorable hop cycle with high initial leap + playful repeating bounces
      const cycleDur = 1.08;
      const cyclePhase = (poseTime % cycleDur) / cycleDur;
      const isInitialBigJump = poseTime < cycleDur;
      const jumpPeak = isInitialBigJump ? 0.64 : 0.36;

      if (cyclePhase < 0.12) {
        // Cute anticipation crouch / squash
        const t = cyclePhase / 0.12;
        const sq = Math.sin(t * Math.PI);
        scaleY = 1 - 0.18 * sq;
        scaleX = 1 + 0.13 * sq;
        scaleZ = 1 + 0.13 * sq;
        bodyY = -0.04 * sq;
      } else if (cyclePhase < 0.72) {
        // Airborne joyful arc with stretch
        const airT = (cyclePhase - 0.12) / 0.60;
        const arc = Math.sin(airT * Math.PI);
        bodyY = arc * jumpPeak;
        scaleY = 1 + 0.14 * Math.sin(airT * Math.PI * 0.9);
        scaleX = 1 - 0.07 * arc;
        scaleZ = 1 - 0.07 * arc;
        scarfWag = -0.35 + Math.sin(elapsed * 16) * 0.25;
      } else {
        // Soft cushioned landing bounce
        const landT = (cyclePhase - 0.72) / 0.28;
        const sq = Math.sin(landT * Math.PI);
        scaleY = 1 - 0.14 * sq;
        scaleX = 1 + 0.1 * sq;
        scaleZ = 1 + 0.1 * sq;
      }

      const airborne = Math.min(1, bodyY / 0.3);
      mouthHappy.visible = true;

      if (env.studentPose === 'jump-coat-cheer') {
        // Q1: Cute cozy cuddle-then-forward-V cheer jump celebrating the thick puffer coat & scarf!
        if (cyclePhase >= 0.12 && cyclePhase < 0.72) {
          lArmX = -2.42 + Math.sin(elapsed * 16) * 0.12;
          rArmX = -2.42 + Math.sin(elapsed * 16) * 0.12;
          lArmZ = 0.38 + Math.sin(elapsed * 14) * 0.08;
          rArmZ = -0.38 - Math.sin(elapsed * 14) * 0.08;
          lLegZ = -0.22 * airborne;
          rLegZ = 0.22 * airborne;
          lLegX = 0.22 * airborne;
          rLegX = -0.18 * airborne;
        } else {
          // Hugging self warmly in front of the puffer chest
          lArmX = -1.05;
          lArmZ = 0.52;
          rArmX = -1.05;
          rArmZ = -0.52;
        }
        bodyRotZ = Math.sin(elapsed * 8.5) * 0.1;
        headRotZ = Math.sin(elapsed * 6.5) * 0.14;
        headRotY = Math.sin(elapsed * 4) * 0.16;
      } else if (env.studentPose === 'jump-fan-warm') {
        // Q2: Breezy happy hop with both arms raised forward in an open V welcoming fresh warm air
        bodyRotZ = Math.sin(elapsed * 7.5) * 0.09;
        bodyRotY = Math.sin(elapsed * 3.8) * 0.28;
        lArmX = -2.35 + Math.sin(elapsed * 12) * 0.18;
        rArmX = -2.35 + Math.cos(elapsed * 12) * 0.18;
        lArmZ = 0.34 + Math.sin(elapsed * 11) * 0.16;
        rArmZ = -0.34 - Math.cos(elapsed * 11) * 0.16;
        lLegX = Math.sin(elapsed * 12) * 0.3 * airborne;
        rLegX = -Math.sin(elapsed * 12) * 0.3 * airborne;
        headRotX = -0.12 * airborne;
        headRotZ = Math.cos(elapsed * 7) * 0.15;
      } else if (env.studentPose === 'jump-gear-ta-da') {
        // Q3: Star-jump + adorable 360° celebratory twirl showing off beanie, gloves & boots!
        bodyRotY = isInitialBigJump && cyclePhase >= 0.12 && cyclePhase < 0.72
          ? ((cyclePhase - 0.12) / 0.60) * Math.PI * 2
          : Math.sin(elapsed * 4.5) * 0.35;
        lArmZ = 2.65 + Math.sin(elapsed * 15) * 0.15;
        rArmZ = -2.65 - Math.sin(elapsed * 15) * 0.15;
        lLegZ = -0.38 * airborne;
        rLegZ = 0.38 * airborne;
        headRotZ = Math.sin(elapsed * 8) * 0.16;
        headRotX = -0.1 * airborne;
      } else {
        // Q4 / Victory: Excited forward double-clap jump opening to a joyful upward V!
        const clap = 0.5 + 0.5 * Math.sin(elapsed * 13);
        lArmX = -2.18 - clap * 0.18;
        rArmX = -2.18 - clap * 0.18;
        lArmZ = 0.28 - clap * 0.72;
        rArmZ = -0.28 + clap * 0.72;
        lLegX = Math.sin(elapsed * 14) * 0.32 * airborne;
        rLegX = -Math.sin(elapsed * 14) * 0.32 * airborne;
        lLegZ = -0.2 * airborne;
        rLegZ = 0.2 * airborne;
        bodyRotZ = Math.sin(elapsed * 9) * 0.11;
        headRotY = Math.sin(elapsed * 4.8) * 0.2;
        headRotZ = -Math.sin(elapsed * 7.5) * 0.14;
      }
    } else if (env.studentPose === 'happy-wave') {
      // Gentle cozy forward wave + happy bounce when wearing warm coat between questions
      bodyY = Math.abs(Math.sin(elapsed * 5.2)) * 0.07;
      rArmX = -2.42;
      rArmZ = -0.38 - Math.sin(elapsed * 10) * 0.22;
      lArmX = -0.25;
      lArmZ = 0.16;
      headRotY = Math.sin(elapsed * 2.2) * 0.14;
      headRotZ = Math.sin(elapsed * 3.5) * 0.07;
      mouthHappy.visible = true;
    } else if (env.studentPose === 'shiver-hard') {
      bodyX = Math.sin(elapsed * 42) * 0.032;
      bodyRotX = 0.14;
      lArmX = -0.95;
      lArmZ = 0.42;
      rArmX = -0.95;
      rArmZ = -0.42;
      headRotX = 0.18 + Math.sin(elapsed * 30) * 0.04;
      mouthCold.visible = true;
    } else if (env.studentPose === 'sneeze-headache') {
      bodyX = Math.sin(elapsed * 28) * 0.025;
      bodyRotX = 0.2 + Math.abs(Math.sin(elapsed * 3.5)) * 0.12;
      lArmX = -2.1;
      lArmZ = 0.3;
      rArmX = -2.1;
      rArmZ = -0.3;
      headRotX = 0.28 + Math.sin(elapsed * 6) * 0.08;
      mouthCold.visible = true;
    } else if (env.studentPose === 'smoke-cough') {
      bodyRotX = 0.22 + Math.sin(elapsed * 8) * 0.06;
      lArmX = -1.6;
      lArmZ = 0.48;
      rArmX = -0.5;
      headRotX = 0.22;
      headRotY = Math.sin(elapsed * 12) * 0.15;
      mouthCold.visible = true;
    } else if (env.studentPose === 'slip-cold') {
      bodyRotZ = Math.sin(elapsed * 9) * 0.16;
      bodyY = Math.abs(Math.sin(elapsed * 6)) * 0.04;
      lArmZ = 1.25;
      rArmZ = -1.1;
      lLegX = 0.25;
      rLegX = -0.18;
      mouthCold.visible = true;
    } else {
      // Mild shiver in initial cold state
      bodyX = Math.sin(elapsed * 22) * 0.012;
      bodyRotX = 0.06;
      lArmX = -0.62;
      lArmZ = 0.28;
      rArmX = -0.62;
      rArmZ = -0.28;
      headRotY = Math.sin(elapsed * 1.1) * 0.1;
      mouthNormal.visible = true;
    }

    const damp = 1 - Math.exp(-14 * dt);
    bodyGroup.position.x = THREE.MathUtils.lerp(bodyGroup.position.x, bodyX, damp);
    bodyGroup.position.y = THREE.MathUtils.lerp(bodyGroup.position.y, bodyY, damp);
    bodyGroup.rotation.x = THREE.MathUtils.lerp(bodyGroup.rotation.x, bodyRotX, damp);
    bodyGroup.rotation.y = THREE.MathUtils.lerp(bodyGroup.rotation.y, bodyRotY, damp);
    bodyGroup.rotation.z = THREE.MathUtils.lerp(bodyGroup.rotation.z, bodyRotZ, damp);
    bodyGroup.scale.x = THREE.MathUtils.lerp(bodyGroup.scale.x, scaleX, damp);
    bodyGroup.scale.y = THREE.MathUtils.lerp(bodyGroup.scale.y, scaleY, damp);
    bodyGroup.scale.z = THREE.MathUtils.lerp(bodyGroup.scale.z, scaleZ, damp);

    headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, headRotX, damp);
    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, headRotY, damp);
    headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, headRotZ, damp);

    leftArmPivot.rotation.x = THREE.MathUtils.lerp(leftArmPivot.rotation.x, lArmX, damp);
    leftArmPivot.rotation.z = THREE.MathUtils.lerp(leftArmPivot.rotation.z, lArmZ, damp);
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, rArmX, damp);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(rightArmPivot.rotation.z, rArmZ, damp);

    leftLegPivot.rotation.x = THREE.MathUtils.lerp(leftLegPivot.rotation.x, lLegX, damp);
    leftLegPivot.rotation.z = THREE.MathUtils.lerp(leftLegPivot.rotation.z, lLegZ, damp);
    rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, rLegX, damp);
    rightLegPivot.rotation.z = THREE.MathUtils.lerp(rightLegPivot.rotation.z, rLegZ, damp);

    scarfTail.rotation.z = THREE.MathUtils.lerp(scarfTail.rotation.z, scarfWag, damp);

    // Grounded contact shadow shrinks & fades naturally as character jumps into the air
    const airRatio = Math.max(0, Math.min(1, bodyGroup.position.y / 0.8));
    shadowDisc.scale.setScalar(1 - airRatio * 0.42);
    shadowMat.opacity = 0.45 * (1 - airRatio * 0.55);

    // Cute rosy joyful cheeks on celebration; bright cold blush when shivering
    const isHappy = isJumpPose(env.studentPose) || env.studentPose === 'happy-wave';
    coldCheekMat.color.setHex(isHappy ? 0xff7aa2 : 0xfb7185);
    coldCheekMat.opacity = isJumpPose(env.studentPose) ? 0.82 : isHappy ? 0.55 : 0.72;
  };

  return {
    root,
    bodyGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    thinJacketMeshes,
    warmCoatGroup,
    outdoorGearGroup,
    gloveLeft,
    gloveRight,
    bootLeft,
    bootRight,
    mouthNormal,
    mouthHappy,
    mouthCold,
    blushCold: [cheekL, cheekR],
    update,
  };
}
