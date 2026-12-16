'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { AgentStageId } from '@/brains/registry';

export type RobotStatus = 'idle' | 'working' | 'done';

interface AgentRobot3DProps {
  stage: AgentStageId;
  status: RobotStatus;
  revealKey?: number;
  compact?: boolean;
}

const STAGE_THEME: Record<
  AgentStageId,
  { coreHex: string; screenHex: number; roomLabel: string; workingLabel: string; idleLabel: string }
> = {
  analyst: {
    coreHex: '#00a8ff',
    screenHex: 0x3b82f6,
    roomLabel: 'Meja Analis',
    workingLabel: 'Analis lagi mikir & nyusun BPMN...',
    idleLabel: 'Analis standby di meja',
  },
  uiux: {
    coreHex: '#6366f1',
    screenHex: 0x8b5cf6,
    roomLabel: 'Studio UI/UX',
    workingLabel: 'UI/UX lagi ngeracik desain...',
    idleLabel: 'UI/UX siap mendesain',
  },
  programmer: {
    coreHex: '#06b6d4',
    screenHex: 0x10b981,
    roomLabel: 'Meja Coding',
    workingLabel: 'Programmer lagi ngetik kode...',
    idleLabel: 'Programmer standby ngoding',
  },
  qa: {
    coreHex: '#0284c7',
    screenHex: 0xf59e0b,
    roomLabel: 'Lab QA Audit',
    workingLabel: 'QA lagi scan & uji kode...',
    idleLabel: 'QA siap mengaudit',
  },
};

export default function AgentRobot3D({
  stage,
  status,
  revealKey = 0,
  compact = false,
}: AgentRobot3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<{ stage: AgentStageId; status: RobotStatus }>({ stage, status });
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const burstRef = useRef<number>(0);
  const [showMagicBanner, setShowMagicBanner] = useState(false);

  useEffect(() => {
    stateRef.current = { stage, status };
  }, [stage, status]);

  useEffect(() => {
    if (revealKey > 0) {
      burstRef.current = 1.0;
      setShowMagicBanner(true);
      const timer = setTimeout(() => setShowMagicBanner(false), 2100);
      return () => clearTimeout(timer);
    }
  }, [revealKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 192;

    const scene = new THREE.Scene();

    // Slight isometric office camera angle
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 5.8);
    camera.lookAt(0, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Gemini-style Soft Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.45));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const blueFill = new THREE.DirectionalLight(0x93c5fd, 0.75);
    blueFill.position.set(-4, 2, 2);
    scene.add(blueFill);

    // === MINI 3D AI OFFICE ENVIRONMENT ===
    const officeGroup = new THREE.Group();
    officeGroup.position.y = -0.3;
    scene.add(officeGroup);

    // Sleek Floating Office Floor Pad
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.5,
      metalness: 0.05,
    });
    const floorPad = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 0.14, 48), floorMat);
    floorPad.position.y = -1.1;
    officeGroup.add(floorPad);

    // Subtle Gemini Glow Ring around floor pad
    const floorGlowMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.28,
    });
    const floorRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.025, 10, 64), floorGlowMat);
    floorRing.rotation.x = Math.PI / 2;
    floorRing.position.y = -1.03;
    officeGroup.add(floorRing);

    // Modern White Desk in front of mascot
    const deskMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.05 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.2 });

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.1, 1.05), deskMat);
    deskTop.position.set(0, -0.35, 0.65);
    officeGroup.add(deskTop);

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.8), legMat);
    leftLeg.position.set(-1.15, -0.72, 0.65);
    officeGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.8), legMat);
    rightLeg.position.set(1.15, -0.72, 0.65);
    officeGroup.add(rightLeg);

    // Holographic Floating Monitor (angled on desk)
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(-0.62, 0.04, 0.85);
    monitorGroup.rotation.y = 0.26;
    officeGroup.add(monitorGroup);

    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2, metalness: 0.5 });
    const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.54, 0.04), bezelMat);
    monitorGroup.add(monitorFrame);

    const screenMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.88 });
    const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.46), screenMat);
    monitorScreen.position.z = -0.025;
    monitorScreen.rotation.y = Math.PI;
    monitorGroup.add(monitorScreen);

    // Glowing front indicator strip on monitor back (visible to viewer)
    const backGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.74, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    backGlow.position.set(0, 0.14, 0.025);
    monitorGroup.add(backGlow);

    const monitorStand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.08), legMat);
    monitorStand.position.set(0, -0.32, 0);
    monitorGroup.add(monitorStand);

    // Cute Mini Office Plant on right corner of desk
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.09, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
    );
    pot.position.set(1.02, -0.22, 0.78);
    officeGroup.add(pot);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
    const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), leafMat);
    plant.position.set(1.02, -0.04, 0.78);
    officeGroup.add(plant);

    // Mini Coffee Mug on desk
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.07, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25 })
    );
    mug.position.set(0.68, -0.24, 0.82);
    officeGroup.add(mug);

    // Floating Holographic Side Card (UI/UX & Code accent)
    const holoCardMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const holoCard = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.48), holoCardMat);
    holoCard.position.set(1.38, 0.55, 0.05);
    holoCard.rotation.y = -0.38;
    officeGroup.add(holoCard);

    // === CUTE GLOWING CYAN MASCOT BEHIND THE DESK ===
    const mascot = new THREE.Group();
    mascot.position.set(0, 0.22, -0.22);
    officeGroup.add(mascot);

    const bodyUniforms = {
      uInnerColor: { value: new THREE.Color('#00a8ff') },
      uOuterColor: { value: new THREE.Color('#ffffff') },
      uPulse: { value: 0.0 },
    };

    const blobShaderMat = new THREE.ShaderMaterial({
      uniforms: bodyUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uInnerColor;
        uniform vec3 uOuterColor;
        uniform float uPulse;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
          float rim = pow(1.0 - ndotv, 1.85);
          vec3 col = mix(uInnerColor, uOuterColor, smoothstep(0.18, 0.88, rim + uPulse * 0.14));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const blobGeo = new THREE.SphereGeometry(0.84, 44, 32);
    blobGeo.scale(1.1, 0.96, 0.96);
    const blobMesh = new THREE.Mesh(blobGeo, blobShaderMat);
    mascot.add(blobMesh);

    // Two big cute tilted white oval eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeGeo = new THREE.SphereGeometry(0.2, 22, 18);
    eyeGeo.scale(0.84, 1.12, 0.35);

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.28, 0.06, 0.78);
    leftEye.rotation.z = 0.14;
    leftEye.rotation.y = -0.18;
    mascot.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.27, 0.14, 0.78);
    rightEye.rotation.z = 0.14;
    rightEye.rotation.y = 0.18;
    mascot.add(rightEye);

    // === THINKING BRAIN + GEMINI SPARKLE HALO ABOVE HEAD ===
    const thinkGroup = new THREE.Group();
    thinkGroup.position.set(0, 1.22, -0.2);
    thinkGroup.visible = false;
    officeGroup.add(thinkGroup);

    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    const brainMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.75,
      wireframe: true,
    });

    const tb1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), bubbleMat);
    tb1.position.set(0.32, -0.22, 0.2);
    thinkGroup.add(tb1);

    const tb2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), bubbleMat);
    tb2.position.set(0.42, -0.02, 0.18);
    thinkGroup.add(tb2);

    const brainCore = new THREE.Group();
    brainCore.position.set(0, 0.2, 0);
    thinkGroup.add(brainCore);

    const lobeGeo = new THREE.IcosahedronGeometry(0.21, 1);
    const leftLobe = new THREE.Mesh(lobeGeo, brainMat);
    leftLobe.position.x = -0.12;
    brainCore.add(leftLobe);

    const rightLobe = new THREE.Mesh(lobeGeo, brainMat);
    rightLobe.position.x = 0.12;
    brainCore.add(rightLobe);

    const synapseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.016, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.7 })
    );
    synapseRing.rotation.x = Math.PI / 2.5;
    brainCore.add(synapseRing);

    const thoughtNodes: THREE.Mesh[] = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.065, 0);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Mesh(sparkGeo, i % 2 === 0 ? sparkMat : bubbleMat);
      brainCore.add(n);
      thoughtNodes.push(n);
    }

    // === "BIMSALABIM!" 3D STARBURST ===
    const burstGroup = new THREE.Group();
    burstGroup.position.set(0, 0.25, 0);
    officeGroup.add(burstGroup);

    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockwave = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 48), shockwaveMat);
    burstGroup.add(shockwave);

    interface StarParticle {
      mesh: THREE.Mesh;
      dir: THREE.Vector3;
      speed: number;
    }
    const stars: StarParticle[] = [];
    const starColors = [0xfacc15, 0x38bdf8, 0x6366f1, 0x34d399, 0xffffff];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.085, 0),
        new THREE.MeshBasicMaterial({
          color: starColors[i % starColors.length],
          transparent: true,
          opacity: 0,
        })
      );
      const theta = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
      const phi = (Math.random() - 0.5) * 1.1;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.cos(phi),
        Math.sin(phi) + 0.3,
        Math.sin(theta) * 0.5
      ).normalize();
      burstGroup.add(m);
      stars.push({ mesh: m, dir, speed: 1.85 + (i % 4) * 0.4 });
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 192;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const targetInner = new THREE.Color();
    const targetScreen = new THREE.Color();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const { stage: curStage, status: curStatus } = stateRef.current;
      const theme = STAGE_THEME[curStage];

      targetInner.set(theme.coreHex);
      targetScreen.setHex(theme.screenHex);
      bodyUniforms.uInnerColor.value.lerp(targetInner, 0.08);
      screenMat.color.lerp(targetScreen, 0.08);
      floorGlowMat.color.lerp(targetScreen, 0.08);
      holoCardMat.color.lerp(targetScreen, 0.08);

      const isWorking = curStatus === 'working';

      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 1.15);
      }
      const burst = burstRef.current;
      const burstProgress = 1 - burst;

      // Subtle living office camera sway
      officeGroup.rotation.y = THREE.MathUtils.lerp(
        officeGroup.rotation.y,
        mouseRef.current.x * 0.08 + Math.sin(t * 0.6) * 0.04,
        0.04
      );

      // Floating holographic side card
      holoCard.position.y = 0.55 + Math.sin(t * 2.2) * 0.08;
      holoCardMat.opacity = isWorking ? 0.35 + Math.sin(t * 6) * 0.12 : 0.16;

      // Mascot hover + squish + Bimsalabim hop
      const floatSpeed = isWorking ? 4.2 : 2.3;
      const magicHop = burst > 0 ? Math.sin(burstProgress * Math.PI) * 0.34 : 0;
      mascot.position.y = 0.22 + Math.sin(t * floatSpeed) * 0.07 + magicHop;
      const squish = Math.sin(t * floatSpeed) * 0.03 + (burst > 0 ? Math.sin(burstProgress * Math.PI) * 0.07 : 0);
      mascot.scale.set(1 - squish, 1 + squish, 1 - squish * 0.5);

      if (isWorking) {
        // Active working pose at desk
        mascot.rotation.z = THREE.MathUtils.lerp(mascot.rotation.z, Math.sin(t * 2.3) * 0.12 + 0.06, 0.08);
        mascot.rotation.y = THREE.MathUtils.lerp(
          mascot.rotation.y,
          curStage === 'programmer' ? -0.22 + Math.sin(t * 5) * 0.08 : Math.sin(t * 1.6) * 0.24,
          0.08
        );
        mascot.rotation.x = THREE.MathUtils.lerp(mascot.rotation.x, curStage === 'programmer' ? 0.1 : -0.1, 0.08);
        bodyUniforms.uPulse.value = 0.5 + Math.sin(t * 6) * 0.5;
        floorGlowMat.opacity = 0.45 + Math.sin(t * 5) * 0.18;

        // Show thinking brain cloud above mascot
        thinkGroup.visible = true;
        thinkGroup.position.y = mascot.position.y + 1.02;
        tb1.position.y = -0.22 + Math.sin(t * 4) * 0.035;
        tb2.position.y = -0.02 + Math.sin(t * 4 - 0.8) * 0.045;
        brainCore.rotation.y = t * 2.0;
        const bp = 1 + Math.sin(t * 6) * 0.08;
        brainCore.scale.set(bp, bp, bp);
        synapseRing.rotation.z = t * 3.2;
        thoughtNodes.forEach((node, i) => {
          const a = t * 3.4 + (i * Math.PI) / 2;
          node.position.set(Math.cos(a) * 0.46, Math.sin(a * 2) * 0.1, Math.sin(a) * 0.46);
          node.rotation.x = t * 3;
          node.rotation.y = t * 2;
        });

        const eyeBounce = 0.92 + Math.sin(t * 7) * 0.1;
        leftEye.scale.set(1, eyeBounce, 1);
        rightEye.scale.set(1, eyeBounce, 1);
      } else {
        thinkGroup.visible = false;
        bodyUniforms.uPulse.value = THREE.MathUtils.lerp(bodyUniforms.uPulse.value, burst > 0 ? 1.0 : 0.0, 0.1);
        floorGlowMat.opacity = 0.24;

        const targetY = THREE.MathUtils.clamp(mouseRef.current.x * 0.32, -0.35, 0.35);
        const targetX = THREE.MathUtils.clamp(mouseRef.current.y * 0.18, -0.2, 0.2);
        mascot.rotation.y = THREE.MathUtils.lerp(mascot.rotation.y, targetY, 0.08);
        mascot.rotation.x = THREE.MathUtils.lerp(mascot.rotation.x, targetX, 0.08);
        mascot.rotation.z = THREE.MathUtils.lerp(mascot.rotation.z, burst > 0 ? Math.sin(burstProgress * Math.PI * 2) * 0.16 : 0, 0.1);

        const blink = t % 3.4 > 3.26 ? 0.1 : 1;
        leftEye.scale.set(1, blink, 1);
        rightEye.scale.set(1, blink, 1);
      }

      // Bimsalabim starburst
      if (burst > 0) {
        shockwave.scale.setScalar(0.5 + burstProgress * 2.2);
        shockwaveMat.opacity = burst * 0.65;
        stars.forEach((st) => {
          const dist = burstProgress * st.speed * 1.65;
          st.mesh.position.copy(st.dir).multiplyScalar(dist);
          st.mesh.rotation.x += 0.15;
          st.mesh.rotation.y += 0.18;
          st.mesh.scale.setScalar(0.4 + burst * 0.9);
          (st.mesh.material as THREE.MeshBasicMaterial).opacity = burst;
        });
      } else {
        shockwaveMat.opacity = 0;
        stars.forEach((st) => {
          (st.mesh.material as THREE.MeshBasicMaterial).opacity = 0;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      ro.disconnect();
      renderer.dispose();
    };
  }, []);

  const theme = STAGE_THEME[stage];
  const label = showMagicBanner
    ? 'Bimsalabim! Hasilnya muncul!'
    : status === 'working'
      ? theme.workingLabel
      : status === 'done'
        ? 'Tugas meja ini selesai!'
        : theme.idleLabel;

  return (
    <div
      className={`relative w-full overflow-hidden border-b border-zinc-200/80 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.12),_rgba(255,255,255,0.95)_70%)] ${
        compact ? 'h-44' : 'h-52'
      }`}
    >
      {/* Clean progress bar at top when working */}
      {status === 'working' && (
        <div className="absolute inset-x-0 top-0 z-10 h-1 overflow-hidden bg-sky-100">
          <div className="h-full w-1/3 progress-sweep" />
        </div>
      )}

      {/* Room Badge Top Left */}
      <div className="pointer-events-none absolute top-2.5 left-3 z-10 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-700 shadow-2xs backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          AI Office · {theme.roomLabel}
        </span>
      </div>

      <div ref={containerRef} className="h-full w-full" />

      {showMagicBanner && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-36 w-36 rounded-full border-2 border-sky-400/70 animate-magic-ring" />
        </div>
      )}

      {/* Clean Status Pill */}
      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium shadow-2xs backdrop-blur-sm transition ${
            showMagicBanner
              ? 'border-sky-500 bg-sky-600 text-white'
              : 'border-zinc-200/80 bg-white/95 text-zinc-700'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${status === 'working' ? 'animate-ping' : ''}`}
            style={{ backgroundColor: showMagicBanner ? '#fde047' : theme.coreHex }}
          />
          {label}
        </span>
      </div>
    </div>
  );
}
