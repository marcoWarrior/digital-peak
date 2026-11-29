// ─────────────────────────────────────────────────────────────────────────
//  03-leadgen.js — Tappa 3: LEAD GEN B2B (Il Porto Commerciale & Molo)
//  Borgo portuale mediterraneo con banchina in pietra, bitte, cavi
//  d'ormeggio catenaria, traliccio radar metallico rotante, boe luminose
//  e pescherecci/cargo con scafi sagomati convergenti verso il molo.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import {
  createSculptedCoastalIsland,
  createOrganicTree,
  createBollard,
  createCatenaryRope,
  setShadowFlags
} from './_factory.js';

function createDetailedVessel(mats, isCargo) {
  const b = new THREE.Group();

  // Scafo curvo sagomato (non un semplice parallelepipedo)
  const hullShape = new THREE.Shape();
  const w = isCargo ? 0.95 : 0.72;
  const l = isCargo ? 2.4 : 1.75;
  hullShape.moveTo(0, -l);
  hullShape.quadraticCurveTo(w, -l * 0.45, w * 0.92, l * 0.75);
  hullShape.lineTo(w * 0.65, l);
  hullShape.lineTo(-w * 0.65, l);
  hullShape.lineTo(-w * 0.92, l * 0.75);
  hullShape.quadraticCurveTo(-w, -l * 0.45, 0, -l);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: isCargo ? 0.78 : 0.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2
  });
  hullGeo.rotateX(Math.PI / 2);

  const hull = new THREE.Mesh(hullGeo, isCargo ? mats.navy : mats.white);
  hull.position.y = isCargo ? 0.76 : 0.54;
  b.add(hull);

  // Linea di galleggiamento rosso corallo
  const keelStripe = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.65, 0.16, l * 1.6),
    mats.coral
  );
  keelStripe.position.set(0, 0.22, 0.12);
  b.add(keelStripe);

  if (isCargo) {
    // Cabina di comando vetrata + carico container + alberetto
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.25, 1.1), mats.plaster);
    bridge.position.set(0, 1.32, 1.2);
    const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 0.85), mats.robotLens);
    bridgeGlass.position.set(0, 1.56, 1.1);
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.78, 1.2), mats.gold);
    c1.position.set(0, 1.12, -0.35);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.78, 0.9), mats.turquoise);
    c2.position.set(0, 1.12, -1.45);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.6, 6), mats.steel);
    mast.position.set(0, 2.55, 1.2);
    b.add(bridge, bridgeGlass, c1, c2, mast);
  } else {
    // Barca a vela mediterranea con albero, boma e vela leggermente gonfia
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 3.4, 8), mats.steel);
    mast.position.set(0, 2.2, -0.15);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.65, 6), mats.wood);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 1.05, 0.65);
    const sailGeo = new THREE.PlaneGeometry(1.5, 2.7, 4, 4);
    const sp = sailGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const u = (sp.getX(i) + 0.75) / 1.5;
      const v = (sp.getY(i) + 1.35) / 2.7;
      // Taglio triangolare + leggera pancia del vento
      sp.setX(i, sp.getX(i) * (1 - v * 0.82));
      sp.setZ(i, Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.22);
    }
    sailGeo.computeVertexNormals();
    const sail = new THREE.Mesh(sailGeo, mats.white);
    sail.rotation.y = Math.PI / 2;
    sail.position.set(0, 2.35, 0.45);
    b.add(mast, boom, sail);
  }

  setShadowFlags(b, true, true);
  return b;
}

export function createLeadGenLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Costa e borgo portuale mediterraneo
  const land = createSculptedCoastalIsland(mats, 13.5, 15.0, 4.2, {
    seed: 55,
    sandy: false,
    plateau: 0.45,
    segs: 34
  });
  land.position.set(5.0, 0, 0);
  group.add(land);

  const tree = createOrganicTree(mats, 'pine', 1.15, 23);
  tree.position.set(10.5, 3.4, -6.4);
  group.add(tree);

  // Banchina in pietra calcarea con bordo scolpito + molo centrale d'attracco
  const quay = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.85, 19.0), mats.limestone);
  quay.position.set(0.6, 1.0, 0);
  const centralPier = new THREE.Mesh(new THREE.BoxGeometry(11.2, 1.45, 3.9), mats.limestone);
  centralPier.position.set(-8.2, 0.82, 0);
  const pierTrim = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.25, 4.1), mats.woodDark);
  pierTrim.position.set(-8.2, 1.5, 0);
  group.add(quay, centralPier, pierTrim);

  // Bitte in ferro + cavi d'ormeggio lungo il molo
  const bollardCoords = [
    [-13.0, 1.55, -1.55], [-8.2, 1.55, -1.55], [-3.8, 1.55, -1.55],
    [-13.0, 1.55, 1.55], [-8.2, 1.55, 1.55], [-3.8, 1.55, 1.55]
  ];
  bollardCoords.forEach(([bx, by, bz]) => {
    const b = createBollard(mats);
    b.position.set(bx, by, bz);
    group.add(b);
  });
  group.add(
    createCatenaryRope(mats, new THREE.Vector3(-13.0, 2.0, -1.55), new THREE.Vector3(-8.2, 2.0, -1.55), 0.35, 0.035),
    createCatenaryRope(mats, new THREE.Vector3(-13.0, 2.0, 1.55), new THREE.Vector3(-8.2, 2.0, 1.55), 0.35, 0.035)
  );

  // Case portuali mediterranee calde (ispirate al borgo della reference)
  const bldgSpecs = [
    { x: 2.8, z: -5.6, w: 4.4, h: 4.2, d: 5.2, mat: mats.plaster, roof: mats.terracotta },
    { x: 3.4, z: -0.6, w: 3.8, h: 5.4, d: 4.0, mat: mats.limestone, roof: mats.terracotta },
    { x: 3.2, z: 4.2, w: 4.2, h: 3.6, d: 4.4, mat: mats.plaster, roof: mats.coral }
  ];
  bldgSpecs.forEach((bs) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(bs.w, bs.h, bs.d), bs.mat);
    body.position.set(bs.x, 1.9 + bs.h * 0.5, bs.z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(bs.w, bs.d) * 0.72, 1.35, 4), bs.roof);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(bs.x, 1.9 + bs.h + 0.65, bs.z);
    group.add(body, roof);
  });

  // 2. Traliccio Radar Portuale metallico (come nella reference)
  const radarTower = new THREE.Group();
  radarTower.position.set(-1.6, 1.9, 6.2);

  // 4 montanti inclinati a traliccio in acciaio spazzolato
  const legGeo = new THREE.CylinderGeometry(0.08, 0.13, 8.6, 6);
  for (const [lx, lz] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) {
    const leg = new THREE.Mesh(legGeo, mats.steel);
    leg.position.set(lx * 0.7, 4.2, lz * 0.7);
    leg.rotation.z = lx > 0 ? 0.08 : -0.08;
    leg.rotation.x = lz > 0 ? -0.08 : 0.08;
    radarTower.add(leg);
  }
  for (const ry of [2.2, 4.6, 7.0]) {
    const ring = new THREE.Mesh(new THREE.BoxGeometry(1.7 - ry * 0.1, 0.12, 1.7 - ry * 0.1), mats.coral);
    ring.position.y = ry;
    radarTower.add(ring);
  }
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.0, 0.35, 12), mats.steelDark);
  platform.position.y = 8.4;
  radarTower.add(platform);

  // Parabola radar metallica rotante
  const radarDishGroup = new THREE.Group();
  radarDishGroup.position.y = 9.4;
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.35, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.4), mats.chrome);
  dish.rotation.x = Math.PI * 0.58;
  const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mats.goldGlow);
  emitter.position.set(0, 0.25, 0.95);
  radarDishGroup.add(dish, emitter);
  radarTower.add(radarDishGroup);
  group.add(radarTower);

  setShadowFlags(group, true, true);

  // Onda sonar discreta a pelo d'acqua (senza ombre)
  const sonarRing = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 3.2, 32),
    new THREE.MeshBasicMaterial({ color: '#6CE8E0', side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
  );
  sonarRing.rotation.x = -Math.PI / 2;
  sonarRing.position.set(-10.0, 0.22, 0);
  group.add(sonarRing);

  // 3. Boe luminose lungo il canale
  for (let i = 0; i < 4; i++) {
    const buoy = new THREE.Group();
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.4, 1.05, 10), mats.coral);
    const bCap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mats.goldGlow);
    bCap.position.y = 0.68;
    buoy.add(bBody, bCap);
    buoy.position.set(-14.5 + i * 2.5, 0.42, i % 2 === 0 ? -4.8 : 4.8);
    group.add(buoy);
  }

  // 4. Imbarcazioni convergenti verso il molo centrale
  const boats = [
    { mesh: createDetailedVessel(mats, true), start: [-21, 0.1, -10.5], end: [-11.2, 0.1, -3.5], speed: 0.095, phase: 0.0 },
    { mesh: createDetailedVessel(mats, false), start: [-22, 0.1, 10.2], end: [-11.0, 0.1, 3.6], speed: 0.115, phase: 0.42 },
    { mesh: createDetailedVessel(mats, true), start: [-17, 0.1, 16.0], end: [-8.5, 0.1, 5.2], speed: 0.085, phase: 0.72 }
  ];
  boats.forEach((b) => group.add(b.mesh));

  // Prop portuali fotogrammetrici CC0 Poly Haven + slot opzionale assets/models/boat.glb
  if (modelLoader) {
    modelLoader.placePolyHaven('wooden_crate_01', group, { x: -1.8, y: 1.92, z: -4.2, height: 1.15, rotY: 0.25 });
    modelLoader.placePolyHaven('wooden_crate_01', group, { x: -0.4, y: 1.92, z: -3.6, height: 1.0, rotY: -0.4 });
    modelLoader.placePolyHaven('Barrel_02', group, { x: -4.8, y: 1.62, z: -1.1, height: 1.0, rotY: 0.5 });
    modelLoader.placePolyHaven('Barrel_02', group, { x: -5.7, y: 1.62, z: -0.8, height: 0.95, rotY: 1.8 });
    boats.forEach((b) => {
      const holder = new THREE.Group();
      const origChildren = [...b.mesh.children];
      origChildren.forEach((c) => holder.add(c));
      b.mesh.add(holder);
      modelLoader.mountHeroSlot('boat', b.mesh, holder, { targetSize: 5.6 });
    });
  }

  function update(time) {
    radarDishGroup.rotation.y = time * 1.45;
    const pulse = (time * 0.4) % 1;
    sonarRing.scale.setScalar(0.8 + pulse * 4.0);
    sonarRing.material.opacity = (1 - pulse) * 0.48;

    for (let i = 0; i < boats.length; i++) {
      const b = boats[i];
      const u = (time * b.speed + b.phase) % 1;
      const ease = 1 - Math.pow(1 - u, 2);
      const x = b.start[0] + (b.end[0] - b.start[0]) * ease;
      const z = b.start[2] + (b.end[2] - b.start[2]) * ease;
      b.mesh.position.set(x, 0.12 + Math.sin(time * 2.0 + i) * 0.14, z);
      b.mesh.lookAt(position[0] + b.end[0], position[1] + 0.12, position[2] + b.end[2]);
    }
  }

  return { group, update };
}
