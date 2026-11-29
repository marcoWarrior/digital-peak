// ─────────────────────────────────────────────────────────────────────────
//  04-ecommerce.js — Tappa 4: ECOMMERCE & CRO (La Baia del Mercato sul Mare)
//  Banchina in calcestruzzo/pietra vissuta sull'acqua con carrello della
//  spesa in acciaio cromato a griglia dettagliata, ruote in gomma, casse
//  in legno listellate, tendone costiero e nastro trasportatore a rulli.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import {
  createSculptedCoastalIsland,
  createOrganicTree,
  createBollard,
  setShadowFlags
} from './_factory.js';

function createRealisticShoppingCart(mats) {
  const cart = new THREE.Group();

  // Telaio inferiore tubolare cromato
  const tubeR = 0.055;
  const sideFrameGeo = new THREE.CylinderGeometry(tubeR, tubeR, 3.4, 8);
  sideFrameGeo.rotateZ(Math.PI / 2);
  for (const fz of [-0.95, 0.95]) {
    const f = new THREE.Mesh(sideFrameGeo, mats.chrome);
    f.position.set(0, 0.78, fz);
    cart.add(f);
  }
  const crossGeo = new THREE.CylinderGeometry(tubeR, tubeR, 1.95, 8);
  crossGeo.rotateX(Math.PI / 2);
  for (const fx of [-1.55, 1.55]) {
    const c = new THREE.Mesh(crossGeo, mats.chrome);
    c.position.set(fx, 0.78, 0);
    cart.add(c);
  }

  // 4 ruote pivottanti dettagliate (pneumatico in gomma + cerchio acciaio + forcella)
  const tireGeo = new THREE.TorusGeometry(0.28, 0.09, 8, 16);
  const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.18, 10);
  hubGeo.rotateX(Math.PI / 2);
  const forkGeo = new THREE.BoxGeometry(0.12, 0.42, 0.24);
  for (const wx of [-1.25, 1.25]) {
    for (const wz of [-0.92, 0.92]) {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, 0.36, wz);
      wGroup.add(new THREE.Mesh(tireGeo, mats.rubber));
      wGroup.add(new THREE.Mesh(hubGeo, mats.chrome));
      const fork = new THREE.Mesh(forkGeo, mats.steelDark);
      fork.position.y = 0.24;
      wGroup.add(fork);
      cart.add(wGroup);
    }
  }

  // Montanti diagonali di supporto cesto
  const strutGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.35, 8);
  for (const sz of [-0.95, 0.95]) {
    const st = new THREE.Mesh(strutGeo, mats.chrome);
    st.position.set(-1.35, 1.35, sz);
    st.rotation.z = -0.32;
    cart.add(st);
  }

  // Griglia metallica fitta del cesto (barre orizzontali + montanti verticali)
  const basketY0 = 1.68;
  const basketH = 1.95;
  const wireHLong = new THREE.CylinderGeometry(0.032, 0.032, 3.7, 6);
  wireHLong.rotateZ(Math.PI / 2);
  const wireHShort = new THREE.CylinderGeometry(0.032, 0.032, 2.25, 6);
  wireHShort.rotateX(Math.PI / 2);
  const wireV = new THREE.CylinderGeometry(0.028, 0.028, basketH, 6);

  // Griglia orizzontale (5 livelli)
  for (let lv = 0; lv < 5; lv++) {
    const y = basketY0 + (lv / 4) * basketH;
    for (const cz of [-1.1, 1.1]) {
      const w = new THREE.Mesh(wireHLong, mats.chrome);
      w.position.set(0.15, y, cz);
      cart.add(w);
    }
    for (const cx of [-1.7, 2.0]) {
      const w = new THREE.Mesh(wireHShort, mats.chrome);
      w.position.set(cx, y, 0);
      cart.add(w);
    }
  }
  // Griglia verticale (8 aste sui fianchi + 5 su fronte/retro)
  for (let i = 0; i <= 7; i++) {
    const x = -1.7 + (i / 7) * 3.7;
    for (const cz of [-1.1, 1.1]) {
      const v = new THREE.Mesh(wireV, mats.chrome);
      v.position.set(x, basketY0 + basketH * 0.5, cz);
      cart.add(v);
    }
    // Griglia sul fondo del cesto
    const bot = new THREE.Mesh(wireHShort, mats.chrome);
    bot.position.set(x, basketY0, 0);
    cart.add(bot);
  }
  for (let j = 1; j < 5; j++) {
    const z = -1.1 + (j / 5) * 2.2;
    for (const cx of [-1.7, 2.0]) {
      const v = new THREE.Mesh(wireV, mats.chrome);
      v.position.set(cx, basketY0 + basketH * 0.5, z);
      cart.add(v);
    }
  }

  // Maniglia ergonomica corallo/acciaio
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.4, 12), mats.coral);
  handleBar.rotation.x = Math.PI / 2;
  handleBar.position.set(-2.35, 3.95, 0);
  cart.add(handleBar);

  const armGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8);
  for (const cz of [-1.1, 1.1]) {
    const arm = new THREE.Mesh(armGeo, mats.chrome);
    arm.position.set(-2.0, 3.78, cz);
    arm.rotation.z = 0.72;
    cart.add(arm);
  }

  // Pacchi curati dentro il carrello
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.98, 1.05), mats.wood);
  box1.position.set(0.55, 2.22, -0.22);
  box1.rotation.y = 0.22;
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.9), mats.turquoise);
  box2.position.set(-0.52, 2.34, 0.32);
  box2.rotation.y = -0.18;
  const box3 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.82, 0.82), mats.gold);
  box3.position.set(0.18, 3.08, 0.14);
  box3.rotation.y = 0.42;
  cart.add(box1, box2, box3);

  return cart;
}

function createWoodenCrate(mats, size = 1.1) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(size * 0.92, size * 0.92, size * 0.92), mats.wood);
  g.add(core);
  const frameGeo = new THREE.BoxGeometry(size, size * 0.14, size);
  const topB = new THREE.Mesh(frameGeo, mats.woodDark);
  topB.position.y = size * 0.43;
  const botB = new THREE.Mesh(frameGeo, mats.woodDark);
  botB.position.y = -size * 0.43;
  g.add(topB, botB);
  return g;
}

export function createEcommerceLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Scogliera costiera + grande banchina in calcestruzzo/pietra affacciata sul canale
  const coast = createSculptedCoastalIsland(mats, 12.0, 14.0, 3.2, {
    seed: 64,
    sandy: true,
    plateau: 0.32,
    segs: 32
  });
  coast.position.set(-4.8, 0, 0);
  group.add(coast);

  const tree = createOrganicTree(mats, 'pine', 1.15, 31);
  tree.position.set(-8.8, 2.6, -7.0);
  group.add(tree);

  // Banchina a blocchi di pietra/cemento (come nella reference!)
  const quay = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.1, 18.6), mats.limestone);
  quay.position.set(2.2, 0.95, 0);
  const coping = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.24, 19.0), mats.granitePlain);
  coping.position.set(2.2, 2.02, 0);
  group.add(quay, coping);

  // Bitte in ferro sui bordi della banchina
  for (const bz of [-7.8, -1.5, 6.8]) {
    const b = createBollard(mats);
    b.position.set(7.4, 2.14, bz);
    group.add(b);
  }

  // 2. Carrello della spesa cromato realistico in primo piano sulla banchina
  const cart = createRealisticShoppingCart(mats);
  cart.position.set(3.2, 2.14, -3.5);
  cart.rotation.y = 0.44;
  cart.scale.setScalar(1.1);
  group.add(cart);

  // Casse in legno listellate impilate accanto al nastro (come nella reference!)
  const proceduralCrates = new THREE.Group();
  const cratePositions = [
    [0.2, 2.74, 0.6, 1.2, 0.12],
    [1.55, 2.68, 1.1, 1.05, -0.22],
    [0.5, 3.85, 0.85, 0.98, 0.35],
    [-1.4, 2.74, 2.2, 1.18, -0.08]
  ];
  cratePositions.forEach(([cx, cy, cz, cs, ry]) => {
    const cr = createWoodenCrate(mats, cs);
    cr.position.set(cx, cy, cz);
    cr.rotation.y = ry;
    proceduralCrates.add(cr);
  });
  group.add(proceduralCrates);

  // 3. Bancarella mercato mediterraneo con tendone a strisce
  const stall = new THREE.Group();
  stall.position.set(-1.6, 2.14, -5.2);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 5.4), mats.wood);
  counter.position.y = 0.68;
  stall.add(counter);
  const poleGeo = new THREE.CylinderGeometry(0.07, 0.08, 3.4, 8);
  for (const pz of [-2.4, 2.4]) {
    const p = new THREE.Mesh(poleGeo, mats.steel);
    p.position.set(1.2, 1.7, pz);
    stall.add(p);
  }
  for (let s = 0; s < 6; s++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.14, 0.92),
      s % 2 === 0 ? mats.coral : mats.white
    );
    strip.position.set(0.2, 3.35, -2.3 + s * 0.92);
    strip.rotation.z = -0.22;
    stall.add(strip);
  }
  group.add(stall);

  // 4. Nastro trasportatore industriale a rulli con pacchi fluidi verso la chiatta
  const conveyor = new THREE.Group();
  conveyor.position.set(3.4, 2.62, 5.0);

  const sideRailGeo = new THREE.BoxGeometry(10.8, 0.36, 0.18);
  for (const rz of [-1.05, 1.05]) {
    const rail = new THREE.Mesh(sideRailGeo, mats.steelDark);
    rail.position.set(0, 0.05, rz);
    conveyor.add(rail);
  }
  // Gambe d'appoggio metalliche
  const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.65, 6);
  for (const lx of [-4.2, 0, 4.2]) {
    for (const lz of [-0.95, 0.95]) {
      const leg = new THREE.Mesh(legGeo, mats.steelDark);
      leg.position.set(lx, -0.3, lz);
      conveyor.add(leg);
    }
  }
  // Rulli in acciaio cromato
  const rollerGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.92, 10);
  rollerGeo.rotateX(Math.PI / 2);
  for (let r = -6; r <= 6; r++) {
    const roller = new THREE.Mesh(rollerGeo, mats.chrome);
    roller.position.set(r * 0.82, 0.1, 0);
    conveyor.add(roller);
  }

  // Pacchi che scorrono senza attriti lungo il nastro
  const movingBoxes = [];
  const boxTypes = [mats.wood, mats.gold, mats.turquoise, mats.coral, mats.plaster];
  for (let b = 0; b < 5; b++) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.84, 0.96), boxTypes[b % boxTypes.length]);
    box.position.y = 0.68;
    conveyor.add(box);
    movingBoxes.push({ mesh: box, offset: b / 5 });
  }
  group.add(conveyor);

  // Chiatta d'attracco in legno/acciaio pronta a ricevere la merce
  const barge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.9, 5.6), mats.navy);
  barge.position.set(10.8, 0.35, 5.0);
  const bargeDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 5.2), mats.wood);
  bargeDeck.position.set(10.8, 0.84, 5.0);
  group.add(barge, bargeDeck);

  setShadowFlags(group, true, true);

  // Casse fotogrammetriche CC0 Poly Haven + slot opzionale assets/models/cart.glb
  if (modelLoader) {
    modelLoader.placePolyHaven('wooden_crate_01', group, { x: 0.2, y: 2.14, z: 0.6, height: 1.22, rotY: 0.12, hideOnReady: proceduralCrates });
    modelLoader.placePolyHaven('wooden_crate_01', group, { x: 1.55, y: 2.14, z: 1.1, height: 1.08, rotY: -0.24 });
    modelLoader.placePolyHaven('wooden_crate_01', group, { x: 0.55, y: 3.36, z: 0.85, height: 0.98, rotY: 0.38 });
    modelLoader.placePolyHaven('Barrel_02', group, { x: -1.4, y: 2.14, z: 2.2, height: 1.1, rotY: 0.6 });

    const cartSlot = new THREE.Group();
    cartSlot.position.set(3.2, 2.14, -3.5);
    group.add(cartSlot);
    modelLoader.mountHeroSlot('cart', cartSlot, cart, { targetHeight: 4.0, rotYDeg: 25 });
  }

  function update(time) {
    for (let i = 0; i < movingBoxes.length; i++) {
      const mb = movingBoxes[i];
      const u = (time * 0.25 + mb.offset) % 1;
      mb.mesh.position.x = -4.6 + u * 9.2;
      mb.mesh.position.y = 0.68 + Math.sin(u * Math.PI) * 0.05;
    }
    const bob = Math.sin(time * 1.9) * 0.14;
    barge.position.y = 0.35 + bob;
    bargeDeck.position.y = 0.84 + bob;
  }

  return { group, update };
}
