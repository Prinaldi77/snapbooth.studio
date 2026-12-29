import * as THREE from 'three';

/**
 * Snap Booth — Native Three.js Infinite 3D Perspective Tunnel + Hold-to-Boost
 * Inspired by Luxe Hero Template editorial tunnel choreography.
 */
export function initHero3D({ canvas, textures = [], boostButton = null, heroEl = null, isPausedFn = () => false }) {
  const noop = {
    setScrollProgress() {},
    setActive() {},
    dispose() {},
  };
  if (!canvas || !textures.length) return noop;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    return noop;
  }

  renderer.setClearColor(0x000000, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.044);

  const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.1, 90);
  camera.position.set(0, 0, 6);

  // Subtle architectural depth rings receding into the tunnel
  const RING_COUNT = 14;
  const TUNNEL_LENGTH = 56;
  const Z_MIN = -46;
  const Z_MAX = 10;
  const rings = [];
  const ringGeo = new THREE.BufferGeometry();
  const ringPts = [];
  const segs = 64;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * 6.9, Math.sin(a) * 4.4, 0));
  }
  ringGeo.setFromPoints(ringPts);
  const ringMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.065,
  });

  for (let i = 0; i < RING_COUNT; i++) {
    const loop = new THREE.LineLoop(ringGeo, ringMat);
    loop.position.z = Z_MIN + (i / RING_COUNT) * TUNNEL_LENGTH;
    scene.add(loop);
    rings.push(loop);
  }

  // Load real Snap Booth strip textures
  const loader = new THREE.TextureLoader();
  const loadedTextures = textures.map(url => {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  });

  // 28 floating strip planes arranged around a cylindrical corridor
  const CARD_COUNT = 28;
  const cardGeo = new THREE.PlaneGeometry(1.52, 3.36);
  const borderGeo = new THREE.EdgesGeometry(cardGeo);
  const borderMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
  });

  const cards = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < CARD_COUNT; i++) {
    const tex = loadedTextures[i % loadedTextures.length];
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94,
    });
    const mesh = new THREE.Mesh(cardGeo, mat);
    const edges = new THREE.LineSegments(borderGeo, borderMat);
    mesh.add(edges);

    const t = i / CARD_COUNT;
    const angle = i * goldenAngle + 0.35;
    // Keep center sightline open so editorial headline breathes cleanly
    const rx = 4.1 + ((i % 4) * 0.72);
    const ry = 2.65 + (((i + 1) % 3) * 0.65);
    const baseZ = Z_MIN + t * TUNNEL_LENGTH;

    const baseX = Math.cos(angle) * rx;
    const baseY = Math.sin(angle) * ry;
    mesh.position.set(baseX, baseY, baseZ);
    // Gently face inward toward the viewer corridor
    mesh.lookAt(baseX * 0.18, baseY * 0.18, baseZ + 11);
    mesh.rotation.z += Math.sin(i * 1.7) * 0.08;

    scene.add(mesh);
    cards.push({
      mesh,
      baseX,
      baseY,
      baseZ,
      baseRotZ: mesh.rotation.z,
      phase: i * 0.63,
      angle,
    });
  }

  let width = 1;
  let height = 1;
  function resize() {
    const parent = canvas.parentElement || heroEl || document.body;
    const rect = parent.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width || window.innerWidth));
    height = Math.max(1, Math.round(rect.height || window.innerHeight));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Interactive state
  let active = true;
  let scrollProgress = 0;
  let boosting = false;
  let boost = 0;
  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let elapsed = 0;
  let lastTime = performance.now();
  let rafId = 0;

  // Pointer parallax
  const onPointerMove = e => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    targetX = nx * 1.15;
    targetY = -ny * 0.72;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // Hold-to-Boost bindings
  function setBoost(on) {
    boosting = Boolean(on);
    if (boostButton) {
      boostButton.classList.toggle('is-boosting', boosting);
      boostButton.setAttribute('aria-pressed', String(boosting));
    }
  }
  const onDown = e => {
    if (e.button !== undefined && e.button !== 0) return;
    setBoost(true);
  };
  const onUp = () => setBoost(false);
  const onKeyDown = e => {
    if (e.code === 'Space' && document.activeElement === boostButton) {
      e.preventDefault();
      setBoost(true);
    }
  };
  const onKeyUp = e => {
    if (e.code === 'Space' && boosting) setBoost(false);
  };

  if (boostButton) {
    boostButton.addEventListener('pointerdown', onDown);
    boostButton.addEventListener('pointerup', onUp);
    boostButton.addEventListener('pointerleave', onUp);
    boostButton.addEventListener('pointercancel', onUp);
    boostButton.addEventListener('keydown', onKeyDown);
    boostButton.addEventListener('keyup', onKeyUp);
  }
  window.addEventListener('pointerup', onUp);

  function renderFrame(dt) {
    const paused = isPausedFn();
    const targetBoost = boosting ? 1 : 0;
    boost += (targetBoost - boost) * Math.min(1, dt * 4.5);

    const speed = paused ? 0 : (3.4 + boost * 16.6);
    elapsed += dt * (paused ? 0 : 1 + boost * 1.4);

    // Advance cards along Z axis toward camera and loop seamlessly
    const scrollPush = scrollProgress * 9.5;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (!paused) {
        c.baseZ += speed * dt;
        if (c.baseZ > Z_MAX) c.baseZ -= TUNNEL_LENGTH;
        else if (c.baseZ < Z_MIN) c.baseZ += TUNNEL_LENGTH;
      }
      const zDisplay = c.baseZ + scrollPush * 0.25;
      const wrappedZ = zDisplay > Z_MAX ? zDisplay - TUNNEL_LENGTH : zDisplay;
      const drift = Math.sin(elapsed * 0.65 + c.phase) * 0.14;
      c.mesh.position.x = c.baseX + drift * Math.cos(c.angle);
      c.mesh.position.y = c.baseY + drift * Math.sin(c.angle);
      c.mesh.position.z = wrappedZ;
      c.mesh.rotation.z = c.baseRotZ + Math.sin(elapsed * 0.35 + c.phase) * 0.03;

      // Soft fade near camera clip so strips never pop abruptly
      const nearFade = Math.min(1, Math.max(0, (Z_MAX - 1.2 - wrappedZ) / 4.2));
      const farFade = Math.min(1, Math.max(0, (wrappedZ - Z_MIN) / 10));
      c.mesh.material.opacity = 0.94 * nearFade * farFade;
    }

    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      if (!paused) {
        r.position.z += speed * 0.9 * dt;
        if (r.position.z > Z_MAX) r.position.z -= TUNNEL_LENGTH;
      }
    }

    // Subtle pointer parallax + FOV warp during boost
    curX += (targetX - curX) * Math.min(1, dt * 3.8);
    curY += (targetY - curY) * Math.min(1, dt * 3.8);
    camera.position.x = curX;
    camera.position.y = curY - scrollProgress * 0.45;
    camera.position.z = 6 - boost * 1.15;
    camera.rotation.z = (-curX * 0.025) + Math.sin(elapsed * 0.5) * boost * 0.015;
    camera.fov = 56 + boost * 14;
    camera.updateProjectionMatrix();
    camera.lookAt(curX * 0.15, curY * 0.15, -18);

    // Update ruler CSS variable for visual boost needle
    if (boostButton) {
      boostButton.style.setProperty('--boost', boost.toFixed(3));
    }

    renderer.render(scene, camera);
  }

  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (!active) {
      lastTime = now;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    renderFrame(dt);
  }

  // Paint first frame immediately so hero looks rich on initial load
  renderFrame(0.016);
  rafId = requestAnimationFrame(loop);

  return {
    setScrollProgress(p) {
      scrollProgress = Math.max(0, Math.min(1, Number(p) || 0));
    },
    setActive(on) {
      active = Boolean(on);
      if (active) {
        lastTime = performance.now();
        resize();
      } else {
        setBoost(false);
      }
    },
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onUp);
      if (boostButton) {
        boostButton.removeEventListener('pointerdown', onDown);
        boostButton.removeEventListener('pointerup', onUp);
        boostButton.removeEventListener('pointerleave', onUp);
        boostButton.removeEventListener('pointercancel', onUp);
        boostButton.removeEventListener('keydown', onKeyDown);
        boostButton.removeEventListener('keyup', onKeyUp);
      }
      cardGeo.dispose();
      borderGeo.dispose();
      borderMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      loadedTextures.forEach(t => t.dispose());
      cards.forEach(c => c.mesh.material.dispose());
      renderer.dispose();
    },
  };
}
