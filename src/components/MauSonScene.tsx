import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMERA_PRESETS, STRUCTURES, STUDENT_ANCHORS } from '../game/zones';
import type { EnvironmentState, GamePhase, ZoneId } from '../game/types';
import { createTextureLibrary } from '../three/textures';
import { buildHomestead } from '../three/homesteadBuilder';
import { createStudentCharacter } from '../three/studentBuilder';
import { createNpcMinh } from '../three/npcBuilder';
import { createParticleSystems } from '../three/particles';

interface MauSonSceneProps {
  phase: GamePhase;
  activeZone: ZoneId;
  freeOrbit: boolean;
  cameraRequestNonce: number;
  sparkNonce: number;
  env: EnvironmentState;
  onUserOrbitStart?: () => void;
}

// Reusable scratch vectors outside animation loop (Zero GC)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _studentGoal = new THREE.Vector3();
const _coldBg = new THREE.Color(0xe2ebf2);
const _warmBg = new THREE.Color(0xedf3f7);
const _curBg = new THREE.Color(0xe2ebf2);
const _coldSun = new THREE.Color(0xe6f2ff);
const _warmSun = new THREE.Color(0xf6ecd8);

function detectSoftwareGl(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2') || probe.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export function MauSonScene({
  phase,
  activeZone,
  freeOrbit,
  cameraRequestNonce,
  sparkNonce,
  env,
  onUserOrbitStart,
}: MauSonSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    phase,
    activeZone,
    freeOrbit,
    env,
    onUserOrbitStart,
  });
  const transitioningRef = useRef(true);
  const prevSparkNonceRef = useRef(sparkNonce);
  const sparkTriggerRef = useRef<(() => void) | null>(null);

  // Sync latest props into ref without ever tearing down WebGL
  useEffect(() => {
    stateRef.current = { phase, activeZone, freeOrbit, env, onUserOrbitStart };
  }, [phase, activeZone, freeOrbit, env, onUserOrbitStart]);

  // Trigger smooth camera transition whenever zone/nonce changes
  useEffect(() => {
    if (!freeOrbit || cameraRequestNonce > 0) {
      transitioningRef.current = true;
    }
  }, [activeZone, cameraRequestNonce, freeOrbit]);

  // Trigger celebratory warm sparks
  useEffect(() => {
    if (sparkNonce !== prevSparkNonceRef.current) {
      prevSparkNonceRef.current = sparkNonce;
      sparkTriggerRef.current?.();
    }
  }, [sparkNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    scene.background = _coldBg.clone();
    scene.fog = new THREE.FogExp2(0xe2ebf2, 0.035);

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.2,
      190
    );
    const overview = CAMERA_PRESETS.overview;
    camera.position.set(overview.position.x, overview.position.y, overview.position.z);

    // Zero-dependency studio reflection environment map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Bright overcast alpine lighting so white rime ice stays crisp & luminous
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x2a3338, 1.58);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xe6f2ff, 0.9);
    dirLight.position.set(16, 20, 12);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 65;
    dirLight.shadow.camera.left = -18;
    dirLight.shadow.camera.right = 18;
    dirLight.shadow.camera.top = 18;
    dirLight.shadow.camera.bottom = -18;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.025;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xd4e8fb, 0.38);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    // Build textures, homestead, student, and particle systems
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createTextureLibrary(maxAniso);
    const homestead = buildHomestead(textures);
    scene.add(homestead.root);

    const student = createStudentCharacter(textures.contactShadowMap);
    const startAnchor = STUDENT_ANCHORS.house;
    student.root.position.set(startAnchor.pos.x, startAnchor.pos.y, startAnchor.pos.z);
    student.root.rotation.y = startAnchor.rotY;
    scene.add(student.root);

    const npcMinh = createNpcMinh(textures.contactShadowMap);
    npcMinh.root.position.set(STRUCTURES.npcMinhPos.x, STRUCTURES.npcMinhPos.y, STRUCTURES.npcMinhPos.z);
    npcMinh.root.rotation.y = -0.58;
    scene.add(npcMinh.root);

    const particles = createParticleSystems(homestead.chimneyTip);
    scene.add(particles.group);

    sparkTriggerRef.current = () => {
      particles.triggerWarmSparks(student.root.position.x, student.root.position.y, student.root.position.z);
    };

    // OrbitControls for 360° free inspection
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.2;
    controls.maxDistance = 36;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.22;
    controls.target.set(overview.target.x, overview.target.y, overview.target.z);
    controls.update();

    const handleControlStart = () => {
      transitioningRef.current = false;
      stateRef.current.onUserOrbitStart?.();
    };
    controls.addEventListener('start', handleControlStart);

    // ResizeObserver keeps canvas razor-sharp across desktop/mobile
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Pre-warm shaders on GPU only
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function stepFrame() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const s = stateRef.current;

      // Ambient world warming as player makes smart choices
      const warmth = s.env.warmthLevel;
      _curBg.lerpColors(_coldBg, _warmBg, warmth * 0.65);
      (scene.background as THREE.Color).copy(_curBg);
      (scene.fog as THREE.FogExp2).color.copy(_curBg);
      dirLight.color.lerpColors(_coldSun, _warmSun, warmth * 0.55);
      dirLight.intensity = 0.9 + warmth * 0.16;

      // Smoothly move student to the active zone anchor
      const anchorKey =
        s.activeZone === 'overview'
          ? (['house', 'kitchen', 'courtyard', 'garden-barn'][
              Math.min(3, Math.max(0, s.env.activeQuestionIndex))
            ] as Exclude<ZoneId, 'overview'>)
          : s.activeZone;
      const anchor = STUDENT_ANCHORS[anchorKey];
      _studentGoal.set(anchor.pos.x, anchor.pos.y, anchor.pos.z);
      const distToAnchor = student.root.position.distanceTo(_studentGoal);
      const isWalking = distToAnchor > 0.14;
      if (isWalking) {
        const walkStep = Math.min(distToAnchor, dt * 4.8);
        const dx = _studentGoal.x - student.root.position.x;
        const dz = _studentGoal.z - student.root.position.z;
        student.root.position.x += (dx / distToAnchor) * walkStep;
        student.root.position.z += (dz / distToAnchor) * walkStep;
        student.root.position.y = anchor.pos.y;
        const targetHeading = Math.atan2(dx, dz);
        student.root.rotation.y = THREE.MathUtils.lerp(student.root.rotation.y, targetHeading, 1 - Math.exp(-9 * dt));
      } else {
        student.root.position.y = anchor.pos.y;
        student.root.rotation.y = THREE.MathUtils.lerp(student.root.rotation.y, anchor.rotY, 1 - Math.exp(-7 * dt));
      }

      // Camera choreography: live tour on Title screen, smooth preset glide in Quiz, free orbit on drag
      if (s.phase === 'title') {
        const tourAngle = elapsed * 0.1 + 0.45;
        const rx = Math.sin(tourAngle) * 23.0;
        const rz = Math.cos(tourAngle) * 22.0;
        camera.position.set(rx, 13.8 + Math.sin(elapsed * 0.24) * 0.9, rz);
        controls.target.set(0.0, 0.9, -0.5);
        controls.update();
      } else if (transitioningRef.current) {
        const preset = CAMERA_PRESETS[s.activeZone] ?? CAMERA_PRESETS.overview;
        _targetCamPos.set(preset.position.x, preset.position.y, preset.position.z);
        _targetLookAt.set(preset.target.x, preset.target.y, preset.target.z);

        const damp = 1 - Math.exp(-6.2 * dt);
        camera.position.lerp(_targetCamPos, damp);
        controls.target.lerp(_targetLookAt, damp);
        controls.update();

        if (camera.position.distanceTo(_targetCamPos) < 0.08 && controls.target.distanceTo(_targetLookAt) < 0.06) {
          transitioningRef.current = false;
        }
      } else {
        controls.update();
      }

      // Advance animated 3D world rigs
      homestead.update(elapsed, dt, s.env);
      student.update(elapsed, dt, s.env, isWalking);
      npcMinh.update(elapsed, dt, s.env.npcPose);
      particles.update(dt, elapsed, s.env.kitchenSmokeHazard);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(stepFrame);
      } else {
        frameId = requestAnimationFrame(stepFrame);
      }
    }

    if (isSoftwareGl) {
      frameId = window.setTimeout(stepFrame, 16);
    } else {
      frameId = requestAnimationFrame(stepFrame);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      homestead.dispose();
      npcMinh.dispose();
      particles.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="mau-son-canvas"
      className="fixed inset-0 w-full h-full touch-none"
      aria-label="Không gian 3D khu nhà trình tường Mẫu Sơn"
    />
  );
}
