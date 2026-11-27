// ─────────────────────────────────────────────────────────────────────────
//  05-agentic-ai.js — Tappa 5: AGENTIC AI (Lo Scoglio del Robot Navigatore)
//  Isolotto roccioso in mezzo al mare con un piccolo robot amichevole
//  seduto sullo scoglio, dotato di binocolo, antenna e segnali luminosi
//  che indicano al surfista la corrente più veloce.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound, createRock } from './_factory.js';

export function createAgenticAiLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Isolotto roccioso / faraglione naturale in mezzo al mare
  const base = createIslandMound(mats, 8.2, 8.8, 4.6, false);
  group.add(base);

  const rockSeat = createRock(mats, 3.6, false);
  rockSeat.position.set(-0.6, 3.1, 0.4);
  group.add(rockSeat);

  const sideRock1 = createRock(mats, 2.2, true);
  sideRock1.position.set(4.5, 1.4, -3.5);
  group.add(sideRock1);
  const sideRock2 = createRock(mats, 1.6, false);
  sideRock2.position.set(-5.2, 0.9, 4.2);
  group.add(sideRock2);

  // 2. Piccolo Robot Navigatore amichevole seduto sullo scoglio (rivolto verso il surfista -X)
  const robot = new THREE.Group();
  robot.position.set(-0.8, 5.25, 0.4);
  robot.rotation.y = -Math.PI * 0.42;

  // Busto arrotondato bianco-perla
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 2.1, 8), mats.robotBody);
  torso.position.y = 1.2;
  robot.add(torso);

  // Pannello pettorale con nucleo luminoso turchese
  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.cyanGlow);
  chestCore.position.set(0, 1.3, 1.25);
  robot.add(chestCore);

  // Gambe sedute a penzoloni dallo scoglio
  const legGeo = new THREE.CapsuleGeometry(0.32, 1.15, 3, 6);
  const legL = new THREE.Mesh(legGeo, mats.robotJoint);
  legL.position.set(-0.55, 0.05, 1.1);
  legL.rotation.x = 0.85;
  robot.add(legL);

  const legR = new THREE.Mesh(legGeo, mats.robotJoint);
  legR.position.set(0.55, 0.05, 1.1);
  legR.rotation.x = 0.72;
  robot.add(legR);

  // Testa girevole con visiera e occhi luminosi amichevoli
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.95, 0);

  const headBox = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 1.65), mats.robotBody);
  headGroup.add(headBox);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.2), mats.navy);
  visor.position.set(0, 0.05, 0.8);
  headGroup.add(visor);

  const eyeGeo = new THREE.SphereGeometry(0.18, 6, 6);
  const eyeL = new THREE.Mesh(eyeGeo, mats.cyanGlow);
  eyeL.position.set(-0.42, 0.08, 0.92);
  const eyeR = new THREE.Mesh(eyeGeo, mats.cyanGlow);
  eyeR.position.set(0.42, 0.08, 0.92);
  headGroup.add(eyeL, eyeR);

  // Binocolo sollevato verso l'orizzonte
  const binoGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.95, 8);
  binoGeo.rotateX(Math.PI / 2);
  const binoL = new THREE.Mesh(binoGeo, mats.gold);
  binoL.position.set(-0.36, -0.02, 1.38);
  const binoR = new THREE.Mesh(binoGeo, mats.gold);
  binoR.position.set(0.36, -0.02, 1.38);
  headGroup.add(binoL, binoR);

  // Antenna parabolica/sfera in cima alla testa
  const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.2, 6), mats.robotJoint);
  antStem.position.y = 1.25;
  headGroup.add(antStem);

  const antOrb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), mats.goldGlow);
  antOrb.position.y = 1.95;
  headGroup.add(antOrb);

  robot.add(headGroup);

  // Braccio sinistro che regge il binocolo, braccio destro che indica la rotta al surfista!
  const armGeo = new THREE.CapsuleGeometry(0.25, 1.25, 3, 6);
  const armLeft = new THREE.Mesh(armGeo, mats.robotBody);
  armLeft.position.set(-1.35, 2.05, 0.65);
  armLeft.rotation.set(-0.95, 0, -0.45);
  robot.add(armLeft);

  const armRight = new THREE.Mesh(armGeo, mats.robotBody);
  armRight.position.set(1.55, 1.95, 0.45);
  armRight.rotation.set(-0.45, 0, -1.15);
  robot.add(armRight);

  group.add(robot);

  // 3. Anelli segnale AI che indicano la corrente più veloce sull'acqua
  const signalRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.1 + i * 0.7, 0.08, 6, 18),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#2EE6FF' : '#FFE066',
        transparent: true,
        opacity: 0.75
      })
    );
    ring.position.set(-5.8 - i * 3.4, 2.2 - i * 0.4, 1.2 - i * 2.2);
    ring.rotation.y = Math.PI * 0.35;
    group.add(ring);
    signalRings.push({ mesh: ring, phase: i * 0.33 });
  }

  function update(time) {
    // Il robot scruta dolcemente l'orizzonte e muove l'antenna
    headGroup.rotation.y = Math.sin(time * 0.9) * 0.36;
    headGroup.rotation.x = Math.sin(time * 0.6) * 0.08;
    chestCore.rotation.y = time * 1.4;
    armRight.rotation.z = -1.12 + Math.sin(time * 2.2) * 0.14;

    for (let i = 0; i < signalRings.length; i++) {
      const sr = signalRings[i];
      const p = (time * 0.65 + sr.phase) % 1;
      sr.mesh.scale.setScalar(0.85 + p * 0.55);
      sr.mesh.material.opacity = Math.sin(p * Math.PI) * 0.8;
    }
  }

  return { group, update };
}
