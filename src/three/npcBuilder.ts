import * as THREE from 'three';
import type { EnvironmentState } from '../game/types';

export interface NpcMinhRig {
  root: THREE.Group;
  update: (elapsed: number, dt: number, npcPose: EnvironmentState['npcPose']) => void;
  dispose: () => void;
}

/**
 * Low-poly friend NPC "Minh" matching the student character art direction.
 * Wears a distinct cool blue jacket, dark scarf/collar, brown hair, and round glasses.
 */
export function createNpcMinh(contactShadowMap: THREE.CanvasTexture): NpcMinhRig {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowMap,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const shadowGeo = new THREE.CircleGeometry(0.58, 22);
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);
  disposables.push(shadowMat, shadowGeo);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b281e, roughness: 0.88 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.68, metalness: 0.04 });
  const jacketTrimMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.78 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25 });
  const glassesMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.4, metalness: 0.35 });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.8,
    transparent: true,
    opacity: 0.62,
  });
  const mouthColdMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.55 });
  const mouthHappyMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.6 });
  const mouthPuzzledMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.84 });
  disposables.push(
    skinMat,
    hairMat,
    jacketMat,
    jacketTrimMat,
    pantsMat,
    shoeMat,
    eyeMat,
    glassesMat,
    cheekMat,
    mouthColdMat,
    mouthHappyMat,
    mouthPuzzledMat,
    packMat
  );

  // Legs
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.66, 0);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.66, 0);
  bodyGroup.add(leftLegPivot, rightLegPivot);

  const legGeo = new THREE.BoxGeometry(0.18, 0.54, 0.20);
  const shoeGeo = new THREE.BoxGeometry(0.20, 0.13, 0.29);
  for (const pivot of [leftLegPivot, rightLegPivot]) {
    const leg = new THREE.Mesh(legGeo, pantsMat);
    leg.position.y = -0.27;
    leg.castShadow = true;
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.59, 0.04);
    shoe.castShadow = true;
    pivot.add(leg, shoe);
  }
  disposables.push(legGeo, shoeGeo);

  // Blue jacket torso & light blue collar
  const torsoGeo = new THREE.BoxGeometry(0.55, 0.60, 0.31);
  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const collarGeo = new THREE.BoxGeometry(0.36, 0.10, 0.30);
  const collar = new THREE.Mesh(collarGeo, jacketTrimMat);
  collar.position.set(0, 1.28, 0.02);
  bodyGroup.add(collar);

  const zipperGeo = new THREE.BoxGeometry(0.045, 0.58, 0.04);
  const zipper = new THREE.Mesh(zipperGeo, jacketTrimMat);
  zipper.position.set(0, 0.96, 0.16);
  bodyGroup.add(zipper);

  // Small school backpack
  const packGeo = new THREE.BoxGeometry(0.38, 0.42, 0.16);
  const backpack = new THREE.Mesh(packGeo, packMat);
  backpack.position.set(0, 0.98, -0.23);
  backpack.castShadow = true;
  bodyGroup.add(backpack);
  disposables.push(torsoGeo, collarGeo, zipperGeo, packGeo);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.37, 1.21, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.37, 1.21, 0);
  bodyGroup.add(leftArmPivot, rightArmPivot);

  const sleeveGeo = new THREE.BoxGeometry(0.18, 0.47, 0.20);
  const handGeo = new THREE.SphereGeometry(0.088, 10, 10);
  for (const pivot of [leftArmPivot, rightArmPivot]) {
    const sleeve = new THREE.Mesh(sleeveGeo, jacketMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.y = -0.49;
    pivot.add(sleeve, hand);
  }
  disposables.push(sleeveGeo, handGeo);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.52, 0);
  bodyGroup.add(headGroup);

  const headGeo = new THREE.BoxGeometry(0.45, 0.43, 0.43);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Slightly spiky brown hair to distinguish Minh from the main student
  const hairTopGeo = new THREE.BoxGeometry(0.49, 0.21, 0.48);
  const hairTop = new THREE.Mesh(hairTopGeo, hairMat);
  hairTop.position.set(0, 0.16, -0.02);
  const hairBackGeo = new THREE.BoxGeometry(0.48, 0.31, 0.13);
  const hairBack = new THREE.Mesh(hairBackGeo, hairMat);
  hairBack.position.set(0, 0.02, -0.19);
  const tuftGeo = new THREE.BoxGeometry(0.14, 0.10, 0.18);
  const tuft = new THREE.Mesh(tuftGeo, hairMat);
  tuft.position.set(0.06, 0.28, 0.08);
  tuft.rotation.z = -0.28;
  headGroup.add(hairTop, hairBack, tuft);
  disposables.push(headGeo, hairTopGeo, hairBackGeo, tuftGeo);

  // Eyes + cute glasses frame
  const eyeGeo = new THREE.BoxGeometry(0.06, 0.07, 0.035);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.105, 0.02, 0.218);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.105, 0.02, 0.218);
  headGroup.add(leftEye, rightEye);

  const rimGeo = new THREE.TorusGeometry(0.072, 0.012, 6, 12);
  const rimL = new THREE.Mesh(rimGeo, glassesMat);
  rimL.position.set(-0.105, 0.02, 0.228);
  const rimR = new THREE.Mesh(rimGeo, glassesMat);
  rimR.position.set(0.105, 0.02, 0.228);
  const bridgeGeo = new THREE.BoxGeometry(0.07, 0.018, 0.018);
  const bridge = new THREE.Mesh(bridgeGeo, glassesMat);
  bridge.position.set(0, 0.02, 0.228);
  headGroup.add(rimL, rimR, bridge);
  disposables.push(eyeGeo, rimGeo, bridgeGeo);

  // Rosy cold/happy cheeks
  const cheekGeo = new THREE.BoxGeometry(0.085, 0.05, 0.02);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.155, -0.055, 0.222);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.155, -0.055, 0.222);
  headGroup.add(cheekL, cheekR);
  disposables.push(cheekGeo);

  // Mouths
  const mouthColdGeo = new THREE.BoxGeometry(0.10, 0.055, 0.028);
  const mouthCold = new THREE.Mesh(mouthColdGeo, mouthColdMat);
  mouthCold.position.set(0, -0.115, 0.222);

  const mouthHappyGeo = new THREE.TorusGeometry(0.06, 0.016, 6, 12, Math.PI);
  const mouthHappy = new THREE.Mesh(mouthHappyGeo, mouthHappyMat);
  mouthHappy.rotation.z = Math.PI;
  mouthHappy.position.set(0, -0.085, 0.224);
  mouthHappy.visible = false;

  const mouthPuzzledGeo = new THREE.BoxGeometry(0.09, 0.028, 0.028);
  const mouthPuzzled = new THREE.Mesh(mouthPuzzledGeo, mouthPuzzledMat);
  mouthPuzzled.position.set(0.02, -0.115, 0.222);
  mouthPuzzled.rotation.z = -0.18;
  mouthPuzzled.visible = false;
  headGroup.add(mouthCold, mouthHappy, mouthPuzzled);
  disposables.push(mouthColdGeo, mouthHappyGeo, mouthPuzzledGeo);

  let lastPose: EnvironmentState['npcPose'] = 'npc-shiver-rub';
  let poseTime = 0;

  const update = (elapsed: number, dt: number, npcPose: EnvironmentState['npcPose']) => {
    if (npcPose !== lastPose) {
      lastPose = npcPose;
      poseTime = 0;
    } else {
      poseTime += dt;
    }

    let bodyX = 0;
    let bodyY = 0;
    let bodyRotX = 0;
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
    let rLegX = 0;

    mouthCold.visible = false;
    mouthHappy.visible = false;
    mouthPuzzled.visible = false;

    if (npcPose === 'npc-clap-happy') {
      // Joyful forward double-clap + lively hop when player explains clearly!
      const hopPhase = (poseTime % 0.92) / 0.92;
      const hopArc = Math.sin(hopPhase * Math.PI);
      bodyY = hopArc * (poseTime < 0.92 ? 0.42 : 0.24);
      scaleY = 1 + (hopArc - 0.3) * 0.09;
      scaleX = 1 - (hopArc - 0.3) * 0.05;
      scaleZ = scaleX;

      const clap = 0.5 + 0.5 * Math.sin(elapsed * 13);
      lArmX = -2.18 - clap * 0.16;
      rArmX = -2.18 - clap * 0.16;
      lArmZ = 0.28 - clap * 0.72;
      rArmZ = -0.28 + clap * 0.72;

      lLegX = Math.sin(elapsed * 11) * 0.2 * hopArc;
      rLegX = -Math.sin(elapsed * 11) * 0.2 * hopArc;
      bodyRotZ = Math.sin(elapsed * 8) * 0.08;
      headRotY = Math.sin(elapsed * 4.2) * 0.16;
      headRotZ = Math.sin(elapsed * 6.5) * 0.11;
      cheekMat.color.setHex(0xff7aa2);
      cheekMat.opacity = 0.8;
      mouthHappy.visible = true;
    } else if (npcPose === 'npc-nod-encourage') {
      // Friendly warm nodding & gentle encouraging palm gesture (no frowning/head-shaking!)
      bodyRotX = 0.04;
      bodyRotZ = Math.sin(elapsed * 2.2) * 0.03;
      headRotX = 0.06 + Math.sin(elapsed * 4.4) * 0.16;
      headRotZ = Math.sin(elapsed * 2.0) * 0.06;
      headRotY = Math.sin(elapsed * 1.6) * 0.08;
      rArmX = -1.25 + Math.sin(elapsed * 3.8) * 0.1;
      rArmZ = -0.24 + Math.sin(elapsed * 3.8) * 0.08;
      lArmX = -0.58;
      lArmZ = 0.18;
      cheekMat.color.setHex(0xff8fab);
      cheekMat.opacity = 0.68;
      mouthHappy.visible = true;
    } else if (npcPose === 'npc-scratch-head') {
      // Puzzled head tilt + right hand raised forward-up scratching head
      bodyRotZ = -0.05;
      headRotZ = 0.2 + Math.sin(elapsed * 3.8) * 0.06;
      headRotX = -0.06;
      headRotY = Math.sin(elapsed * 2.2) * 0.12;
      rArmX = -2.52;
      rArmZ = -0.14 + Math.sin(elapsed * 12) * 0.16;
      lArmX = -0.35;
      lArmZ = 0.22;
      cheekMat.color.setHex(0xfb7185);
      cheekMat.opacity = 0.48;
      mouthPuzzled.visible = true;
    } else {
      // Default: cold shivering + rubbing both hands together IN FRONT of chest
      bodyX = Math.sin(elapsed * 34) * 0.022;
      bodyRotX = 0.12;
      lArmX = -1.18 + Math.sin(elapsed * 18) * 0.08;
      rArmX = -1.18 - Math.sin(elapsed * 18) * 0.08;
      lArmZ = 0.48;
      rArmZ = -0.48;
      headRotX = 0.12 + Math.sin(elapsed * 24) * 0.03;
      headRotY = Math.sin(elapsed * 1.4) * 0.12;
      cheekMat.color.setHex(0xfb7185);
      cheekMat.opacity = 0.78;
      mouthCold.visible = true;
    }

    const damp = 1 - Math.exp(-13 * dt);
    bodyGroup.position.x = THREE.MathUtils.lerp(bodyGroup.position.x, bodyX, damp);
    bodyGroup.position.y = THREE.MathUtils.lerp(bodyGroup.position.y, bodyY, damp);
    bodyGroup.rotation.x = THREE.MathUtils.lerp(bodyGroup.rotation.x, bodyRotX, damp);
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
    rightLegPivot.rotation.x = THREE.MathUtils.lerp(rightLegPivot.rotation.x, rLegX, damp);

    const airRatio = Math.max(0, Math.min(1, bodyGroup.position.y / 0.7));
    shadowDisc.scale.setScalar(1 - airRatio * 0.35);
    shadowMat.opacity = 0.44 * (1 - airRatio * 0.48);
  };

  return {
    root,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
