import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ArrowUpRight,
  BedDouble,
  Bath,
  Car,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  LayoutTemplate,
  Maximize2,
  RotateCw,
  X,
} from 'lucide-react';
import { PLATE_D, PLATE_W, UNIT_STATUS } from '../data/floors';
import { formatUSD } from '../data/towers';

const ROOM_COLORS = {
  living: {
    floorLight: 0xdcc5a4,
    floorDark: 0xb89c78,
    svgLight: '#F6F0E6',
    svgDark: '#232B3B',
  },
  bedroom: {
    floorLight: 0xd7bfa0,
    floorDark: 0xb09574,
    svgLight: '#F1E9DD',
    svgDark: '#1F2736',
  },
  kitchen: {
    floorLight: 0xeceae4,
    floorDark: 0xc9c6be,
    svgLight: '#ECEEEB',
    svgDark: '#1D2930',
  },
  bath: {
    floorLight: 0xe3e8ec,
    floorDark: 0xbdc6cf,
    svgLight: '#E5ECF2',
    svgDark: '#1C2938',
  },
  terrace: {
    floorLight: 0xd9d2c5,
    floorDark: 0x9b9488,
    svgLight: '#E6EDE5',
    svgDark: '#1B2B26',
  },
};

function createParquetTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4bc98';
  ctx.fillRect(0, 0, size, size);
  const plankH = 16;
  for (let y = 0; y < size; y += plankH) {
    const shade = 204 + ((y * 7) % 16);
    ctx.fillStyle = `rgb(${shade}, ${shade - 20}, ${shade - 44})`;
    ctx.fillRect(0, y, size, plankH - 1);
    ctx.fillStyle = 'rgba(92, 68, 42, 0.18)';
    ctx.fillRect(0, y + plankH - 1, size, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTileTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#eceae4';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(130, 128, 122, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addFurnitureForRoom(group, room, cx, cz, unitMats) {
  const { w, d, type } = room;
  const fy = 0.08;

  if (type === 'living') {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(w * 0.6, 3.1), 0.025, Math.min(d * 0.5, 2.1)),
      unitMats.rugMat
    );
    rug.position.set(cx - (w > 5.2 ? w * 0.14 : 0), fy + 0.012, cz);
    rug.receiveShadow = true;
    group.add(rug);

    const sofaX = cx - (w > 5.2 ? w * 0.14 : 0);
    const sofaW = Math.min(w * 0.48, 2.5);
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 0.38, 0.84), unitMats.sofaMat);
    sofaBase.position.set(sofaX, fy + 0.19, cz - d * 0.18);
    sofaBase.castShadow = true;
    group.add(sofaBase);

    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 0.68, 0.18), unitMats.sofaMat);
    sofaBack.position.set(sofaX, fy + 0.34, cz - d * 0.18 - 0.33);
    sofaBack.castShadow = true;
    group.add(sofaBack);

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 0.62), unitMats.woodDarkMat);
    table.position.set(sofaX, fy + 0.15, cz + 0.28);
    table.castShadow = true;
    group.add(table);

    if (w > 5.0) {
      const diningX = cx + w * 0.27;
      const dining = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.88), unitMats.woodDarkMat);
      dining.position.set(diningX, fy + 0.36, cz + 0.08);
      dining.castShadow = true;
      group.add(dining);

      for (const dz of [-0.56, 0.56]) {
        for (const dx of [-0.36, 0.36]) {
          const chair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.38), unitMats.chairMat);
          chair.position.set(diningX + dx, fy + 0.23, cz + 0.08 + dz);
          chair.castShadow = true;
          group.add(chair);
        }
      }
    }
  } else if (type === 'bedroom') {
    const bedW = Math.min(w * 0.56, 1.88);
    const bedD = Math.min(d * 0.46, 2.1);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.44, bedD), unitMats.bedMat);
    bed.position.set(cx, fy + 0.22, cz);
    bed.castShadow = true;
    group.add(bed);

    const throwBlanket = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.02, 0.1, bedD * 0.34),
      unitMats.accentFabricMat
    );
    throwBlanket.position.set(cx, fy + 0.41, cz + bedD * 0.26);
    group.add(throwBlanket);

    const headboard = new THREE.Mesh(
      new THREE.BoxGeometry(bedW + 0.26, 0.92, 0.14),
      unitMats.woodDarkMat
    );
    headboard.position.set(cx, fy + 0.46, cz - bedD / 2 - 0.06);
    headboard.castShadow = true;
    group.add(headboard);

    for (const px of [-bedW * 0.23, bedW * 0.23]) {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(bedW * 0.38, 0.14, 0.34), unitMats.pillowMat);
      pillow.position.set(cx + px, fy + 0.49, cz - bedD * 0.3);
      group.add(pillow);
    }

    // Bedside nightstands
    for (const nx of [-(bedW / 2 + 0.26), bedW / 2 + 0.26]) {
      if (Math.abs(nx) + 0.22 < w / 2 - 0.1) {
        const ns = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.4), unitMats.woodDarkMat);
        ns.position.set(cx + nx, fy + 0.22, cz - bedD * 0.32);
        ns.castShadow = true;
        group.add(ns);
      }
    }
  } else if (type === 'kitchen') {
    const counterW = Math.min(w * 0.78, 2.4);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(counterW, 0.86, 0.64), unitMats.counterMat);
    counter.position.set(cx, fy + 0.43, cz - d * 0.26);
    counter.castShadow = true;
    group.add(counter);

    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(counterW + 0.04, 0.05, 0.68), unitMats.marbleMat);
    counterTop.position.set(cx, fy + 0.88, cz - d * 0.26);
    group.add(counterTop);

    const island = new THREE.Mesh(new THREE.BoxGeometry(counterW * 0.7, 0.84, 0.58), unitMats.marbleMat);
    island.position.set(cx, fy + 0.42, cz + d * 0.18);
    island.castShadow = true;
    group.add(island);
  } else if (type === 'bath') {
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * 0.65, 1.4), 0.78, 0.48), unitMats.marbleMat);
    vanity.position.set(cx, fy + 0.39, cz - d * 0.25);
    vanity.castShadow = true;
    group.add(vanity);

    const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.35, d * 0.45), unitMats.glassRailMat);
    showerGlass.position.set(cx + w * 0.14, fy + 0.675, cz + d * 0.15);
    group.add(showerGlass);
  } else if (type === 'terrace') {
    const isNorth = room.z < PLATE_D / 2;
    const railZ = isNorth ? cz - d / 2 + 0.08 : cz + d / 2 - 0.08;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.15, 0.98, 0.06), unitMats.glassRailMat);
    rail.position.set(cx, fy + 0.49, railZ);
    group.add(rail);

    const chair1 = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.4, 0.74), unitMats.chairMat);
    chair1.position.set(cx - w * 0.22, fy + 0.2, cz);
    chair1.castShadow = true;
    group.add(chair1);

    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.46, 10), unitMats.woodDarkMat);
    planter.position.set(cx + w * 0.34, fy + 0.23, cz);
    group.add(planter);

    const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), unitMats.plantMat);
    plant.position.set(cx + w * 0.34, fy + 0.7, cz);
    plant.castShadow = true;
    group.add(plant);
  }
}

function DollhouseViewport({ floorData, selectedUnitId, onSelectUnit, theme, autoRotate, viewCmd }) {
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const selectedRef = useRef(selectedUnitId);
  const rotateRef = useRef(autoRotate);
  selectedRef.current = selectedUnitId;
  rotateRef.current = autoRotate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !floorData) return;

    const isDark = theme === 'dark';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x111722 : 0xf1eee8);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / container.clientHeight,
      0.2,
      200
    );
    camera.position.set(18, 25, 24);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.06 : 1.04;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.minDistance = 8;
    controls.maxDistance = 48;
    controls.target.set(0, 0.5, 0);
    controls.autoRotateSpeed = 0.8;

    scene.add(new THREE.AmbientLight(isDark ? 0xdbe6f7 : 0xffffff, isDark ? 0.78 : 0.95));
    const hemi = new THREE.HemisphereLight(
      isDark ? 0xc2d4f0 : 0xf8fbff,
      isDark ? 0x3b414d : 0x998e7c,
      isDark ? 0.82 : 0.92
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(isDark ? 0xfff2dc : 0xfff7e8, isDark ? 1.95 : 2.15);
    keyLight.position.set(18, 28, 16);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.left = -20;
    keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -20;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xa6c4eb, isDark ? 0.85 : 0.75);
    fillLight.position.set(-18, 14, -14);
    scene.add(fillLight);

    const parquetTex = createParquetTexture();
    const tileTex = createTileTexture();

    // Base structural floor slab
    const slabMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x262e3d : 0xdad4c9,
      roughness: 0.78,
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(PLATE_W + 0.8, 0.44, PLATE_D + 0.8), slabMat);
    slab.position.set(0, -0.22, 0);
    slab.receiveShadow = true;
    scene.add(slab);

    // Central elevator core & corridor
    if (floorData.units.length > 1) {
      const coreMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0x2d3647 : 0xcbc5bb,
        roughness: 0.72,
      });
      const coreFloor = new THREE.Mesh(new THREE.BoxGeometry(PLATE_W - 0.4, 0.08, 1.3), coreMat);
      coreFloor.position.set(0, 0.04, 0);
      coreFloor.receiveShadow = true;
      scene.add(coreFloor);

      const shaftMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0x3f495c : 0x676f7d,
        roughness: 0.55,
      });
      for (const ex of [-1.2, 1.2]) {
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.48, 1.1), shaftMat);
        shaft.position.set(ex, 0.74, 0);
        shaft.castShadow = true;
        scene.add(shaft);
      }
    }

    const wallMatBase = new THREE.MeshStandardMaterial({
      color: isDark ? 0xd4d2cc : 0xf6f4ef,
      roughness: 0.78,
    });
    const wallTopCapMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x3b4454 : 0x363d49,
      roughness: 0.6,
    });

    const unitMats = {
      sofaMat: new THREE.MeshStandardMaterial({ color: isDark ? 0xd9d3c8 : 0xe9e3d8, roughness: 0.88 }),
      chairMat: new THREE.MeshStandardMaterial({ color: isDark ? 0x9e9588 : 0xb8afa1, roughness: 0.84 }),
      rugMat: new THREE.MeshStandardMaterial({ color: isDark ? 0x8f877b : 0xcbc2b4, roughness: 0.95 }),
      woodDarkMat: new THREE.MeshStandardMaterial({ color: 0x6b4f36, roughness: 0.64 }),
      bedMat: new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.85 }),
      accentFabricMat: new THREE.MeshStandardMaterial({ color: 0x8f744c, roughness: 0.85 }),
      pillowMat: new THREE.MeshStandardMaterial({ color: 0xd9c298, roughness: 0.8 }),
      counterMat: new THREE.MeshStandardMaterial({ color: 0x454c57, roughness: 0.5 }),
      marbleMat: new THREE.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.28, metalness: 0.08 }),
      glassRailMat: new THREE.MeshPhysicalMaterial({
        color: 0x9ec8e6,
        transparent: true,
        opacity: 0.45,
        roughness: 0.08,
        metalness: 0.2,
        clearcoat: 1.0,
      }),
      plantMat: new THREE.MeshStandardMaterial({ color: 0x4d7544, roughness: 0.85 }),
    };

    const unitGroups = new Map();
    const pickables = [];
    const wallH = 1.42;
    const wallT = 0.14;

    const toLocalX = (x) => x - PLATE_W / 2;
    const toLocalZ = (z) => z - PLATE_D / 2;

    floorData.units.forEach((unit) => {
      const uGroup = new THREE.Group();
      uGroup.userData.unitId = unit.id;

      const statusMeta = UNIT_STATUS[unit.status];

      // Clean perimeter highlight frame (NEVER tints wood/marble floors green!)
      const frameGeo = new THREE.EdgesGeometry(
        new THREE.BoxGeometry(unit.bounds.w + 0.18, 0.12, unit.bounds.d + 0.18)
      );
      const frameMat = new THREE.LineBasicMaterial({
        color: statusMeta.hex,
        transparent: true,
        opacity: 0.9,
      });
      const frameLines = new THREE.LineSegments(frameGeo, frameMat);
      frameLines.position.set(
        toLocalX(unit.bounds.x + unit.bounds.w / 2),
        1.52,
        toLocalZ(unit.bounds.z + unit.bounds.d / 2)
      );
      uGroup.add(frameLines);

      // Subtle exterior floor apron strip for active unit
      const apronMat = new THREE.MeshBasicMaterial({
        color: statusMeta.hex,
        transparent: true,
        opacity: 0.85,
      });
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(unit.bounds.w + 0.34, 0.06, unit.bounds.d + 0.34),
        apronMat
      );
      apron.position.set(
        toLocalX(unit.bounds.x + unit.bounds.w / 2),
        -0.01,
        toLocalZ(unit.bounds.z + unit.bounds.d / 2)
      );
      uGroup.add(apron);

      const roomFloorMats = [];

      unit.rooms.forEach((room) => {
        const cx = toLocalX(room.x + room.w / 2);
        const cz = toLocalZ(room.z + room.d / 2);

        const isWood = room.type === 'living' || room.type === 'bedroom';
        const isTile = room.type === 'kitchen' || room.type === 'bath';
        const baseColor = isDark
          ? ROOM_COLORS[room.type]?.floorDark || 0xbcb6aa
          : ROOM_COLORS[room.type]?.floorLight || 0xe2dcd2;

        const fMat = new THREE.MeshStandardMaterial({
          color: baseColor,
          map: isWood ? parquetTex : isTile ? tileTex : null,
          roughness: isTile ? 0.32 : 0.72,
        });
        roomFloorMats.push({ mat: fMat, baseColor });

        const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(room.w - 0.04, 0.08, room.d - 0.04), fMat);
        floorMesh.position.set(cx, 0.04, cz);
        floorMesh.receiveShadow = true;
        floorMesh.userData.unitId = unit.id;
        uGroup.add(floorMesh);
        pickables.push(floorMesh);

        if (room.type !== 'terrace') {
          const wallGeoN = new THREE.BoxGeometry(room.w, wallH, wallT);
          const wallGeoW = new THREE.BoxGeometry(wallT, wallH, room.d);
          const capGeoN = new THREE.BoxGeometry(room.w + 0.02, 0.05, wallT + 0.02);
          const capGeoW = new THREE.BoxGeometry(wallT + 0.02, 0.05, room.d + 0.02);

          const walls = [
            { geo: wallGeoN, cap: capGeoN, pos: [cx, wallH / 2, cz - room.d / 2] },
            { geo: wallGeoN, cap: capGeoN, pos: [cx, wallH / 2, cz + room.d / 2] },
            { geo: wallGeoW, cap: capGeoW, pos: [cx - room.w / 2, wallH / 2, cz] },
            { geo: wallGeoW, cap: capGeoW, pos: [cx + room.w / 2, wallH / 2, cz] },
          ];
          walls.forEach((wSpec) => {
            const wm = new THREE.Mesh(wSpec.geo, wallMatBase);
            wm.position.set(...wSpec.pos);
            wm.castShadow = true;
            wm.receiveShadow = true;
            wm.userData.unitId = unit.id;
            uGroup.add(wm);

            const cap = new THREE.Mesh(wSpec.cap, wallTopCapMat);
            cap.position.set(wSpec.pos[0], wallH + 0.025, wSpec.pos[2]);
            uGroup.add(cap);
          });
        }

        addFurnitureForRoom(uGroup, room, cx, cz, unitMats);
      });

      scene.add(uGroup);
      unitGroups.set(unit.id, { group: uGroup, frameLines, apron, unit });
    });

    const camAnim = {
      active: false,
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
    };

    const updateSelection = (activeUnitId) => {
      unitGroups.forEach(({ frameLines, apron, unit }, id) => {
        const isSel = id === activeUnitId;
        frameLines.visible = isSel;
        apron.visible = isSel;
        if (isSel && floorData.units.length > 1) {
          const cx = toLocalX(unit.bounds.x + unit.bounds.w / 2);
          const cz = toLocalZ(unit.bounds.z + unit.bounds.d / 2);
          camAnim.look.set(cx * 0.65, 0.5, cz * 0.65);
          camAnim.pos.set(cx * 0.65 + 14.5, 19.5, cz * 0.65 + 16.5);
          camAnim.active = true;
        }
      });
    };

    updateSelection(selectedRef.current);

    const runView = (preset) => {
      if (preset === 'iso') {
        camAnim.pos.set(18, 25, 24);
        camAnim.look.set(0, 0.5, 0);
        camAnim.active = true;
      } else if (preset === 'top') {
        camAnim.pos.set(0.01, 32, 0.01);
        camAnim.look.set(0, 0, 0);
        camAnim.active = true;
      }
    };

    apiRef.current = { updateSelection, runView };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPt = { x: 0, y: 0 };

    const onDown = (e) => {
      downPt = { x: e.clientX, y: e.clientY };
      camAnim.active = false;
    };

    const onUp = (e) => {
      if (Math.abs(e.clientX - downPt.x) < 5 && Math.abs(e.clientY - downPt.y) < 5) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickables, false);
        if (hits.length > 0 && hits[0].object.userData.unitId) {
          onSelectUnit(hits[0].object.userData.unitId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      controls.autoRotate = rotateRef.current && !camAnim.active;
      if (camAnim.active) {
        camera.position.lerp(camAnim.pos, Math.min(1, dt * 5));
        controls.target.lerp(camAnim.look, Math.min(1, dt * 5));
        if (camera.position.distanceTo(camAnim.pos) < 0.15) camAnim.active = false;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      parquetTex.dispose();
      tileTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [floorData, theme]);

  useEffect(() => {
    apiRef.current?.updateSelection(selectedUnitId);
  }, [selectedUnitId]);

  useEffect(() => {
    if (viewCmd) apiRef.current?.runView(viewCmd.preset);
  }, [viewCmd]);

  return <div className="dollhouse-canvas" ref={mountRef} />;
}

function Interactive2DPlan({ floorData, selectedUnitId, onSelectUnit, theme }) {
  const isDark = theme === 'dark';
  const S = 25;
  const PAD = 58;
  const svgW = PLATE_W * S + PAD * 2;
  const svgH = PLATE_D * S + PAD * 2;

  return (
    <div className="plan2d-wrapper">
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="plan2d-svg"
        aria-label={`Plano arquitectónico ${floorData.label}`}
      >
        <g className="plan2d-dims">
          <line x1={PAD} y1={22} x2={PAD + PLATE_W * S} y2={22} stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <line x1={PAD} y1={16} x2={PAD} y2={28} stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <line x1={PAD + PLATE_W * S} y1={16} x2={PAD + PLATE_W * S} y2={28} stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <text x={PAD + (PLATE_W * S) / 2} y={16} textAnchor="middle" className="dim-text">
            12.59 m
          </text>

          <line x1={22} y1={PAD} x2={22} y2={PAD + PLATE_D * S} stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <line x1={16} y1={PAD} x2={28} y2={PAD} stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <line x1={16} y1={PAD + PLATE_D * S} x2={28} y2={PAD + PLATE_D * S} stroke="currentColor" strokeWidth="1" opacity="0.45" />
          <text
            x={14}
            y={PAD + (PLATE_D * S) / 2}
            textAnchor="middle"
            transform={`rotate(-90 14 ${PAD + (PLATE_D * S) / 2})`}
            className="dim-text"
          >
            23.10 m
          </text>
        </g>

        <rect
          x={PAD}
          y={PAD}
          width={PLATE_W * S}
          height={PLATE_D * S}
          rx="4"
          className="plan2d-shell"
        />

        {floorData.units.length > 1 && (
          <g>
            <rect
              x={PAD + 0.3 * S}
              y={PAD + 10.95 * S}
              width={12.0 * S}
              height={1.2 * S}
              className="plan2d-corridor"
            />
            <text
              x={PAD + (PLATE_W * S) / 2}
              y={PAD + 11.65 * S}
              textAnchor="middle"
              className="plan2d-core-text"
            >
              HALL DE ASCENSORES &amp; CIRCULACIÓN
            </text>
          </g>
        )}

        {floorData.units.map((unit) => {
          const isSel = unit.id === selectedUnitId;
          const st = UNIT_STATUS[unit.status];

          return (
            <g
              key={unit.id}
              className={`plan2d-unit ${isSel ? 'selected' : ''}`}
              onClick={() => onSelectUnit(unit.id)}
              style={{ cursor: 'pointer' }}
            >
              {unit.rooms.map((room) => {
                const fill = isDark
                  ? ROOM_COLORS[room.type]?.svgDark || '#1e2636'
                  : ROOM_COLORS[room.type]?.svgLight || '#f3efe8';
                return (
                  <g key={room.id}>
                    <rect
                      x={PAD + room.x * S}
                      y={PAD + room.z * S}
                      width={room.w * S}
                      height={room.d * S}
                      fill={fill}
                      opacity={isSel ? 1 : 0.65}
                      stroke={isSel ? st.color : isDark ? '#4a5568' : '#7b8391'}
                      strokeWidth={isSel ? 1.4 : 0.85}
                      strokeDasharray={room.type === 'terrace' ? '4 3' : undefined}
                    />
                    <text
                      x={PAD + (room.x + room.w / 2) * S}
                      y={PAD + (room.z + room.d / 2) * S - 3}
                      textAnchor="middle"
                      className="plan2d-room-name"
                    >
                      {room.name}
                    </text>
                    <text
                      x={PAD + (room.x + room.w / 2) * S}
                      y={PAD + (room.z + room.d / 2) * S + 10}
                      textAnchor="middle"
                      className="plan2d-room-area"
                    >
                      {room.area} m²
                    </text>
                  </g>
                );
              })}

              <rect
                x={PAD + unit.bounds.x * S}
                y={PAD + unit.bounds.z * S}
                width={unit.bounds.w * S}
                height={unit.bounds.d * S}
                fill="none"
                stroke={isSel ? st.color : 'transparent'}
                strokeWidth="3"
                rx="2"
              />
              {(() => {
                const isNorth = unit.bounds.z < PLATE_D / 2;
                const bx = PAD + (unit.bounds.x + unit.bounds.w / 2) * S - 34;
                const by = isNorth ? PAD - 24 : PAD + PLATE_D * S + 6;
                return (
                  <g>
                    <rect x={bx} y={by} width={68} height={19} rx="5" fill={st.color} />
                    <text
                      x={bx + 34}
                      y={by + 12.5}
                      textAnchor="middle"
                      className="plan2d-unit-badge"
                    >
                      {unit.code}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function FloorInteriorModal({
  isOpen,
  tower,
  floors,
  floorNum,
  initialMode,
  theme,
  onChangeFloor,
  onClose,
  onInquireUnit,
}) {
  const [viewMode, setViewMode] = useState(initialMode || 'dollhouse');
  const [autoRotate, setAutoRotate] = useState(false);
  const [viewCmd, setViewCmd] = useState(null);

  const floorData = useMemo(
    () => floors.find((f) => f.floor === floorNum) || floors[0] || null,
    [floors, floorNum]
  );

  const [selectedUnitId, setSelectedUnitId] = useState(null);

  useEffect(() => {
    if (isOpen && initialMode) {
      setViewMode(initialMode);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (floorData?.units?.length) {
      const firstAvail = floorData.units.find((u) => u.status === 'available') || floorData.units[0];
      setSelectedUnitId(firstAvail.id);
    }
  }, [floorData]);

  if (!isOpen || !tower || !floorData) return null;

  const selectedUnit =
    floorData.units.find((u) => u.id === selectedUnitId) || floorData.units[0];
  const st = UNIT_STATUS[selectedUnit.status];
  const downPayment = Math.round(selectedUnit.price * 0.2);
  const estMonthly = Math.round(selectedUnit.price * 0.8 * 0.0072);

  return (
    <div className="interior-backdrop" onClick={onClose}>
      <div className="interior-modal" onClick={(e) => e.stopPropagation()}>
        <div className="interior-header">
          <div className="interior-title-group">
            <div className="eyebrow">
              {tower.name} · {tower.tier}
            </div>
            <div className="interior-headline-row">
              <h3>{floorData.label} — Distribución Interior</h3>
              <div className="floor-stepper">
                <button
                  disabled={floorData.floor <= 1}
                  onClick={() => onChangeFloor(floorData.floor - 1)}
                  title="Piso anterior"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="mono">
                  {floorData.floor} / {tower.floors}
                </span>
                <button
                  disabled={floorData.floor >= tower.floors}
                  onClick={() => onChangeFloor(floorData.floor + 1)}
                  title="Piso siguiente"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="segmented-control">
            <button
              className={viewMode === 'dollhouse' ? 'active' : ''}
              onClick={() => setViewMode('dollhouse')}
            >
              <Maximize2 size={13} />
              <span>Maqueta 3D Interior</span>
            </button>
            <button
              className={viewMode === 'plan2d' ? 'active' : ''}
              onClick={() => setViewMode('plan2d')}
            >
              <LayoutTemplate size={13} />
              <span>Plano 2D con Medidas</span>
            </button>
          </div>

          <button className="modal-close-inline" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <div className="interior-body">
          <div className="interior-stage">
            {viewMode === 'dollhouse' ? (
              <>
                <DollhouseViewport
                  floorData={floorData}
                  selectedUnitId={selectedUnit.id}
                  onSelectUnit={setSelectedUnitId}
                  theme={theme}
                  autoRotate={autoRotate}
                  viewCmd={viewCmd}
                />
                <div className="stage-controls">
                  <button
                    className="dock-btn"
                    onClick={() => setViewCmd({ preset: 'iso', ts: Date.now() })}
                  >
                    <Compass size={13} />
                    <span>Isométrica</span>
                  </button>
                  <button
                    className="dock-btn"
                    onClick={() => setViewCmd({ preset: 'top', ts: Date.now() })}
                  >
                    <Eye size={13} />
                    <span>Cenital</span>
                  </button>
                  <button
                    className={`dock-btn ${autoRotate ? 'active' : ''}`}
                    onClick={() => setAutoRotate((v) => !v)}
                  >
                    <RotateCw size={13} />
                    <span>Rotar 360°</span>
                  </button>
                </div>
                <div className="stage-hint">
                  Arrastra para rotar · Clic sobre cualquier departamento para enfocarlo
                </div>
              </>
            ) : (
              <Interactive2DPlan
                floorData={floorData}
                selectedUnitId={selectedUnit.id}
                onSelectUnit={setSelectedUnitId}
                theme={theme}
              />
            )}
          </div>

          <aside className="interior-sidebar">
            <div className="interior-sidebar-scroll">
              <div className="section-label">
                DEPARTAMENTOS EN {floorData.label.toUpperCase()} ({floorData.units.length})
              </div>
              <div className="unit-selector-grid">
                {floorData.units.map((u) => {
                  const uSt = UNIT_STATUS[u.status];
                  const isSel = u.id === selectedUnit.id;
                  return (
                    <button
                      key={u.id}
                      className={`unit-pill-card ${isSel ? 'active' : ''}`}
                      onClick={() => setSelectedUnitId(u.id)}
                    >
                      <div className="unit-pill-top">
                        <span className="mono unit-pill-code">{u.code}</span>
                        <span className="swatch-dot" style={{ backgroundColor: uSt.color }} />
                      </div>
                      <div className="unit-pill-meta">
                        {u.beds}D · {u.totalArea} m²
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="unit-detail-header">
                <div>
                  <div className="unit-detail-name">{selectedUnit.name}</div>
                  <div className="unit-detail-orient">{selectedUnit.orientation}</div>
                </div>
                <span
                  className="status-pill-inline"
                  style={{
                    color: st.color,
                    backgroundColor: `${st.color}18`,
                    borderColor: `${st.color}38`,
                  }}
                >
                  {st.label}
                </span>
              </div>

              <div className="unit-price-banner">
                <div>
                  <div className="quote-label">Depto {selectedUnit.code}</div>
                  <div className="quote-price mono">{formatUSD(selectedUnit.price)}</div>
                </div>
                <div className="unit-finance-col mono">
                  <span>Inicial 20%: {formatUSD(downPayment)}</span>
                  <span>Cuota est.: {formatUSD(estMonthly)}/mes</span>
                </div>
              </div>

              <div className="unit-quick-specs">
                <div className="u-spec">
                  <BedDouble size={14} />
                  <span>{selectedUnit.beds} Dorm.</span>
                </div>
                <div className="u-spec">
                  <Bath size={14} />
                  <span>{selectedUnit.baths} Baños</span>
                </div>
                <div className="u-spec">
                  <Car size={14} />
                  <span>{selectedUnit.parking} Estac.</span>
                </div>
              </div>

              <div className="section-block">
                <div className="section-label">ÁREAS POR AMBIENTE</div>
                <div className="spec-list">
                  <div className="spec-row">
                    <span>Área Total (Techada + Terraza)</span>
                    <strong className="mono">{selectedUnit.totalArea} m²</strong>
                  </div>
                  {selectedUnit.rooms.map((r) => (
                    <div key={r.id} className="spec-row">
                      <span>{r.name}</span>
                      <span className="mono">{r.area} m²</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="inspector-cta">
              <button
                className="btn-primary"
                onClick={() => onInquireUnit(tower, floorData, selectedUnit)}
              >
                <span>
                  {selectedUnit.status === 'available'
                    ? `Cotizar / Reservar ${selectedUnit.code}`
                    : `Consultar Lista de Espera · ${selectedUnit.code}`}
                </span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
