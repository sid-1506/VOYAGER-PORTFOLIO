"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Journey } from "@/components/sections/HeroVisual";
import { mulberry32, sampleLogo } from "@/lib/logo-points";

const INK = new THREE.Color("#0b0b0b");
const PAPER = new THREE.Color("#eaeae7");
const CAMERA_Z = 6;
const CAMERA_TRAVEL = 15; // how far the camera pushes forward over the journey
const FOV = 35;

const vertexShader = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uLogoScale;
  uniform float uLogoY;
  uniform mat3 uLogoRot;
  attribute vec3 aStar;
  attribute vec3 aSwirl;
  attribute float aRand;
  varying float vAlpha;

  void main() {
    // Each point releases at its own moment, so the logo frays rather than pops.
    float local = clamp((uProgress - aRand * 0.45) / 0.55, 0.0, 1.0);
    float t = local * local * (3.0 - 2.0 * local);

    // Gentle drift while it is still the logo.
    vec3 drift = vec3(
      sin(uTime * 0.6 + aRand * 40.0),
      cos(uTime * 0.5 + aRand * 31.0),
      sin(uTime * 0.4 + aRand * 17.0)
    ) * 0.012 * (1.0 - t);

    // Stream outwards along a curved path into the starfield.
    // Only the logo is fitted to the frame; the starfield keeps its full depth.
    vec3 logo = uLogoRot * (position * uLogoScale) + vec3(0.0, uLogoY, 0.0);
    vec3 pos = mix(logo, aStar, t) + aSwirl * sin(t * 3.14159) + drift;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uSize * uPixelRatio * (${CAMERA_Z.toFixed(1)} / -mv.z), 1.0 * uPixelRatio, 14.0 * uPixelRatio);
    // Fade points as they pass the camera.
    vAlpha = smoothstep(0.2, 1.2, -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.38, 0.5, d);
    if (a * vAlpha < 0.01) discard;
    gl_FragColor = vec4(uColor, a * vAlpha);
  }
`;

function Particles({
  count,
  aspect,
  journey,
}: {
  count: number;
  aspect: number;
  journey: RefObject<Journey>;
}) {
  const rot = useMemo(() => ({ euler: new THREE.Euler(), m4: new THREE.Matrix4() }), []);
  const points = useRef<THREE.Points>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const eased = useRef({ progress: 0, x: 0, y: 0 });
  const { gl } = useThree();

  const { logo, stars, swirl, rands } = useMemo(() => {
    const rand = mulberry32(1);
    const logo = sampleLogo(count);
    const stars = new Float32Array(count * 3);
    const swirl = new Float32Array(count * 3);
    const rands = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // A deep field placed inside the camera's final view cone, so the journey
      // ends surrounded by stars on any screen shape.
      const depth = 1.5 + Math.pow(rand(), 0.8) * 24;
      const halfH = Math.tan((FOV / 2) * (Math.PI / 180)) * depth * 1.1;
      stars[i * 3] = (rand() - 0.5) * 2 * halfH * aspect;
      stars[i * 3 + 1] = (rand() - 0.5) * 2 * halfH;
      stars[i * 3 + 2] = CAMERA_Z - CAMERA_TRAVEL - depth;
      // Sideways arc taken on the way out (outward from the logo centre).
      const lx = logo[i * 3];
      const ly = logo[i * 3 + 1];
      const len = Math.hypot(lx, ly) || 1;
      const k = 0.6 + rand() * 1.2;
      swirl[i * 3] = (lx / len) * k - (ly / len) * k * 0.5;
      swirl[i * 3 + 1] = (ly / len) * k + (lx / len) * k * 0.5;
      swirl[i * 3 + 2] = rand() * 1.5;
      rands[i] = rand();
    }
    return { logo, stars, swirl, rands };
  }, [count, aspect]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uSize: { value: count > 4000 ? 2.6 : 2.4 },
          uPixelRatio: { value: 1 },
          uLogoScale: { value: 1 },
          uLogoY: { value: 0 },
          uLogoRot: { value: new THREE.Matrix3() },
          uColor: { value: INK.clone() },
        },
      }),
    [count],
  );
  useEffect(() => () => material.dispose(), [material]);

  // Mouse parallax, relative to the canvas.
  useEffect(() => {
    const el = gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.current.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [gl]);

  useFrame((state, delta) => {
    const j = journey.current;
    const e = eased.current;
    const k = 1 - Math.pow(0.0015, delta); // frame-rate independent smoothing
    e.progress += (j.progress - e.progress) * k;
    e.x += (mouse.current.x - e.x) * k * 0.5;
    e.y += (mouse.current.y - e.y) * k * 0.5;

    const mat = points.current?.material as THREE.ShaderMaterial | undefined;
    if (!mat) return;
    const u = mat.uniforms;
    u.uProgress.value = e.progress;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixelRatio.value = state.gl.getPixelRatio();
    // Fit the logo to the frame: ~45% of the height, or of the width on portrait screens.
    const vp = state.viewport;
    u.uLogoScale.value = Math.min(vp.height, vp.width) * 0.2;
    u.uLogoY.value = vp.height * 0.08;
    (u.uColor.value as THREE.Color).copy(INK).lerp(PAPER, j.ink);

    // Slow rotation + mouse tilt apply to the logo only (rotating the whole field
    // around the origin would swing distant stars out of view).
    const t = state.clock.elapsedTime;
    rot.euler.set(e.y * 0.14, Math.sin(t * 0.15) * 0.18 + e.x * 0.22, -t * 0.02);
    (u.uLogoRot.value as THREE.Matrix3).setFromMatrix4(rot.m4.makeRotationFromEuler(rot.euler));

    // Camera pushes forward through the field, with a subtle parallax shift.
    state.camera.position.set(e.x * 0.25, -e.y * 0.15, CAMERA_Z - e.progress * CAMERA_TRAVEL);
  });

  return (
    <group>
      <points ref={points} material={material} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[logo, 3]} />
          <bufferAttribute attach="attributes-aStar" args={[stars, 3]} />
          <bufferAttribute attach="attributes-aSwirl" args={[swirl, 3]} />
          <bufferAttribute attach="attributes-aRand" args={[rands, 1]} />
        </bufferGeometry>
      </points>
    </group>
  );
}

/** Calls onReady once the first frame has actually been drawn. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

export default function HeroScene({
  journey,
  active,
  onReady,
}: {
  journey: RefObject<Journey>;
  active: boolean;
  onReady: () => void;
}) {
  // Fewer points on small screens. Aspect is read once; the field is resolution independent.
  const { count, aspect, dprMax } = useMemo(() => {
    const mobile = window.innerWidth < 768;
    return {
      count: mobile ? 2600 : 6000,
      aspect: window.innerWidth / Math.max(window.innerHeight, 1),
      dprMax: mobile ? 1.25 : 1.5, // lower pixel-ratio cap on phones
    };
  }, []);
  return (
    <Canvas
      style={{ position: "absolute", inset: 0 }}
      dpr={[1, dprMax]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV, near: 0.1, far: 60 }}
      aria-hidden="true"
    >
      <Particles count={count} aspect={aspect} journey={journey} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}
