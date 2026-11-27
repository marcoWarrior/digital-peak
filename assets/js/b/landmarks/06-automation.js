// ─────────────────────────────────────────────────────────────────────────
//  06-automation.js — Tappa 6: AUTOMATION & WEB (Cantieri & Chiuse)
//  Canale ingegnerizzato in calcestruzzo/pietra ai due lati della rotta,
//  pale eoliche marine affusolate, bracci idraulici sincronizzati,
//  portale metallico e chiuse automatizzate che si aprono al passaggio.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import {
  createSculptedCoastalIsland,
  createBollard,
  setShadowFlags
} from './_factory.js';

function createSleekWindTurbine(mats, height = 14) {
  const t = new THREE.Group();
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 2.0, 14), mats.gold);
  collar.position.y = 0.8;
  t.add(collar);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.58, height, 14), mats.white);
  mast.position.y = height * 0.5 + 1.5;
  t.add(mast);

  const nacelle = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.2, 6, 10), mats.white);
  nacelle.rotation.x = Math.PI / 2;
  nacelle.position.set(0, height + 1.55, -0.1);
  t.add(nacelle);

  const hub = new THREE.Group();
  hub.position.set(0, height + 1.55, 0.72);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 12), mats.steel);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.28;
  hub.add(nose);

  // 3 pale aerodinamiche affusolate
  const bladeGeo = new THREE.CylinderGeometry(0.08, 0.34, 5.8, 8);
  bladeGeo.scale(1.0, 1.0, 0.24);
  bladeGeo.translate(0, 2.9, 0);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(bladeGeo, mats.white);
    blade.rotation.z = (b * Math.PI * 2) / 3;
    blade.rotation.y = 0.14;
    hub.add(blade);
  }
  t.add(hub);
  return { group: t, hub };
}

export function createAutomationLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Sponde scolpite e banchine del canale ingegnerizzato
  const leftBank = createSculptedCoastalIsland(mats, 8.8, 13.5, 3.0, {
    seed: 103,
    sandy: false,
    plateau: 0.4,
    segs: 28
  });
  leftBank.position.set(-16.2, 0, 0);
  const rightBank = createSculptedCoastalIsland(mats, 8.8, 13.5, 3.0, {
    seed: 109,
    sandy: false,
    plateau: 0.4,
    segs: 28
  });
  rightBank.position.set(16.2, 0, 0);
  group.add(leftBank, rightBank);

  // Moli gemelli in pietra/calcestruzzo con coronamento in granito
  const wallGeo = new THREE.BoxGeometry(4.0, 3.0, 23.0);
  const capGeo = new THREE.BoxGeometry(4.3, 0.26, 23.4);
  for (const sx of [-10.0, 10.0]) {
    const w = new THREE.Mesh(wallGeo, mats.limestone);
    w.position.set(sx, 1.25, 0);
    const c = new THREE.Mesh(capGeo, mats.granitePlain);
    c.position.set(sx, 2.8, 0);
    group.add(w, c);
    for (const bz of [-8.5, 0, 8.5]) {
      const bl = createBollard(mats);
      bl.position.set(sx + (sx < 0 ? 1.5 : -1.5), 2.92, bz);
      group.add(bl);
    }
  }

  // Portale reticolare in acciaio spazzolato sopra il canale
  const trussMain = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.72, 2.2), mats.steel);
  trussMain.position.set(0, 9.4, -3.2);
  const trussTop = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.28, 2.4), mats.steelDark);
  trussTop.position.set(0, 10.15, -3.2);
  const pillarGeo = new THREE.BoxGeometry(1.4, 7.6, 2.0);
  const pilL = new THREE.Mesh(pillarGeo, mats.steelDark);
  pilL.position.set(-10.0, 6.4, -3.2);
  const pilR = new THREE.Mesh(pillarGeo, mats.steelDark);
  pilR.position.set(10.0, 6.4, -3.2);
  const beaconBar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 0.28), mats.cyanGlow);
  beaconBar.position.set(0, 9.4, -2.05);
  group.add(trussMain, trussTop, pilL, pilR, beaconBar);

  // 2. Chiuse idrauliche automatizzate (acciaio spazzolato + fasce oro + pistoni)
  const gateL = new THREE.Group();
  gateL.position.set(-8.0, 0.15, 2.4);
  const leafL = new THREE.Mesh(new THREE.BoxGeometry(7.7, 3.6, 0.68), mats.steel);
  leafL.position.set(3.85, 1.8, 0);
  const bandL = new THREE.Mesh(new THREE.BoxGeometry(7.72, 0.45, 0.74), mats.gold);
  bandL.position.set(3.85, 3.1, 0);
  const ribGeo = new THREE.BoxGeometry(0.28, 3.6, 0.84);
  for (const rx of [1.4, 3.8, 6.2]) {
    const rib = new THREE.Mesh(ribGeo, mats.steelDark);
    rib.position.set(rx, 1.8, 0);
    gateL.add(rib);
  }
  gateL.add(leafL, bandL);
  group.add(gateL);

  const gateR = new THREE.Group();
  gateR.position.set(8.0, 0.15, 2.4);
  const leafR = new THREE.Mesh(new THREE.BoxGeometry(7.7, 3.6, 0.68), mats.steel);
  leafR.position.set(-3.85, 1.8, 0);
  const bandR = new THREE.Mesh(new THREE.BoxGeometry(7.72, 0.45, 0.74), mats.gold);
  bandR.position.set(-3.85, 3.1, 0);
  for (const rx of [-1.4, -3.8, -6.2]) {
    const rib = new THREE.Mesh(ribGeo, mats.steelDark);
    rib.position.set(rx, 1.8, 0);
    gateR.add(rib);
  }
  gateR.add(leafR, bandR);
  group.add(gateR);

  // 3. Bracci idraulici sincronizzati sui due moli
  const arms = [];
  for (const side of [-1, 1]) {
    const armRoot = new THREE.Group();
    armRoot.position.set(side * 10.2, 2.95, 6.4);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.9, 12), mats.steelDark);
    base.position.y = 0.45;
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.0, 0.55), mats.coral);
    boom.position.set(0, 2.8, 0);
    boom.rotation.z = side * 0.34;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.0, 8), mats.chrome);
    piston.position.set(-side * 0.55, 1.9, 0);
    piston.rotation.z = side * 0.16;
    const jib = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.38, 0.38), mats.gold);
    jib.position.set(-side * 2.3, 4.9, 0);
    armRoot.add(base, boom, piston, jib);
    group.add(armRoot);
    arms.push({ root: armRoot, side });
  }

  // 4. Cluster di pale eoliche marine snelle sui due moli (come nella reference!)
  const turbines = [
    { ...createSleekWindTurbine(mats, 12.5), x: -12.6, z: -8.5, speed: 1.4 },
    { ...createSleekWindTurbine(mats, 15.0), x: -17.5, z: -4.2, speed: 1.2 },
    { ...createSleekWindTurbine(mats, 13.8), x: 12.6, z: -7.5, speed: 1.5 },
    { ...createSleekWindTurbine(mats, 11.8), x: 16.5, z: 3.5, speed: 1.32 }
  ];
  turbines.forEach((tb) => {
    tb.group.position.set(tb.x, 1.2, tb.z);
    group.add(tb.group);
  });

  setShadowFlags(group, true, true);

  // Scogli fotogrammetrici e botti sui moli (Poly Haven CC0)
  if (modelLoader) {
    modelLoader.placePolyHaven('rock_07', group, { x: -16.2, y: -0.4, z: 6.8, size: 7.8, rotY: 0.7 });
    modelLoader.placePolyHaven('rock_09', group, { x: 16.5, y: -0.4, z: -6.2, size: 8.2, rotY: -0.9 });
    modelLoader.placePolyHaven('Barrel_02', group, { x: -10.8, y: 2.94, z: -6.2, height: 1.05, rotY: 0.4 });
    modelLoader.placePolyHaven('Barrel_02', group, { x: 10.8, y: 2.94, z: 4.2, height: 1.05, rotY: 1.5 });
  }

  let gateOpen = 0;

  function update(time, surferPos) {
    for (let i = 0; i < turbines.length; i++) {
      turbines[i].hub.rotation.z = -time * turbines[i].speed;
    }
    for (let i = 0; i < arms.length; i++) {
      arms[i].root.rotation.y = Math.sin(time * 0.85) * 0.42 * arms[i].side;
    }
    let targetOpen = 0.22 + (Math.sin(time * 0.75) * 0.5 + 0.5) * 0.25;
    if (surferPos) {
      if (Math.abs(surferPos.z - position[2]) < 56) targetOpen = 1.0;
    }
    gateOpen += (targetOpen - gateOpen) * 0.08;
    const ang = gateOpen * (Math.PI * 0.46);
    gateL.rotation.y = ang;
    gateR.rotation.y = -ang;
  }

  return { group, update };
}
