// ─────────────────────────────────────────────────────────────────────────
//  _factory.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Geometria organica scolpita con noise frattale multi-ottava (FBM +
//  ridged multifractal) e normali ricalcolate: scogliere mediterranee,
//  montagne incise, archi naturali, bitte, cavi catenaria, pini e gabbiani.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

// Deterministic fast 3D value noise + FBM + ridged noise
function hash3(ix, iy, iz, seed) {
  let n = ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

export function noise3D(x, y, z, seed = 1) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const w = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);

  const nx00 = n000 + (n100 - n000) * u;
  const nx10 = n010 + (n110 - n010) * u;
  const nx01 = n001 + (n101 - n001) * u;
  const nx11 = n011 + (n111 - n011) * u;
  const nxy0 = nx00 + (nx10 - nx00) * v;
  const nxy1 = nx01 + (nx11 - nx01) * v;
  return nxy0 + (nxy1 - nxy0) * w;
}

export function fbm3D(x, y, z, octaves = 4, seed = 1) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += noise3D(x * freq, y * freq, z * freq, seed + i * 19) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

export function ridged3D(x, y, z, octaves = 4, seed = 7) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1.0 - Math.abs(noise3D(x * freq, y * freq, z * freq, seed + i * 29) * 2.0 - 1.0);
    sum += n * n * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum / norm;
}

export function setShadowFlags(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

// Scoglio granitico ad alta suddivisione scolpito con creste frattali
export function createSculptedRock(mats, rx, ry, rz, seed = 11, detail = 3) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const rNoise = ridged3D(x * 1.4 + seed, y * 1.6, z * 1.4, 4, seed);
    const fNoise = fbm3D(x * 2.2, y * 2.0 + seed, z * 2.2, 3, seed + 5);
    // Strati orizzontali naturali di scogliera calcarea/granitica
    const ledge = Math.sin(y * 7.5 + fNoise * 2.4) * 0.06;
    const disp = 0.72 + rNoise * 0.42 + (fNoise - 0.5) * 0.24 + ledge;

    x *= rx * disp;
    // Appiattisce leggermente la base sommersa e scolpisce le sporgenze superiori
    y = (y < -0.35 ? y * 0.65 : y) * ry * disp;
    z *= rz * disp;
    pos.setXYZ(i, x, y, z);

    // Tinta naturale: grigio-ocra caldo sulle creste, leggero muschio/salvia sulle terrazze alte
    const heightNorm = Math.max(0, Math.min(1, (y / Math.max(0.5, ry) + 0.5)));
    tmpColor.setRGB(
      0.86 + rNoise * 0.14 - (1 - heightNorm) * 0.08,
      0.83 + rNoise * 0.12 - (1 - heightNorm) * 0.06,
      0.77 + rNoise * 0.1 - (1 - heightNorm) * 0.05
    );
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mats.granite);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Isola/promontorio costiero scolpito con profilo irregolare, terrazze e vertex colors
export function createSculptedCoastalIsland(mats, rx, rz, height, options = {}) {
  const { seed = 19, sandy = false, plateau = 0.35, segs = 38 } = options;
  const geo = new THREE.PlaneGeometry(rx * 2.35, rz * 2.35, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color('#E8CE9C');
  const cRock = new THREE.Color('#A79E8D');
  const cMoss = new THREE.Color('#6F8B68');
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const nx = x / rx;
    const nz = z / rz;

    // Costa irregolare frastagliata con noise
    const coastWarp = (fbm3D(nx * 1.35 + seed, 0, nz * 1.35, 3, seed) - 0.5) * 0.46;
    const dist = Math.hypot(nx, nz) + coastWarp;

    let y = -2.2;
    if (dist < 1.18) {
      const falloff = Math.max(0, 1.0 - dist / 1.18);
      const smoothProfile = Math.pow(falloff, sandy ? 1.15 : 0.82);
      const ridge = ridged3D(x * 0.14 + seed, 0.4, z * 0.14, 4, seed + 13);
      const detail = (fbm3D(x * 0.32, 0, z * 0.32 + seed, 3, seed + 23) - 0.5) * 1.3;

      let rawH = smoothProfile * height * (0.72 + ridge * 0.56) + detail * falloff;
      // Altopiano opzionale per appoggiare edifici/fari in modo naturale
      if (plateau > 0 && dist < plateau) {
        const flatTarget = height * 0.78;
        const blend = 1.0 - dist / plateau;
        rawH = rawH * (1 - blend * 0.75) + flatTarget * (blend * 0.75);
      }
      y = -1.4 + rawH;
    }
    pos.setY(i, y);

    // Vertex color blending (sabbia calda / roccia ocra / macchia mediterranea)
    if (sandy) {
      const tRock = Math.max(0, Math.min(1, (y - height * 0.45) / (height * 0.5)));
      cTmp.copy(cSand).lerp(cRock, tRock * 0.65);
    } else {
      const grassPatch = fbm3D(x * 0.25 + 4, y * 0.2, z * 0.25, 3, seed + 41);
      const tGrass = Math.max(0, Math.min(1, (y - 2.2) / Math.max(2, height * 0.6))) * (grassPatch > 0.46 ? 0.72 : 0.12);
      cTmp.copy(cRock).lerp(cMoss, tGrass);
    }
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = sandy ? mats.sand : mats.granite;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = !sandy;
  return mesh;
}

// Montagna costiera scultorea con creste erosion-ridged (stile Igloo.inc ma mediterranea dorata!)
export function createSculptedPeakMountain(mats, radius, height, seed = 77) {
  const segs = 56;
  const geo = new THREE.PlaneGeometry(radius * 2.5, radius * 2.5, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color('#7C7667');
  const cMid = new THREE.Color('#A89B82');
  const cSlopeGreen = new THREE.Color('#667E5D');
  const cSummit = new THREE.Color('#EFE3C6');
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z) / radius;
    const warp = (fbm3D(x * 0.06, 0, z * 0.06, 3, seed) - 0.5) * 0.35;
    const d = r + warp;

    let y = -2.4;
    if (d < 1.25) {
      const f = Math.max(0, 1.0 - d / 1.25);
      // Profilo piramidale scolpito con profondi canaloni d'erosione (ridged multifractal)
      const ridge1 = ridged3D(x * 0.085 + seed, 0.2, z * 0.085, 5, seed + 3);
      const ridge2 = ridged3D(x * 0.19, 1.2, z * 0.19 + seed, 3, seed + 17);
      const peakCurve = Math.pow(f, 1.35) * height;
      const shoulder = Math.exp(-Math.pow((x + radius * 0.45) / (radius * 0.42), 2) - Math.pow((z - radius * 0.12) / (radius * 0.45), 2)) * height * 0.48;
      y = -1.6 + (peakCurve + shoulder) * (0.62 + ridge1 * 0.52 + ridge2 * 0.14);
    }
    pos.setY(i, y);

    const hn = Math.max(0, Math.min(1, y / height));
    const veg = fbm3D(x * 0.16, y * 0.1, z * 0.16, 3, seed + 51);
    cTmp.copy(cBase).lerp(cMid, Math.min(1, hn * 1.4));
    if (hn > 0.08 && hn < 0.52 && veg > 0.46) {
      cTmp.lerp(cSlopeGreen, 0.45 * (1 - Math.abs(hn - 0.28) * 3.5));
    }
    if (hn > 0.62) {
      cTmp.lerp(cSummit, Math.min(1, (hn - 0.62) / 0.35) * 0.72);
    }
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mats.granite);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Bitta d'ormeggio in ferro/acciaio scuro per moli e porti
export function createBollard(mats) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 10), mats.steelDark);
  plate.position.y = 0.05;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.55, 10), mats.steelDark);
  stem.position.y = 0.34;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.14, 10), mats.steelDark);
  cap.position.y = 0.64;
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.52, 8), mats.steel);
  pin.rotation.z = Math.PI / 2;
  pin.position.y = 0.46;
  g.add(plate, stem, cap, pin);
  return g;
}

// Cavo d'ormeggio catenaria realistico tra due punti 3D
export function createCatenaryRope(mats, pA, pB, sag = 0.65, radius = 0.04) {
  const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
  const geo = new THREE.TubeGeometry(curve, 14, radius, 6, false);
  return new THREE.Mesh(geo, mats.rope);
}

// Albero mediterraneo organico (tronco curvo + chioma morbida multi-lobo)
export function createOrganicTree(mats, type = 'pine', scale = 1, seed = 1) {
  const g = new THREE.Group();
  if (type === 'cypress') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.5, 8), mats.woodDark);
    trunk.position.y = 0.75;
    g.add(trunk);
    for (let i = 0; i < 4; i++) {
      const r = 0.72 - i * 0.13;
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), i % 2 === 0 ? mats.pine : mats.sage);
      lobe.scale.set(0.85, 1.65, 0.85);
      lobe.position.set(Math.sin(seed + i) * 0.08, 1.8 + i * 0.85, Math.cos(seed + i) * 0.08);
      g.add(lobe);
    }
  } else {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.28, 1.4, 0.1),
      new THREE.Vector3(0.12, 2.75, -0.08)
    );
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.16, 7, false), mats.woodDark);
    g.add(trunk);
    const lobes = [
      [0.12, 2.9, -0.05, 1.45, 0.56, 1.35, mats.pine],
      [-0.78, 2.65, 0.45, 1.05, 0.48, 0.98, mats.sage],
      [0.85, 2.72, -0.35, 1.12, 0.5, 1.02, mats.olive],
      [0.05, 3.25, 0.2, 0.95, 0.45, 0.9, mats.sage]
    ];
    lobes.forEach(([lx, ly, lz, sx, sy, sz, m]) => {
      const c = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), m);
      c.scale.set(sx, sy, sz);
      c.position.set(lx, ly, lz);
      g.add(c);
    });
  }
  g.scale.setScalar(scale);
  setShadowFlags(g, true, true);
  return g;
}

// Stormo di gabbiani in volo circolare
export function createSeagullFlock(scene, profile) {
  const count = profile.gullCount;
  const wingGeo = new THREE.BufferGeometry();
  const verts = new Float32Array([
    0, 0, 0.28,  -1.0, 0.24, -0.08,  0, 0, -0.22,
    0, 0, 0.28,   0, 0, -0.22,       1.0, 0.24, -0.08
  ]);
  wingGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  wingGeo.computeVertexNormals();

  const gullMat = new THREE.MeshStandardMaterial({
    color: '#FAF8F2',
    roughness: 0.7,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.InstancedMesh(wingGeo, gullMat, count);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const gulls = Array.from({ length: count }, (_, i) => ({
    cx: (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 8),
    cy: 12 + (i % 5) * 3.5,
    cz: -15 - i * 42,
    radius: 8 + (i % 4) * 3.5,
    speed: 0.38 + (i % 3) * 0.14,
    phase: i * 1.45
  }));

  const dummy = new THREE.Object3D();

  function update(time) {
    for (let i = 0; i < count; i++) {
      const b = gulls[i];
      const ang = time * b.speed + b.phase;
      dummy.position.set(
        b.cx + Math.cos(ang) * b.radius,
        b.cy + Math.sin(time * 2.2 + b.phase) * 0.7,
        b.cz + Math.sin(ang) * b.radius
      );
      dummy.rotation.set(0, -ang, Math.sin(time * 6.5 + b.phase) * 0.24);
      dummy.scale.setScalar(0.9);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, update };
}

// Promontori lontani velati dalla foschia dorata + boe di rotta
export function createDistantCoastBackdrop(scene, mats, stops) {
  const rockGeo = new THREE.IcosahedronGeometry(1, 2);
  const pos = rockGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = ridged3D(x * 1.6, y * 1.6, z * 1.6, 3, 91);
    const s = 0.75 + n * 0.45;
    pos.setXYZ(i, x * s, y * s, z * s);
  }
  rockGeo.computeVertexNormals();

  const count = 24;
  const headlands = new THREE.InstancedMesh(rockGeo, mats.granitePlain, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const z = 12 - i * 24;
    const x = side * (62 + (i % 4) * 18);
    const sx = 12 + (i % 4) * 6;
    const sy = 4.5 + (i % 5) * 3.4;
    const sz = 10 + ((i + 1) % 4) * 5;
    dummy.position.set(x, sy * 0.22 - 1.5, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(0, i * 0.85, 0);
    dummy.updateMatrix();
    headlands.setMatrixAt(i, dummy.matrix);
  }
  headlands.instanceMatrix.needsUpdate = true;
  scene.add(headlands);

  // Boe nautiche metalliche con segnale luminoso lungo il canale
  const buoyGeo = new THREE.CylinderGeometry(0.18, 0.44, 1.3, 10);
  const buoyCount = 14;
  const buoys = new THREE.InstancedMesh(buoyGeo, mats.coral, buoyCount);
  const buoyList = [];
  for (let i = 0; i < buoyCount; i++) {
    const frac = (i / Math.max(1, buoyCount - 1)) * 0.84;
    const si = Math.min(stops.length - 2, Math.floor(frac * (stops.length - 1)));
    const lf = frac * (stops.length - 1) - si;
    const a = stops[si].route;
    const b = stops[si + 1].route;
    const bx = a[0] + (b[0] - a[0]) * lf + (i % 2 === 0 ? 8.2 : -8.2);
    const bz = a[2] + (b[2] - a[2]) * lf - 5;
    buoyList.push({ x: bx, z: bz, phase: i * 0.9 });
    dummy.position.set(bx, 0.4, bz);
    dummy.scale.setScalar(1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    buoys.setMatrixAt(i, dummy.matrix);
  }
  buoys.instanceMatrix.needsUpdate = true;
  scene.add(buoys);

  function update(time) {
    for (let i = 0; i < buoyList.length; i++) {
      const bp = buoyList[i];
      dummy.position.set(bp.x, 0.36 + Math.sin(time * 1.9 + bp.phase) * 0.22, bp.z);
      dummy.rotation.set(Math.sin(time * 1.5 + bp.phase) * 0.15, 0, Math.cos(time * 1.7 + bp.phase) * 0.15);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      buoys.setMatrixAt(i, dummy.matrix);
    }
    buoys.instanceMatrix.needsUpdate = true;
  }

  return { headlands, buoys, update };
}
