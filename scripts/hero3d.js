import * as THREE from 'three';

/**
 * Lightweight, responsive Three.js hero scene with floating futuristic gaming objects,
 * cosmic particles, dynamic neon purple/blue lighting, and smooth mouse parallax.
 */
export function initHero3D(canvas, { prefersReducedMotion = false } = {}) {
  if (!canvas || prefersReducedMotion) return null;

  const container = canvas.closest('.hero') || canvas.parentElement;
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0.3, 8.5);

  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  // Dynamic neon lighting
  const ambient = new THREE.AmbientLight(0x8b5cf6, 0.7);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.8);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const purpleLight = new THREE.PointLight(0xa855f7, 8, 22);
  purpleLight.position.set(-4, 2.5, 4);
  scene.add(purpleLight);

  const blueLight = new THREE.PointLight(0x38bdf8, 7, 22);
  blueLight.position.set(4.5, -2, 3.5);
  scene.add(blueLight);

  // Main floating gaming cluster (shifted slightly right on wide screens)
  const cluster = new THREE.Group();
  cluster.position.set(2.4, 0.15, 0);
  scene.add(cluster);

  // Central energy core
  const coreGeo = track(new THREE.IcosahedronGeometry(1.15, 1));
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.65,
      metalness: 0.75,
      roughness: 0.22,
      flatShading: true
    })
  );
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  cluster.add(coreMesh);

  // Outer wireframe cage
  const cageGeo = track(new THREE.IcosahedronGeometry(1.42, 1));
  const cageMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.38
    })
  );
  const cageMesh = new THREE.Mesh(cageGeo, cageMat);
  cluster.add(cageMesh);

  // Orbiting neon rings
  const ring1Geo = track(new THREE.TorusGeometry(2.05, 0.025, 12, 72));
  const ring1Mat = track(
    new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.65
    })
  );
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.set(Math.PI / 3, Math.PI / 6, 0);
  cluster.add(ring1);

  const ring2Geo = track(new THREE.TorusGeometry(2.45, 0.018, 12, 80));
  const ring2Mat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45
    })
  );
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.set(-Math.PI / 4, Math.PI / 5, 0);
  cluster.add(ring2);

  // Subtle floating gaming shards
  const shardGeo = track(new THREE.OctahedronGeometry(0.22, 0));
  const shardMatA = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      metalness: 0.6,
      roughness: 0.25
    })
  );
  const shardMatB = track(
    new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.7,
      metalness: 0.6,
      roughness: 0.25
    })
  );

  const shards = [];
  const shardCoords = [
    [-4.2, 1.8, -1.2],
    [-2.5, -1.9, -0.5],
    [0.2, 2.2, -1.5],
    [3.9, 1.9, -0.8],
    [4.4, -1.7, -1.0],
    [1.1, -2.1, -0.6]
  ];
  shardCoords.forEach((pos, idx) => {
    const mesh = new THREE.Mesh(shardGeo, idx % 2 === 0 ? shardMatA : shardMatB);
    mesh.position.set(pos[0], pos[1], pos[2]);
    const scale = 0.7 + (idx % 3) * 0.28;
    mesh.scale.setScalar(scale);
    scene.add(mesh);
    shards.push({
      mesh,
      baseY: pos[1],
      speed: 0.6 + idx * 0.14,
      phase: idx * 1.1
    });
  });

  // Lightweight cosmic starfield particles
  const particleCount = 220;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cPurple = new THREE.Color(0xa855f7);
  const cBlue = new THREE.Color(0x38bdf8);
  const cWhite = new THREE.Color(0xe2e8f0);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 18;
    positions[i3 + 1] = (Math.random() - 0.5) * 10;
    positions[i3 + 2] = (Math.random() - 0.5) * 10 - 2;

    const paletteColor = i % 3 === 0 ? cPurple : i % 3 === 1 ? cBlue : cWhite;
    colors[i3] = paletteColor.r;
    colors[i3 + 1] = paletteColor.g;
    colors[i3 + 2] = paletteColor.b;
  }

  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const particleMat = track(
    new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    })
  );
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Responsive sizing
  const updateSize = () => {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 520;
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    cluster.position.x = width < 900 ? 0 : 2.35;
    cluster.position.y = width < 900 ? 0.35 : 0.1;
  };
  updateSize();

  const onResize = () => updateSize();
  window.addEventListener('resize', onResize, { passive: true });

  // Mouse parallax
  let targetX = 0;
  let targetY = 0;
  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.4;
    targetY = -((e.clientY - rect.top) / rect.height - 0.5) * 0.9;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // Pause when offscreen
  let active = true;
  let rafId = 0;
  const observer = new IntersectionObserver(
    ([entry]) => {
      active = entry.isIntersecting;
      if (active && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    },
    { threshold: 0.02 }
  );
  observer.observe(container);

  const clock = new THREE.Clock();

  function animate() {
    if (!active) {
      rafId = 0;
      return;
    }
    const elapsed = clock.getElapsedTime();

    // Smooth camera parallax
    camera.position.x += (targetX - camera.position.x) * 0.045;
    camera.position.y += (targetY + 0.25 - camera.position.y) * 0.045;
    camera.lookAt(cluster.position.x * 0.25, 0, 0);

    // Core & rings motion
    coreMesh.rotation.y = elapsed * 0.35;
    coreMesh.rotation.x = Math.sin(elapsed * 0.4) * 0.22;
    cageMesh.rotation.y = -elapsed * 0.22;
    cageMesh.rotation.z = elapsed * 0.15;

    ring1.rotation.z = elapsed * 0.28;
    ring2.rotation.z = -elapsed * 0.2;
    cluster.position.y += (Math.sin(elapsed * 1.1) * 0.16 + (window.innerWidth < 900 ? 0.35 : 0.1) - cluster.position.y) * 0.08;

    // Shards
    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      s.mesh.position.y = s.baseY + Math.sin(elapsed * s.speed + s.phase) * 0.28;
      s.mesh.rotation.x = elapsed * 0.45 + s.phase;
      s.mesh.rotation.y = elapsed * 0.6 + s.phase;
    }

    // Subtle particle drift
    particles.rotation.y = elapsed * 0.025;
    particles.rotation.x = Math.sin(elapsed * 0.08) * 0.04;

    // Dynamic light orbit
    purpleLight.position.x = -4 + Math.sin(elapsed * 0.6) * 1.1;
    blueLight.position.y = -2 + Math.cos(elapsed * 0.5) * 0.9;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  rafId = requestAnimationFrame(animate);

  return {
    dispose() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      for (const item of disposables) {
        item.dispose?.();
      }
      renderer.dispose();
    }
  };
}
