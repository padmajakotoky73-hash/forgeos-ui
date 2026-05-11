"use client";

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars, Environment } from "@react-three/drei";
import * as THREE from "three";

// ─── Mouse camera ────────────────────────────────────────────────────────────
function CameraRig({ mouse }: { mouse: React.MutableRefObject<[number,number]> }) {
  const camRef = useRef<THREE.PerspectiveCamera>(null!);
  useFrame(({ camera }) => {
    camera.position.x += (mouse.current[0] * 1.6 - camera.position.x) * 0.04;
    camera.position.y += (mouse.current[1] * 0.9 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

// ─── Chrome forge core (NO distort — clean metallic knot) ────────────────────
function ForgeCore() {
  const knotRef  = useRef<THREE.Mesh>(null!);
  const ring1Ref = useRef<THREE.Mesh>(null!);
  const ring2Ref = useRef<THREE.Mesh>(null!);
  const ring3Ref = useRef<THREE.Mesh>(null!);

  useFrame((_, dt) => {
    knotRef.current.rotation.x  += dt * 0.06;
    knotRef.current.rotation.y  += dt * 0.10;
    ring1Ref.current.rotation.z += dt * 0.40;
    ring2Ref.current.rotation.x += dt * 0.28;
    ring3Ref.current.rotation.y += dt * 0.20;
    ring3Ref.current.rotation.z -= dt * 0.12;
  });

  return (
    <Float speed={0.9} rotationIntensity={0.15} floatIntensity={0.3}>
      <group>
        {/* Main chrome torusKnot */}
        <mesh ref={knotRef}>
          <torusKnotGeometry args={[1.05, 0.34, 220, 24, 2, 3]} />
          <meshPhysicalMaterial
            color="#5b21b6"
            emissive="#7c3aed"
            emissiveIntensity={0.55}
            metalness={1.0}
            roughness={0.0}
            reflectivity={1.0}
            iridescence={0.6}
            iridescenceIOR={1.8}
          />
        </mesh>

        {/* Inner counter-rotating knot */}
        <mesh rotation={[0, Math.PI / 4, 0]} scale={0.5}>
          <torusKnotGeometry args={[1.05, 0.28, 160, 18, 3, 5]} />
          <meshPhysicalMaterial
            color="#c026d3"
            emissive="#e879f9"
            emissiveIntensity={0.7}
            metalness={0.9}
            roughness={0.05}
            transparent
            opacity={0.8}
          />
        </mesh>

        {/* Glow halos */}
        <mesh>
          <sphereGeometry args={[2.1, 16, 16]} />
          <meshBasicMaterial color="#7c3aed" transparent opacity={0.04} />
        </mesh>

        {/* Animated rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.0, 0.018, 6, 90]} />
          <meshBasicMaterial color="#a78bfa" transparent opacity={0.45} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[2.3, 0.012, 6, 90]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.28} />
        </mesh>
        <mesh ref={ring3Ref} rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[1.7, 0.010, 4, 70]} />
          <meshBasicMaterial color="#e879f9" transparent opacity={0.22} />
        </mesh>
      </group>
    </Float>
  );
}

// ─── Shared UI building blocks ────────────────────────────────────────────────
function UiBar({ x, y, w, h, color, opacity = 1 }: { x: number; y: number; w: number; h: number; color: string; opacity?: number }) {
  return (
    <mesh position={[x, y, 0.028]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
}

function UiRect({ x, y, w, h, color, opacity = 0.9 }: { x: number; y: number; w: number; h: number; color: string; opacity?: number }) {
  return (
    <mesh position={[x, y, 0.028]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
}

// ─── ARCHITECT card — spec blueprint ─────────────────────────────────────────
function ArchitectCard() {
  return (
    <group>
      {/* Blueprint grid lines */}
      {[-0.3, -0.1, 0.1, 0.3].map((y, i) => (
        <UiBar key={`h${i}`} x={0} y={y} w={1.15} h={0.006} color="#818cf8" opacity={0.25} />
      ))}
      {[-0.4, -0.15, 0.1, 0.35].map((x, i) => (
        <mesh key={`v${i}`} position={[x, 0, 0.027]}>
          <planeGeometry args={[0.006, 0.72]} />
          <meshBasicMaterial color="#818cf8" transparent opacity={0.20} />
        </mesh>
      ))}

      {/* Architecture boxes — dependency graph */}
      <UiRect x={0} y={0.18} w={0.34} h={0.14} color="#312e81" opacity={0.95} />
      <UiBar  x={0} y={0.18} w={0.34} h={0.04} color="#6366f1" opacity={0.9} />

      <UiRect x={-0.32} y={-0.05} w={0.28} h={0.12} color="#1e1b4b" opacity={0.9} />
      <UiBar  x={-0.32} y={-0.05} w={0.28} h={0.035} color="#6366f1" opacity={0.7} />

      <UiRect x={0.32} y={-0.05} w={0.28} h={0.12} color="#1e1b4b" opacity={0.9} />
      <UiBar  x={0.32} y={-0.05} w={0.28} h={0.035} color="#6366f1" opacity={0.7} />

      <UiRect x={0} y={-0.28} w={0.34} h={0.12} color="#1e1b4b" opacity={0.9} />
      <UiBar  x={0} y={-0.28} w={0.34} h={0.035} color="#4338ca" opacity={0.8} />

      {/* Connector lines */}
      {[[-0.16, 0.11, 0.06, -0.05], [0.16, 0.11, -0.06, -0.05], [0, 0.11, 0, -0.22]].map(([x1, y1, x2, y2], i) => {
        const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
        const len = Math.sqrt((x2-x1)**2 + (y2-y1)**2);
        const angle = Math.atan2(y2-y1, x2-x1);
        return (
          <mesh key={i} position={[cx, cy, 0.029]} rotation={[0, 0, angle]}>
            <planeGeometry args={[len, 0.008]} />
            <meshBasicMaterial color="#818cf8" transparent opacity={0.55} />
          </mesh>
        );
      })}

      {/* Label strips */}
      <UiBar x={-0.18} y={0.19} w={0.22} h={0.025} color="#818cf8" opacity={0.5} />
      <UiBar x={-0.12} y={-0.04} w={0.14} h={0.022} color="#a5b4fc" opacity={0.4} />
      <UiBar x={-0.12} y={-0.27} w={0.16} h={0.022} color="#a5b4fc" opacity={0.4} />
    </group>
  );
}

// ─── SCAFFOLD card — file tree ────────────────────────────────────────────────
function ScaffoldCard() {
  const tree = [
    { x: -0.44, y: 0.15, w: 0.10, h: 0.065, c: "#064e3b", label: 0.18 },
    { x: -0.30, y: 0.02, w: 0.08, h: 0.055, c: "#065f46", label: 0.12 },
    { x: -0.30, y: -0.10, w: 0.08, h: 0.055, c: "#065f46", label: 0.14 },
    { x: -0.30, y: -0.22, w: 0.08, h: 0.055, c: "#065f46", label: 0.11 },
    { x: -0.16, y: -0.03, w: 0.06, h: 0.048, c: "#047857", label: 0.10 },
    { x: -0.16, y: -0.15, w: 0.06, h: 0.048, c: "#047857", label: 0.08 },
  ];

  return (
    <group>
      {/* Tree trunk/branches */}
      <mesh position={[-0.44, -0.04, 0.028]}>
        <planeGeometry args={[0.007, 0.40]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.35} />
      </mesh>
      {[0.02, -0.10, -0.22].map((y, i) => (
        <mesh key={i} position={[-0.37, y, 0.028]}>
          <planeGeometry args={[0.14, 0.006]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.28} />
        </mesh>
      ))}
      {[-0.03, -0.15].map((y, i) => (
        <mesh key={i} position={[-0.23, y, 0.028]}>
          <planeGeometry args={[0.07, 0.005]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.22} />
        </mesh>
      ))}

      {/* Folder/file boxes */}
      {tree.map((n, i) => (
        <group key={i}>
          <UiRect x={n.x} y={n.y} w={n.w} h={n.h} color={n.c} />
          <UiBar  x={n.x + 0.04} y={n.y} w={n.label} h={0.016} color="#6ee7b7" opacity={0.6} />
        </group>
      ))}

      {/* Code lines to the right */}
      {[0.18, 0.08, -0.02, -0.12, -0.22, -0.32].map((y, i) => (
        <UiBar key={i} x={0.2} y={y} w={[0.5, 0.38, 0.55, 0.30, 0.45, 0.22][i]} h={0.020} color="#34d399" opacity={0.25 + i * 0.04} />
      ))}

      {/* Accent dots (file icons) */}
      {tree.slice(0, 4).map((n, i) => (
        <mesh key={i} position={[n.x - n.w/2 + 0.022, n.y, 0.030]}>
          <circleGeometry args={[0.016, 8]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

// ─── CODER card — code editor ─────────────────────────────────────────────────
function CoderCard() {
  const lines = [
    { y: 0.22, w: 0.55, c: "#c084fc", indent: 0 },
    { y: 0.13, w: 0.38, c: "#86efac", indent: 0.06 },
    { y: 0.04, w: 0.65, c: "#7dd3fc", indent: 0.10 },
    { y: -0.05, w: 0.45, c: "#86efac", indent: 0.10 },
    { y: -0.14, w: 0.30, c: "#fca5a5", indent: 0.14 },
    { y: -0.23, w: 0.58, c: "#7dd3fc", indent: 0.10 },
    { y: -0.32, w: 0.40, c: "#c084fc", indent: 0.06 },
  ];

  return (
    <group>
      {/* Editor gutter */}
      <mesh position={[-0.50, 0, 0.027]}>
        <planeGeometry args={[0.10, 0.76]} />
        <meshBasicMaterial color="#0f0a1e" transparent opacity={0.8} />
      </mesh>
      {/* Line numbers */}
      {lines.map((_, i) => (
        <UiBar key={i} x={-0.50} y={lines[i].y} w={0.055} h={0.018} color="#4c1d95" opacity={0.8} />
      ))}

      {/* Code lines */}
      {lines.map((l, i) => (
        <group key={i}>
          <UiBar x={-0.44 + l.indent + l.w/2} y={l.y} w={l.w} h={0.022} color={l.c} opacity={0.75} />
          {/* Indent dot */}
          {l.indent > 0 && (
            <UiBar x={-0.38 + l.indent/2} y={l.y} w={l.indent * 0.5} h={0.008} color="#4c1d95" opacity={0.5} />
          )}
        </group>
      ))}

      {/* Active line highlight */}
      <UiRect x={0.02} y={0.04} w={1.10} h={0.038} color="#3b1d6e" opacity={0.5} />

      {/* Cursor */}
      <mesh position={[0.20, 0.04, 0.030]}>
        <planeGeometry args={[0.010, 0.030]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.9} />
      </mesh>

      {/* Minimap on right */}
      <mesh position={[0.52, 0, 0.027]}>
        <planeGeometry args={[0.08, 0.76]} />
        <meshBasicMaterial color="#0f0a1e" transparent opacity={0.6} />
      </mesh>
      {[0.24, 0.16, 0.07, -0.02, -0.11, -0.20, -0.29].map((y, i) => (
        <UiBar key={i} x={0.52} y={y} w={[0.04,0.03,0.055,0.035,0.025,0.048,0.033][i]} h={0.012} color={lines[i].c} opacity={0.4} />
      ))}
    </group>
  );
}

// ─── SECURITY card — audit dashboard ──────────────────────────────────────────
function SecurityCard() {
  const checks = [
    { y: 0.10, label: 0.42, pass: true },
    { y: -0.01, label: 0.38, pass: true },
    { y: -0.12, label: 0.35, pass: false },
    { y: -0.23, label: 0.40, pass: true },
  ];

  return (
    <group>
      {/* Shield shape */}
      <mesh position={[-0.34, 0.24, 0.028]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.010, 6]} />
        <meshPhysicalMaterial color="#7f1d1d" emissive="#f87171" emissiveIntensity={0.5} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Shield inner */}
      <mesh position={[-0.34, 0.24, 0.033]}>
        <cylinderGeometry args={[0.09, 0.09, 0.008, 6]} />
        <meshBasicMaterial color="#f87171" transparent opacity={0.35} />
      </mesh>

      {/* Score ring */}
      <mesh position={[0.28, 0.22, 0.028]}>
        <torusGeometry args={[0.16, 0.022, 6, 32, Math.PI * 1.7]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.28, 0.22, 0.028]}>
        <torusGeometry args={[0.16, 0.010, 6, 32]} />
        <meshBasicMaterial color="#1a1040" transparent opacity={0.6} />
      </mesh>
      {/* Score label */}
      <UiBar x={0.28} y={0.22} w={0.11} h={0.030} color="#34d399" opacity={0.7} />

      {/* Divider */}
      <UiBar x={0} y={0.12} w={1.1} h={0.007} color="#7f1d1d" opacity={0.5} />

      {/* Checklist */}
      {checks.map((c, i) => (
        <group key={i}>
          {/* Status dot */}
          <mesh position={[-0.50, c.y, 0.030]}>
            <circleGeometry args={[0.022, 10]} />
            <meshBasicMaterial color={c.pass ? "#34d399" : "#f87171"} />
          </mesh>
          {/* Label bar */}
          <UiBar x={-0.50 + 0.06 + c.label/2} y={c.y} w={c.label} h={0.024} color={c.pass ? "#14532d" : "#450a0a"} opacity={0.9} />
          <UiBar x={-0.50 + 0.06 + c.label * 0.4} y={c.y} w={c.label * 0.55} h={0.014} color={c.pass ? "#4ade80" : "#f87171"} opacity={0.45} />
        </group>
      ))}

      {/* Bottom severity strip */}
      <UiBar x={-0.28} y={-0.35} w={0.18} h={0.040} color="#7f1d1d" opacity={0.9} />
      <UiBar x={0.04}  y={-0.35} w={0.14} h={0.040} color="#431407" opacity={0.9} />
      <UiBar x={0.26}  y={-0.35} w={0.20} h={0.040} color="#1c1917" opacity={0.9} />
      <UiBar x={-0.28} y={-0.35} w={0.08} h={0.022} color="#f87171" opacity={0.65} />
      <UiBar x={0.04}  y={-0.35} w={0.05} h={0.022} color="#fb923c" opacity={0.65} />
      <UiBar x={0.26}  y={-0.35} w={0.10} h={0.022} color="#86efac" opacity={0.65} />
    </group>
  );
}

// ─── DEPLOY card — pipeline dashboard ─────────────────────────────────────────
function DeployCard() {
  const stages = [
    { x: -0.42, label: "Build", done: true },
    { x: -0.14, label: "Test",  done: true },
    { x: 0.14,  label: "Ship",  done: true },
    { x: 0.42,  label: "Live",  done: false },
  ];

  return (
    <group>
      {/* Pipeline connectors */}
      {stages.slice(0, -1).map((s, i) => (
        <UiBar key={i} x={(s.x + stages[i+1].x)/2} y={0.18} w={0.24} h={0.007} color={s.done ? "#d97706" : "#292524"} opacity={0.75} />
      ))}

      {/* Stage nodes */}
      {stages.map((s, i) => (
        <group key={i}>
          <mesh position={[s.x, 0.18, 0.029]}>
            <circleGeometry args={[0.068, 20]} />
            <meshPhysicalMaterial color={s.done ? "#92400e" : "#1c1917"} emissive={s.done ? "#fbbf24" : "#000"} emissiveIntensity={0.6} metalness={0.8} roughness={0.1} />
          </mesh>
          {s.done && (
            <mesh position={[s.x, 0.18, 0.032]}>
              <circleGeometry args={[0.042, 16]} />
              <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
            </mesh>
          )}
          {!s.done && (
            <mesh position={[s.x, 0.18, 0.029]}>
              <torusGeometry args={[0.052, 0.012, 6, 20, Math.PI * 1.3]} />
              <meshBasicMaterial color="#fbbf24" transparent opacity={0.7} />
            </mesh>
          )}
        </group>
      ))}

      {/* Divider */}
      <UiBar x={0} y={0.04} w={1.1} h={0.007} color="#78350f" opacity={0.5} />

      {/* Log lines */}
      {[
        { y: -0.06, w: 0.72, c: "#a3a3a3" },
        { y: -0.15, w: 0.55, c: "#4ade80" },
        { y: -0.24, w: 0.80, c: "#a3a3a3" },
        { y: -0.33, w: 0.48, c: "#fbbf24" },
      ].map((l, i) => (
        <group key={i}>
          <UiBar x={-0.50 + 0.04} y={l.y} w={0.055} h={0.018} color="#292524" opacity={0.9} />
          <UiBar x={-0.50 + 0.06 + l.w/2} y={l.y} w={l.w} h={0.020} color={l.c} opacity={0.45} />
        </group>
      ))}

      {/* Animated progress bar */}
      <UiRect x={0} y={-0.43} w={1.10} h={0.040} color="#1c1404" opacity={0.95} />
      <UiBar x={-0.27} y={-0.43} w={0.54} h={0.024} color="#fbbf24" opacity={0.7} />
    </group>
  );
}

// ─── Orbiting card wrapper ────────────────────────────────────────────────────
const CARD_META = [
  { start: 0,    speed: 0.26, radius: 3.8, color: "#6366f1", title: "#3730a3", label: "Architect", Content: ArchitectCard },
  { start: 1.26, speed: 0.21, radius: 4.0, color: "#34d399", title: "#065f46", label: "Scaffold",  Content: ScaffoldCard  },
  { start: 2.51, speed: 0.32, radius: 3.7, color: "#a855f7", title: "#4c1d95", label: "Coder",     Content: CoderCard     },
  { start: 3.77, speed: 0.18, radius: 3.9, color: "#f87171", title: "#7f1d1d", label: "Security",  Content: SecurityCard  },
  { start: 5.03, speed: 0.28, radius: 3.75,color: "#fbbf24", title: "#78350f", label: "Deploy",    Content: DeployCard    },
];

function AgentCard({ meta }: { meta: typeof CARD_META[number] }) {
  const groupRef = useRef<THREE.Group>(null!);
  const angle = useRef(meta.start);

  useFrame((state, dt) => {
    angle.current += dt * meta.speed;
    const r = meta.radius;
    groupRef.current.position.x = Math.cos(angle.current) * r;
    groupRef.current.position.z = Math.sin(angle.current) * r;
    groupRef.current.position.y = Math.sin(angle.current * 0.8) * 0.55;
    // Always face outward
    groupRef.current.rotation.y = -angle.current + Math.PI / 2;
  });

  const { Content } = meta;

  return (
    <group ref={groupRef}>
      <Float speed={1.8} rotationIntensity={0.04} floatIntensity={0.18}>
        <group>
          {/* Card backing */}
          <mesh>
            <boxGeometry args={[1.25, 0.92, 0.038]} />
            <meshPhysicalMaterial
              color="#0d0820"
              metalness={0.2}
              roughness={0.5}
              transparent
              opacity={0.94}
            />
          </mesh>

          {/* Glowing border */}
          <mesh>
            <boxGeometry args={[1.27, 0.94, 0.032]} />
            <meshBasicMaterial color={meta.color} transparent opacity={0.18} wireframe />
          </mesh>

          {/* Title bar */}
          <mesh position={[0, 0.39, 0.022]}>
            <boxGeometry args={[1.25, 0.145, 0.01]} />
            <meshPhysicalMaterial color={meta.title} emissive={meta.color} emissiveIntensity={0.4} metalness={0.6} roughness={0.2} />
          </mesh>

          {/* Title bar accent stripe */}
          <mesh position={[-0.46, 0.39, 0.030]}>
            <boxGeometry args={[0.06, 0.145, 0.005]} />
            <meshBasicMaterial color={meta.color} />
          </mesh>

          {/* Traffic lights */}
          {[-0.06, 0, 0.06].map((ox, i) => (
            <mesh key={i} position={[0.50 - ox * 4 - 0.42, 0.39, 0.032]}>
              <circleGeometry args={[0.016, 8]} />
              <meshBasicMaterial color={["#f87171","#fbbf24","#34d399"][i]} transparent opacity={0.9} />
            </mesh>
          ))}

          {/* Agent label bar */}
          <mesh position={[-0.28, 0.39, 0.031]}>
            <planeGeometry args={[0.28, 0.040]} />
            <meshBasicMaterial color={meta.color} transparent opacity={0.55} />
          </mesh>

          {/* Card content */}
          <group position={[0, -0.03, 0]}>
            <Content />
          </group>

          {/* Corner accent */}
          <mesh position={[0.57, 0.41, 0.025]}>
            <planeGeometry args={[0.05, 0.05]} />
            <meshBasicMaterial color={meta.color} transparent opacity={0.3} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

// ─── Connection beam: center → each card ─────────────────────────────────────
function DataStreams() {
  const pointsRef = useRef<THREE.Points>(null!);
  const count = 80;

  const { positions, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = ((i / count) * 5 + Math.floor(i / 16)) * ((Math.PI * 2) / 5);
      const r = Math.random() * 3.5;
      positions[i * 3]     = Math.cos(theta) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 2] = Math.sin(theta) * r;
      speeds[i]  = 0.5 + Math.random() * 1.2;
      phases[i]  = Math.random() * Math.PI * 2;
    }
    return { positions, speeds, phases };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pos = pointsRef.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      const p = (t * speeds[i] + phases[i]) % 1;
      const theta = ((i / count) * 5 + Math.floor(i / 16)) * ((Math.PI * 2) / 5);
      const r = p * 3.8;
      pos.setXYZ(i, Math.cos(theta) * r, Math.sin(t * 0.3 + phases[i]) * 0.3, Math.sin(theta) * r);
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#a855f7" size={0.035} transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

// ─── Orbital ring ─────────────────────────────────────────────────────────────
function OrbitalRing({ radius, opacity = 0.12, tilt = 0 }: { radius: number; opacity?: number; tilt?: number }) {
  const obj = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({ color: "#5b21b6", transparent: true, opacity });
    return new THREE.Line(g, m);
  }, [radius, opacity]);
  return <primitive object={obj} rotation={[tilt, 0, 0]} />;
}

// ─── Particle field ───────────────────────────────────────────────────────────
function ParticleField() {
  const count = 600;
  const pos = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      p[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      p[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      p[i*3+2] = r * Math.cos(phi);
    }
    return p;
  }, []);
  const ref = useRef<THREE.Points>(null!);
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.015; });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#7c3aed" size={0.020} transparent opacity={0.50} sizeAttenuation />
    </points>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────
function Scene({ mouse }: { mouse: React.MutableRefObject<[number,number]> }) {
  return (
    <>
      <CameraRig mouse={mouse} />
      <Environment preset="night" />

      <ambientLight intensity={0.06} />
      <pointLight position={[0, 0, 0]}    color="#a855f7" intensity={12} distance={16} />
      <pointLight position={[8, 5, -5]}   color="#e879f9" intensity={6}  distance={20} />
      <pointLight position={[-8, -4, 6]}  color="#6366f1" intensity={5}  distance={16} />
      <pointLight position={[0, -6, 0]}   color="#7c3aed" intensity={4}  distance={14} />

      <Stars radius={50} depth={40} count={1600} factor={2.4} fade speed={0.2} />
      <ParticleField />
      <DataStreams />

      <ForgeCore />

      {CARD_META.map((m) => <AgentCard key={m.label} meta={m} />)}

      <OrbitalRing radius={3.85} opacity={0.16} />
      <OrbitalRing radius={4.2}  opacity={0.08} tilt={0.25} />
      <OrbitalRing radius={3.5}  opacity={0.06} tilt={-0.18} />
    </>
  );
}

// ─── Export ────────────────────────────────────────────────────────────────────
export function HeroScene({ className }: { className?: string }) {
  const mouse = useRef<[number,number]>([0, 0]);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      mouse.current = [
        (e.clientX / window.innerWidth - 0.5) * 2,
        -(e.clientY / window.innerHeight - 0.5) * 2,
      ];
    };
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);

  return (
    <div className={className} aria-hidden>
      <Canvas
        camera={{ position: [0, 2.5, 9], fov: 46 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <Scene mouse={mouse} />
      </Canvas>
    </div>
  );
}
