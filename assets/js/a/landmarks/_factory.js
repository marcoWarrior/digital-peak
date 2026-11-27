// ─────────────────────────────────────────────────────────────────────────
//  _factory.js — Digital Peak · Design A "Sunny Coast"
//  Materiali condivisi low-poly solari, helper per isolotti, scogli,
//  vegetazione mediterranea, gabbiani e boe instanziate.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export function createMaterialPalette() {
  const mk = (color, extra) =>
    new THREE.MeshLambertMaterial(Object.assign({ color, flatShading: true }, extra || {}));

  return {
    sand: mk('#F4D59E'),
    sandWarm: mk('#E8C07D'),
    granite: mk('#8D99A6'),
    graniteDark: mk('#667382'),
    limestone: mk('#DDD6C8'),
    sage: mk('#6B9E78'),
    pine: mk('#3D7A5A'),
    olive: mk('#7EA86A'),
    wood: mk('#A97142'),
    woodDark: mk('#7A4E2A'),
    white: mk('#FBF9F5'),
    coral: mk('#E85D4A'),
    terracotta: mk('#D96B43'),
    gold: mk('#F7B801'),
    turquoise: mk('#00B4D8'),
    deepSea: mk('#0077B6'),
    foam: new THREE.MeshBasicMaterial({ color: '#F5FCFF', transparent: true, opacity: 0.9 }),
    steel: mk('#CBD5E1'),
    steelDark: mk('#475569'),
    navy: mk('#1B3A57'),
    robotBody: mk('#F4F8FB'),
    robotJoint: mk('#3B5B78'),
    cyanGlow: new THREE.MeshBasicMaterial({ color: '#2EE6FF' }),
    goldGlow: new THREE.MeshBasicMaterial({ color: '#FFE066' }),
    beamGlow: new THREE.MeshBasicMaterial({
      color: '#FFE799',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    waveSculpt: mk('#00A6D6', { transparent: true, opacity: 0.92 })
  };
}

export function createIslandMound(mats, radiusX, radiusZ, height, topSand = true) {
  const group = new THREE.Group();

  // Base rocciosa sommersa / scogliera
  const baseGeo = new THREE.CylinderGeometry(radiusX * 0.72, radiusX * 1.12, height, 8, 1);
  baseGeo.scale(1, 1, radiusZ / Math.max(0.1, radiusX));
  const base = new THREE.Mesh(baseGeo, topSand ? mats.sandWarm : mats.granite);
  base.position.y = height * 0.35 - 1.2;
  group.add(base);

  // Calotta superiore
  const topGeo = new THREE.CylinderGeometry(radiusX * 0.58, radiusX * 0.8, height * 0.45, 7);
  topGeo.scale(1, 1, radiusZ / Math.max(0.1, radiusX));
  const top = new THREE.Mesh(topGeo, topSand ? mats.sand : mats.sage);
  top.position.y = height * 0.78 - 1.0;
  group.add(top);

  // Anello schiuma a pelo d'acqua
  const foamGeo = new THREE.RingGeometry(radiusX * 0.96, radiusX * 1.18, 18);
  foamGeo.rotateX(-Math.PI / 2);
  foamGeo.scale(1, 1, radiusZ / Math.max(0.1, radiusX));
  const foam = new THREE.Mesh(foamGeo, mats.foam);
  foam.position.y = 0.08;
  group.add(foam);

  return group;
}

export function createRock(mats, scale = 1, dark = false) {
  const geo = new THREE.DodecahedronGeometry(scale, 0);
  const mesh = new THREE.Mesh(geo, dark ? mats.graniteDark : mats.granite);
  mesh.scale.set(1.15, 0.75, 0.95);
  return mesh;
}

export function createMediterraneanTree(mats, type = 'pine', scale = 1) {
  const g = new THREE.Group();
  if (type === 'cypress') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.4, 5), mats.woodDark);
    trunk.position.y = 0.7;
    g.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3.8, 6), mats.pine);
    crown.position.y = 2.9;
    g.add(crown);
  } else {
    // Pino marittimo / chioma a ombrello
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.4, 5), mats.wood);
    trunk.position.y = 1.2;
    trunk.rotation.z = 0.08;
    g.add(trunk);
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35, 0), mats.sage);
    c1.scale.set(1.25, 0.62, 1.1);
    c1.position.set(0.1, 2.55, 0);
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), mats.olive);
    c2.scale.set(1.15, 0.55, 1.0);
    c2.position.set(-0.55, 2.25, 0.45);
    g.add(c2);
  }
  g.scale.setScalar(scale);
  return g;
}

export function createSeagullFlock(scene, mats, profile) {
  const count = profile.gullCount;
  // Forma stilizzata a V (ala doppia)
  const wingGeo = new THREE.BufferGeometry();
  const verts = new Float32Array([
    0, 0, 0.25,   -0.9, 0.25, -0.1,  0, 0, -0.2,
    0, 0, 0.25,    0, 0, -0.2,        0.9, 0.25, -0.1
  ]);
  wingGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  wingGeo.computeVertexNormals();

  const gullMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(wingGeo, gullMat, count);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const gulls = Array.from({ length: count }, (_, i) => ({
    cx: (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 7),
    cy: 11 + (i % 5) * 3.2,
    cz: -20 - i * 44,
    radius: 7 + (i % 4) * 3.5,
    speed: 0.42 + (i % 3) * 0.14,
    phase: i * 1.37
  }));

  const dummy = new THREE.Object3D();

  function update(time) {
    for (let i = 0; i < count; i++) {
      const b = gulls[i];
      const ang = time * b.speed + b.phase;
      const x = b.cx + Math.cos(ang) * b.radius;
      const z = b.cz + Math.sin(ang) * b.radius;
      const y = b.cy + Math.sin(time * 2.2 + b.phase) * 0.65;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, -ang, Math.sin(time * 6.0 + b.phase) * 0.22);
      dummy.scale.setScalar(0.95);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, update };
}

export function createCoastalArchipelagoBackdrop(scene, mats, stops) {
  // Scogli e isolette lontane instanziate per dare continuità all'arcipelago (2 draw call totali)
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockCount = 28;
  const rocks = new THREE.InstancedMesh(rockGeo, mats.granite, rockCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < rockCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const z = 18 - i * 20;
    const x = side * (48 + (i % 5) * 14);
    const sx = 5 + (i % 4) * 3.5;
    const sy = 2.4 + (i % 5) * 2.2;
    const sz = 4.5 + ((i + 2) % 4) * 3.2;
    dummy.position.set(x, sy * 0.25 - 0.8, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true;
  scene.add(rocks);

  // Boe nautiche lungo la spline per guidare visivamente la rotta
  const buoyGeo = new THREE.ConeGeometry(0.45, 1.35, 6);
  const buoyCount = 16;
  const buoys = new THREE.InstancedMesh(buoyGeo, mats.coral, buoyCount);
  const buoyPositions = [];

  for (let i = 0; i < buoyCount; i++) {
    const frac = i / Math.max(1, buoyCount - 1);
    const stopIdx = Math.min(stops.length - 2, Math.floor(frac * (stops.length - 1)));
    const localF = frac * (stops.length - 1) - stopIdx;
    const a = stops[stopIdx].route;
    const b = stops[stopIdx + 1].route;
    const rx = a[0] + (b[0] - a[0]) * localF;
    const rz = a[2] + (b[2] - a[2]) * localF;
    const side = i % 2 === 0 ? 1 : -1;
    const bx = rx + side * 7.8;
    const bz = rz - 5;
    buoyPositions.push({ x: bx, z: bz, phase: i * 0.8 });
    dummy.position.set(bx, 0.45, bz);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    buoys.setMatrixAt(i, dummy.matrix);
  }
  buoys.instanceMatrix.needsUpdate = true;
  scene.add(buoys);

  function update(time) {
    for (let i = 0; i < buoyPositions.length; i++) {
      const bp = buoyPositions[i];
      dummy.position.set(bp.x, 0.4 + Math.sin(time * 2.0 + bp.phase) * 0.22, bp.z);
      dummy.rotation.set(
        Math.sin(time * 1.6 + bp.phase) * 0.14,
        0,
        Math.cos(time * 1.8 + bp.phase) * 0.14
      );
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      buoys.setMatrixAt(i, dummy.matrix);
    }
    buoys.instanceMatrix.needsUpdate = true;
  }

  return { rocks, buoys, update };
}
