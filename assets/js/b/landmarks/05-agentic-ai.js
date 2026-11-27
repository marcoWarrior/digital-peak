// ─────────────────────────────────────────────────────────────────────────
//  05-agentic-ai.js — Tappa 5: AGENTIC AI (Lo Scoglio del Robot Navigatore)
//  Scoglio granitico FBM scosceso in mezzo al mare con un robot navigatore
//  amichevole in metallo spazzolato e ceramica seduto sulla roccia, giunti
//  meccanici sferici, binocolo con lenti ottiche riflettenti e segnali AI.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createSculptedRock, setShadowFlags } from './_factory.js';

export function createAgenticAiLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  const detail = profile ? profile.rockDetail : 3;

  // 1. Faraglione / isolotto granitico FBM scolpito con scogli minori attorno
  const mainRock = createSculptedRock(mats, 6.2, 5.4, 6.4, 73, detail);
  mainRock.position.set(0, 1.4, 0);
  const subRock1 = createSculptedRock(mats, 4.2, 3.2, 3.8, 81, detail);
  subRock1.position.set(4.8, 0.6, -3.4);
  const subRock2 = createSculptedRock(mats, 3.6, 2.6, 3.4, 89, detail);
  subRock2.position.set(-4.6, 0.4, 3.6);
  const subRock3 = createSculptedRock(mats, 2.8, 2.0, 2.5, 95, Math.max(2, detail - 1));
  subRock3.position.set(2.2, 0.2, 5.4);
  group.add(mainRock, subRock1, subRock2, subRock3);

  // 2. Robot Navigatore in metallo spazzolato e ceramica seduto sullo scoglio
  const robot = new THREE.Group();
  robot.position.set(-0.6, 5.45, 0.4);
  robot.rotation.y = -Math.PI * 0.42;

  // Bacino + busto metallico spazzolato arrotondato
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.65, 16), mats.robotJoint);
  pelvis.position.y = 0.35;
  robot.add(pelvis);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 1.05, 8, 16), mats.steel);
  torso.position.y = 1.6;
  robot.add(torso);

  // Pettorale in ceramica bianca + nucleo ottico cyan
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.12, 0.42), mats.robotBody);
  chestPlate.position.set(0, 1.72, 0.88);
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 18), mats.chrome);
  coreRing.position.set(0, 1.74, 1.11);
  const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), mats.cyanGlow);
  coreOrb.position.set(0, 1.74, 1.1);
  robot.add(chestPlate, coreRing, coreOrb);

  // Gambe articolate con giunti sferici in titanio sedute a penzoloni dallo scoglio
  const jointGeo = new THREE.SphereGeometry(0.28, 10, 10);
  const thighGeo = new THREE.CylinderGeometry(0.26, 0.22, 1.15, 12);
  const shinGeo = new THREE.CylinderGeometry(0.21, 0.18, 1.18, 12);
  const footGeo = new THREE.BoxGeometry(0.46, 0.26, 0.82);

  for (const side of [-1, 1]) {
    const hip = new THREE.Mesh(jointGeo, mats.robotJoint);
    hip.position.set(side * 0.56, 0.25, 0.42);
    const thigh = new THREE.Mesh(thighGeo, mats.steel);
    thigh.position.set(side * 0.58, 0.12, 1.02);
    thigh.rotation.x = Math.PI * 0.42;
    const knee = new THREE.Mesh(jointGeo, mats.robotJoint);
    knee.position.set(side * 0.58, -0.02, 1.62);
    const shin = new THREE.Mesh(shinGeo, mats.steel);
    shin.position.set(side * 0.58, -0.64, 1.72);
    shin.rotation.x = -0.14;
    const foot = new THREE.Mesh(footGeo, mats.robotJoint);
    foot.position.set(side * 0.58, -1.26, 1.94);
    robot.add(hip, thigh, knee, shin, foot);
  }

  // Collo articolato + Testa girevole con visiera ottica e binocolo
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.45, 12), mats.robotJoint);
  neck.position.y = 2.75;
  robot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.45, 0);

  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.98, 18, 14), mats.steel);
  headShell.scale.set(1.12, 0.92, 0.96);
  headGroup.add(headShell);

  // Visiera scura riflettente con lenti/occhi luminosi
  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 0.34), mats.robotLens);
  visor.position.set(0, 0.04, 0.78);
  headGroup.add(visor);

  const eyeGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const eyeL = new THREE.Mesh(eyeGeo, mats.cyanGlow);
  eyeL.position.set(-0.36, 0.06, 0.95);
  const eyeR = new THREE.Mesh(eyeGeo, mats.cyanGlow);
  eyeR.position.set(0.36, 0.06, 0.95);
  headGroup.add(eyeL, eyeR);

  // Binocolo dettagliato (doppio barilotto in ottone/acciaio + lenti ottiche riflettenti)
  const binoGroup = new THREE.Group();
  binoGroup.position.set(0, 0.02, 1.28);
  const barrelGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.92, 12);
  barrelGeo.rotateX(Math.PI / 2);
  const lensGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12);
  lensGeo.rotateX(Math.PI / 2);

  for (const bx of [-0.34, 0.34]) {
    const barrel = new THREE.Mesh(barrelGeo, mats.steelDark);
    barrel.position.x = bx;
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 16), mats.brass);
    brassRing.position.set(bx, 0, 0.42);
    const lens = new THREE.Mesh(lensGeo, mats.robotLens);
    lens.position.set(bx, 0, 0.45);
    binoGroup.add(barrel, brassRing, lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.36), mats.brass);
  binoGroup.add(bridge);
  headGroup.add(binoGroup);

  // Antenna sensore con sfera dorata in cima alla testa
  const antMast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 1.25, 8), mats.chrome);
  antMast.position.y = 1.38;
  const antDish = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 16), mats.brass);
  antDish.rotation.x = Math.PI / 2;
  antDish.position.y = 1.62;
  const antOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), mats.goldGlow);
  antOrb.position.y = 2.08;
  headGroup.add(antMast, antDish, antOrb);
  robot.add(headGroup);

  // Braccia articolate con giunti sferici (entrambe reggono il binocolo come nella reference!)
  const upperArmGeo = new THREE.CylinderGeometry(0.2, 0.18, 0.95, 10);
  const foreArmGeo = new THREE.CylinderGeometry(0.17, 0.15, 0.92, 10);
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 1.18, 2.25, 0.1);
    const shoulder = new THREE.Mesh(jointGeo, mats.robotJoint);
    const upper = new THREE.Mesh(upperArmGeo, mats.steel);
    upper.position.set(side * 0.18, 0.18, 0.42);
    upper.rotation.set(-1.15, 0, -side * 0.32);
    const elbow = new THREE.Mesh(jointGeo, mats.robotJoint);
    elbow.scale.setScalar(0.82);
    elbow.position.set(side * 0.32, 0.38, 0.85);
    const fore = new THREE.Mesh(foreArmGeo, mats.steel);
    fore.position.set(side * -0.1, 0.86, 1.12);
    fore.rotation.set(-0.52, 0, side * 0.58);
    arm.add(shoulder, upper, elbow, fore);
    robot.add(arm);
    arms.push(arm);
  }

  setShadowFlags(robot, true, true);
  group.add(robot);

  // 3. Anelli segnale AI eleganti che tracciano la corrente più veloce
  const signalRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.15 + i * 0.72, 0.065, 8, 24),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#5EEAF0' : '#FFE082',
        transparent: true,
        opacity: 0.6
      })
    );
    ring.position.set(-6.0 - i * 3.4, 2.4 - i * 0.42, 1.2 - i * 2.2);
    ring.rotation.y = Math.PI * 0.35;
    group.add(ring);
    signalRings.push({ mesh: ring, phase: i * 0.33 });
  }

  // Scogli fotogrammetrici CC0 Poly Haven + slot opzionale assets/models/robot.glb
  if (modelLoader) {
    modelLoader.placePolyHaven('rock_09', group, { x: 0.0, y: -0.8, z: 0.0, size: 12.2, rotY: 0.4, hideOnReady: mainRock });
    modelLoader.placePolyHaven('rock_07', group, { x: 4.8, y: -0.6, z: -3.4, size: 7.4, rotY: 1.6, hideOnReady: subRock1 });
    modelLoader.placePolyHaven('rock_09', group, { x: -4.6, y: -0.5, z: 3.6, size: 6.2, rotY: -1.1, hideOnReady: subRock2 });

    const robotSlot = new THREE.Group();
    robotSlot.position.set(-0.6, 5.45, 0.4);
    robotSlot.rotation.y = -Math.PI * 0.42;
    group.add(robotSlot);
    modelLoader.mountHeroSlot('robot', robotSlot, robot, { targetHeight: 4.2 });
  }

  function update(time) {
    headGroup.rotation.y = Math.sin(time * 0.82) * 0.38;
    headGroup.rotation.x = Math.sin(time * 0.55) * 0.08;
    antDish.rotation.z = time * 1.4;
    arms[0].rotation.y = Math.sin(time * 0.82) * 0.12;
    arms[1].rotation.y = Math.sin(time * 0.82) * 0.12;

    for (let i = 0; i < signalRings.length; i++) {
      const sr = signalRings[i];
      const p = (time * 0.6 + sr.phase) % 1;
      sr.mesh.scale.setScalar(0.85 + p * 0.55);
      sr.mesh.material.opacity = Math.sin(p * Math.PI) * 0.65;
    }
  }

  return { group, update };
}
