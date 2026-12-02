import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/*
 * Scroll-driven 3D artisanal coffee cup scene.
 * Features a speckled terracotta & dripping cobalt-turquoise reactive-glaze cup,
 * hammered rose-copper rim and organic twig handle, rustic stoneware saucer,
 * rosetta-swan latte art, curling steam ribbons, orbiting coffee beans & gold dust.
 */
const PRESETS = {
  hero: { x: 2.05, y: -0.25, z: 0.1, rx: 0.44, ry: -0.25, s: 1.2 },
  story: { x: -2.1, y: -0.2, z: 0.15, rx: 0.28, ry: Math.PI * 0.78, s: 1.12 },
  marquee: { x: 0, y: 0.05, z: -1.35, rx: 0.62, ry: Math.PI * 1.35, s: 0.92 },
  pillars: { x: 2.65, y: 0.2, z: -2.4, rx: 0.32, ry: Math.PI * 1.95, s: 0.84 },
  menu: { x: -2.95, y: 0.65, z: -3.2, rx: 0.5, ry: Math.PI * 2.55, s: 0.76 },
  deals: { x: 2.75, y: -0.45, z: -2.5, rx: 0.28, ry: Math.PI * 3.1, s: 0.8 },
  visit: { x: 0, y: -0.7, z: 0.35, rx: 0.72, ry: Math.PI * 3.9, s: 1.08 }
};
const KEYS = ['x', 'y', 'z', 'rx', 'ry', 's'];

const lerp = (a, b, t) => a + (b - a) * t;

function pseudoRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates synchronized color, roughness, and bump textures for the
 * speckled terracotta base + dripping cobalt/turquoise reactive glaze top.
 * In Three.js LatheGeometry, canvas y=0 maps to the top (v=1) and y=h to bottom (v=0).
 */
function createArtisanCupTextures() {
  const w = 1024;
  const h = 512;
  const rand = pseudoRand(4219);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rctx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d');

  // 1. Base speckled terracotta stoneware clay across full canvas
  const clayGrad = ctx.createLinearGradient(0, 0, 0, h);
  clayGrad.addColorStop(0, '#BA8058');
  clayGrad.addColorStop(0.55, '#AF724B');
  clayGrad.addColorStop(0.85, '#965A38');
  clayGrad.addColorStop(1, '#754126');
  ctx.fillStyle = clayGrad;
  ctx.fillRect(0, 0, w, h);

  // Matte clay roughness (bright = rough ~0.82)
  rctx.fillStyle = 'rgb(212, 212, 212)';
  rctx.fillRect(0, 0, w, h);

  // Neutral clay bump
  bctx.fillStyle = 'rgb(128, 128, 128)';
  bctx.fillRect(0, 0, w, h);

  // Soft clay tonal mottling
  for (let i = 0; i < 420; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const rad = 12 + rand() * 44;
    const dark = rand() > 0.45;
    ctx.fillStyle = dark
      ? `rgba(82, 42, 20, ${0.05 + rand() * 0.08})`
      : `rgba(225, 175, 130, ${0.04 + rand() * 0.08})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine mineral stoneware speckles + bump grain
  for (let i = 0; i < 9500; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const sz = 0.7 + rand() * 2.3;
    const roll = rand();
    if (roll < 0.55) {
      ctx.fillStyle = `rgba(48, 22, 10, ${0.22 + rand() * 0.45})`;
      bctx.fillStyle = `rgba(75, 75, 75, ${0.3 + rand() * 0.4})`;
    } else if (roll < 0.85) {
      ctx.fillStyle = `rgba(230, 185, 145, ${0.18 + rand() * 0.35})`;
      bctx.fillStyle = `rgba(185, 185, 185, ${0.25 + rand() * 0.35})`;
    } else {
      ctx.fillStyle = `rgba(145, 82, 44, ${0.25 + rand() * 0.35})`;
      bctx.fillStyle = `rgba(110, 110, 110, 0.3)`;
    }
    ctx.fillRect(x, y, sz, sz);
    bctx.fillRect(x, y, sz, sz);
  }

  // 2. Organic dripping reactive glaze profile along the top ~46% of the cup
  const dripLine = (x) => {
    const t = (x / w) * Math.PI * 2;
    return (
      h * 0.42 +
      Math.sin(t * 3 + 0.4) * 28 +
      Math.sin(t * 7 - 1.1) * 18 +
      Math.cos(t * 13 + 2.0) * 11 +
      Math.sin(t * 21) * 5
    );
  };

  // Clip path for the dripping reactive blue/teal glaze
  const traceGlazePath = (targetCtx, yOffset = 0) => {
    targetCtx.beginPath();
    targetCtx.moveTo(0, 0);
    targetCtx.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 4) {
      targetCtx.lineTo(x, dripLine(x) + yOffset);
    }
    targetCtx.closePath();
  };

  // Warm oxidized turquoise/tan reaction edge just below the glaze drip
  ctx.save();
  traceGlazePath(ctx, 10);
  ctx.fillStyle = 'rgba(72, 118, 114, 0.45)';
  ctx.fill();
  ctx.restore();

  // Main glossy reactive blue-indigo-turquoise glaze
  ctx.save();
  traceGlazePath(ctx, 0);
  ctx.clip();

  const glazeGrad = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  glazeGrad.addColorStop(0, '#0D213F');
  glazeGrad.addColorStop(0.28, '#143766');
  glazeGrad.addColorStop(0.62, '#1A6282');
  glazeGrad.addColorStop(0.86, '#39979E');
  glazeGrad.addColorStop(1, '#79C2B6');
  ctx.fillStyle = glazeGrad;
  ctx.fillRect(0, 0, w, h * 0.65);

  // Swirling cobalt, indigo, cyan & seafoam kiln bursts (tile-seamless across x)
  const glazeColors = [
    [12, 34, 78],
    [22, 68, 128],
    [28, 124, 152],
    [76, 178, 176],
    [168, 222, 212],
    [10, 22, 46]
  ];
  for (let i = 0; i < 650; i += 1) {
    const x = rand() * w;
    const y = rand() * (h * 0.55);
    const rx = 8 + rand() * 34;
    const ry = 14 + rand() * 52;
    const col = glazeColors[Math.floor(rand() * glazeColors.length)];
    const alpha = 0.08 + rand() * 0.26;
    const drawBlob = (cx) => {
      const g = ctx.createRadialGradient(cx, y, 1, cx, y, ry);
      g.addColorStop(0, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${alpha})`);
      g.addColorStop(1, `rgba(${col[0]}, ${col[1]}, ${col[2]}, 0)`);
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(cx, y);
      ctx.scale(rx / ry, 1);
      ctx.beginPath();
      ctx.arc(0, 0, ry, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawBlob(x);
    if (x < 70) drawBlob(x + w);
    if (x > w - 70) drawBlob(x - w);
  }

  // Vertical kiln glaze streaks & frothy turquoise highlights near drip edge
  for (let i = 0; i < 240; i += 1) {
    const x = rand() * w;
    const baseY = dripLine(x);
    const y0 = baseY - 25 - rand() * 140;
    ctx.strokeStyle =
      rand() > 0.4
        ? `rgba(115, 212, 205, ${0.12 + rand() * 0.25})`
        : `rgba(15, 36, 76, ${0.18 + rand() * 0.28})`;
    ctx.lineWidth = 1.2 + rand() * 4;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (rand() - 0.5) * 6, baseY + 4);
    ctx.stroke();
  }
  ctx.restore();

  // Roughness map: glossy glazed top (dark ~0.16), matte clay bottom
  rctx.save();
  traceGlazePath(rctx, 0);
  rctx.fillStyle = 'rgb(36, 36, 36)';
  rctx.fill();
  rctx.restore();

  // Bump map: slightly raised thick glaze drip lip
  bctx.save();
  traceGlazePath(bctx, 0);
  bctx.fillStyle = 'rgb(168, 168, 168)';
  bctx.fill();
  bctx.strokeStyle = 'rgb(215, 215, 215)';
  bctx.lineWidth = 6;
  bctx.stroke();
  bctx.restore();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates speckled warm stoneware terracotta textures for the saucer.
 */
function createStonewareSaucerTextures() {
  const size = 512;
  const rand = pseudoRand(7731);

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  const g = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size / 2);
  g.addColorStop(0, '#9B623D');
  g.addColorStop(0.32, '#BD855E');
  g.addColorStop(0.84, '#B57B54');
  g.addColorStop(1, '#8D5533');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = 'rgb(128,128,128)';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const sz = 0.8 + rand() * 2.2;
    const dark = rand() > 0.38;
    ctx.fillStyle = dark
      ? `rgba(56, 26, 12, ${0.18 + rand() * 0.4})`
      : `rgba(238, 198, 158, ${0.16 + rand() * 0.34})`;
    bctx.fillStyle = dark ? 'rgba(80,80,80,0.4)' : 'rgba(182,182,182,0.35)';
    ctx.fillRect(x, y, sz, sz);
    bctx.fillRect(x, y, sz, sz);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

/**
 * Generates hammered metal dimple bump map for the rose-copper rim & twig handle.
 */
function createHammeredCopperBump() {
  const size = 256;
  const rand = pseudoRand(1903);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgb(135,135,135)';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 14;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(65,65,65,0.55)');
    gr.addColorStop(0.75, 'rgba(175,175,175,0.35)');
    gr.addColorStop(1, 'rgba(135,135,135,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

/**
 * Photorealistic layered Rosetta / Swan Latte Art with rich golden crema rings.
 */
function createRosettaLatteTexture() {
  const size = 512;
  const rand = pseudoRand(9001);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Rich espresso-caramel crema base
  const g = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  g.addColorStop(0, '#C78A47');
  g.addColorStop(0.46, '#A3632C');
  g.addColorStop(0.76, '#7C431C');
  g.addColorStop(0.92, '#5A2C11');
  g.addColorStop(1, '#3A1B0A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Concentric golden crema rings
  for (let r = 195; r >= 60; r -= 16) {
    ctx.strokeStyle = `rgba(246, 224, 185, ${0.09 + ((200 - r) / 200) * 0.14})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2 + 8, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Micro-foam crema speckles
  for (let i = 0; i < 1200; i += 1) {
    const a = rand() * Math.PI * 2;
    const r = rand() * size * 0.46;
    ctx.fillStyle = `rgba(240, 198, 140, ${rand() * 0.13})`;
    ctx.beginPath();
    ctx.arc(size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r, 0.8 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Layered Rosetta Fern / Swan Wing leaves
  ctx.save();
  ctx.translate(size / 2, size / 2 + 12);
  ctx.shadowColor = 'rgba(255, 245, 228, 0.72)';
  ctx.shadowBlur = 10;

  const drawLeafPair = (yPos, span, thick, curveDown) => {
    [-1, 1].forEach((dir) => {
      ctx.fillStyle = '#F7EBD6';
      ctx.beginPath();
      ctx.moveTo(0, yPos);
      ctx.bezierCurveTo(
        dir * span * 0.42,
        yPos - thick,
        dir * span * 0.88,
        yPos - thick * 0.35 + curveDown,
        dir * span,
        yPos + curveDown + thick * 0.25
      );
      ctx.bezierCurveTo(
        dir * span * 0.7,
        yPos + curveDown + thick * 0.85,
        dir * span * 0.25,
        yPos + thick * 0.55,
        0,
        yPos + thick * 0.4
      );
      ctx.closePath();
      ctx.fill();
    });
  };

  // Bottom to top layered rosetta petals
  drawLeafPair(112, 138, 22, -26);
  drawLeafPair(74, 154, 21, -22);
  drawLeafPair(36, 146, 20, -18);
  drawLeafPair(-2, 126, 18, -14);
  drawLeafPair(-36, 98, 16, -10);
  drawLeafPair(-66, 68, 13, -6);

  // Central cream stem
  ctx.strokeStyle = '#F9F0DF';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 145);
  ctx.quadraticCurveTo(6, 20, -4, -92);
  ctx.stroke();

  // Delicate swan neck + top heart crown
  ctx.strokeStyle = '#FFF6E8';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-4, -55);
  ctx.bezierCurveTo(-48, -86, -42, -138, -8, -132);
  ctx.stroke();

  ctx.fillStyle = '#FFF6E8';
  ctx.beginPath();
  ctx.moveTo(-8, -110);
  ctx.bezierCurveTo(-34, -128, -24, -156, -8, -140);
  ctx.bezierCurveTo(8, -156, 18, -128, -8, -110);
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createDustTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 240, 190, 1)');
  g.addColorStop(0.35, 'rgba(232, 196, 90, 0.55)');
  g.addColorStop(1, 'rgba(232, 196, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeanGeometry() {
  const geo = new THREE.SphereGeometry(1, 64, 32);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    v.x *= 0.72;
    v.y *= 0.48;
    if (v.y > 0) {
      const center = Math.sin(v.z * 3.0) * 0.06;
      const d = v.x - center;
      const groove = Math.exp(-(d * d) / 0.011) * 0.24;
      v.y -= groove * (v.y / 0.48);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  geo.scale(0.16, 0.16, 0.16);
  return geo;
}

/**
 * Builds the sculptural organic branch / twig copper handle matching the reference cup.
 */
function createOrganicTwigHandle(material, track) {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 1.54, 0.0),
    new THREE.Vector3(1.24, 1.62, 0.04),
    new THREE.Vector3(1.48, 1.38, -0.03),
    new THREE.Vector3(1.52, 0.96, 0.04),
    new THREE.Vector3(1.32, 0.62, -0.02),
    new THREE.Vector3(0.84, 0.46, 0.0)
  ]);

  const tubeGeo = track(new THREE.TubeGeometry(curve, 72, 0.095, 20, false));
  const pos = tubeGeo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    // Organic gnarled bark/hammered copper ridges
    const ripple =
      Math.sin(v.y * 19.0 + v.x * 11.0) * 0.016 +
      Math.cos(v.z * 26.0 - v.y * 14.0) * 0.012;
    v.x += ripple;
    v.z += ripple * 0.85;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  tubeGeo.computeVertexNormals();
  group.add(new THREE.Mesh(tubeGeo, material));

  // Sculpted organic branch thorn/knot buds like the reference copper handle
  const makeBud = (x, y, z, rz, rx, rBottom, rTop, len) => {
    const g = track(new THREE.CylinderGeometry(rTop, rBottom, len, 14));
    const m = new THREE.Mesh(g, material);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    group.add(m);
  };
  makeBud(1.26, 1.69, 0.03, -0.35, 0.12, 0.055, 0.014, 0.16);
  makeBud(1.54, 1.24, -0.02, -1.15, -0.1, 0.05, 0.015, 0.14);
  makeBud(1.36, 0.72, 0.02, -2.1, 0.15, 0.048, 0.014, 0.13);

  return group;
}

function createSteamMaterial(seed) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: seed },
      uOpacity: { value: 0.56 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uSeed;
      void main() {
        vUv = uv;
        vec3 p = position;
        float t = uTime + uSeed;
        // Graceful curling S-wave ribbon
        p.x += sin(uv.y * 5.8 - t * 1.15) * 0.22 * smoothstep(0.0, 0.85, uv.y)
             + sin(uv.y * 10.0 + t * 0.75) * 0.06 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uSeed;
      uniform float uOpacity;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
        return v;
      }
      void main() {
        vec2 uv = vUv;
        float n = fbm(vec2(uv.x * 2.6 + uSeed, uv.y * 2.2 - (uTime + uSeed) * 0.36));
        // Silky twin-strand wispy steam ribbons
        float strand = smoothstep(0.36, 0.84, n);
        float centerGlow = exp(-pow((uv.x - 0.5) * 3.1, 2.0));
        float edge = smoothstep(0.0, 0.32, uv.x) * smoothstep(1.0, 0.68, uv.x);
        float fade = smoothstep(0.0, 0.14, uv.y) * smoothstep(1.0, 0.32, uv.y);
        float alpha = (strand * 0.75 + centerGlow * 0.25) * edge * fade * uOpacity;
        gl_FragColor = vec4(vec3(1.0, 0.96, 0.91), alpha);
      }
    `
  });
}

export default function CoffeeScene() {
  const canvasRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      console.warn('WebGL unavailable, showing static fallback.', err);
      setFailed(true);
      return undefined;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 768;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.45, 9.1);
    camera.lookAt(0, 0, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.68;

    // Studio lighting: warm golden key, teal-emerald backlight rim, warm copper fill
    const key = new THREE.DirectionalLight('#FFE5BE', 2.6);
    key.position.set(4.5, 6.5, 5.5);
    const rim = new THREE.DirectionalLight('#6AE6D8', 1.7);
    rim.position.set(-5.5, 3.0, -4.0);
    const copperFill = new THREE.PointLight('#F09B5A', 22, 15, 2);
    copperFill.position.set(3.2, -0.8, 4.2);
    scene.add(key, rim, copperFill, new THREE.HemisphereLight('#FFF0D6', '#0A2218', 0.45));

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // ---------- Materials ----------
    const cupTextures = createArtisanCupTextures();
    track(cupTextures.map);
    track(cupTextures.roughnessMap);
    track(cupTextures.bumpMap);

    const artisanOuterMat = track(
      new THREE.MeshPhysicalMaterial({
        map: cupTextures.map,
        roughnessMap: cupTextures.roughnessMap,
        bumpMap: cupTextures.bumpMap,
        bumpScale: 0.035,
        roughness: 0.92,
        metalness: 0.04,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18
      })
    );

    const artisanInnerMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#2B1F1A',
        roughness: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide
      })
    );

    const saucerTextures = createStonewareSaucerTextures();
    track(saucerTextures.map);
    track(saucerTextures.bumpMap);

    const saucerMat = track(
      new THREE.MeshStandardMaterial({
        map: saucerTextures.map,
        bumpMap: saucerTextures.bumpMap,
        bumpScale: 0.028,
        roughness: 0.86,
        metalness: 0.03,
        side: THREE.DoubleSide
      })
    );

    const copperBump = track(createHammeredCopperBump());
    const copperMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#CE8159',
        metalness: 0.92,
        roughness: 0.24,
        bumpMap: copperBump,
        bumpScale: 0.032,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2
      })
    );

    const latteTex = track(createRosettaLatteTexture());
    const coffeeMat = track(
      new THREE.MeshPhysicalMaterial({
        map: latteTex,
        roughness: 0.28,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16
      })
    );

    // ---------- Cup + Saucer Assembly ----------
    const cupRoot = new THREE.Group();
    scene.add(cupRoot);
    const cupInner = new THREE.Group();
    cupInner.position.y = -0.92;
    cupRoot.add(cupInner);

    // Wide shallow speckled stoneware saucer
    const saucerProfile = [
      [0, 0], [0.95, 0], [1.38, 0.04], [1.68, 0.11], [1.82, 0.17], [1.85, 0.21],
      [1.79, 0.22], [1.58, 0.15], [1.14, 0.10], [0.76, 0.09], [0.72, 0.11], [0, 0.11]
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const saucerGeo = track(new THREE.LatheGeometry(saucerProfile, 96));
    // Planar top-down UVs so radial speckled stoneware texture maps naturally across the saucer
    const sp = saucerGeo.attributes.position;
    const suv = saucerGeo.attributes.uv;
    for (let i = 0; i < sp.count; i += 1) {
      const sx = sp.getX(i);
      const sz = sp.getZ(i);
      suv.setXY(i, sx / 3.8 + 0.5, sz / 3.8 + 0.5);
    }
    suv.needsUpdate = true;
    const saucer = new THREE.Mesh(saucerGeo, saucerMat);
    cupInner.add(saucer);

    const cup = new THREE.Group();
    cup.position.y = 0.11;
    cupInner.add(cup);

    // Outer ceramic wall (cleanly UV-mapped from bottom v=0 to top v=1 for reactive blue glaze + terracotta clay)
    const outerProfile = [
      [0, 0],
      [0.54, 0],
      [0.64, 0.04],
      [0.72, 0.14],
      [0.82, 0.36],
      [0.91, 0.72],
      [0.98, 1.15],
      [1.03, 1.54],
      [1.06, 1.76]
    ].map(([x, y]) => new THREE.Vector2(x, y));
    cup.add(new THREE.Mesh(track(new THREE.LatheGeometry(outerProfile, 128)), artisanOuterMat));

    // Inner glazed cup bowl
    const innerProfile = [
      [0, 0.16],
      [0.45, 0.18],
      [0.68, 0.44],
      [0.86, 1.05],
      [0.96, 1.62],
      [0.99, 1.76]
    ].map(([x, y]) => new THREE.Vector2(x, y));
    cup.add(new THREE.Mesh(track(new THREE.LatheGeometry(innerProfile, 96)), artisanInnerMat));

    // Thick hammered rose-copper rim collar
    const rimBand = new THREE.Mesh(track(new THREE.TorusGeometry(1.025, 0.052, 24, 128)), copperMat);
    rimBand.rotation.x = Math.PI / 2;
    rimBand.position.y = 1.775;
    cup.add(rimBand);

    // Sculptural organic copper twig handle
    const handle = createOrganicTwigHandle(copperMat, track);
    cup.add(handle);

    // Rosetta-swan latte art surface
    const coffee = new THREE.Mesh(track(new THREE.CircleGeometry(0.965, 96)), coffeeMat);
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 1.62;
    cup.add(coffee);

    const steamAnchor = new THREE.Object3D();
    steamAnchor.position.set(0, 1.66, 0);
    cup.add(steamAnchor);

    // ---------- Curling Steam Ribbons ----------
    const steamGroup = new THREE.Group();
    scene.add(steamGroup);
    const steamGeo = track(new THREE.PlaneGeometry(1.05, 2.75, 1, 44));
    steamGeo.translate(0, 1.375, 0);
    const steamMats = [];
    [-0.14, 0.16, 0].forEach((x, i) => {
      const m = track(createSteamMaterial(i * 3.1));
      steamMats.push(m);
      const mesh = new THREE.Mesh(steamGeo, m);
      mesh.position.x = x;
      if (i === 2) mesh.scale.set(0.85, 1.18, 1);
      steamGroup.add(mesh);
    });

    // ---------- Orbiting Coffee Beans (Halo around cup + ambient drift) ----------
    const haloCount = isSmall ? 12 : 20;
    const ambientCount = isSmall ? 8 : 14;
    const beanCount = haloCount + ambientCount;
    const beanGeo = track(createBeanGeometry());
    const beanMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#4E2B16',
        roughness: 0.38,
        clearcoat: 0.65,
        clearcoatRoughness: 0.32
      })
    );
    const beans = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
    beans.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(beans);

    const rand = THREE.MathUtils.randFloat;
    const haloBeans = Array.from({ length: haloCount }, (_, i) => {
      const angle = (i / haloCount) * Math.PI * 2;
      return {
        angle,
        radius: rand(1.95, 2.75),
        yOffset: rand(-0.65, 1.35),
        zOffset: rand(-0.85, 0.75),
        speed: rand(0.08, 0.18) * (i % 2 === 0 ? 1 : -0.7),
        phase: rand(0, Math.PI * 2),
        scale: rand(0.9, 1.45),
        rot: new THREE.Euler(rand(0, 6.28), rand(0, 6.28), rand(0, 6.28)),
        spin: new THREE.Vector3(rand(-0.55, 0.55), rand(-0.55, 0.55), rand(-0.55, 0.55))
      };
    });

    const ambientBeans = Array.from({ length: ambientCount }, () => {
      const z = rand(-8.5, 0.5);
      const spread = 6.2 + -z * 0.75;
      let x = rand(-spread, spread);
      if (z > -2 && Math.abs(x) < 2.8) x = Math.sign(x || 1) * rand(2.8, 5.5);
      return {
        x,
        y: rand(-6.5, 6.5),
        z,
        depth: (z + 8.5) / 9.0,
        phase: Math.random() * Math.PI * 2,
        scale: rand(0.75, 1.35),
        rot: new THREE.Euler(rand(0, 6.28), rand(0, 6.28), rand(0, 6.28)),
        spin: new THREE.Vector3(rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-0.5, 0.5))
      };
    });

    // ---------- Golden Sparkle Halo Dust ----------
    const dustCount = isSmall ? 180 : 380;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      if (i < dustCount * 0.55) {
        // Swirl trail around the cup
        const a = rand(0, Math.PI * 2);
        const r = rand(1.6, 3.1);
        dustPositions[i * 3] = Math.cos(a) * r;
        dustPositions[i * 3 + 1] = Math.sin(a) * 1.15 + rand(-0.6, 0.9);
        dustPositions[i * 3 + 2] = Math.sin(a * 1.5) * 1.4;
      } else {
        dustPositions[i * 3] = rand(-10, 10);
        dustPositions[i * 3 + 1] = rand(-14, 8);
        dustPositions[i * 3 + 2] = rand(-9, 2.5);
      }
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = track(createDustTexture());
    const dustMat = track(
      new THREE.PointsMaterial({
        size: 0.068,
        map: dustTex,
        color: '#F2C96B',
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      })
    );
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ---------- Scroll Choreography ----------
    let sections = [];
    const refreshSections = () => {
      sections = Array.from(document.querySelectorAll('[data-cup]'));
    };
    refreshSections();

    const applyResponsive = (o) => {
      if (window.innerWidth < 992) {
        o.x *= 0.12;
        o.y = o.y * 0.4 - 1.45;
        o.z = Math.min(o.z, 0) - 0.6;
        o.s *= 0.62;
      } else {
        o.x *= THREE.MathUtils.clamp(camera.aspect / 1.78, 0.72, 1.15);
      }
      return o;
    };

    const computeTarget = () => {
      if (!sections.length) return applyResponsive({ ...PRESETS.hero });
      const vc = window.innerHeight * 0.5;
      const centers = sections.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height * 0.5;
      });
      const n = sections.length;
      let ia = 0;
      let ib = 0;
      let f = 0;
      if (vc >= centers[n - 1]) {
        ia = n - 1;
        ib = n - 1;
      } else if (vc > centers[0]) {
        for (let i = 0; i < n - 1; i += 1) {
          if (vc >= centers[i] && vc < centers[i + 1]) {
            ia = i;
            ib = i + 1;
            f = (vc - centers[i]) / (centers[i + 1] - centers[i]);
            break;
          }
        }
      }
      f = f * f * (3 - 2 * f);
      const A = PRESETS[sections[ia].dataset.cup] || PRESETS.hero;
      const B = PRESETS[sections[ib].dataset.cup] || PRESETS.hero;
      const out = {};
      KEYS.forEach((k) => {
        out[k] = lerp(A[k], B[k], f);
      });
      return applyResponsive(out);
    };

    const current = computeTarget();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      refreshSections();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    // ---------- Render Loop ----------
    const clock = new THREE.Clock();
    const dummy = new THREE.Object3D();
    const worldPos = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    let frameCount = 0;
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const t = reduceMotion ? 0 : clock.elapsedTime;
      frameCount += 1;
      if (frameCount % 90 === 0) refreshSections();

      const target = computeTarget();
      const k = 1 - Math.exp(-dt * 3.5);
      KEYS.forEach((keyName) => {
        current[keyName] += (target[keyName] - current[keyName]) * k;
      });
      mouse.x += (mouse.tx - mouse.x) * k;
      mouse.y += (mouse.ty - mouse.y) * k;

      const cupY = current.y + Math.sin(t * 1.2) * 0.055;
      cupRoot.position.set(current.x, cupY, current.z);
      cupRoot.rotation.set(
        current.rx + mouse.y * 0.12,
        current.ry + t * 0.16 + mouse.x * 0.35,
        Math.sin(t * 0.8) * 0.025
      );
      cupRoot.scale.setScalar(current.s);

      // Steam stays upright above the rosetta latte art
      steamAnchor.getWorldPosition(worldPos);
      steamGroup.position.copy(worldPos);
      steamGroup.scale.setScalar(current.s);
      lookTarget.set(camera.position.x, worldPos.y, camera.position.z);
      steamGroup.lookAt(lookTarget);
      const steamTime = reduceMotion ? clock.elapsedTime * 0.3 : clock.elapsedTime;
      steamMats.forEach((m) => {
        m.uniforms.uTime.value = steamTime;
      });

      // Halo beans orbit gracefully around the artisanal cup
      for (let i = 0; i < haloCount; i += 1) {
        const b = haloBeans[i];
        const a = b.angle + t * b.speed;
        const rx = Math.cos(a) * b.radius * current.s;
        const ry = b.yOffset * current.s + Math.sin(t * 0.9 + b.phase) * 0.14;
        const rz = (Math.sin(a) * 0.85 + b.zOffset) * current.s;
        dummy.position.set(current.x + rx, cupY + ry, current.z + rz);
        dummy.rotation.set(b.rot.x + t * b.spin.x, b.rot.y + t * b.spin.y, b.rot.z + t * b.spin.z);
        dummy.scale.setScalar(b.scale * Math.min(current.s, 1.1));
        dummy.updateMatrix();
        beans.setMatrixAt(i, dummy.matrix);
      }

      // Ambient drifting coffee beans
      const scrollY = window.scrollY;
      const range = 13;
      for (let i = 0; i < ambientCount; i += 1) {
        const b = ambientBeans[i];
        let y = b.y + scrollY * 0.0015 * (0.35 + b.depth) + Math.sin(t * 0.6 + b.phase) * 0.12;
        y = ((((y + range / 2) % range) + range) % range) - range / 2;
        dummy.position.set(b.x + Math.sin(t * 0.3 + b.phase) * 0.1, y, b.z);
        dummy.rotation.set(b.rot.x + t * b.spin.x, b.rot.y + t * b.spin.y, b.rot.z + t * b.spin.z);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        beans.setMatrixAt(haloCount + i, dummy.matrix);
      }
      beans.instanceMatrix.needsUpdate = true;

      dust.position.set(current.x * 0.55, cupY * 0.4 + scrollY * 0.0005, current.z * 0.4);
      dust.rotation.y = t * 0.025;

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose && d.dispose());
      beans.dispose();
      envTex.dispose();
      if (typeof envScene.dispose === 'function') envScene.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  if (failed) {
    return (
      <div className="coffee-fallback" aria-hidden="true">
        <img src="/logo.png" alt="" />
      </div>
    );
  }

  return <canvas ref={canvasRef} className="coffee-canvas" aria-hidden="true" />;
}
