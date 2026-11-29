// ─────────────────────────────────────────────────────────────────────────
//  pov-rig.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Elementi visivi in Prima Persona (zero avatar/piedi procedurali):
//  1) Step 01 STUDIO: Binocolo 3D ottico sollevabile davanti agli occhi
//  2) Step 02 PREPARAZIONE: Tavola GLB (prancha_de_surf_surfboard.glb) sulla
//     battigia del diorama + Mano realistica GLB (male_hand.glb) che stende
//     la paraffina (wax) + Leash + Bussola GPS da polso
//  3) Step 03 AZIONE: Tavola da surf GLB sotto la visuale POV (senza piedi!)
//     che taglia l'acqua con spruzzi laterali sui rail.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

function createWaxCrosshatchOverlay() {
  const waxGroup = new THREE.Group();
  const waxMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF7',
    roughness: 0.92,
    transparent: true,
    opacity: 0.72
  });
  const stripGeo = new THREE.BoxGeometry(0.42, 0.005, 0.022);
  for (let k = -4; k <= 4; k++) {
    const s1 = new THREE.Mesh(stripGeo, waxMat);
    s1.position.set(0, 0.145, -0.1 + k * 0.085);
    s1.rotation.y = 0.42;
    const s2 = new THREE.Mesh(stripGeo, waxMat);
    s2.position.set(0, 0.145, -0.1 + k * 0.085);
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
  const strapMat = new THREE.MeshStandardMaterial({
    color: '#17222C',
    roughness: 0.78,
    metalness: 0.05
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

  // ═══════════════════════════════════════════════════════════════════════
  // 2. STAZIONE DI PREPARAZIONE SULLA BATTIGIA DEL DIORAMA (Step 02)
  // ═══════════════════════════════════════════════════════════════════════
  const prepStation = new THREE.Group();
  // Posizionata sulla sabbia libera vicino alla riva del diorama (-X/-Z in world space)
  prepStation.position.set(-5.8, 0.28, -6.5);
  prepStation.rotation.y = -0.38;

  const prepBoardSlot = new THREE.Group();
  const waxOverlay = createWaxCrosshatchOverlay();
  prepStation.add(prepBoardSlot, waxOverlay);

  // Panetto di paraffina (surf wax) + Mano realistica GLB (male_hand.glb) che stende il wax!
  const waxHandGroup = new THREE.Group();
  const waxBlock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.064, 0.034, 16),
    mats.white
  );
  waxBlock.castShadow = true;
  waxHandGroup.add(waxBlock);

  // Fallback minimale finché male_hand.glb si monta (pochi ms da locale)
  const fallbackHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skinMat);
  fallbackHand.scale.set(1.0, 0.5, 1.25);
  fallbackHand.position.set(0, 0.035, 0.03);
  waxHandGroup.add(fallbackHand);
  prepStation.add(waxHandGroup);

  // Leash in uretano avvolto a spirale + cavigliera poggiata accanto alla coda della tavola
  const leashCurvePts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    leashCurvePts.push(
      new THREE.Vector3(
        0.08 + u * 0.36 + Math.sin(u * Math.PI * 5) * 0.042,
        0.13 + Math.cos(u * Math.PI * 5) * 0.025,
        1.12 - u * 0.24
      )
    );
  }
  const prepLeash = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leashCurvePts), 28, 0.011, 6, false),
    mats.turquoise
  );
  const prepCuff = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.024, 8, 16), strapMat);
  prepCuff.rotation.x = Math.PI / 2;
  prepCuff.position.set(0.44, 0.12, 0.88);
  prepStation.add(prepLeash, prepCuff);
  scene.add(prepStation);

  // Bussola / Orologio GPS Telemetrico da polso (montato su camera in Step 02)
  const watchRig = new THREE.Group();
  watchRig.position.set(-0.22, -0.36, -0.44);
  watchRig.rotation.set(0.42, 0.38, -0.52);
  watchRig.visible = false;

  const wristArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 12), skinMat);
  wristArm.rotation.z = Math.PI / 2;
  wristArm.position.set(-0.12, -0.02, 0.02);
  const watchBand = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.015, 8, 18), strapMat);
  watchBand.rotation.y = Math.PI / 2;
  watchBand.position.set(-0.02, -0.015, 0.02);
  const watchCase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.047, 0.018, 20), mats.chrome);
  watchCase.position.set(-0.02, 0.042, 0.02);
  const watchScreen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.004, 20),
    new THREE.MeshBasicMaterial({ color: '#072329' })
  );
  watchScreen.position.set(-0.02, 0.052, 0.02);
  const watchRing = new THREE.Mesh(
    new THREE.RingGeometry(0.024, 0.033, 24),
    new THREE.MeshBasicMaterial({ color: '#38F2D2', side: THREE.DoubleSide })
  );
  watchRing.rotation.x = -Math.PI / 2;
  watchRing.position.set(-0.02, 0.055, 0.02);
  const watchNeedle = new THREE.Mesh(
    new THREE.ConeGeometry(0.007, 0.028, 4),
    new THREE.MeshBasicMaterial({ color: '#FFD452' })
  );
  watchNeedle.rotation.x = Math.PI / 2;
  watchNeedle.position.set(-0.02, 0.056, 0.008);

  watchRig.add(wristArm, watchBand, watchCase, watchScreen, watchRing, watchNeedle);
  camera.add(watchRig);

  if (!camera.parent) {
    scene.add(camera);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 3. TAVOLA DA SURF GLB IN 1ª PERSONA (Step 03+ — NESSUN PIEDE PROCEDURALE!)
  // ═══════════════════════════════════════════════════════════════════════
  const surfPovRig = new THREE.Group();
  surfPovRig.visible = false;

  const surfBoardHolder = new THREE.Group();
  const ridingBoardSlot = new THREE.Group();
  // Leggermente avanzata così abbassando lo sguardo col mouse si vede la prua della vera tavola GLB
  ridingBoardSlot.position.z = -0.24;
  surfBoardHolder.add(ridingBoardSlot);
  surfPovRig.add(surfBoardHolder);
  scene.add(surfPovRig);

  // Carica e monta i modelli reali prancha_de_surf_surfboard.glb e male_hand.glb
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
  let prepCheckBoost = 0;

  function triggerPrepAction() {
    prepCheckBoost = 1.0;
  }

  function setPrepGroundY(groundY) {
    prepStation.position.y = groundY + 0.04;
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
    prepCheckBoost = Math.max(0, prepCheckBoost - dt * 0.55);

    // ── 1. Binocolo 3D (visibile durante la salita/discesa verso gli occhi) ──
    if (zoomBlend > 0.01 && zoomBlend < 0.92) {
      binoRig.visible = true;
      const lift = Math.min(1, zoomBlend / 0.85);
      binoRig.position.set(0, -0.28 + lift * 0.25, -0.26 + lift * 0.08);
      binoRig.rotation.x = (1 - lift) * -0.45;
    } else {
      binoRig.visible = false;
    }

    // ── 2. Stazione Preparazione + Mano GLB Waxing + GPS (solo Stage Diorama) ──
    const showPrep = worldStage === 'diorama';
    prepStation.visible = showPrep;

    if (showPrep) {
      const waxSpeed = 2.9 + prepCheckBoost * 3.4;
      const wx = Math.cos(time * waxSpeed) * 0.14;
      const wz = -0.12 + Math.sin(time * waxSpeed * 0.72) * 0.34;
      waxHandGroup.position.set(wx, 0.165, wz);
      // Leggera rotazione naturale del polso mentre passa il panetto di cera in cerchi
      waxHandGroup.rotation.y = Math.sin(time * waxSpeed) * 0.18;
      waxHandGroup.visible = sampleState.prepBlend > 0.12;
      waxOverlay.visible = true;
    }

    const watchVis =
      worldStage === 'diorama'
        ? Math.max(0, Math.min(1, sampleState.prepBlend * 1.2 + prepCheckBoost * 0.6))
        : 0;
    if (watchVis > 0.04) {
      watchRig.visible = true;
      const lift = Math.min(1, watchVis);
      const inspect = prepCheckBoost * 0.06;
      watchRig.position.set(
        -0.25 + lift * 0.08 + inspect * 0.4,
        -0.38 + lift * 0.21 + inspect,
        -0.46 + inspect * 0.5
      );
      watchNeedle.rotation.z = Math.sin(time * 1.4) * 0.35;
      watchRing.scale.setScalar(0.96 + Math.sin(time * 4.0) * 0.05);
    } else {
      watchRig.visible = false;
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
    watchRig,
    surfPovRig,
    readyPromise: Promise.all(glbPromises),
    setPrepGroundY,
    triggerPrepAction,
    update
  };
}
