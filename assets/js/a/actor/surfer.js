// ─────────────────────────────────────────────────────────────────────────
//  surfer.js — Digital Peak · Design A "Sunny Coast"
//  Surfista stilizzato low-poly sulla tavola che cavalca l'onda dinamica,
//  esegue carve/inclinazione fluida al movimento del mouse (lerp) e
//  genera spruzzi d'acqua instanziati (InstancedMesh).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { sampleWaveHeight } from '../world/ocean.js';

export function createSurferActor(scene, profile) {
  const root = new THREE.Group();
  const boardGroup = new THREE.Group();
  root.add(boardGroup);

  // Materiali leggeri flat-shaded
  const boardMat = new THREE.MeshLambertMaterial({ color: '#FFFDF7', flatShading: true });
  const stripeMat = new THREE.MeshLambertMaterial({ color: '#FF6B4A', flatShading: true });
  const finMat = new THREE.MeshLambertMaterial({ color: '#0077B6', flatShading: true });
  const wetsuitMat = new THREE.MeshLambertMaterial({ color: '#14314A', flatShading: true });
  const accentSuitMat = new THREE.MeshLambertMaterial({ color: '#00B4D8', flatShading: true });
  const skinMat = new THREE.MeshLambertMaterial({ color: '#F4B886', flatShading: true });
  const hairMat = new THREE.MeshLambertMaterial({ color: '#3D2719', flatShading: true });
  const foamMat = new THREE.MeshBasicMaterial({
    color: '#F5FCFF',
    transparent: true,
    opacity: 0.9
  });

  // ── 1. Tavola da surf affusolata ──
  const boardGeo = new THREE.CapsuleGeometry(0.46, 1.85, 4, 8);
  boardGeo.scale(1.0, 1.0, 0.16);
  boardGeo.rotateX(Math.PI / 2);
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.y = 0.12;
  boardGroup.add(board);

  // Striscia corallo centrale sulla tavola
  const stripeGeo = new THREE.BoxGeometry(0.16, 0.08, 2.25);
  const stripe = new THREE.Mesh(stripeGeo, stripeMat);
  stripe.position.set(0, 0.17, 0);
  boardGroup.add(stripe);

  // Pinna posteriore
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 3), finMat);
  fin.rotation.x = Math.PI;
  fin.position.set(0, 0.0, 0.95);
  boardGroup.add(fin);

  // ── 2. Surfista stilizzato in posa dinamica da surf ──
  const rider = new THREE.Group();
  rider.position.set(0, 0.2, 0.05);
  boardGroup.add(rider);

  // Gamba anteriore e posteriore piegate in equilibrio
  const legGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.72, 6);
  const legFront = new THREE.Mesh(legGeo, wetsuitMat);
  legFront.position.set(-0.08, 0.34, -0.34);
  legFront.rotation.x = 0.35;
  legFront.rotation.z = -0.12;
  rider.add(legFront);

  const legBack = new THREE.Mesh(legGeo, wetsuitMat);
  legBack.position.set(0.1, 0.34, 0.34);
  legBack.rotation.x = -0.35;
  legBack.rotation.z = 0.14;
  rider.add(legBack);

  // Bacino / Shorts turchese
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.44), accentSuitMat);
  hips.position.set(0, 0.68, 0);
  rider.add(hips);

  // Busto leggermente ruotato verso la direzione di surfata
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.68, 6), wetsuitMat);
  torso.position.set(0, 1.08, -0.04);
  torso.rotation.z = -0.08;
  torso.rotation.x = -0.14;
  rider.add(torso);

  // Fascia spalle turchese
  const chestBand = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.18, 6), accentSuitMat);
  chestBand.position.set(0, 1.24, -0.06);
  chestBand.rotation.x = -0.14;
  rider.add(chestBand);

  // Testa + capelli mossi dal vento
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), skinMat);
  head.position.set(0, 1.62, -0.12);
  rider.add(head);

  const hair = new THREE.Mesh(new THREE.DodecahedronGeometry(0.23, 0), hairMat);
  hair.scale.set(1.05, 0.72, 1.12);
  hair.position.set(0, 1.73, -0.06);
  rider.add(hair);

  // Braccia aperte in equilibrio
  const armGeo = new THREE.CylinderGeometry(0.08, 0.065, 0.72, 5);
  const armLeft = new THREE.Mesh(armGeo, skinMat);
  armLeft.position.set(-0.46, 1.25, -0.18);
  armLeft.rotation.z = 1.15;
  armLeft.rotation.y = 0.35;
  rider.add(armLeft);

  const armRight = new THREE.Mesh(armGeo, skinMat);
  armRight.position.set(0.48, 1.18, 0.14);
  armRight.rotation.z = -1.08;
  armRight.rotation.y = -0.25;
  rider.add(armRight);

  // ── 3. Particelle di spruzzo bianco (InstancedMesh) ──
  const sprayCount = profile.sprayCount;
  const sprayGeo = new THREE.IcosahedronGeometry(0.14, 0);
  const sprayMesh = new THREE.InstancedMesh(sprayGeo, foamMat, sprayCount);
  sprayMesh.frustumCulled = false;
  scene.add(sprayMesh);

  const particles = Array.from({ length: sprayCount }, (_, i) => ({
    life: (i / sprayCount),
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
      origin.x + (Math.random() - 0.5) * 0.9,
      origin.y + 0.15,
      origin.z + 1.15 + Math.random() * 0.5
    );
    p.vel.set(
      (Math.random() - 0.5) * 2.2 - carve * 2.8,
      1.6 + Math.random() * 1.9,
      2.4 + Math.random() * 2.2
    );
  }

  function update(dt, time, routePos, routeTan, mouseX, velocity) {
    const targetCarve = (mouseX - 0.5) * 2.0; // -1..+1
    const lerpK = profile.reducedMotion ? 1 : Math.min(1, dt * 6.5);
    smoothCarve += (targetCarve - smoothCarve) * lerpK;

    const lateralOffset = smoothCarve * (profile.isMobile ? 1.4 : 2.6);
    const sx = routePos.x + lateralOffset;
    const sz = routePos.z;
    const waveY = sampleWaveHeight(sx, sz, time);

    root.position.set(sx, waveY + 0.12, sz);

    // Orientamento naturale lungo la tangente della spline + carve col mouse
    const baseYaw = Math.atan2(-routeTan.x, -routeTan.z);
    const targetYaw = baseYaw - smoothCarve * 0.34;
    smoothYaw += (targetYaw - smoothYaw) * lerpK;
    root.rotation.y = smoothYaw;

    // Rollio & beccheggio sulla cresta
    const speedBoost = Math.min(1, Math.abs(velocity) * 16);
    const targetPitch = Math.sin(time * 2.4) * 0.06 - speedBoost * 0.14;
    smoothPitch += (targetPitch - smoothPitch) * lerpK;
    boardGroup.rotation.z = -smoothCarve * 0.32;
    boardGroup.rotation.x = smoothPitch;

    // Movimento naturale delle braccia del surfista
    if (!profile.reducedMotion) {
      armLeft.rotation.z = 1.12 + Math.sin(time * 2.6) * 0.12 - smoothCarve * 0.18;
      armRight.rotation.z = -1.06 + Math.cos(time * 2.4) * 0.12 - smoothCarve * 0.18;
    }

    // Aggiorna spruzzi
    for (let i = 0; i < sprayCount; i++) {
      const p = particles[i];
      p.life += dt * (1.25 + speedBoost * 0.9);
      if (p.life >= 1) {
        resetParticle(p, root.position, smoothCarve);
      } else if (!profile.reducedMotion) {
        p.pos.addScaledVector(p.vel, dt);
        p.vel.y -= 5.2 * dt;
      }
      const s = Math.max(0.001, Math.sin(p.life * Math.PI) * (0.7 + speedBoost * 0.5));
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
