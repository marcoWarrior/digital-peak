// ─────────────────────────────────────────────────────────────────────────
//  02-strategy.js — Tappa 2: STRATEGY & DNA
//  Promontorio roccioso, faro bianco e rosso con fascio di luce dorata
//  rotante e rosa dei venti scolpita nella pietra a pelo d'acqua.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound, createRock, createMediterraneanTree } from './_factory.js';

export function createStrategyLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Promontorio granitico a due livelli
  const baseCliff = createIslandMound(mats, 10.5, 11.5, 5.4, false);
  group.add(baseCliff);

  const upperCliff = createIslandMound(mats, 6.2, 6.5, 4.2, false);
  upperCliff.position.set(-1.2, 3.6, -1.0);
  group.add(upperCliff);

  const tree1 = createMediterraneanTree(mats, 'cypress', 1.25);
  tree1.position.set(-5.8, 3.8, 3.2);
  group.add(tree1);
  const tree2 = createMediterraneanTree(mats, 'pine', 1.0);
  tree2.position.set(3.8, 3.4, -4.8);
  group.add(tree2);

  // 2. Faro classico a fasce bianche e rosse
  const lighthouse = new THREE.Group();
  lighthouse.position.set(-1.0, 5.8, -0.8);

  const bands = [
    { rTop: 2.05, rBot: 2.35, h: 2.2, y: 1.1, mat: mats.white },
    { rTop: 1.8, rBot: 2.05, h: 2.0, y: 3.2, mat: mats.coral },
    { rTop: 1.56, rBot: 1.8, h: 2.0, y: 5.2, mat: mats.white },
    { rTop: 1.35, rBot: 1.56, h: 2.0, y: 7.2, mat: mats.coral },
    { rTop: 1.22, rBot: 1.35, h: 1.6, y: 9.0, mat: mats.white }
  ];
  bands.forEach((b) => {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(b.rTop, b.rBot, b.h, 10), b.mat);
    seg.position.y = b.y;
    lighthouse.add(seg);
  });

  // Ballatoio superiore
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.5, 0.45, 10), mats.navy);
  gallery.position.y = 10.0;
  lighthouse.add(gallery);

  // Lanterna illuminata
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.7, 8), mats.goldGlow);
  lantern.position.y = 11.05;
  lighthouse.add(lantern);

  // Cupola rossa con pinnacolo
  const dome = new THREE.Mesh(new THREE.ConeGeometry(1.38, 1.6, 8), mats.coral);
  dome.position.y = 12.65;
  lighthouse.add(dome);

  // Casetta del guardiano accanto al faro
  const house = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.8), mats.white);
  house.position.set(2.8, 1.1, 1.8);
  lighthouse.add(house);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.4, 4), mats.terracotta);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(2.8, 2.9, 1.8);
  lighthouse.add(roof);

  // Fascio di luce dorata rotante
  const beamRig = new THREE.Group();
  beamRig.position.y = 11.1;
  const coneGeo = new THREE.ConeGeometry(4.4, 26, 12, 1, true);
  coneGeo.translate(0, -13, 0);
  coneGeo.rotateZ(Math.PI / 2);

  const beam1 = new THREE.Mesh(coneGeo, mats.beamGlow);
  beamRig.add(beam1);
  const beam2 = new THREE.Mesh(coneGeo, mats.beamGlow);
  beam2.rotation.y = Math.PI;
  beamRig.add(beam2);
  lighthouse.add(beamRig);

  group.add(lighthouse);

  // 3. Rosa dei Venti scolpita nella pietra a pelo d'acqua (verso il surfista, +X)
  const compass = new THREE.Group();
  compass.position.set(10.8, 0.32, 6.2);

  const stoneDisc = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 0.55, 16), mats.limestone);
  compass.add(stoneDisc);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.16, 6, 20), mats.graniteDark);
  ringOuter.rotation.x = Math.PI / 2;
  ringOuter.position.y = 0.34;
  compass.add(ringOuter);

  // 4 punte cardinali grandi + 4 diagonali
  const starMainGeo = new THREE.ConeGeometry(0.65, 3.8, 4);
  starMainGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const ptr = new THREE.Mesh(starMainGeo, i === 0 ? mats.coral : mats.navy);
    const angle = (i * Math.PI) / 2;
    ptr.position.set(Math.sin(angle) * 2.0, 0.46, Math.cos(angle) * 2.0);
    ptr.rotation.y = angle;
    compass.add(ptr);
  }
  const starDiagGeo = new THREE.ConeGeometry(0.42, 2.5, 4);
  starDiagGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const ptr = new THREE.Mesh(starDiagGeo, mats.gold);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    ptr.position.set(Math.sin(angle) * 1.45, 0.42, Math.cos(angle) * 1.45);
    ptr.rotation.y = angle;
    compass.add(ptr);
  }

  // Ago dorato rotante al centro
  const needle = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), mats.goldGlow);
  needle.scale.set(0.7, 1.3, 0.7);
  needle.position.y = 0.9;
  compass.add(needle);

  group.add(compass);

  const r = createRock(mats, 1.6, true);
  r.position.set(6.5, 0.4, 9.5);
  group.add(r);

  function update(time) {
    beamRig.rotation.y = time * 0.55;
    needle.rotation.y = -time * 0.9;
    compass.position.y = 0.28 + Math.sin(time * 1.4) * 0.14;
  }

  return { group, update };
}
