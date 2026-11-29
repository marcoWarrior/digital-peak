// ─────────────────────────────────────────────────────────────────────────
//  05-agentic-ai.js — Tappa 07: AGENTIC AI (Lo Scoglio del Robot Navigatore)
//  Scoglio granitico in mezzo al mare con il robot navigatore seduto
//  perfettamente a contatto con la roccia reale (calcolato via Raycaster sia
//  sullo scoglio procedurale sia su rock_09 fotogrammetrico, senza anelli).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createSculptedRock, setShadowFlags } from './_factory.js';

export function createAgenticAiLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  const detail = profile ? profile.rockDetail : 3;

  // 1. Faraglione / isolotto granitico con scogli minori attorno
  const mainRock = createSculptedRock(mats, 5.4, 4.0, 5.8, 73, detail);
  mainRock.position.set(0, 1.0, 0);
  const subRock1 = createSculptedRock(mats, 4.2, 3.2, 3.8, 81, detail);
  subRock1.position.set(4.8, 0.6, -3.4);
  const subRock2 = createSculptedRock(mats, 3.6, 2.6, 3.4, 89, detail);
  subRock2.position.set(-4.6, 0.4, 3.6);
  const subRock3 = createSculptedRock(mats, 2.8, 2.0, 2.5, 95, Math.max(2, detail - 1));
  subRock3.position.set(2.2, 0.2, 5.4);
  group.add(mainRock, subRock1, subRock2, subRock3);

  // 2. Robot Navigatore in metallo spazzolato e ceramica seduto sullo scoglio
  const robot = new THREE.Group();
  robot.position.set(-0.6, 4.2, 0.4);
  robot.rotation.y = -Math.PI * 0.22;

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.65, 16), mats.robotJoint);
  pelvis.position.y = 0.35;
  robot.add(pelvis);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 1.05, 8, 16), mats.steel);
  torso.position.y = 1.6;
  robot.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.12, 0.42), mats.robotBody);
  chestPlate.position.set(0, 1.72, 0.88);
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 18), mats.chrome);
  coreRing.position.set(0, 1.74, 1.11);
  const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), mats.cyanGlow);
  coreOrb.position.set(0, 1.74, 1.1);
  robot.add(chestPlate, coreRing, coreOrb);

  // Gambe articolate sedute a penzoloni dallo scoglio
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

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.45, 12), mats.robotJoint);
  neck.position.y = 2.75;
  robot.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.45, 0);

  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.98, 18, 14), mats.steel);
  headShell.scale.set(1.12, 0.92, 0.96);
  headGroup.add(headShell);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.62, 0.34), mats.robotLens);
  visor.position.set(0, 0.04, 0.78);
  headGroup.add(visor);

  const eyeGeo = new THREE.SphereGeometry(0.16, 10, 10);
  const eyeL = new THREE.Mesh(eyeGeo, mats.cyanGlow);
  eyeL.position.set(-0.36, 0.06, 0.95);
  const eyeR = new THREE.Mesh(eyeGeo, mats.cyanGlow);
  eyeR.position.set(0.36, 0.06, 0.95);
  headGroup.add(eyeL, eyeR);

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

  const antMast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 1.25, 8), mats.chrome);
  antMast.position.y = 1.38;
  const antDish = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 16), mats.brass);
  antDish.rotation.x = Math.PI / 2;
  antDish.position.y = 1.62;
  const antOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), mats.goldGlow);
  antOrb.position.y = 2.08;
  headGroup.add(antMast, antDish, antOrb);
  robot.add(headGroup);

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

  const robotSlot = new THREE.Group();
  robotSlot.position.copy(robot.position);
  robotSlot.rotation.y = robot.rotation.y;
  group.add(robotSlot);

  // Appoggia esattamente il bacino del robot sulla sommità reale dello scoglio
  function seatRobotFlushOnRock(rockTarget) {
    if (!rockTarget) return;
    group.updateMatrixWorld(true);
    rockTarget.updateMatrixWorld(true);

    const raycaster = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const origin = new THREE.Vector3();

    // Cerca la seduta naturale più alta attorno al centro-fronte dello scoglio
    let bestScore = -Infinity;
    let bestX = -0.6;
    let bestZ = 0.4;
    let bestLocalY = 4.2;

    for (const lx of [-1.1, -0.85, -0.55]) {
      for (const lz of [0.45, 0.75, 1.05]) {
        origin.set(group.position.x + lx, group.position.y + 25, group.position.z + lz);
        raycaster.set(origin, down);
        const hits = raycaster.intersectObject(rockTarget, true);
        if (hits.length > 0) {
          const localY = hits[0].point.y - group.position.y;
          const score = localY + (-lx * 0.15 + lz * 0.18);
          if (score > bestScore) {
            bestScore = score;
            bestX = lx;
            bestZ = lz;
            bestLocalY = localY;
          }
        }
      }
    }

    // Campionamento a 5 punti sotto il bacino (raggio 0.35m) per evitare qualsiasi fessura d'aria!
    let minPelvisRockY = bestLocalY;
    for (const [ox, oz] of [[-0.32, 0], [0.32, 0], [0, -0.32], [0, 0.32]]) {
      origin.set(group.position.x + bestX + ox, group.position.y + 25, group.position.z + bestZ + oz);
      raycaster.set(origin, down);
      const h = raycaster.intersectObject(rockTarget, true);
      if (h.length > 0) {
        minPelvisRockY = Math.min(minPelvisRockY, h[0].point.y - group.position.y);
      }
    }

    // Incassa leggermente la base del bacino (-0.16m) nella roccia così è seduto saldamente!
    const finalY = minPelvisRockY - 0.16;
    robot.position.set(bestX, finalY, bestZ);
    robotSlot.position.set(bestX, finalY, bestZ);
  }

  // Seduta immediata sullo scoglio procedurale iniziale
  seatRobotFlushOnRock(mainRock);

  // Scogli fotogrammetrici CC0 Poly Haven: appena rock_09 è pronto, ricalcola l'appoggio esatto!
  if (modelLoader) {
    modelLoader
      .placePolyHaven('rock_09', group, {
        x: 0.0,
        y: -0.6,
        z: 0.0,
        size: 12.6,
        scaleVec: [1.22, 1.82, 1.12],
        rotY: 0.4,
        hideOnReady: mainRock
      })
      .then((mountedRock) => {
        if (mountedRock) {
          seatRobotFlushOnRock(mountedRock);
        }
      });

    modelLoader.placePolyHaven('rock_07', group, { x: 4.8, y: -0.6, z: -3.4, size: 7.4, rotY: 1.6, hideOnReady: subRock1 });
    modelLoader.placePolyHaven('rock_09', group, { x: -4.6, y: -0.5, z: 3.6, size: 6.2, rotY: -1.1, hideOnReady: subRock2 });
    modelLoader.mountHeroSlot('robot', robotSlot, robot, { targetHeight: 4.2 });
  }

  function update(time) {
    headGroup.rotation.y = Math.sin(time * 0.82) * 0.38;
    headGroup.rotation.x = Math.sin(time * 0.55) * 0.08;
    antDish.rotation.z = time * 1.4;
    arms[0].rotation.y = Math.sin(time * 0.82) * 0.12;
    arms[1].rotation.y = Math.sin(time * 0.82) * 0.12;
  }

  return { group, update };
}
