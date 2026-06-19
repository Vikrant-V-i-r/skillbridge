"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial, Float } from "@react-three/drei";
import { useMemo, useRef, useState, Suspense, useEffect } from "react";
import * as THREE from "three";
import { motion, useScroll, useTransform } from "framer-motion";

/* ------------------------------------------------------------------ */
/*  Particle constellation — a 3D sphere of points that the camera     */
/*  orbits around as the user scrolls                                  */
/* ------------------------------------------------------------------ */

function SkillConstellation({ scrollProgress }: { scrollProgress: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const { camera } = useThree();

  // Generate 800 points on a sphere
  const positions = useMemo(() => {
    const count = 800;
    const arr = new Float32Array(count * 3);
    const radius = 4;
    for (let i = 0; i < count; i++) {
      // Fibonacci sphere distribution for even coverage
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      arr[i * 3] = radius * Math.cos(theta) * Math.sin(phi);
      arr[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
      arr[i * 3 + 2] = radius * Math.cos(phi);
    }
    return arr;
  }, []);

  // Rotate the points + move camera based on scroll
  useFrame((state) => {
    if (!pointsRef.current) return;

    // Gentle continuous rotation
    pointsRef.current.rotation.y += 0.0015;
    pointsRef.current.rotation.x += 0.0008;

    // Scroll-driven camera dolly: zoom in as user scrolls
    const targetZ = 12 - scrollProgress * 6; // 12 → 6 as you scroll
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);

    // Scroll-driven camera orbit
    const targetY = scrollProgress * 2 - 1;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
    camera.lookAt(0, 0, 0);
  });

  return (
    <group>
      {/* Main particle constellation */}
      <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#06b6d4"
          size={0.04}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>

      {/* Inner glow sphere — violet core */}
      <mesh scale={1.5}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Orbiting skill "nodes" — 5 colored points that orbit the sphere */}
      {[0, 1, 2, 3, 4].map((i) => (
        <OrbitingNode
          key={i}
          index={i}
          color={i % 2 === 0 ? "#06b6d4" : "#8b5cf6"}
          radius={4.5 + (i % 3) * 0.4}
          speed={0.3 + i * 0.08}
        />
      ))}
    </group>
  );
}

function OrbitingNode({
  index,
  color,
  radius,
  speed,
}: {
  index: number;
  color: string;
  radius: number;
  speed: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const offset = (index / 5) * Math.PI * 2;

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime * speed + offset;
    meshRef.current.position.x = Math.cos(t) * radius;
    meshRef.current.position.y = Math.sin(t * 0.7) * radius * 0.5;
    meshRef.current.position.z = Math.sin(t) * radius;
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </Float>
  );
}

/* ------------------------------------------------------------------ */
/*  Fallback while WebGL loads                                         */
/* ------------------------------------------------------------------ */

function ConstellationFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-32 h-32 rounded-full border-2 border-cyan/20 border-t-cyan animate-spin" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  The section component                                              */
/* ------------------------------------------------------------------ */

const SKILL_KEYWORDS = [
  "brainstorming",
  "tdd",
  "debugging",
  "code-review",
  "architect",
  "security",
  "planning",
  "git-workflow",
  "subagents",
  "verification",
  "caveman-mode",
  "e2e-testing",
  "refactoring",
  "docs-update",
  "ml-pipeline",
  "database",
];

export function SkillConstellationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Smooth the scroll progress for the 3D scene
  const [smoothProgress, setSmoothProgress] = useState(0);
  const targetProgress = useRef(0);

  useScrollTracker(scrollYProgress, targetProgress, setSmoothProgress);

  // Fade in/out the overlay text
  const overlayOpacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.85, 1],
    [0, 1, 1, 0]
  );
  const overlayY = useTransform(scrollYProgress, [0, 1], [100, -100]);

  return (
    <section
      ref={sectionRef}
      className="relative h-[200vh] border-t border-border-soft bg-bg"
    >
      {/* Sticky 3D canvas — stays in view while the section scrolls past */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <Suspense fallback={<ConstellationFallback />}>
          <Canvas
            camera={{ position: [0, 0, 12], fov: 60 }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
          >
            <SkillConstellation scrollProgress={smoothProgress} />
          </Canvas>
        </Suspense>

        {/* Background gradient overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.6) 80%)",
          }}
        />

        {/* Foreground text overlay — fades in/out with scroll */}
        <motion.div
          style={{ opacity: overlayOpacity, y: overlayY }}
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8 }}
            className="text-center px-6 max-w-3xl"
          >
            <div className="font-mono text-xs uppercase tracking-widest text-cyan mb-6">
              / 03 — Live Index
            </div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              <span className="text-gradient">12,847 skills.</span>
              <br />
              <span className="text-ink-muted italic font-light">
                One orbiting constellation.
              </span>
            </h2>
            <p className="text-lg text-ink-soft max-w-xl mx-auto">
              Every dot is a skill. Every orbit, a category. We crawl GitHub
              continuously so you don&apos;t have to. The shape shifts as new
              skills are added — this is the live index, rendered.
            </p>
          </motion.div>
        </motion.div>

        {/* Bottom marquee — skill names scrolling horizontally */}
        <div className="absolute bottom-0 left-0 right-0 h-12 border-t border-border-soft bg-bg/80 backdrop-blur-sm overflow-hidden">
          <div className="flex items-center h-full animate-marquee whitespace-nowrap">
            {[...SKILL_KEYWORDS, ...SKILL_KEYWORDS].map((keyword, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 px-6 font-mono text-xs text-ink-muted"
              >
                <span className="w-1 h-1 rounded-full bg-cyan" />
                {keyword}
              </span>
            ))}
          </div>
        </div>

        {/* Scroll progress bar on the right edge */}
        <motion.div
          className="absolute top-0 right-0 bottom-0 w-px bg-border"
        >
          <motion.div
            style={{ height: useTransform(scrollYProgress, [0, 1], ["0%", "100%"]) }}
            className="absolute top-0 left-0 right-0 bg-gradient-brand"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Helper: smooth scroll progress tracker                            */
/*  Uses rAF inside useEffect to avoid SSR prerender issues           */
/* ------------------------------------------------------------------ */

function useScrollTracker(
  scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"],
  targetRef: { current: number },
  setSmooth: (v: number) => void
) {
  useEffect(() => {
    let rafId = 0;
    let current = 0;
    let target = 0;
    let mounted = true;

    const update = () => {
      if (!mounted) return;
      const latest = scrollYProgress.get();
      targetRef.current = latest;
      target = latest;
      // Exponential smoothing
      current += (target - current) * 0.1;
      if (Math.abs(target - current) < 0.001) current = target;
      setSmooth(current);
      rafId = requestAnimationFrame(update);
    };
    rafId = requestAnimationFrame(update);

    return () => {
      mounted = false;
      cancelAnimationFrame(rafId);
    };
  }, [scrollYProgress, targetRef, setSmooth]);
}
