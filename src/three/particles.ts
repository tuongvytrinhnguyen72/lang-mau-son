import * as THREE from 'three';

export interface ParticleSystems {
  group: THREE.Group;
  triggerWarmSparks: (x: number, y: number, z: number) => void;
  update: (dt: number, elapsed: number, kitchenSmokeHazard: boolean) => void;
  dispose: () => void;
}

export function createParticleSystems(chimneyTip: THREE.Vector3): ParticleSystems {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  // Soft radial cloud texture for drifting silvery highland mist
  const mistC = document.createElement('canvas');
  mistC.width = 64;
  mistC.height = 64;
  const mistCtx = mistC.getContext('2d')!;
  const mg = mistCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  mg.addColorStop(0, 'rgba(234,242,248,0.46)');
  mg.addColorStop(0.55, 'rgba(222,233,242,0.22)');
  mg.addColorStop(1, 'rgba(222,233,242,0)');
  mistCtx.fillStyle = mg;
  mistCtx.fillRect(0, 0, 64, 64);
  const mistTex = new THREE.CanvasTexture(mistC);
  disposables.push(mistTex);

  // Soft tiny dot texture for wind-blown freezing mist droplets
  const moteC = document.createElement('canvas');
  moteC.width = 32;
  moteC.height = 32;
  const moteCtx = moteC.getContext('2d')!;
  const dg = moteCtx.createRadialGradient(16, 16, 1, 16, 16, 14);
  dg.addColorStop(0, 'rgba(248,252,255,0.95)');
  dg.addColorStop(0.6, 'rgba(220,234,246,0.45)');
  dg.addColorStop(1, 'rgba(220,234,246,0)');
  moteCtx.fillStyle = dg;
  moteCtx.fillRect(0, 0, 32, 32);
  const moteTex = new THREE.CanvasTexture(moteC);
  disposables.push(moteTex);

  // 1a. Slow horizontal silvery mist banks drifting across outer slopes
  const mistCount = 22;
  const mistPositions = new Float32Array(mistCount * 3);
  const mistMeta: { baseY: number; speed: number; phase: number }[] = [];
  for (let i = 0; i < mistCount; i++) {
    const ang = (i / mistCount) * Math.PI * 2;
    const rad = 11.5 + (i % 4) * 4.8;
    mistPositions[i * 3] = Math.cos(ang) * rad;
    const baseY = 1.2 + (i % 3) * 1.1;
    mistPositions[i * 3 + 1] = baseY;
    mistPositions[i * 3 + 2] = Math.sin(ang) * rad;
    mistMeta.push({ baseY, speed: 0.55 + (i % 4) * 0.16, phase: i * 1.17 });
  }
  const mistGeo = new THREE.BufferGeometry();
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3));
  const mistMat = new THREE.PointsMaterial({
    color: 0xe6eff6,
    map: mistTex,
    size: 11.0,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const mistPoints = new THREE.Points(mistGeo, mistMat);
  mistPoints.frustumCulled = false;
  group.add(mistPoints);
  disposables.push(mistGeo, mistMat);

  // 1b. Fine wind-swept frost mist particles drifting sideways along the NE rime-ice vector
  // Unified NE wind vector: blowing toward (+X: 0.89, -Y: -0.11, +Z: 0.44)
  const moteCount = 260;
  const motePositions = new Float32Array(moteCount * 3);
  const moteSpeeds = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 42;
    motePositions[i * 3 + 1] = 0.4 + Math.random() * 12;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 38;
    moteSpeeds[i] = 2.6 + Math.random() * 2.2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xf4f9ff,
    map: moteTex,
    size: 0.13,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const motePoints = new THREE.Points(moteGeo, moteMat);
  motePoints.frustumCulled = false;
  group.add(motePoints);
  disposables.push(moteGeo, moteMat);

  // 2. Chimney gentle white smoke puffs (pooled spheres)
  const smokeGeo = new THREE.SphereGeometry(0.28, 7, 7);
  const smokeMat = new THREE.MeshBasicMaterial({
    color: 0xf0f5fa,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  disposables.push(smokeGeo, smokeMat);

  const smokeCount = 16;
  const smokeMeshes: { mesh: THREE.Mesh; age: number; life: number; vx: number; vz: number }[] = [];
  for (let i = 0; i < smokeCount; i++) {
    const m = new THREE.Mesh(smokeGeo, smokeMat);
    m.position.copy(chimneyTip);
    const life = 2.8 + Math.random() * 1.2;
    smokeMeshes.push({
      mesh: m,
      age: (i / smokeCount) * life,
      life,
      vx: 0.62 + Math.random() * 0.25,
      vz: 0.28 + Math.random() * 0.18,
    });
    group.add(m);
  }

  // 3. Thick dark hazard smoke cloud (only visible during Q2 wrong CO warning)
  const hazardGeo = new THREE.SphereGeometry(0.65, 8, 8);
  const hazardMat = new THREE.MeshBasicMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  disposables.push(hazardGeo, hazardMat);

  const hazardGroup = new THREE.Group();
  hazardGroup.visible = false;
  const hazardPuffs: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }[] = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(hazardGeo, hazardMat);
    const ang = (i / 12) * Math.PI * 2;
    const rad = 0.8 + (i % 3) * 0.55;
    const bx = 4.2 + Math.cos(ang) * rad;
    const by = 0.9 + (i % 4) * 0.36;
    const bz = -2.2 + Math.sin(ang) * rad;
    m.position.set(bx, by, bz);
    hazardGroup.add(m);
    hazardPuffs.push({ mesh: m, baseX: bx, baseY: by, baseZ: bz, phase: i * 0.7 });
  }
  group.add(hazardGroup);

  // 4. Pooled celebratory warm spark burst
  const sparkCount = 32;
  const sparkPositions = new Float32Array(sparkCount * 3);
  const sparkVels: { vx: number; vy: number; vz: number; age: number; life: number }[] = [];
  for (let i = 0; i < sparkCount; i++) {
    sparkPositions[i * 3 + 1] = -999;
    sparkVels.push({ vx: 0, vy: 0, vz: 0, age: 10, life: 1 });
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xfbbf24,
    size: 0.24,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.frustumCulled = false;
  group.add(sparkPoints);
  disposables.push(sparkGeo, sparkMat);

  const triggerWarmSparks = (x: number, y: number, z: number) => {
    const attr = sparkGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sparkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.6;
      sparkVels[i].vx = Math.cos(ang) * spd;
      sparkVels[i].vy = 2.0 + Math.random() * 2.8;
      sparkVels[i].vz = Math.sin(ang) * spd;
      sparkVels[i].age = 0;
      sparkVels[i].life = 0.7 + Math.random() * 0.55;
      attr.setXYZ(i, x, y + 1.0, z);
    }
    attr.needsUpdate = true;
  };

  const update = (dt: number, elapsed: number, kitchenSmokeHazard: boolean) => {
    // Update drifting silvery mist banks along wind axis
    const mAttr = mistGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < mistCount; i++) {
      const meta = mistMeta[i];
      let x = mAttr.getX(i) + dt * meta.speed * 0.89;
      const y = meta.baseY + Math.sin(elapsed * 0.45 + meta.phase) * 0.22;
      let z = mAttr.getZ(i) + dt * meta.speed * 0.44;
      if (x > 28) x = -28;
      if (z > 24) z = -24;
      mAttr.setXYZ(i, x, y, z);
    }
    mAttr.needsUpdate = true;

    // Update fine wind-swept frost motes slanted parallel to the rime-ice feathers
    const fAttr = moteGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < moteCount; i++) {
      const spd = moteSpeeds[i];
      let x = fAttr.getX(i) + dt * spd * 0.89;
      let y = fAttr.getY(i) - dt * spd * 0.14;
      let z = fAttr.getZ(i) + dt * spd * 0.44;
      if (x > 21) x = -21;
      if (z > 19) z = -19;
      if (y < 0.2) y = 11.8;
      fAttr.setXYZ(i, x, y, z);
    }
    fAttr.needsUpdate = true;

    // Update chimney smoke puffs
    for (const puff of smokeMeshes) {
      puff.age += dt;
      if (puff.age > puff.life) puff.age -= puff.life;
      const t = puff.age / puff.life;
      puff.mesh.position.set(
        chimneyTip.x + puff.vx * puff.age + Math.sin(elapsed * 1.8 + t * 5) * 0.14,
        chimneyTip.y + t * 4.4,
        chimneyTip.z + puff.vz * puff.age
      );
      const s = 0.55 + t * 1.85;
      puff.mesh.scale.setScalar(s);
    }

    // Toggle hazard smoke cloud
    hazardGroup.visible = kitchenSmokeHazard;
    if (kitchenSmokeHazard) {
      for (const h of hazardPuffs) {
        h.mesh.position.set(
          h.baseX + Math.sin(elapsed * 1.6 + h.phase) * 0.35,
          h.baseY + Math.sin(elapsed * 2.1 + h.phase) * 0.22,
          h.baseZ + Math.cos(elapsed * 1.4 + h.phase) * 0.28
        );
        const s = 0.85 + Math.sin(elapsed * 2.5 + h.phase) * 0.18;
        h.mesh.scale.setScalar(s);
      }
    }

    // Update sparks
    const sAttr = sparkGeo.attributes.position as THREE.BufferAttribute;
    let sparksDirty = false;
    for (let i = 0; i < sparkCount; i++) {
      const sv = sparkVels[i];
      if (sv.age < sv.life) {
        sv.age += dt;
        sv.vy -= 5.5 * dt;
        const nx = sAttr.getX(i) + sv.vx * dt;
        const ny = Math.max(0.08, sAttr.getY(i) + sv.vy * dt);
        const nz = sAttr.getZ(i) + sv.vz * dt;
        sAttr.setXYZ(i, nx, ny, nz);
        sparksDirty = true;
      } else if (sAttr.getY(i) > -100) {
        sAttr.setXYZ(i, 0, -999, 0);
        sparksDirty = true;
      }
    }
    if (sparksDirty) sAttr.needsUpdate = true;
  };

  return {
    group,
    triggerWarmSparks,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
