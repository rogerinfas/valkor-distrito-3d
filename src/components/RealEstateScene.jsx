import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AVAILABILITY_STATUSES,
  RESIDENTIAL_TYPE_MAP,
  TOWERS,
} from '../data/towers';

const LIGHTING_PRESETS = {
  day: {
    label: 'Día Soleado',
    skyTop: 0x6698cc,
    skyMid: 0xb2d0eb,
    skyHorizon: 0xedf1f5,
    fog: 0xe2eaf2,
    fogDensity: 0.0009,
    ambientColor: 0xf7faff,
    ambientIntensity: 0.98,
    hemiSky: 0xe2f0ff,
    hemiGround: 0x9c9689,
    hemiIntensity: 1.2,
    sunColor: 0xfff8eb,
    sunIntensity: 3.0,
    sunPos: [120, 155, 115],
    rimColor: 0xa6c8eb,
    rimIntensity: 0.78,
    rimPos: [-110, 95, -95],
    windowEmissive: 0.0,
    glassColor: 0x96bedd,
    glassMetalness: 0.22,
    glassRoughness: 0.09,
    waterColor: 0x2b7fa1,
    grassTint: 0xffffff,
    pavementTint: 0xffffff,
    asphaltTint: 0xffffff,
    contextColor: 0xd0d4da,
    treeBright: 0x567f48,
    treeDark: 0x3e6134,
    ghostColor: 0xe3e0d9,
    exposure: 1.04,
    envIntensity: 1.05,
    plazaGlow: 0,
  },
  dusk: {
    label: 'Atardecer',
    skyTop: 0x243454,
    skyMid: 0x6e627a,
    skyHorizon: 0xe3a87d,
    fog: 0x504959,
    fogDensity: 0.0011,
    ambientColor: 0xd6c2b8,
    ambientIntensity: 0.88,
    hemiSky: 0x9fa9c4,
    hemiGround: 0x453e3d,
    hemiIntensity: 1.12,
    sunColor: 0xffc387,
    sunIntensity: 2.95,
    sunPos: [155, 48, 95],
    rimColor: 0x82a7d9,
    rimIntensity: 1.05,
    rimPos: [-110, 80, -90],
    windowEmissive: 0.36,
    glassColor: 0x3b5878,
    glassMetalness: 0.35,
    glassRoughness: 0.1,
    waterColor: 0x234c66,
    grassTint: 0x94918a,
    pavementTint: 0xa69e97,
    asphaltTint: 0x828085,
    contextColor: 0x484b59,
    treeBright: 0x3a5238,
    treeDark: 0x283b27,
    ghostColor: 0x4a4d5c,
    exposure: 1.1,
    envIntensity: 0.9,
    plazaGlow: 28,
  },
  night: {
    label: 'Noche',
    skyTop: 0x08101f,
    skyMid: 0x132038,
    skyHorizon: 0x243652,
    fog: 0x142033,
    fogDensity: 0.00125,
    ambientColor: 0x9cb4d6,
    ambientIntensity: 0.92,
    hemiSky: 0x5d7fb0,
    hemiGround: 0x222936,
    hemiIntensity: 1.15,
    sunColor: 0xcde0fa,
    sunIntensity: 2.15,
    sunPos: [-95, 150, 95],
    rimColor: 0xdbe6f5,
    rimIntensity: 0.95,
    rimPos: [115, 80, -105],
    windowEmissive: 0.62,
    glassColor: 0x1d334d,
    glassMetalness: 0.38,
    glassRoughness: 0.1,
    waterColor: 0x112b42,
    grassTint: 0x536658,
    pavementTint: 0x6f7785,
    asphaltTint: 0x5a616e,
    contextColor: 0x212a3b,
    treeBright: 0x263f2e,
    treeDark: 0x1a2d21,
    ghostColor: 0x283244,
    exposure: 1.14,
    envIntensity: 0.88,
    plazaGlow: 32,
  },
};

function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(950, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(LIGHTING_PRESETS.day.skyTop) },
      midColor: { value: new THREE.Color(LIGHTING_PRESETS.day.skyMid) },
      horizonColor: { value: new THREE.Color(LIGHTING_PRESETS.day.skyHorizon) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
        col = mix(col, topColor, smoothstep(0.22, 0.85, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return { mesh: new THREE.Mesh(skyGeo, skyMat), mat: skyMat };
}

function createFacadeTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = '#e5e3de';
  ctx.fillRect(0, 0, size, size);

  const panelW = 64;
  const panelH = 32;
  let seed = 109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y += panelH) {
    for (let x = 0; x < size; x += panelW) {
      const shade = 224 + Math.floor(rand() * 18);
      ctx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade - 4})`;
      ctx.fillRect(x + 1, y + 1, panelW - 2, panelH - 2);
    }
  }
  ctx.strokeStyle = 'rgba(72, 68, 62, 0.22)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y <= size; y += panelH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = 0; x <= size; x += panelW) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 6);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function createGrassTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5c7c48';
  ctx.fillRect(0, 0, size, size);

  let seed = 777;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Smooth organic lawn mottling (no mowing stripes to avoid horizon moiré!)
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const g = 104 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgba(${Math.floor(g * 0.74)}, ${g}, ${Math.floor(g * 0.58)}, 0.28)`;
    ctx.fillRect(x, y, 4, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTravertinePavingTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d7d0c4';
  ctx.fillRect(0, 0, size, size);

  let seed = 321;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const tile = 64;
  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      const v = 208 + Math.floor(rand() * 18);
      ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v - 13})`;
      ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
    }
  }
  ctx.strokeStyle = 'rgba(115, 108, 96, 0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= size; i += tile) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 20);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3c4047';
  ctx.fillRect(0, 0, size, size);

  let seed = 91;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 3000; i++) {
    const v = 50 + Math.floor(rand() * 26);
    ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDayGlassTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Crisp architectural blue-silver sky reflection gradient
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0.0, '#b8d7ee');
  grad.addColorStop(0.35, '#85b3d6');
  grad.addColorStop(0.65, '#a8cce6');
  grad.addColorStop(1.0, '#6a98bd');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle diagonal sky cloud sheen
  const sheen = ctx.createLinearGradient(0, 0, size * 0.7, size);
  sheen.addColorStop(0.0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(1.0, 'rgba(255,255,255,0.02)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Clean subtle architectural aluminum mullions
  ctx.strokeStyle = 'rgba(34, 54, 74, 0.32)';
  ctx.lineWidth = 3;
  for (let y = 0; y <= size; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = 0; x <= size; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWindowEmissiveTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Deep cool glass base (unlit rooms stay dark architectural blue-black, NOT orange)
  ctx.fillStyle = '#070e18';
  ctx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 10;
  const cellW = size / cols;
  const cellH = size / rows;

  let seed = 73;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = rand();
      // Only ~38% of apartments lit at night with clean soft alabaster-white & cool daylight interior light
      if (p > 0.62) {
        const isWarmWhite = rand() > 0.35;
        const alpha = 0.42 + rand() * 0.45;
        ctx.fillStyle = isWarmWhite
          ? `rgba(255, 246, 226, ${alpha.toFixed(2)})`
          : `rgba(210, 232, 255, ${(alpha * 0.85).toFixed(2)})`;
        ctx.fillRect(c * cellW + 5, r * cellH + 5, cellW - 10, cellH - 10);
      } else if (p > 0.44) {
        // Soft dim ambient interior glow
        ctx.fillStyle = 'rgba(130, 165, 205, 0.22)';
        ctx.fillRect(c * cellW + 5, r * cellH + 5, cellW - 10, cellH - 10);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addRealisticTree(parent, x, z, scale, mats) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 2.5 * scale, 7),
    mats.trunkMat
  );
  trunk.position.set(x, 1.25 * scale, z);
  trunk.castShadow = true;
  parent.add(trunk);

  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1 * scale, 1), mats.treeDarkMat);
  c1.position.set(x, 3.6 * scale, z);
  c1.scale.set(1.1, 0.95, 1.1);
  c1.castShadow = true;
  c1.receiveShadow = true;
  parent.add(c1);

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55 * scale, 1), mats.treeBrightMat);
  c2.position.set(x + 0.7 * scale, 4.4 * scale, z - 0.4 * scale);
  c2.castShadow = true;
  parent.add(c2);

  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 1), mats.treeBrightMat);
  c3.position.set(x - 0.75 * scale, 3.9 * scale, z + 0.55 * scale);
  c3.castShadow = true;
  parent.add(c3);
}

function createCommercialMasterplanSite(scene) {
  const siteGroup = new THREE.Group();
  siteGroup.name = 'commercial-site';

  const grassTex = createGrassTexture();
  const pavingTex = createTravertinePavingTexture();
  const asphaltTex = createAsphaltTexture();

  // Outer urban landscaped park terrain (NO white CAD grid!)
  const outerGroundMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.02,
  });
  const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.35;
  outerGround.receiveShadow = true;
  siteGroup.add(outerGround);

  // Masterplan Plaza & Urban Infrastructure
  const plazaGroup = new THREE.Group();
  plazaGroup.name = 'masterplan-plaza';

  // Perimeter Urban Avenues (realistic dark asphalt ring road)
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.05,
  });
  const roadRing = new THREE.Mesh(new THREE.BoxGeometry(176, 0.14, 232), asphaltMat);
  roadRing.position.set(0, -0.26, -6);
  roadRing.receiveShadow = true;
  plazaGroup.add(roadRing);

  // Dashed lane markings on perimeter roads
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xe8e4dc, transparent: true, opacity: 0.7 });
  for (let z = -108; z <= 96; z += 14) {
    for (const x of [-76, 76]) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 6), stripeMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, -0.18, z);
      plazaGroup.add(dash);
    }
  }
  for (let x = -72; x <= 72; x += 14) {
    for (const z of [-110, 98]) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.45), stripeMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, -0.18, z);
      plazaGroup.add(dash);
    }
  }

  // Main Travertine Architectural Podium / Esplanade
  const pavingMat = new THREE.MeshStandardMaterial({
    map: pavingTex,
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.05,
  });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(128, 0.34, 186), pavingMat);
  plinth.position.set(0, -0.17, -6);
  plinth.receiveShadow = true;
  plazaGroup.add(plinth);

  // Recessed landscaped park grass islands flanking the central water boulevard
  const innerLawnMat = new THREE.MeshStandardMaterial({
    map: grassTex,
    color: 0xffffff,
    roughness: 0.92,
  });
  const lawnSpecs = [
    [-16, 10, 8, 124],
    [16, 10, 8, 124],
    [-55, -6, 14, 174],
    [55, -6, 14, 174],
    [0, -88, 114, 16],
  ];
  for (const [x, z, w, d] of lawnSpecs) {
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), innerLawnMat);
    lawn.position.set(x, 0.01, z);
    lawn.receiveShadow = true;
    plazaGroup.add(lawn);
  }

  // Central Shimmering Resort Pool & Reflecting Water Mirror
  const waterMat = new THREE.MeshStandardMaterial({
    color: LIGHTING_PRESETS.day.waterColor,
    roughness: 0.07,
    metalness: 0.55,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 126), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0.05, 10);
  water.receiveShadow = true;
  plazaGroup.add(water);

  // Warm timber promenade decks bridging the reflecting pool
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x8a6443,
    roughness: 0.78,
    metalness: 0.04,
  });
  for (const z of [-24, 10, 44]) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.14, 5.2), woodMat);
    bridge.position.set(0, 0.09, z);
    bridge.receiveShadow = true;
    bridge.castShadow = true;
    plazaGroup.add(bridge);
  }

  // Stone coping edge around reflecting pool
  const copingMat = new THREE.MeshStandardMaterial({
    color: 0xe2dcd0,
    roughness: 0.6,
    metalness: 0.08,
  });
  for (const xOff of [-6.75, 6.75]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 127.4), copingMat);
    curb.position.set(xOff, 0.09, 10);
    curb.receiveShadow = true;
    plazaGroup.add(curb);
  }

  // Lush Architectural Trees along central parkways & perimeter avenues
  const treeBrightMat = new THREE.MeshStandardMaterial({
    color: LIGHTING_PRESETS.day.treeBright,
    roughness: 0.88,
  });
  const treeDarkMat = new THREE.MeshStandardMaterial({
    color: LIGHTING_PRESETS.day.treeDark,
    roughness: 0.9,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x544234,
    roughness: 0.92,
  });
  const treeMats = { treeBrightMat, treeDarkMat, trunkMat };

  let tSeed = 17;
  const tRand = () => {
    tSeed = (tSeed * 16807) % 2147483647;
    return (tSeed - 1) / 2147483646;
  };

  for (let z = -44; z <= 64; z += 14) {
    for (const x of [-15.8, 15.8]) {
      addRealisticTree(plazaGroup, x + (tRand() - 0.5) * 1.4, z, 0.85 + tRand() * 0.35, treeMats);
    }
  }
  for (let z = -76; z <= 74; z += 18) {
    for (const x of [-55, 55]) {
      addRealisticTree(plazaGroup, x + (tRand() - 0.5) * 3, z, 1.0 + tRand() * 0.4, treeMats);
    }
  }
  for (let x = -48; x <= 48; x += 16) {
    addRealisticTree(plazaGroup, x, -88 + (tRand() - 0.5) * 2, 1.1 + tRand() * 0.3, treeMats);
  }

  // Distant subtle urban context buildings ONLY in far background (never blocking camera!)
  const contextMat = new THREE.MeshStandardMaterial({
    color: LIGHTING_PRESETS.day.contextColor,
    roughness: 0.85,
    metalness: 0.05,
    transparent: true,
    opacity: 0.55,
  });
  const contextSpecs = [
    [-145, 16, -125, 32, 32, 26],
    [-155, 12, -55, 28, 24, 38],
    [-148, 20, 15, 32, 40, 28],
    [148, 15, -120, 28, 30, 28],
    [156, 22, -45, 30, 44, 26],
    [-70, 14, -170, 40, 28, 24],
    [5, 20, -178, 36, 40, 26],
    [76, 15, -168, 30, 30, 24],
  ];
  for (const [x, y, z, w, h, d] of contextSpecs) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), contextMat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    plazaGroup.add(mesh);
  }

  siteGroup.add(plazaGroup);

  // Solo exhibition turntable plinth (for 360° tower mode)
  const soloPlinth = new THREE.Group();
  soloPlinth.name = 'solo-plinth';
  soloPlinth.visible = false;

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 0.7, 64), pavingMat);
  disc.position.y = -0.35;
  disc.receiveShadow = true;
  soloPlinth.add(disc);

  const goldRing = new THREE.Mesh(
    new THREE.RingGeometry(23.5, 24.15, 64),
    new THREE.MeshBasicMaterial({
      color: 0xb59150,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  goldRing.rotation.x = -Math.PI / 2;
  goldRing.position.y = 0.03;
  soloPlinth.add(goldRing);

  siteGroup.add(soloPlinth);
  scene.add(siteGroup);

  return {
    siteGroup,
    plazaGroup,
    soloPlinth,
    textures: [grassTex, pavingTex, asphaltTex],
    materials: {
      outerGroundMat,
      innerLawnMat,
      pavingMat,
      asphaltMat,
      waterMat,
      contextMat,
      treeBrightMat,
      treeDarkMat,
    },
  };
}

export default function RealEstateScene({
  selectedTowerId,
  onSelectTower,
  selectedFloor,
  hoveredFloor,
  onSelectFloor,
  onHoverFloor,
  layoutMode,
  lightingPreset,
  colorMode,
  activeTypeFilter,
  cameraCommand,
  autoRotate,
}) {
  const containerRef = useRef(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState(null);

  const stateRef = useRef({
    selectedTowerId,
    selectedFloor,
    hoveredFloor,
    layoutMode,
    lightingPreset,
    colorMode,
    activeTypeFilter,
    autoRotate,
    onSelectTower,
    onSelectFloor,
    onHoverFloor,
  });
  stateRef.current = {
    selectedTowerId,
    selectedFloor,
    hoveredFloor,
    layoutMode,
    lightingPreset,
    colorMode,
    activeTypeFilter,
    autoRotate,
    onSelectTower,
    onSelectFloor,
    onHoverFloor,
  };

  const sceneApiRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initialPreset = LIGHTING_PRESETS[stateRef.current.lightingPreset] || LIGHTING_PRESETS.day;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(initialPreset.fog, initialPreset.fogDensity);

    const sky = createSkyDome();
    scene.add(sky.mesh);

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.5,
      2000
    );
    camera.position.set(116, 76, 138);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialPreset.exposure;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = initialPreset.envIntensity;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 24;
    controls.maxDistance = 420;
    controls.target.set(0, 26, -8);
    controls.autoRotateSpeed = 0.42;

    const ambient = new THREE.AmbientLight(
      initialPreset.ambientColor,
      initialPreset.ambientIntensity
    );
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(
      initialPreset.hemiSky,
      initialPreset.hemiGround,
      initialPreset.hemiIntensity
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(initialPreset.sunColor, initialPreset.sunIntensity);
    sun.position.set(...initialPreset.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 560;
    sun.shadow.camera.left = -200;
    sun.shadow.camera.right = 200;
    sun.shadow.camera.top = 200;
    sun.shadow.camera.bottom = -200;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(initialPreset.rimColor, initialPreset.rimIntensity);
    rim.position.set(...initialPreset.rimPos);
    scene.add(rim);

    const plazaGlow = new THREE.PointLight(0xe6bc7a, initialPreset.plazaGlow, 170, 1.5);
    plazaGlow.position.set(0, 16, 10);
    scene.add(plazaGlow);

    const site = createCommercialMasterplanSite(scene);

    // Selection halo ring
    const selectionHaloMat = new THREE.MeshBasicMaterial({
      color: 0xa5803f,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });
    const selectionHalo = new THREE.Mesh(
      new THREE.RingGeometry(15.2, 16.4, 56),
      selectionHaloMat
    );
    selectionHalo.rotation.x = -Math.PI / 2;
    selectionHalo.position.y = 0.22;
    selectionHalo.visible = false;
    scene.add(selectionHalo);

    // 3D Floor-by-Floor highlight bands (selected + hovered)
    const createFloorBand = (fillHex, fillOpacity, edgeHex) => {
      const bandGroup = new THREE.Group();
      const boxGeo = new THREE.BoxGeometry(13.25, 1.0, 23.75);
      const fillMat = new THREE.MeshBasicMaterial({
        color: fillHex,
        transparent: true,
        opacity: fillOpacity,
        depthWrite: false,
      });
      const fillMesh = new THREE.Mesh(boxGeo, fillMat);
      bandGroup.add(fillMesh);

      const edges = new THREE.EdgesGeometry(boxGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: edgeHex,
        transparent: true,
        opacity: 0.95,
      });
      const lineSeg = new THREE.LineSegments(edges, edgeMat);
      bandGroup.add(lineSeg);
      bandGroup.visible = false;
      scene.add(bandGroup);
      return bandGroup;
    };

    const selectedFloorBand = createFloorBand(0xc8a25b, 0.34, 0xf2d18c);
    const hoverFloorBand = createFloorBand(0x4b937a, 0.22, 0x7be0bd);

    const positionFloorBand = (band, entry, floorNum) => {
      if (!entry || !floorNum || !entry.group.visible) {
        band.visible = false;
        return;
      }
      const meta = entry.meta;
      const fh = meta.height / meta.floors;
      const yCenter = (floorNum - 0.5) * fh;
      band.visible = true;
      band.position.set(entry.group.position.x, yCenter, entry.group.position.z);
      band.rotation.y = entry.group.rotation.y;
      band.scale.set(1, fh * 0.94, 1);
    };

    const facadeTex = createFacadeTextures();
    const dayGlassTex = createDayGlassTexture();
    const windowEmissiveTex = createWindowEmissiveTexture();

    const loader = new GLTFLoader();
    const towersRoot = new THREE.Group();
    towersRoot.name = 'residential-towers';
    scene.add(towersRoot);

    const towerEntries = new Map();
    const pickableMeshes = [];
    let loadedCount = 0;

    const camAnim = {
      active: false,
      targetPos: new THREE.Vector3(),
      targetLook: new THREE.Vector3(),
    };

    const flyTo = (pos, look) => {
      camAnim.targetPos.set(pos[0], pos[1], pos[2]);
      camAnim.targetLook.set(look[0], look[1], look[2]);
      camAnim.active = true;
    };

    const onControlStart = () => {
      camAnim.active = false;
    };
    controls.addEventListener('start', onControlStart);

    const applyLayout = (mode, activeId) => {
      site.plazaGroup.visible = mode === 'masterplan';
      site.soloPlinth.visible = mode === 'solo';

      towerEntries.forEach((entry, id) => {
        const meta = entry.meta;
        if (mode === 'masterplan') {
          entry.group.visible = true;
          entry.targetPos.set(...meta.masterplanPos);
          entry.targetRotY = meta.masterplanRotY;
        } else if (mode === 'array') {
          entry.group.visible = true;
          entry.targetPos.set(...meta.arrayPos);
          entry.targetRotY = 0;
        } else if (mode === 'solo') {
          const targetId = activeId || 'tower-10';
          entry.group.visible = id === targetId;
          entry.targetPos.set(0, 0, 0);
          entry.targetRotY = 0;
        }
      });
    };

    const tempColorA = new THREE.Color();
    const tempColorB = new THREE.Color();

    const applyVisualStyling = (hoveredId) => {
      const {
        lightingPreset: lp,
        colorMode: cm,
        activeTypeFilter: typeFilter,
        selectedTowerId: selId,
      } = stateRef.current;

      const p = LIGHTING_PRESETS[lp] || LIGHTING_PRESETS.day;
      let haloSet = false;

      towerEntries.forEach((entry, id) => {
        const meta = entry.meta;
        const typeObj = RESIDENTIAL_TYPE_MAP[meta.typeId];
        const statusObj = AVAILABILITY_STATUSES[meta.statusId];

        const isSelected = id === selId;
        const isHovered = id === hoveredId;
        const matchesFilter = !typeFilter || typeFilter === 'all' || meta.typeId === typeFilter;

        // Realistic stone/concrete base color per tower tier
        const realisticHex =
          lp === 'day'
            ? typeObj?.realFacadeDay || 0xd8d2c6
            : lp === 'dusk'
              ? 0xa49c94
              : typeObj?.realFacadeNight || 0x707784;

        tempColorA.setHex(realisticHex);

        if (cm === 'type' && typeObj) {
          tempColorB.setHex(typeObj.tint3D);
          tempColorA.lerp(tempColorB, lp === 'day' ? 0.52 : 0.62);
        } else if (cm === 'status' && statusObj) {
          tempColorB.setHex(statusObj.tint3D);
          tempColorA.lerp(tempColorB, lp === 'day' ? 0.56 : 0.64);
        }

        // Ghost non-matching towers when filtering by typology
        if (!matchesFilter && !isSelected) {
          entry.facadeMat.color.setHex(p.ghostColor);
          entry.facadeMat.transparent = true;
          entry.facadeMat.opacity = 0.24;
          entry.glassMat.color.setHex(p.ghostColor);
          entry.glassMat.transparent = true;
          entry.glassMat.opacity = 0.2;
          entry.glassMat.emissiveIntensity = 0;
          entry.facadeMat.emissive.setHex(0x000000);
          entry.facadeMat.emissiveIntensity = 0;
          entry.podiumMat.opacity = 0.25;
          return;
        }

        entry.facadeMat.transparent = false;
        entry.facadeMat.opacity = 1.0;
        entry.glassMat.transparent = false;
        entry.glassMat.opacity = 1.0;
        entry.podiumMat.opacity = 1.0;

        entry.facadeMat.color.copy(tempColorA);
        entry.glassMat.color.setHex(
          lp === 'day' && typeObj ? typeObj.realGlassDay : p.glassColor
        );
        entry.glassMat.metalness = p.glassMetalness ?? 0.25;
        entry.glassMat.roughness = p.glassRoughness ?? 0.1;

        // Podium accent: realistic dark architectural granite in 'architectural' mode, color-coded in zoning/status modes
        const accentHex =
          cm === 'status' && statusObj
            ? statusObj.tint3D
            : cm === 'type' && typeObj
              ? typeObj.tint3D
              : lp === 'day'
                ? 0x454a52
                : 0x2a313d;
        entry.podiumMat.color.setHex(accentHex);

        const highlightHex =
          cm === 'status' && statusObj
            ? statusObj.tint3D
            : typeObj
              ? typeObj.tint3D
              : 0xb59150;

        if (isSelected) {
          entry.facadeMat.emissive.setHex(highlightHex);
          entry.facadeMat.emissiveIntensity = lp === 'day' ? 0.06 : 0.09;
          entry.glassMat.emissiveIntensity =
            lp === 'day' ? 0.0 : Math.min(0.85, p.windowEmissive * 1.25);
          if (entry.group.visible) {
            selectionHalo.visible = true;
            selectionHaloMat.color.setHex(highlightHex);
            selectionHalo.position.set(entry.group.position.x, 0.22, entry.group.position.z);
            haloSet = true;
          }
        } else if (isHovered) {
          entry.facadeMat.emissive.setHex(highlightHex);
          entry.facadeMat.emissiveIntensity = 0.04;
          entry.glassMat.emissiveIntensity =
            lp === 'day' ? 0.0 : Math.min(0.78, p.windowEmissive * 1.12);
        } else {
          entry.facadeMat.emissive.setHex(0x000000);
          entry.facadeMat.emissiveIntensity = 0;
          entry.glassMat.emissiveIntensity = p.windowEmissive;
        }
      });

      if (!haloSet) {
        selectionHalo.visible = false;
      }
    };

    const applyLighting = (presetKey, hoveredId = null) => {
      const p = LIGHTING_PRESETS[presetKey] || LIGHTING_PRESETS.day;
      sky.mat.uniforms.topColor.value.setHex(p.skyTop);
      sky.mat.uniforms.midColor.value.setHex(p.skyMid);
      sky.mat.uniforms.horizonColor.value.setHex(p.skyHorizon);

      scene.fog.color.setHex(p.fog);
      scene.fog.density = p.fogDensity;
      ambient.color.setHex(p.ambientColor);
      ambient.intensity = p.ambientIntensity;
      hemi.color.setHex(p.hemiSky);
      hemi.groundColor.setHex(p.hemiGround);
      hemi.intensity = p.hemiIntensity;
      sun.color.setHex(p.sunColor);
      sun.intensity = p.sunIntensity;
      sun.position.set(...p.sunPos);
      rim.color.setHex(p.rimColor);
      rim.intensity = p.rimIntensity;
      rim.position.set(...p.rimPos);
      renderer.toneMappingExposure = p.exposure;
      scene.environmentIntensity = p.envIntensity;
      plazaGlow.intensity = p.plazaGlow;

      site.materials.outerGroundMat.color.setHex(p.grassTint);
      site.materials.innerLawnMat.color.setHex(p.grassTint);
      site.materials.pavingMat.color.setHex(p.pavementTint);
      site.materials.asphaltMat.color.setHex(p.asphaltTint);
      site.materials.waterMat.color.setHex(p.waterColor);
      site.materials.contextMat.color.setHex(p.contextColor);
      site.materials.treeBrightMat.color.setHex(p.treeBright);
      site.materials.treeDarkMat.color.setHex(p.treeDark);

      applyVisualStyling(hoveredId);
    };

    const focusOnTower = (towerId, mode) => {
      const entry = towerEntries.get(towerId);
      if (!entry) return;
      const meta = entry.meta;
      const pos =
        mode === 'solo'
          ? [0, 0, 0]
          : mode === 'array'
            ? meta.arrayPos
            : meta.masterplanPos;
      const dist = Math.max(58, meta.height * 1.5 + 36);
      const camX = pos[0] + dist * 0.72;
      const camY = Math.max(26, meta.height * 0.55 + 14);
      const camZ = pos[2] + dist * 0.78;
      flyTo([camX, camY, camZ], [pos[0], meta.height * 0.46, pos[2]]);
    };

    const focusOnFloor = (towerId, floorNum, mode) => {
      const entry = towerEntries.get(towerId);
      if (!entry || !floorNum) return;
      const meta = entry.meta;
      const pos =
        mode === 'solo'
          ? [0, 0, 0]
          : mode === 'array'
            ? meta.arrayPos
            : meta.masterplanPos;
      const fh = meta.height / meta.floors;
      const yCenter = (floorNum - 0.5) * fh;
      const dist = 48;
      const angle = mode === 'masterplan' && pos[0] < 0 ? -0.65 : 0.72;
      const camX = pos[0] + Math.sin(angle) * dist;
      const camY = Math.max(10, yCenter + 9);
      const camZ = pos[2] + Math.cos(angle) * dist;
      flyTo([camX, camY, camZ], [pos[0], yCenter, pos[2]]);
    };

    const runCameraPreset = (preset, mode, activeId) => {
      if (preset === 'masterplan') {
        if (mode === 'array') {
          flyTo([175, 86, 165], [0, 30, 8]);
        } else {
          flyTo([116, 76, 138], [0, 26, -8]);
        }
      } else if (preset === 'aerial') {
        if (mode === 'array') {
          flyTo([145, 210, 42], [0, 15, 0]);
        } else {
          flyTo([18, 205, 96], [0, 10, -8]);
        }
      } else if (preset === 'street') {
        if (mode === 'array') {
          flyTo([58, 12, 125], [0, 34, 40]);
        } else {
          flyTo([0, 9.5, 96], [0, 34, -55]);
        }
      } else if (preset === 'focus' && activeId) {
        focusOnTower(activeId, mode);
      }
    };

    TOWERS.forEach((meta) => {
      loader.load(
        meta.file,
        (gltf) => {
          const group = new THREE.Group();
          group.name = meta.id;
          group.userData = { towerId: meta.id };

          const typeObj = RESIDENTIAL_TYPE_MAP[meta.typeId];

          const facadeMat = new THREE.MeshStandardMaterial({
            color: typeObj?.realFacadeDay || 0xd8d2c6,
            map: facadeTex,
            roughness: 0.72,
            metalness: 0.08,
          });

          const glassMat = new THREE.MeshPhysicalMaterial({
            color: typeObj?.realGlassDay || initialPreset.glassColor,
            map: dayGlassTex,
            roughness: initialPreset.glassRoughness ?? 0.09,
            metalness: initialPreset.glassMetalness ?? 0.22,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            reflectivity: 0.95,
            emissive: new THREE.Color(0xfff5e4),
            emissiveMap: windowEmissiveTex,
            emissiveIntensity: initialPreset.windowEmissive,
          });

          gltf.scene.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              child.userData.towerId = meta.id;

              const matName = (child.material?.name || '').toLowerCase();
              if (matName.includes('glas')) {
                child.material = glassMat;
              } else {
                child.material = facadeMat;
              }
              pickableMeshes.push(child);
            }
          });

          // Grounded architectural granite entrance podium step
          const podiumMat = new THREE.MeshStandardMaterial({
            color: 0x454a52,
            roughness: 0.65,
            metalness: 0.12,
            transparent: true,
            opacity: 1,
          });
          const podium = new THREE.Mesh(
            new THREE.BoxGeometry(meta.width + 1.8, 0.42, meta.depth + 1.8),
            podiumMat
          );
          podium.position.y = 0.12;
          podium.receiveShadow = true;
          group.add(podium);

          group.add(gltf.scene);
          group.position.set(...meta.masterplanPos);
          group.rotation.y = meta.masterplanRotY;
          towersRoot.add(group);

          towerEntries.set(meta.id, {
            meta,
            group,
            facadeMat,
            glassMat,
            podiumMat,
            targetPos: new THREE.Vector3(...meta.masterplanPos),
            targetRotY: meta.masterplanRotY,
          });

          loadedCount += 1;
          setLoadProgress(Math.round((loadedCount / TOWERS.length) * 100));

          if (loadedCount === TOWERS.length) {
            applyLayout(stateRef.current.layoutMode, stateRef.current.selectedTowerId);
            applyLighting(stateRef.current.lightingPreset, null);
            setIsLoaded(true);
          }
        },
        undefined,
        (err) => {
          console.error('Error loading GLB:', meta.file, err);
          loadedCount += 1;
          setLoadProgress(Math.round((loadedCount / TOWERS.length) * 100));
        }
      );
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let currentHoveredId = null;
    let pointerDownPos = { x: 0, y: 0 };

    const getHitInfo = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const visiblePickables = pickableMeshes.filter((m) => {
        let p = m;
        while (p) {
          if (!p.visible) return false;
          p = p.parent;
        }
        return true;
      });
      const hits = raycaster.intersectObjects(visiblePickables, false);
      if (hits.length > 0) {
        const towerId = hits[0].object.userData.towerId || null;
        const meta = TOWERS.find((t) => t.id === towerId);
        let floorNum = null;
        if (meta && towerId === stateRef.current.selectedTowerId) {
          const fh = meta.height / meta.floors;
          floorNum = Math.min(
            meta.floors,
            Math.max(1, Math.floor(Math.max(0, hits[0].point.y) / fh) + 1)
          );
        }
        return { towerId, floorNum };
      }
      return { towerId: null, floorNum: null };
    };

    let lastHoveredFloor = null;

    const onPointerMove = (e) => {
      const { towerId: hitId, floorNum } = getHitInfo(e.clientX, e.clientY);
      if (hitId !== currentHoveredId) {
        currentHoveredId = hitId;
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
        applyVisualStyling(currentHoveredId);
      }
      if (floorNum !== lastHoveredFloor) {
        lastHoveredFloor = floorNum;
        stateRef.current.onHoverFloor?.(floorNum);
      }
      if (hitId) {
        const meta = TOWERS.find((t) => t.id === hitId);
        const rect = container.getBoundingClientRect();
        setHoveredInfo({
          tower: meta,
          floorNum,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        setHoveredInfo(null);
      }
    };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const dx = Math.abs(e.clientX - pointerDownPos.x);
      const dy = Math.abs(e.clientY - pointerDownPos.y);
      if (dx < 5 && dy < 5) {
        const { towerId: hitId, floorNum } = getHitInfo(e.clientX, e.clientY);
        if (hitId) {
          if (hitId === stateRef.current.selectedTowerId && floorNum) {
            stateRef.current.onSelectFloor?.(floorNum);
          } else {
            stateRef.current.onSelectTower(hitId);
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    sceneApiRef.current = {
      applyLayout,
      applyLighting: (lp) => applyLighting(lp, currentHoveredId),
      applyVisualStyling: () => applyVisualStyling(currentHoveredId),
      focusOnTower,
      focusOnFloor,
      runCameraPreset,
      controls,
    };

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      controls.autoRotate = stateRef.current.autoRotate && !camAnim.active;

      towerEntries.forEach((entry) => {
        entry.group.position.lerp(entry.targetPos, Math.min(1, dt * 6));
        const diffRot = entry.targetRotY - entry.group.rotation.y;
        entry.group.rotation.y += diffRot * Math.min(1, dt * 6);
      });

      const selEntry = towerEntries.get(stateRef.current.selectedTowerId);
      if (selEntry && selEntry.group.visible && selectionHalo.visible) {
        selectionHalo.position.set(selEntry.group.position.x, 0.22, selEntry.group.position.z);
        const pulse = 1 + Math.sin(clock.elapsedTime * 2.4) * 0.025;
        selectionHalo.scale.set(pulse, pulse, 1);
      }

      // Keep 3D floor highlight bands locked cleanly to the selected tower
      positionFloorBand(selectedFloorBand, selEntry, stateRef.current.selectedFloor);
      const showHover =
        stateRef.current.hoveredFloor &&
        stateRef.current.hoveredFloor !== stateRef.current.selectedFloor;
      positionFloorBand(hoverFloorBand, selEntry, showHover ? stateRef.current.hoveredFloor : null);

      if (camAnim.active) {
        camera.position.lerp(camAnim.targetPos, Math.min(1, dt * 4.5));
        controls.target.lerp(camAnim.targetLook, Math.min(1, dt * 4.5));
        if (
          camera.position.distanceTo(camAnim.targetPos) < 0.35 &&
          controls.target.distanceTo(camAnim.targetLook) < 0.35
        ) {
          camAnim.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      facadeTex.dispose();
      dayGlassTex.dispose();
      windowEmissiveTex.dispose();
      site.textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.applyLayout(layoutMode, selectedTowerId);
    api.applyVisualStyling();
    if (selectedTowerId) {
      if (selectedFloor) {
        api.focusOnFloor(selectedTowerId, selectedFloor, layoutMode);
      } else {
        api.focusOnTower(selectedTowerId, layoutMode);
      }
    } else {
      api.runCameraPreset('masterplan', layoutMode, null);
    }
  }, [layoutMode, selectedTowerId, selectedFloor]);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.applyLighting(lightingPreset);
  }, [lightingPreset]);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    api.applyVisualStyling();
  }, [colorMode, activeTypeFilter]);

  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api || !cameraCommand) return;
    api.runCameraPreset(cameraCommand.preset, layoutMode, selectedTowerId);
  }, [cameraCommand]);

  const hoveredType = hoveredInfo ? RESIDENTIAL_TYPE_MAP[hoveredInfo.tower.typeId] : null;

  return (
    <div className="viewport-root" ref={containerRef}>
      {!isLoaded && (
        <div className="loader-overlay">
          <div className="loader-card">
            <div className="loader-eyebrow">VALKOR DISTRITO · SAN ISIDRO</div>
            <div className="loader-title">Cargando Recorrido 3D</div>
            <div className="loader-bar-track">
              <div className="loader-bar-fill" style={{ width: `${loadProgress}%` }} />
            </div>
            <div className="loader-meta">
              <span>Masterplan Residencial &amp; Corporativo</span>
              <span className="mono">{loadProgress}%</span>
            </div>
          </div>
        </div>
      )}

      {hoveredInfo && (
        <div
          className="hover-tooltip"
          style={{
            left: Math.min(hoveredInfo.x + 16, window.innerWidth - 270),
            top: Math.max(hoveredInfo.y - 14, 72),
          }}
        >
          <div className="tooltip-head">
            <span
              className="swatch-dot"
              style={{ backgroundColor: hoveredType?.color || '#967238' }}
            />
            <span className="tooltip-code">{hoveredInfo.tower.code}</span>
            <span className="tooltip-tier">{hoveredInfo.tower.tier}</span>
          </div>
          <div className="tooltip-name">
            {hoveredInfo.tower.name}
            {hoveredInfo.floorNum ? ` · Piso ${hoveredInfo.floorNum}` : ''}
          </div>
          <div className="tooltip-metrics mono">
            {hoveredInfo.floorNum ? (
              <span>Clic para enfocar Piso {hoveredInfo.floorNum}</span>
            ) : (
              <>
                <span>{hoveredInfo.tower.floors} pisos</span>
                <span>·</span>
                <span>{hoveredInfo.tower.unitsAvailable} disponibles</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
