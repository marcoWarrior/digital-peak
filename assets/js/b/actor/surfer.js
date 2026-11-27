// ─────────────────────────────────────────────────────────────────────────
//  surfer.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Surfista scolpito in posa atletica naturale su tavola in vetroresina
//  con rocker curvo, longherone in legno, triple pinne thruster, onda
//  d'acqua traslucida e scia di gocce/spruzzi instanziati.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { sampleOceanHeight } from '../world/ocean.js';

function enableShadow(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
}

function createSculptedSurfboard(mats) {
  const g = new THREE.Group();

  // Forma sagomata affusolata con curva rocker (Shape + ExtrudeGeometry smussata)
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.45); // punta (nose)
  shape.bezierCurveTo(0.42, -1.05, 0.56, -0.15, 0.44, 0.85);
  shape.bezierCurveTo(0.36, 1.18, 0.22, 1.32, 0.16, 1.38); // swallow tail
  shape.lineTo(0, 1.26);
  shape.lineTo(-0.16, 1.38);
  shape.bezierCurveTo(-0.22, 1.32, -0.36, 1.18, -0.44, 0.85);
  shape.bezierCurveTo(-0.56, -0.15, -0.42, -1.05, 0, -1.45);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.045,
    bevelThickness: 0.04
  });
  geo.rotateX(Math.PI / 2);

  // Applica il rocker curvo (punta e coda leggermente rialzate)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const rocker = Math.pow(Math.abs(z) / 1.45, 2.3) * 0.14 + (z < 0 ? 0.06 * (-z / 1.45) : 0);
    pos.setY(i, pos.getY(i) + rocker);
  }
  geo.computeVertexNormals();

  const resinMat = new THREE.MeshPhysicalMaterial({
    color: '#FAF7EF',
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });
  const boardMesh = new THREE.Mesh(geo, resinMat);
  boardMesh.position.y = 0.12;
  g.add(boardMesh);

  // Longherone centrale in legno (stringer) + grip pad nero a poppa
  const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 2.45), mats.wood);
  stringer.position.set(0, 0.19, 0.02);
  g.add(stringer);

  const gripPad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.56), mats.rubber);
  gripPad.position.set(0, 0.19, 0.82);
  g.add(gripPad);

  // Triple pinne Thruster curve sotto la coda
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(0.05, -0.18, 0.24, -0.26);
  finShape.quadraticCurveTo(0.28, -0.1, 0.22, 0);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.02, bevelEnabled: false });
  finGeo.rotateY(Math.PI / 2);

  const centerFin = new THREE.Mesh(finGeo, mats.navy);
  centerFin.position.set(-0.01, 0.08, 1.04);
  const leftFin = new THREE.Mesh(finGeo, mats.navy);
  leftFin.position.set(-0.18, 0.09, 0.88);
  leftFin.rotation.z = -0.14;
  const rightFin = new THREE.Mesh(finGeo, mats.navy);
  rightFin.position.set(0.16, 0.09, 0.88);
  rightFin.rotation.z = 0.14;
  g.add(centerFin, leftFin, rightFin);

  return g;
}

export function createRealisticSurfer(scene, mats, profile, modelLoader) {
  const root = new THREE.Group();
  const boardGroup = new THREE.Group();
  root.add(boardGroup);

  const board = createSculptedSurfboard(mats);
  boardGroup.add(board);

  // Materiali naturalistici per il surfista (pelle abbronzata calda + boardshorts scuri come reference)
  const skinMat = new THREE.MeshStandardMaterial({
    color: '#D5986D',
    roughness: 0.52,
    metalness: 0.02
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: '#1A242F',
    roughness: 0.72,
    metalness: 0.04
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#2F1F16',
    roughness: 0.84
  });

  // ── Surfista scolpito in posa bassa dinamica da surf ──
  const rider = new THREE.Group();
  rider.position.set(0, 0.2, 0.08);
  boardGroup.add(rider);

  // Gambe articolate (cosce + polpacci + piedi ben piantati sulla tavola)
  const thighGeo = new THREE.CapsuleGeometry(0.115, 0.34, 6, 12);
  const calfGeo = new THREE.CapsuleGeometry(0.085, 0.34, 6, 12);

  // Gamba anteriore flessa
  const thighF = new THREE.Mesh(thighGeo, shortsMat);
  thighF.position.set(-0.08, 0.54, -0.22);
  thighF.rotation.set(0.68, 0.1, -0.12);
  const calfF = new THREE.Mesh(calfGeo, skinMat);
  calfF.position.set(-0.1, 0.24, -0.38);
  calfF.rotation.set(-0.22, 0, -0.06);
  rider.add(thighF, calfF);

  // Gamba posteriore piegata per spingere il carve
  const thighB = new THREE.Mesh(thighGeo, shortsMat);
  thighB.position.set(0.09, 0.52, 0.25);
  thighB.rotation.set(-0.62, -0.1, 0.14);
  const calfB = new THREE.Mesh(calfGeo, skinMat);
  calfB.position.set(0.12, 0.22, 0.42);
  calfB.rotation.set(0.28, 0, 0.08);
  rider.add(thighB, calfB);

  // Bacino / boardshorts
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.18, 6, 12), shortsMat);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.position.set(0, 0.68, 0.02);
  rider.add(pelvis);

  // Busto atletico inclinato in avanti con torsione naturale
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.78, 0.0);
  torsoGroup.rotation.set(0.32, -0.25, -0.06);
  rider.add(torsoGroup);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.28, 12), skinMat);
  waist.position.y = 0.14;
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.22, 8, 14), skinMat);
  chest.scale.set(1.18, 1.0, 0.78);
  chest.position.y = 0.42;
  torsoGroup.add(waist, chest);

  // Collo + testa scolpita che guarda in direzione della rotta
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 10), skinMat);
  neck.position.set(0, 0.68, -0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), skinMat);
  head.scale.set(0.92, 1.08, 1.0);
  head.position.set(0, 0.84, -0.04);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.162, 12, 10), hairMat);
  hair.scale.set(0.96, 0.82, 1.06);
  hair.position.set(0, 0.9, 0.01);
  torsoGroup.add(neck, head, hair);

  // Braccia articolate ben visibili all'esterno (-Z apre a sinistra -X, +Z apre a destra +X!)
  const shoulderGeo = new THREE.SphereGeometry(0.088, 10, 8);
  const upperArmGeo = new THREE.CapsuleGeometry(0.068, 0.28, 6, 10);
  const foreArmGeo = new THREE.CapsuleGeometry(0.054, 0.28, 6, 10);
  const handGeo = new THREE.SphereGeometry(0.058, 8, 8);

  const armL = new THREE.Group();
  armL.position.set(-0.27, 0.56, -0.02);
  armL.rotation.set(-0.15, 0.22, -1.12);
  const shL = new THREE.Mesh(shoulderGeo, skinMat);
  const uArmL = new THREE.Mesh(upperArmGeo, skinMat);
  uArmL.position.y = -0.18;
  const fArmL = new THREE.Mesh(foreArmGeo, skinMat);
  fArmL.position.set(-0.04, -0.46, -0.08);
  fArmL.rotation.set(-0.35, 0, -0.18);
  const handL = new THREE.Mesh(handGeo, skinMat);
  handL.scale.set(0.75, 1.15, 1.0);
  handL.position.set(-0.08, -0.66, -0.14);
  armL.add(shL, uArmL, fArmL, handL);

  const armR = new THREE.Group();
  armR.position.set(0.27, 0.54, 0.02);
  armR.rotation.set(0.22, -0.25, 1.04);
  const shR = new THREE.Mesh(shoulderGeo, skinMat);
  const uArmR = new THREE.Mesh(upperArmGeo, skinMat);
  uArmR.position.y = -0.18;
  const fArmR = new THREE.Mesh(foreArmGeo, skinMat);
  fArmR.position.set(0.04, -0.46, -0.1);
  fArmR.rotation.set(-0.42, 0, 0.18);
  const handR = new THREE.Mesh(handGeo, skinMat);
  handR.scale.set(0.75, 1.15, 1.0);
  handR.position.set(0.08, -0.66, -0.18);
  armR.add(shR, uArmR, fArmR, handR);
  torsoGroup.add(armL, armR);

  // Piedi ben appoggiati sulla tavola
  const footGeo = new THREE.BoxGeometry(0.12, 0.06, 0.28);
  const footF = new THREE.Mesh(footGeo, skinMat);
  footF.position.set(-0.1, 0.04, -0.42);
  footF.rotation.y = 0.45;
  const footB = new THREE.Mesh(footGeo, skinMat);
  footB.position.set(0.12, 0.04, 0.44);
  footB.rotation.y = 0.72;
  rider.add(footF, footB);

  enableShadow(boardGroup, profile.shadows, profile.shadows);

  // Slot automatico assets/models/surfer.glb: se presente sostituisce il surfista procedurale
  if (modelLoader) {
    modelLoader.mountHeroSlot('surfer', boardGroup, rider, {
      targetHeight: 1.72,
      offsetY: 0.16,
      onMounted(_fitted, cfg) {
        if (cfg && cfg.includesBoard) {
          board.visible = false;
        }
      }
    });
  }

  // ── Nebbia/spruzzi d'acqua luminosi (InstancedMesh) ──
  const sprayCount = profile.sprayCount;
  const sprayGeo = new THREE.SphereGeometry(0.11, 6, 5);
  const sprayMesh = new THREE.InstancedMesh(sprayGeo, mats.foam, sprayCount);
  sprayMesh.frustumCulled = false;
  scene.add(sprayMesh);

  const particles = Array.from({ length: sprayCount }, (_, i) => ({
    life: i / sprayCount,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3()
  }));
  const dummy = new THREE.Object3D();

  scene.add(root);

  let smoothCarve = 0;
  let smoothPitch = 0;
  let smoothYaw = 0;

  function resetParticle(p, origin, carve) {
    p.life = 0;
    p.pos.set(
      origin.x + (Math.random() - 0.5) * 0.85,
      origin.y + 0.14,
      origin.z + 1.1 + Math.random() * 0.65
    );
    p.vel.set(
      (Math.random() - 0.5) * 2.5 - carve * 3.4,
      1.7 + Math.random() * 2.3,
      2.6 + Math.random() * 2.4
    );
  }

  function update(dt, time, routePos, routeTan, mouseX, velocity) {
    const targetCarve = (mouseX - 0.5) * 2.0;
    const lerpK = profile.reducedMotion ? 1 : Math.min(1, dt * 6.5);
    smoothCarve += (targetCarve - smoothCarve) * lerpK;

    const lateralOffset = smoothCarve * (profile.isMobile ? 1.4 : 2.7);
    const sx = routePos.x + lateralOffset;
    const sz = routePos.z;
    const waveY = sampleOceanHeight(sx, sz, time);

    root.position.set(sx, waveY + 0.1, sz);

    const baseYaw = Math.atan2(-routeTan.x, -routeTan.z);
    const targetYaw = baseYaw - smoothCarve * 0.34;
    smoothYaw += (targetYaw - smoothYaw) * lerpK;
    root.rotation.y = smoothYaw;

    const speedBoost = Math.min(1, Math.abs(velocity) * 16);
    const targetPitch = Math.sin(time * 2.2) * 0.06 - speedBoost * 0.15;
    smoothPitch += (targetPitch - smoothPitch) * lerpK;
    boardGroup.rotation.z = -smoothCarve * 0.34;
    boardGroup.rotation.x = smoothPitch;

    if (!profile.reducedMotion) {
      torsoGroup.rotation.z = -0.06 - smoothCarve * 0.16;
      armL.rotation.z = -1.12 + Math.sin(time * 2.4) * 0.12 - smoothCarve * 0.2;
      armR.rotation.z = 1.04 + Math.cos(time * 2.2) * 0.12 - smoothCarve * 0.2;
    }

    for (let i = 0; i < sprayCount; i++) {
      const p = particles[i];
      p.life += dt * (1.3 + speedBoost * 0.95);
      if (p.life >= 1) {
        resetParticle(p, root.position, smoothCarve);
      } else if (!profile.reducedMotion) {
        p.pos.addScaledVector(p.vel, dt);
        p.vel.y -= 5.6 * dt;
      }
      const s = Math.max(0.001, Math.sin(p.life * Math.PI) * (0.65 + speedBoost * 0.55));
      dummy.position.copy(p.pos);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      sprayMesh.setMatrixAt(i, dummy.matrix);
    }
    sprayMesh.instanceMatrix.needsUpdate = true;

    return root.position;
  }

  return { root, sprayMesh, update };
}
