// ─────────────────────────────────────────────────────────────────────────
//  03-leadgen.js — Tappa 3: LEAD GEN B2B
//  Porto commerciale ordinato, molo centrale d'attracco, radar portuale
//  rotante, boe guida luminose e imbarcazioni/cargo convergenti.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound, createMediterraneanTree } from './_factory.js';

function createStylizedBoat(mats, isCargo) {
  const b = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(isCargo ? 1.6 : 1.15, 0.65, isCargo ? 3.8 : 2.7),
    isCargo ? mats.navy : mats.white
  );
  hull.position.y = 0.3;
  b.add(hull);

  const prow = new THREE.Mesh(
    new THREE.ConeGeometry(isCargo ? 0.85 : 0.62, 1.25, 4),
    isCargo ? mats.coral : mats.turquoise
  );
  prow.rotation.x = -Math.PI / 2;
  prow.rotation.z = Math.PI / 4;
  prow.position.set(0, 0.35, isCargo ? -2.4 : -1.8);
  b.add(prow);

  if (isCargo) {
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.7, 1.2), mats.gold);
    c1.position.set(0, 0.95, -0.4);
    b.add(c1);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.7, 1.0), mats.turquoise);
    c2.position.set(0, 0.95, 0.85);
    b.add(c2);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.25, 0.8), mats.white);
    bridge.position.set(0, 1.2, 1.45);
    b.add(bridge);
  } else {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 5), mats.woodDark);
    mast.position.set(0, 1.8, -0.1);
    b.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.2, 3), mats.white);
    sail.scale.set(0.2, 1, 1);
    sail.position.set(0, 1.9, 0.15);
    b.add(sail);
  }
  return b;
}

export function createLeadGenLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Base portuale e scogliera frangiflutti
  const harborLand = createIslandMound(mats, 12.5, 13.5, 3.4, false);
  harborLand.position.set(4.2, 0, 0);
  group.add(harborLand);

  const tree = createMediterraneanTree(mats, 'pine', 1.1);
  tree.position.set(9.5, 2.4, -5.2);
  group.add(tree);

  // Banchina principale in pietra chiara + molo centrale sporgente
  const quay = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.6, 17.5), mats.limestone);
  quay.position.set(0.5, 1.0, 0);
  group.add(quay);

  const centralPier = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.1, 3.6), mats.wood);
  centralPier.position.set(-7.5, 0.9, 0);
  group.add(centralPier);

  // Magazzino portuale pulito con tetto turchese
  const depot = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.0, 7.2), mats.white);
  depot.position.set(2.2, 3.2, -3.5);
  group.add(depot);
  const depotRoof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.45, 7.6), mats.turquoise);
  depotRoof.position.set(2.2, 4.9, -3.5);
  group.add(depotRoof);

  // 2. Torre Radar Portuale (intercetta le rotte in arrivo)
  const radarTower = new THREE.Group();
  radarTower.position.set(1.5, 1.8, 5.2);

  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 6.2, 8), mats.white);
  towerBase.position.y = 3.1;
  radarTower.add(towerBase);

  const towerRoom = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.5, 1.6, 8), mats.navy);
  towerRoom.position.y = 6.8;
  radarTower.add(towerRoom);

  const radarDishGroup = new THREE.Group();
  radarDishGroup.position.y = 8.4;
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.4, 0.45, 10), mats.turquoise);
  dish.rotation.x = Math.PI / 2.3;
  radarDishGroup.add(dish);
  const dishTip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), mats.goldGlow);
  dishTip.position.set(0, 0.3, 0.8);
  radarDishGroup.add(dishTip);
  radarTower.add(radarDishGroup);

  // Anello radar pulsante a pelo d'acqua
  const radarRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.05, 24),
    new THREE.MeshBasicMaterial({ color: '#00D8FF', side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
  );
  radarRing.rotation.x = -Math.PI / 2;
  radarRing.position.set(-8.5, 0.22, 0);
  group.add(radarRing);

  group.add(radarTower);

  // 3. Boe luminose lungo il canale di ingresso
  for (let i = 0; i < 4; i++) {
    const buoy = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 1.0, 6), mats.gold);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mats.cyanGlow);
    cap.position.y = 0.65;
    buoy.add(body, cap);
    buoy.position.set(-12.5 + i * 2.2, 0.45, i % 2 === 0 ? -4.5 : 4.5);
    group.add(buoy);
  }

  // 4. Imbarcazioni che convergono verso il molo centrale
  const boats = [
    { mesh: createStylizedBoat(mats, true), start: [-19, 0.1, -9.5], end: [-10.5, 0.1, -3.2], speed: 0.11, phase: 0.0 },
    { mesh: createStylizedBoat(mats, false), start: [-20, 0.1, 10.0], end: [-10.2, 0.1, 3.4], speed: 0.13, phase: 0.45 },
    { mesh: createStylizedBoat(mats, true), start: [-16, 0.1, 15.5], end: [-8.0, 0.1, 4.8], speed: 0.09, phase: 0.72 }
  ];
  boats.forEach((b) => group.add(b.mesh));

  function update(time) {
    radarDishGroup.rotation.y = time * 1.6;
    const pulse = (time * 0.45) % 1;
    radarRing.scale.setScalar(0.8 + pulse * 3.8);
    radarRing.material.opacity = (1 - pulse) * 0.65;

    for (let i = 0; i < boats.length; i++) {
      const b = boats[i];
      const u = (time * b.speed + b.phase) % 1;
      const ease = 1 - Math.pow(1 - u, 2);
      const x = b.start[0] + (b.end[0] - b.start[0]) * ease;
      const z = b.start[2] + (b.end[2] - b.start[2]) * ease;
      b.mesh.position.set(x, 0.12 + Math.sin(time * 2.2 + i) * 0.14, z);
      b.mesh.lookAt(
        position[0] + b.end[0],
        position[1] + 0.12,
        position[2] + b.end[2]
      );
    }
  }

  return { group, update };
}
