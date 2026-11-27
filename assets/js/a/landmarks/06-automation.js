// ─────────────────────────────────────────────────────────────────────────
//  06-automation.js — Tappa 6: AUTOMATION & WEB
//  Canale costiero ingegnerizzato con pale eoliche marine, bracci meccanici
//  sincronizzati e chiuse automatizzate che si aprono fluidamente al
//  passaggio del surfista trasformando le onde in energia veloce.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound } from './_factory.js';

function createWindTurbine(mats, height = 14) {
  const t = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 2.2, 8), mats.gold);
  base.position.y = 0.8;
  t.add(base);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, height, 8), mats.white);
  mast.position.y = height * 0.5 + 1.6;
  t.add(mast);

  const hub = new THREE.Group();
  hub.position.set(0, height + 1.6, 0.55);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), mats.turquoise);
  hub.add(nose);

  const bladeGeo = new THREE.BoxGeometry(0.45, 5.4, 0.14);
  bladeGeo.translate(0, 2.7, 0);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(bladeGeo, mats.white);
    blade.rotation.z = (b * Math.PI * 2) / 3;
    hub.add(blade);
  }
  t.add(hub);
  return { group: t, hub };
}

export function createAutomationLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Due moli ingegnerizzati ai lati del canale di passaggio del surfista
  const leftBank = createIslandMound(mats, 8.5, 13.0, 3.2, false);
  leftBank.position.set(-15.5, 0, 0);
  group.add(leftBank);

  const rightBank = createIslandMound(mats, 8.5, 13.0, 3.2, false);
  rightBank.position.set(15.5, 0, 0);
  group.add(rightBank);

  // Muri laterali del canale
  const wallGeo = new THREE.BoxGeometry(3.2, 3.2, 22.0);
  const wallL = new THREE.Mesh(wallGeo, mats.limestone);
  wallL.position.set(-9.6, 1.4, 0);
  const wallR = new THREE.Mesh(wallGeo, mats.limestone);
  wallR.position.set(9.6, 1.4, 0);
  group.add(wallL, wallR);

  // Arco/ponte sopraelevato di controllo del canale
  const archSpan = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.85, 2.4), mats.steel);
  archSpan.position.set(0, 9.2, -3.0);
  group.add(archSpan);

  const pillarGeo = new THREE.BoxGeometry(1.6, 8.2, 2.4);
  const pilL = new THREE.Mesh(pillarGeo, mats.navy);
  pilL.position.set(-9.6, 5.1, -3.0);
  const pilR = new THREE.Mesh(pillarGeo, mats.navy);
  pilR.position.set(9.6, 5.1, -3.0);
  group.add(pilL, pilR);

  // Barra luminosa di stato sul portale
  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.35, 0.35), mats.cyanGlow);
  statusBar.position.set(0, 9.2, -1.7);
  group.add(statusBar);

  // 2. Chiuse automatizzate che si aprono al passaggio del surfista
  const gateL = new THREE.Group();
  gateL.position.set(-8.0, 0.2, 2.5);
  const leafL = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.4, 0.65), mats.turquoise);
  leafL.position.set(3.8, 1.7, 0);
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 0.72), mats.gold);
  stripeL.position.set(3.8, 2.9, 0);
  gateL.add(leafL, stripeL);
  group.add(gateL);

  const gateR = new THREE.Group();
  gateR.position.set(8.0, 0.2, 2.5);
  const leafR = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.4, 0.65), mats.turquoise);
  leafR.position.set(-3.8, 1.7, 0);
  const stripeR = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 0.72), mats.gold);
  stripeR.position.set(-3.8, 2.9, 0);
  gateR.add(leafR, stripeR);
  group.add(gateR);

  // 3. Bracci meccanici sincronizzati sui due moli
  const arms = [];
  for (const side of [-1, 1]) {
    const armRoot = new THREE.Group();
    armRoot.position.set(side * 10.2, 3.1, 6.2);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.8, 8), mats.navy);
    armRoot.add(pedestal);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.8, 0.55), mats.coral);
    boom.position.set(0, 2.4, 0);
    boom.rotation.z = side * 0.35;
    armRoot.add(boom);
    const jib = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 0.42), mats.gold);
    jib.position.set(-side * 2.2, 4.5, 0);
    armRoot.add(jib);
    group.add(armRoot);
    arms.push({ root: armRoot, side });
  }

  // 4. Pale eoliche marine eleganti ai lati
  const turbines = [
    { ...createWindTurbine(mats, 13), x: -19.5, z: -6.5, speed: 1.45 },
    { ...createWindTurbine(mats, 15.5), x: 18.8, z: -9.5, speed: 1.25 },
    { ...createWindTurbine(mats, 11.5), x: -17.0, z: 8.5, speed: 1.6 }
  ];
  turbines.forEach((tb) => {
    tb.group.position.set(tb.x, 0, tb.z);
    group.add(tb.group);
  });

  let gateOpen = 0;

  function update(time, surferPos) {
    // Rotazione fluida delle pale eoliche
    for (let i = 0; i < turbines.length; i++) {
      turbines[i].hub.rotation.z = -time * turbines[i].speed;
    }
    // Movimento sincronizzato dei bracci meccanici
    for (let i = 0; i < arms.length; i++) {
      arms[i].root.rotation.y = Math.sin(time * 0.9) * 0.45 * arms[i].side;
    }
    // Apertura fluida automatica delle chiuse quando il surfista si avvicina!
    let targetOpen = 0.25 + (Math.sin(time * 0.8) * 0.5 + 0.5) * 0.25;
    if (surferPos) {
      const distZ = Math.abs(surferPos.z - position[2]);
      if (distZ < 55) {
        targetOpen = 1.0;
      }
    }
    gateOpen += (targetOpen - gateOpen) * 0.08;
    const angle = gateOpen * (Math.PI * 0.46);
    gateL.rotation.y = angle;
    gateR.rotation.y = -angle;
  }

  return { group, update };
}
