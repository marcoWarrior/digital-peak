// ─────────────────────────────────────────────────────────────────────────
//  pov-rig.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Elementi visivi in Prima Persona puliti (zero avatar, zero piedi, zero
//  braccio con bussola/orologio):
//  1) Step 01 STUDIO: Binocolo 3D ottico sollevabile davanti agli occhi
//  2) Step 02 PREPARAZIONE: Solo la Tavola GLB (prancha_de_surf_surfboard.glb)
//     sulla sabbia asciutta + la Mano realistica GLB (male_hand.glb) che passa
//     il wax sul deck
//  3) Step 03 AZIONE: Tavola da surf GLB sotto la visuale POV che taglia l'acqua
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

function createWaxCrosshatchOverlay() {
  const waxGroup = new THREE.Group();
  const waxMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF7',
    roughness: 0.92,
    transparent: true,
    opacity: 0.7
  });
  const stripGeo = new THREE.BoxGeometry(0.42, 0.005, 0.022);
  for (let k = -4; k <= 4; k++) {
    const s1 = new THREE.Mesh(stripGeo, waxMat);
    s1.position.set(0, 0.21, -0.1 + k * 0.085);
    s1.rotation.y = 0.42;
    const s2 = new THREE.Mesh(stripGeo, waxMat);
    s2.position.set(0, 0.21, -0.1 + k * 0.085);
    s2.rotation.y = -0.42;
    waxGroup.add(s1, s2);
  }
  return waxGroup;
}

export function createFirstPersonRig(scene, camera, mats, profile, modelLoader) {
  const skinMat = new THREE.MeshStandardMaterial({
    color: '#D5986D',
    roughness: 0.54,
    metalness: 0.02
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 1. BINOCOLO 3D MONTATO SULLA CAMERA (Step 01 — STUDIO)
  // ═══════════════════════════════════════════════════════════════════════
  const binoRig = new THREE.Group();
  binoRig.position.set(0, -0.34, -0.26);
  binoRig.visible = false;

  const barrelGeo = new THREE.CylinderGeometry(0.052, 0.064, 0.2, 16);
  barrelGeo.rotateX(Math.PI / 2);
  const ringGeo = new THREE.TorusGeometry(0.056, 0.006, 8, 20);
  const lensGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.01, 16);
  lensGeo.rotateX(Math.PI / 2);

  for (const bx of [-0.068, 0.068]) {
    const barrel = new THREE.Mesh(barrelGeo, mats.rubber);
    barrel.position.x = bx;
    const brassFront = new THREE.Mesh(ringGeo, mats.brass);
    brassFront.position.set(bx, 0, -0.095);
    const brassBack = new THREE.Mesh(ringGeo, mats.brass);
    brassBack.position.set(bx, 0, 0.095);
    const glassLens = new THREE.Mesh(lensGeo, mats.glass);
    glassLens.position.set(bx, 0, -0.098);
    binoRig.add(barrel, brassFront, brassBack, glassLens);
  }
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), mats.brass);
  hinge.rotation.x = Math.PI / 2;
  const focusWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 12), mats.brass);
  focusWheel.rotation.x = Math.PI / 2;
  focusWheel.position.z = 0.02;
  binoRig.add(hinge, focusWheel);
  camera.add(binoRig);

  if (!camera.parent) {
    scene.add(camera);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 2. PREPARAZIONE SULLA SABBIA ASCIUTTA (Step 02: Solo Tavola GLB + Mano Wax)
  // ═══════════════════════════════════════════════════════════════════════
  const prepStation = new THREE.Group();
  // Piazzola libera di sabbia asciutta sul diorama (nessuna sovrapposizione con castello/capannina)
  prepStation.position.set(-3.45, 0.26, -5.85);
  prepStation.rotation.y = -0.34;

  const prepBoardSlot = new THREE.Group();
  const waxOverlay = createWaxCrosshatchOverlay();
  prepStation.add(prepBoardSlot, waxOverlay);

  // Panetto di paraffina (surf wax) + Mano realistica GLB (male_hand.glb)
  const waxHandGroup = new THREE.Group();
  const waxBlock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.062, 0.032, 16),
    mats.white
  );
  waxBlock.castShadow = true;
  waxHandGroup.add(waxBlock);

  const fallbackHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), skinMat);
  fallbackHand.scale.set(1.0, 0.5, 1.25);
  fallbackHand.position.set(0, 0.035, 0.03);
  waxHandGroup.add(fallbackHand);
  prepStation.add(waxHandGroup);
  scene.add(prepStation);

  // ═══════════════════════════════════════════════════════════════════════
  // 3. TAVOLA DA SURF GLB IN 1ª PERSONA (Step 03+)
  // ═══════════════════════════════════════════════════════════════════════
  const surfPovRig = new THREE.Group();
  surfPovRig.visible = false;

  const surfBoardHolder = new THREE.Group();
  const ridingBoardSlot = new THREE.Group();
  // In acqua le pinne pescano leggermente sotto il pelo dell'onda
  ridingBoardSlot.position.set(0, -0.08, -0.24);
  surfBoardHolder.add(ridingBoardSlot);
  surfPovRig.add(surfBoardHolder);
  scene.add(surfPovRig);

  const glbPromises = [];
  if (modelLoader) {
    glbPromises.push(
      modelLoader.loadSurfboardGlb(2.62).then((boardA) => {
        if (!boardA) return;
        prepBoardSlot.add(boardA);
        const boardB = boardA.clone(true);
        ridingBoardSlot.add(boardB);
      })
    );
    glbPromises.push(
      modelLoader.loadMaleHandGlb(0.24).then((handObj) => {
        if (!handObj) return;
        fallbackHand.visible = false;
        waxHandGroup.add(handObj);
      })
    );
  }

  // Spruzzi bianchi laterali dai rail della tavola durante il surf POV
  const sprayCount = profile.sprayCount;
  const sprayGeo = new THREE.SphereGeometry(0.095, 6, 5);
  const sprayMesh = new THREE.InstancedMesh(sprayGeo, mats.foam, sprayCount);
  sprayMesh.frustumCulled = false;
  sprayMesh.visible = false;
  scene.add(sprayMesh);

  const particles = Array.from({ length: sprayCount }, (_, i) => ({
    life: i / sprayCount,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3()
  }));
  const dummy = new THREE.Object3D();

  let smoothCarve = 0;
  let smoothYaw = 0;
  let waxBoost = 0;

  function setPrepGroundY(groundY) {
    // Appoggia saldamente la tavola sopra la superficie reale della sabbia
    prepStation.position.y = groundY + 0.03;
  }

  function triggerPrepAction() {
    waxBoost = 1.0;
  }

  function resetSpray(p, origin, yaw, carve) {
    p.life = 0;
    const side = Math.random() > 0.5 ? 1 : -1;
    const localX = side * (0.36 + Math.random() * 0.14);
    const localZ = -0.65 + Math.random() * 1.35;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    p.pos.set(
      origin.x + localX * cosY + localZ * sinY,
      origin.y + 0.1,
      origin.z - localX * sinY + localZ * cosY
    );
    p.vel.set(
      (side * 1.85 - carve * 2.3) * cosY,
      1.3 + Math.random() * 1.5,
      -(side * 1.85 - carve * 2.3) * sinY + 1.7
    );
  }

  function update(dt, time, sampleState, zoomBlend, carveInput, worldStage = 'diorama') {
    // ── 1. Binocolo 3D (visibile durante la salita/discesa verso gli occhi) ──
    if (zoomBlend > 0.01 && zoomBlend < 0.92) {
      binoRig.visible = true;
      const lift = Math.min(1, zoomBlend / 0.85);
      binoRig.position.set(0, -0.28 + lift * 0.25, -0.26 + lift * 0.08);
      binoRig.rotation.x = (1 - lift) * -0.45;
    } else {
      binoRig.visible = false;
    }

    // ── 2. Tavola GLB + Mano GLB Waxing col PALMO sul deck (solo Stage Diorama) ──
    waxBoost = Math.max(0, waxBoost - dt * 0.55);
    const showPrep = worldStage === 'diorama';
    prepStation.visible = showPrep;

    if (showPrep) {
      const waxSpeed = 2.85 + waxBoost * 3.2;
      const wx = Math.cos(time * waxSpeed) * 0.14;
      const wz = -0.12 + Math.sin(time * waxSpeed * 0.72) * 0.34;
      // Appoggia il panetto di wax e il palmo della mano esattamente sopra il deck rialzato
      waxHandGroup.position.set(wx, 0.225, wz);
      waxHandGroup.rotation.y = Math.sin(time * waxSpeed) * 0.18;
      waxHandGroup.visible = sampleState.prepBlend > 0.12 || waxBoost > 0.05;
      waxOverlay.visible = true;
    }

    // ── 3. Tavola GLB in Prima Persona durante il Surf (Stage Surf 03..09) ──
    const inWater = worldStage === 'surf';
    surfPovRig.visible = inWater;
    sprayMesh.visible = inWater;

    const lerpK = profile.reducedMotion ? 1 : Math.min(1, dt * 7.0);
    smoothCarve += (carveInput - smoothCarve) * lerpK;

    if (inWater) {
      const bp = sampleState.boardPos;
      const bt = sampleState.boardTan;
      surfPovRig.position.set(bp.x, bp.y + 0.05, bp.z);

      const targetYaw = Math.atan2(-bt.x, -bt.z) - smoothCarve * 0.26;
      let dYaw = targetYaw - smoothYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      smoothYaw += dYaw * lerpK;
      surfPovRig.rotation.y = smoothYaw;

      const speedBoost = Math.min(1, Math.abs(sampleState.velocity) * 14);
      surfBoardHolder.rotation.z = -smoothCarve * 0.26;
      surfBoardHolder.rotation.x = Math.sin(time * 2.5) * 0.04 - speedBoost * 0.07;

      for (let i = 0; i < sprayCount; i++) {
        const p = particles[i];
        p.life += dt * (1.35 + speedBoost * 0.9);
        if (p.life >= 1) {
          resetSpray(p, surfPovRig.position, smoothYaw, smoothCarve);
        } else if (!profile.reducedMotion) {
          p.pos.addScaledVector(p.vel, dt);
          p.vel.y -= 5.8 * dt;
        }
        const s = Math.max(0.001, Math.sin(p.life * Math.PI) * (0.65 + speedBoost * 0.55));
        dummy.position.copy(p.pos);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        sprayMesh.setMatrixAt(i, dummy.matrix);
      }
      sprayMesh.instanceMatrix.needsUpdate = true;
    }
  }

  return {
    binoRig,
    prepStation,
    surfPovRig,
    readyPromise: Promise.all(glbPromises),
    setPrepGroundY,
    triggerPrepAction,
    update
  };
}
