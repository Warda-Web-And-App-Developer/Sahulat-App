import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

export default function SahulatScene3D({ activeCategory = 'all' }) {
  const mountRef = useRef(null);
  const { theme } = useTheme();
  const paletteRef = useRef({});
  const categoryPulseRef = useRef(0);

  // Sync palette dynamically without tearing down the WebGL context
  useEffect(() => {
    if (theme === 'dark') {
      // Midnight Luxe (#18233A, #405873, #748BA7)
      paletteRef.current = {
        primary: new THREE.Color('#748BA7'),
        secondary: new THREE.Color('#405873'),
        deep: new THREE.Color('#18233A'),
        rim: new THREE.Color('#a7bdd6'),
      };
    } else {
      // Sea Escape (#00A5C8, #0077A3, #DFF4F7)
      paletteRef.current = {
        primary: new THREE.Color('#00A5C8'),
        secondary: new THREE.Color('#0077A3'),
        deep: new THREE.Color('#DFF4F7'),
        rim: new THREE.Color('#00A5C8'),
      };
    }
  }, [theme]);

  // Trigger subtle kinetic ripple when user switches service category
  useEffect(() => {
    categoryPulseRef.current = 1.0;
  }, [activeCategory]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.4, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Architectural Studio Lighting
    const ambientLight = new THREE.AmbientLight('#ffffff', 1.1);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#00A5C8', 2.4);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#748BA7', 1.6);
    fillLight.position.set(-6, -3, 4);
    scene.add(fillLight);

    // Root sculpture group
    const sculptureGroup = new THREE.Group();
    sculptureGroup.rotation.set(0.24, -0.32, 0.08);
    scene.add(sculptureGroup);

    // 1. Parametric Silk Wave Mesh (Represents effortless "Sahulat" flow)
    const waveGeo = new THREE.PlaneGeometry(7.2, 4.4, 64, 40);
    const waveMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#00A5C8'),
      emissive: new THREE.Color('#0077A3'),
      emissiveIntensity: 0.16,
      roughness: 0.24,
      metalness: 0.12,
      transmission: 0.35,
      thickness: 0.8,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -0.58;
    waveMesh.position.y = -0.35;
    sculptureGroup.add(waveMesh);

    // 2. Concentric Architectural Halo Arcs (Service Ecosystem Orbitals)
    const ringConfigs = [
      { radius: 2.15, tube: 0.032, tiltX: 1.15, tiltY: 0.3, speed: 0.28 },
      { radius: 2.75, tube: 0.022, tiltX: -0.95, tiltY: 0.55, speed: -0.21 },
      { radius: 3.35, tube: 0.016, tiltX: 0.72, tiltY: -0.42, speed: 0.15 },
    ];

    const rings = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 24, 128);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#0077A3'),
        roughness: 0.2,
        metalness: 0.65,
        transparent: true,
        opacity: 0.78,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      sculptureGroup.add(mesh);
      return { mesh, geo, mat, speed: cfg.speed };
    });

    // 3. Three Glassmorphic Service Beacon Capsules along the orbitals
    const nodeGeo = new THREE.CapsuleGeometry(0.14, 0.26, 12, 24);
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#DFF4F7'),
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const beaconNodes = [0, 1, 2].map((idx) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      sculptureGroup.add(node);
      return { node, phase: (idx * Math.PI * 2) / 3 };
    });

    // Pointer parallax state
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.targetY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop using THREE.Timer (r187 standard)
    const timer = new THREE.Timer();
    let frameId;
    const basePositions = Float32Array.from(waveGeo.attributes.position.array);

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      timer.update();
      const elapsed = prefersReducedMotion ? 0 : timer.getElapsed();

      // Smoothly interpolate theme colors
      const pal = paletteRef.current;
      if (pal.primary) {
        waveMat.color.lerp(pal.primary, 0.06);
        waveMat.emissive.lerp(pal.secondary, 0.06);
        keyLight.color.lerp(pal.rim, 0.06);
        nodeMat.color.lerp(pal.deep, 0.06);
        rings.forEach((r, i) => {
          r.mat.color.lerp(i % 2 === 0 ? pal.primary : pal.secondary, 0.06);
        });
      }

      // Decay category pulse
      categoryPulseRef.current *= 0.94;
      const pulseBoost = 1 + categoryPulseRef.current * 0.45;

      // Deform parametric wave vertices smoothly
      const pos = waveGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = basePositions[i * 3];
        const y = basePositions[i * 3 + 1];
        const z =
          Math.sin(x * 0.85 + elapsed * 1.15 * pulseBoost) * 0.34 +
          Math.cos(y * 1.1 + elapsed * 0.9) * 0.24;
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
      waveGeo.computeVertexNormals();

      // Gentle orbital rotation
      rings.forEach((r) => {
        r.mesh.rotation.z += 0.0022 * r.speed * pulseBoost;
      });

      // Orbiting beacon capsules
      beaconNodes.forEach((b, idx) => {
        const angle = elapsed * 0.48 + b.phase;
        const radius = 2.15 + idx * 0.3;
        b.node.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle * 1.5) * 0.55,
          Math.sin(angle) * radius
        );
        b.node.rotation.set(angle, angle * 0.7, 0.4);
      });

      // Smooth pointer parallax
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;
      sculptureGroup.rotation.y = -0.32 + pointer.x * 0.24;
      sculptureGroup.rotation.x = 0.24 - pointer.y * 0.16;

      renderer.render(scene, camera);
    };

    animate();

    // Full GPU cleanup on unmount
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      waveGeo.dispose();
      waveMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      rings.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[380px] md:min-h-[500px] pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}