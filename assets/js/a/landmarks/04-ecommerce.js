// ─────────────────────────────────────────────────────────────────────────
//  04-ecommerce.js — Tappa 4: ECOMMERCE & CRO (La Baia del Mercato sul Mare)
//  Banchina attrezzata come mercato costiero: grande carrello della spesa
//  stilizzato, tendoni a strisce, casse di merci, insegne offerte e un
//  nastro trasportatore fluido che carica pacchi senza intoppi.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound, createMediterraneanTree } from './_factory.js';

function createGiantShoppingCart(mats) {
  const cart = new THREE.Group();

  // Base telaio + 4 ruote
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.2), mats.steelDark);
  base.position.set(0, 0.85, 0);
  cart.add(base);

  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10);
  wheelGeo.rotateX(Math.PI / 2);
  for (const wx of [-1.2, 1.2]) {
    for (const wz of [-0.95, 0.95]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.navy);
      wheel.position.set(wx, 0.42, wz);
      cart.add(wheel);
    }
  }

  // Cesto trapezoidale aperto con barre stilizzate
  const basketBottom = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 2.3), mats.steel);
  basketBottom.position.set(0.1, 1.75, 0);
  cart.add(basketBottom);

  const railGeoLong = new THREE.BoxGeometry(3.9, 0.16, 0.16);
  const railGeoShort = new THREE.BoxGeometry(0.16, 0.16, 2.45);
  const postGeo = new THREE.CylinderGeometry(0.09, 0.09, 2.1, 6);

  // Montanti verticali del cesto
  const corners = [
    [-1.7, -1.1], [1.9, -1.1],
    [-1.7, 1.1], [1.9, 1.1]
  ];
  corners.forEach(([cx, cz]) => {
    const p = new THREE.Mesh(postGeo, mats.steel);
    p.position.set(cx, 2.7, cz);
    cart.add(p);
  });

  // Barre orizzontali laterali e frontali/posteriori
  for (const h of [2.4, 3.1, 3.7]) {
    for (const cz of [-1.1, 1.1]) {
      const r = new THREE.Mesh(railGeoLong, mats.steel);
      r.position.set(0.1, h, cz);
      cart.add(r);
    }
    for (const cx of [-1.7, 1.9]) {
      const r = new THREE.Mesh(railGeoShort, mats.steel);
      r.position.set(cx, h, 0);
      cart.add(r);
    }
  }

  // Maniglia corallo iconica
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.55, 8), mats.coral);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(-2.35, 4.15, 0);
  cart.add(handle);

  const armGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.05, 6);
  for (const cz of [-1.1, 1.1]) {
    const arm = new THREE.Mesh(armGeo, mats.steelDark);
    arm.position.set(-2.02, 3.9, cz);
    arm.rotation.z = 0.72;
    cart.add(arm);
  }

  // Pacchi colorati dentro il carrello (simbolo conversione)
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.1), mats.gold);
  p1.position.set(0.55, 2.35, -0.25);
  p1.rotation.y = 0.2;
  cart.add(p1);

  const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.9), mats.turquoise);
  p2.position.set(-0.55, 2.5, 0.35);
  p2.rotation.y = -0.18;
  cart.add(p2);

  const p3 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), mats.coral);
  p3.position.set(0.2, 3.25, 0.2);
  p3.rotation.y = 0.45;
  cart.add(p3);

  return cart;
}

export function createEcommerceLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Baia + banchina mercato affacciata verso il surfista (+X)
  const island = createIslandMound(mats, 12.5, 14.0, 3.0, true);
  island.position.set(-3.5, 0, 0);
  group.add(island);

  const quay = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.6, 18.0), mats.limestone);
  quay.position.set(2.0, 0.95, 0);
  group.add(quay);

  const tree = createMediterraneanTree(mats, 'pine', 1.15);
  tree.position.set(-7.5, 2.4, -7.2);
  group.add(tree);

  // 2. Grande Carrello della Spesa stilizzato in primo piano sulla banchina
  const cart = createGiantShoppingCart(mats);
  cart.position.set(3.2, 1.78, -3.2);
  cart.rotation.y = 0.42;
  cart.scale.setScalar(1.12);
  group.add(cart);

  // 3. Bancarelle del mercato costiero con tendoni a strisce
  const stallPositions = [
    { x: -1.8, z: -5.2, mat: mats.coral },
    { x: -1.8, z: 1.5, mat: mats.turquoise }
  ];
  stallPositions.forEach((st) => {
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 4.4), mats.wood);
    counter.position.set(st.x, 2.45, st.z);
    group.add(counter);

    const postGeo = new THREE.CylinderGeometry(0.09, 0.09, 3.2, 5);
    for (const dz of [-2.0, 2.0]) {
      const post = new THREE.Mesh(postGeo, mats.white);
      post.position.set(st.x + 1.1, 3.3, st.z + dz);
      group.add(post);
    }
    // Tendone inclinato a strisce alternate
    for (let s = 0; s < 5; s++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.16, 0.92),
        s % 2 === 0 ? st.mat : mats.white
      );
      strip.position.set(st.x + 0.25, 4.95, st.z - 1.85 + s * 0.92);
      strip.rotation.z = -0.22;
      group.add(strip);
    }
  });

  // Insegna "OFFERTE / CRO" stilizzata (cartello giallo dorato sul palo)
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 6), mats.navy);
  signPost.position.set(5.6, 4.2, -7.5);
  group.add(signPost);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.8, 3.4), mats.gold);
  signBoard.position.set(5.6, 6.2, -7.5);
  signBoard.rotation.y = 0.25;
  group.add(signBoard);

  // 4. Nastro trasportatore fluido che carica pacchi senza intoppi verso il mare
  const conveyor = new THREE.Group();
  conveyor.position.set(3.2, 2.1, 4.8);

  const beltFrame = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.45, 2.0), mats.steelDark);
  conveyor.add(beltFrame);

  // Rulli del nastro
  const rollerGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.85, 8);
  rollerGeo.rotateX(Math.PI / 2);
  for (let r = -4; r <= 4; r++) {
    const roller = new THREE.Mesh(rollerGeo, mats.steel);
    roller.position.set(r * 1.15, 0.22, 0);
    conveyor.add(roller);
  }

  // Pacchi in scorrimento continuo senza attriti
  const boxColors = [mats.gold, mats.coral, mats.turquoise, mats.white];
  const movingBoxes = [];
  for (let b = 0; b < 5; b++) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.9, 1.05),
      boxColors[b % boxColors.length]
    );
    box.position.y = 0.8;
    conveyor.add(box);
    movingBoxes.push({ mesh: box, offset: b / 5 });
  }
  group.add(conveyor);

  // Chiatta pronta a ricevere i pacchi a fine nastro
  const barge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, 5.2), mats.navy);
  barge.position.set(10.4, 0.35, 4.8);
  group.add(barge);

  function update(time) {
    // Pacchi che scorrono fluidamente sul nastro
    for (let i = 0; i < movingBoxes.length; i++) {
      const mb = movingBoxes[i];
      const u = (time * 0.28 + mb.offset) % 1;
      mb.mesh.position.x = -4.6 + u * 9.2;
      mb.mesh.position.y = 0.78 + Math.sin(u * Math.PI) * 0.08;
    }
    // Leggero dondolio della chiatta sull'acqua
    barge.position.y = 0.32 + Math.sin(time * 2.0) * 0.14;
    signBoard.rotation.y = 0.25 + Math.sin(time * 1.4) * 0.1;
  }

  return { group, update };
}
