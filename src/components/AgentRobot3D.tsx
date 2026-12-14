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
  { coreHex: string; auraHex: number; workingLabel: string; idleLabel: string }
> = {
  analyst: {
    coreHex: '#00a8ff',
    auraHex: 0x00b4ff,
    workingLabel: 'Lagi mikir & nyusun analisis...',
    idleLabel: 'Siap dengerin ide kamu!',
  },
  uiux: {
    coreHex: '#0ea5e9',
    auraHex: 0x38bdf8,
    workingLabel: 'Lagi ngeracik desain UI/UX...',
    idleLabel: 'Siap bikin prototype UI/UX',
  },
  programmer: {
    coreHex: '#06b6d4',
    auraHex: 0x06b6d4,
    workingLabel: 'Lagi ngoding aplikasi...',
    idleLabel: 'Siap generate kode',
  },
  qa: {
    coreHex: '#0284c7',
    auraHex: 0x38bdf8,
    workingLabel: 'Lagi audit & cek bug...',
    idleLabel: 'Siap uji kualitas',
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

  // Trigger "Bimsalabim!" starburst whenever revealKey increments
  useEffect(() => {
    if (revealKey > 0) {
      burstRef.current = 1.0;
      setShowMagicBanner(true);
      const timer = setTimeout(() => setShowMagicBanner(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [revealKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 176;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Soft Studio Lights
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(2.5, 4.5, 4);
    scene.add(keyLight);

    // Mascot Group (Cute Glowing Blue Dome/Blob like user's reference image)
    const mascot = new THREE.Group();
    mascot.position.y = -0.25;
    scene.add(mascot);

    // Custom Fresnel ShaderMaterial for the exact white-rim + bright cyan-blue center glow!
    const bodyUniforms = {
      uInnerColor: { value: new THREE.Color('#00b4ff') },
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
          // Smooth luminous white rim around vivid sky-blue core
          float rim = pow(1.0 - ndotv, 1.85);
          vec3 col = mix(uInnerColor, uOuterColor, smoothstep(0.18, 0.88, rim + uPulse * 0.12));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    // Cute squishy dome-blob silhouette (wide rounded bottom, smooth dome top)
    const blobGeo = new THREE.SphereGeometry(1.02, 48, 36);
    blobGeo.scale(1.12, 0.96, 0.98);
    const blobMesh = new THREE.Mesh(blobGeo, blobShaderMat);
    mascot.add(blobMesh);

    // Subtle outer halo glow behind mascot
    const haloMesh = new THREE.Mesh(
      new THREE.CircleGeometry(1.32, 40),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16 })
    );
    haloMesh.position.set(0, -0.02, -0.8);
    mascot.add(haloMesh);

    // Two big cute tilted oval white eyes (matching reference image!)
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyeGeo = new THREE.SphereGeometry(0.24, 24, 20);
    eyeGeo.scale(0.84, 1.12, 0.35);

    const eyesGroup = new THREE.Group();
    mascot.add(eyesGroup);

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.34, 0.06, 0.94);
    leftEye.rotation.z = 0.14;
    leftEye.rotation.y = -0.18;
    eyesGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.32, 0.16, 0.94);
    rightEye.rotation.z = 0.14;
    rightEye.rotation.y = 0.18;
    eyesGroup.add(rightEye);

    // Soft Shadow Disc underneath
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.92, 32),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.12 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.38;
    scene.add(shadow);

    // === THINKING BRAIN / IDEA CLOUD ABOVE HEAD ===
    const thinkGroup = new THREE.Group();
    thinkGroup.position.set(0, 1.15, 0);
    thinkGroup.visible = false;
    scene.add(thinkGroup);

    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const brainMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      wireframe: true,
    });

    // 3 Rising thought bubbles (small -> medium -> cloud)
    const tb1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 14), bubbleMat);
    tb1.position.set(0.38, -0.18, 0.25);
    thinkGroup.add(tb1);

    const tb2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), bubbleMat);
    tb2.position.set(0.52, 0.04, 0.2);
    thinkGroup.add(tb2);

    // Glowing holographic "Brain Core" (double-lobed pulsing wireframe + synapse ring)
    const brainCore = new THREE.Group();
    brainCore.position.set(0, 0.28, 0);
    thinkGroup.add(brainCore);

    const lobeGeo = new THREE.IcosahedronGeometry(0.24, 1);
    const leftLobe = new THREE.Mesh(lobeGeo, brainMat);
    leftLobe.position.x = -0.14;
    leftLobe.scale.set(0.95, 1.1, 0.9);
    brainCore.add(leftLobe);

    const rightLobe = new THREE.Mesh(lobeGeo, brainMat);
    rightLobe.position.x = 0.14;
    rightLobe.scale.set(0.95, 1.1, 0.9);
    brainCore.add(rightLobe);

    // Orbiting synapse sparks around brain
    const synapseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.018, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.65 })
    );
    synapseRing.rotation.x = Math.PI / 2.6;
    brainCore.add(synapseRing);

    const thoughtNodes: THREE.Mesh[] = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.075, 0);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Mesh(sparkGeo, i % 2 === 0 ? sparkMat : bubbleMat);
      brainCore.add(n);
      thoughtNodes.push(n);
    }

    // === "BIMSALABIM!" 3D STARBURST PARTICLES + SHOCKWAVE RING ===
    const burstGroup = new THREE.Group();
    scene.add(burstGroup);

    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockwave = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 48), shockwaveMat);
    burstGroup.add(shockwave);

    interface StarParticle {
      mesh: THREE.Mesh;
      dir: THREE.Vector3;
      speed: number;
    }
    const stars: StarParticle[] = [];
    const starColors = [0xfacc15, 0x38bdf8, 0x818cf8, 0x34d399, 0xffffff];
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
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
        Math.sin(phi) + 0.25,
        Math.sin(theta) * 0.5
      ).normalize();
      burstGroup.add(m);
      stars.push({ mesh: m, dir, speed: 1.8 + (i % 4) * 0.45 });
    }

    // Mouse Parallax
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 176;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const targetInner = new THREE.Color();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const { stage: curStage, status: curStatus } = stateRef.current;

      targetInner.set(STAGE_THEME[curStage].coreHex);
      bodyUniforms.uInnerColor.value.lerp(targetInner, 0.08);

      const isWorking = curStatus === 'working';

      // Advance Bimsalabim starburst decay
      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 1.15);
      }
      const burst = burstRef.current;
      const burstProgress = 1 - burst; // 0 -> 1

      // Squishy breathing + floating motion
      const floatSpeed = isWorking ? 4.0 : 2.3;
      const floatAmp = isWorking ? 0.11 : 0.09;
      const magicHop = burst > 0 ? Math.sin(burstProgress * Math.PI) * 0.36 : 0;
      mascot.position.y = -0.25 + Math.sin(t * floatSpeed) * floatAmp + magicHop;

      const squish = Math.sin(t * floatSpeed) * 0.035 + (burst > 0 ? Math.sin(burstProgress * Math.PI) * 0.08 : 0);
      mascot.scale.set(1 - squish, 1 + squish, 1 - squish * 0.5);

      const sScale = 1 - (mascot.position.y + 0.25) * 0.32;
      shadow.scale.set(sScale, sScale, 1);

      if (isWorking) {
        // Thinking pose: tilt thoughtfully, look slightly up toward its own brain cloud
        mascot.rotation.z = THREE.MathUtils.lerp(mascot.rotation.z, Math.sin(t * 2.1) * 0.14 + 0.08, 0.08);
        mascot.rotation.y = THREE.MathUtils.lerp(mascot.rotation.y, Math.sin(t * 1.4) * 0.24, 0.08);
        mascot.rotation.x = THREE.MathUtils.lerp(mascot.rotation.x, -0.14, 0.08);

        bodyUniforms.uPulse.value = 0.5 + Math.sin(t * 6) * 0.5;

        // Show & animate glowing Brain + Thought Bubbles above head!
        thinkGroup.visible = true;
        thinkGroup.position.y = mascot.position.y + 1.25;
        tb1.position.y = -0.2 + Math.sin(t * 4) * 0.04;
        tb2.position.y = 0.02 + Math.sin(t * 4 - 0.8) * 0.05;
        brainCore.rotation.y = t * 1.8;
        const brainPulse = 1 + Math.sin(t * 6) * 0.08;
        brainCore.scale.set(brainPulse, brainPulse, brainPulse);
        synapseRing.rotation.z = t * 3.0;
        thoughtNodes.forEach((node, i) => {
          const a = t * 3.4 + (i * Math.PI) / 2;
          node.position.set(Math.cos(a) * 0.52, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.52);
          node.rotation.x = t * 3;
          node.rotation.y = t * 2;
        });

        // Focused curious eyes
        const eyeBounce = 0.92 + Math.sin(t * 7) * 0.1;
        leftEye.scale.set(1, eyeBounce, 1);
        rightEye.scale.set(1, eyeBounce, 1);
      } else {
        thinkGroup.visible = false;
        bodyUniforms.uPulse.value = THREE.MathUtils.lerp(bodyUniforms.uPulse.value, burst > 0 ? 1.0 : 0.0, 0.1);

        // Follow cursor smoothly
        const targetY = THREE.MathUtils.clamp(mouseRef.current.x * 0.35, -0.4, 0.4);
        const targetX = THREE.MathUtils.clamp(mouseRef.current.y * 0.2, -0.22, 0.22);
        mascot.rotation.y = THREE.MathUtils.lerp(mascot.rotation.y, targetY, 0.08);
        mascot.rotation.x = THREE.MathUtils.lerp(mascot.rotation.x, targetX, 0.08);
        mascot.rotation.z = THREE.MathUtils.lerp(mascot.rotation.z, burst > 0 ? Math.sin(burstProgress * Math.PI * 2) * 0.18 : 0, 0.1);

        // Cute blink every ~3.4s
        const blink = t % 3.4 > 3.26 ? 0.1 : 1;
        leftEye.scale.set(1, blink, 1);
        rightEye.scale.set(1, blink, 1);
      }

      // Animate "Bimsalabim!" starburst particles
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
        ? 'Siap lanjut tahap berikutnya!'
        : theme.idleLabel;

  return (
    <div
      className={`relative w-full overflow-hidden border-b border-zinc-200 bg-gradient-to-b from-sky-50/70 via-white to-white ${
        compact ? 'h-40' : 'h-48'
      }`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Bimsalabim Sparkle Ring Overlay */}
      {showMagicBanner && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-32 w-32 rounded-full border-2 border-sky-400/70 animate-magic-ring" />
        </div>
      )}

      {/* Status Pill */}
      <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-2xs backdrop-blur-xs transition ${
            showMagicBanner
              ? 'border-sky-300 bg-sky-500 text-white'
              : 'border-zinc-200/80 bg-white/90 text-zinc-700'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${status === 'working' ? 'animate-ping' : ''}`}
            style={{ backgroundColor: showMagicBanner ? '#fde047' : theme.coreHex }}
          />
          {label}
        </span>
        <span className="rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-600/80">
          {status === 'working' ? 'Thinking' : 'ProjectInDong'}
        </span>
      </div>
    </div>
  );
}
