// ─────────────────────────────────────────────────────────────────────────
//  07-peak.js — Tappa Finale 09: THE PEAK (Tramonto sull'Orizzonte & Delfini)
//  Nessun ammasso di scogli: orizzonte marino completamente aperto baciato
//  dal sole al tramonto e un branco di 5 delfini PBR scolpiti e animati che
//  saltano in arco tra spruzzi dorati per celebrare il raggiungimento dell'apice!
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

// Costruisce la geometria idrodinamica affusolata di un delfino (rostro, melone,
// dorso slanciato, peduncolo caudale) con vertex colors counter-shaded realistici
function createStreamlinedDolphinBodyGeo() {
  const rings = 34;
  const segs = 18;
  const positions = [];
  const colors = [];
  const indices = [];

  const cDorsal = new THREE.Color('#1F485E');
  const cFlank = new THREE.Color('#63899E');
  const cBelly = new THREE.Color('#F3EFEA');
  const tmpC = new THREE.Color();

  for (let i = 0; i <= rings; i++) {
    const u = i / rings; // 0 = punta del muso (-Z), 1 = innesto coda (+Z)
    const z = (u - 0.5) * 2.65;

    // Profilo anatomico del tursiope (rostro sottile -> fronte/melone -> torso -> peduncolo)
    let rx = 0.01;
    let ry = 0.01;
    let cy = 0.0;

    if (u < 0.11) {
      // Rostro (muso affusolato)
      const t = u / 0.11;
      rx = 0.022 + 0.068 * Math.pow(t, 0.75);
      ry = 0.018 + 0.052 * Math.pow(t, 0.8);
      cy = -0.035 * (1 - t);
    } else if (u < 0.26) {
      // Fronte arrotondata (melon) e testa
      const t = (u - 0.11) / 0.15;
      const s = t * t * (3 - 2 * t);
      rx = 0.09 + 0.155 * s;
      ry = 0.07 + 0.205 * s;
      cy = 0.035 * s;
    } else if (u < 0.58) {
      // Torso idrodinamico centrale
      const t = (u - 0.26) / 0.32;
      const arch = Math.sin(t * Math.PI);
      rx = 0.245 + 0.015 * arch - 0.045 * t;
      ry = 0.275 + 0.02 * arch - 0.04 * t;
      cy = 0.035 + 0.03 * arch - 0.02 * t;
    } else {
      // Peduncolo caudale compresso lateralmente verso la pinna di coda
      const t = (u - 0.58) / 0.42;
      rx = 0.2 * (1 - Math.pow(t, 0.85)) + 0.026;
      ry = 0.235 * (1 - Math.pow(t, 0.92)) + 0.048;
      cy = 0.015 * (1 - t);
    }

    for (let j = 0; j <= segs; j++) {
      const th = (j / segs) * Math.PI * 2;
      const nx = Math.sin(th);
      const ny = Math.cos(th);

      const x = nx * rx;
      // Ventre leggermente più morbido, dorso ben arcuato
      const yScale = ny >= 0 ? ry : ry * 0.88;
      const y = cy + ny * yScale;

      positions.push(x, y, z);

      // Colorazione naturale: dorso blu-ardesia bagnato, fianchi grigio-azzurri, ventre perla caldo
      if (ny > 0.12) {
        const k = Math.min(1, (ny - 0.12) / 0.65);
        tmpC.copy(cFlank).lerp(cDorsal, k);
      } else {
        const k = Math.min(1, (0.12 - ny) / 0.72);
        tmpC.copy(cFlank).lerp(cBelly, k);
      }
      colors.push(tmpC.r, tmpC.g, tmpC.b);
    }
  }

  const stride = segs + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createDolphinActor(skinMat, finMat) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const bodyMesh = new THREE.Mesh(createStreamlinedDolphinBodyGeo(), skinMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyPivot.add(bodyMesh);

  // Pinna dorsale falcata caratteristica (curva all'indietro)
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(0.08, 0.28, 0.34, 0.42);
  dorsalShape.quadraticCurveTo(0.24, 0.18, 0.38, 0.0);
  dorsalShape.closePath();

  const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2
  });
  dorsalGeo.translate(0, 0, -0.011);
  dorsalGeo.rotateY(-Math.PI / 2);
  const dorsalFin = new THREE.Mesh(dorsalGeo, finMat);
  dorsalFin.position.set(0, 0.24, -0.06);
  dorsalFin.castShadow = true;
  bodyPivot.add(dorsalFin);

  // Pinne pettorali idrodinamiche (destra e sinistra)
  const pecShape = new THREE.Shape();
  pecShape.moveTo(0, 0);
  pecShape.quadraticCurveTo(0.22, -0.04, 0.44, -0.22);
  pecShape.quadraticCurveTo(0.24, -0.24, 0.06, -0.14);
  pecShape.closePath();

  const pecGeo = new THREE.ExtrudeGeometry(pecShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2
  });
  pecGeo.rotateX(0.32);

  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(pecGeo, finMat);
    fin.scale.x = side;
    fin.position.set(side * 0.17, -0.11, -0.44);
    fin.rotation.y = -side * 0.28;
    fin.rotation.z = -side * 0.22;
    bodyPivot.add(fin);
  }

  // Pinna caudale orizzontale articolata (flukes) che spinge nel salto
  const flukeGroup = new THREE.Group();
  flukeGroup.position.set(0, 0.015, 1.28);

  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0);
  flukeShape.quadraticCurveTo(0.2, 0.06, 0.38, 0.24);
  flukeShape.quadraticCurveTo(0.22, 0.28, 0.02, 0.17);
  flukeShape.lineTo(0, 0.13);
  flukeShape.lineTo(-0.02, 0.17);
  flukeShape.quadraticCurveTo(-0.22, 0.28, -0.38, 0.24);
  flukeShape.quadraticCurveTo(-0.2, 0.06, 0, 0);

  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2
  });
  flukeGeo.rotateX(Math.PI / 2);
  const flukeMesh = new THREE.Mesh(flukeGeo, finMat);
  flukeGroup.add(flukeMesh);
  bodyPivot.add(flukeGroup);

  return { root, bodyPivot, flukeGroup };
}

export function createPeakLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // Materiale pelle marina bagnata con riflesso speculare caldo del tramonto
  const dolphinSkinMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const dolphinFinMat = new THREE.MeshPhysicalMaterial({
    color: '#214A60',
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });

  // Aureola solare morbida sull'orizzonte aperto (senza rocce né montagne!)
  const horizonGlow = new THREE.Mesh(
    new THREE.CircleGeometry(26, 40),
    new THREE.MeshBasicMaterial({
      color: '#FF9E58',
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  horizonGlow.position.set(16.0, 9.5, -125.0);
  group.add(horizonGlow);

  const sunCoreGlow = new THREE.Mesh(
    new THREE.CircleGeometry(9.5, 36),
    new THREE.MeshBasicMaterial({
      color: '#FFE4A0',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  sunCoreGlow.position.set(16.0, 8.2, -124.0);
  group.add(sunCoreGlow);

  // ── Branco di 5 Delfini che saltano in parabole armoniose nel tramonto ──
  // Posizionati nella metà destra dell'oceano aperto (bilanciati con la card contatti a sinistra)
  const podSpecs = [
    { x0: 1.5,  z0: 15.0, dx: 3.4, dz: -8.2, apex: 3.45, scale: 1.06, period: 4.8, phase: 0.05 },
    { x0: 6.8,  z0: 9.5,  dx: 3.2, dz: -7.8, apex: 3.85, scale: 1.12, period: 5.1, phase: 0.34 },
    { x0: 12.2, z0: 18.0, dx: 2.8, dz: -7.4, apex: 3.10, scale: 0.96, period: 4.6, phase: 0.62 },
    { x0: -2.4, z0: 3.5,  dx: 3.8, dz: -8.6, apex: 3.30, scale: 1.02, period: 5.3, phase: 0.78 },
    { x0: 15.6, z0: 4.0,  dx: 2.6, dz: -8.0, apex: 3.55, scale: 1.04, period: 4.9, phase: 0.48 }
  ];

  const dolphins = podSpecs.map((spec) => {
    const actor = createDolphinActor(dolphinSkinMat, dolphinFinMat);
    actor.root.scale.setScalar(spec.scale);
    group.add(actor.root);
    return { ...spec, actor };
  });

  // Spruzzi dorati d'acqua nei punti di emersione e tuffo dei delfini
  const splashPerDolphin = 12;
  const totalDrops = dolphins.length * splashPerDolphin;
  const dropGeo = new THREE.SphereGeometry(0.12, 6, 5);
  const dropMat = new THREE.MeshStandardMaterial({
    color: '#FFF4DC',
    emissive: '#FFAE62',
    emissiveIntensity: 0.28,
    roughness: 0.25
  });
  const splashMesh = new THREE.InstancedMesh(dropGeo, dropMat, totalDrops);
  splashMesh.frustumCulled = false;
  group.add(splashMesh);

  const dummy = new THREE.Object3D();

  function update(time) {
    // Leggero respiro luminoso del tramonto sull'orizzonte
    const pulse = 0.96 + Math.sin(time * 1.1) * 0.06;
    horizonGlow.scale.setScalar(pulse);
    sunCoreGlow.scale.setScalar(0.95 + Math.cos(time * 1.5) * 0.05);

    let dropIdx = 0;

    for (let i = 0; i < dolphins.length; i++) {
      const d = dolphins[i];
      const cyc = ((time / d.period) + d.phase) % 1.0;

      // Il salto fuori dall'acqua occupa il 58% del ciclo; il resto nuota sotto il pelo dell'acqua
      const jumpFrac = 0.58;
      if (cyc < jumpFrac) {
        const u = cyc / jumpFrac; // 0 -> 1 lungo l'arco del salto
        d.actor.root.visible = true;

        const x = d.x0 + d.dx * u;
        const z = d.z0 + d.dz * u;
        // Arco parabolico morbido: parte da -1.25m sotto le onde, tocca d.apex e rituffa a -1.25m
        const parabola = 4.0 * u * (1.0 - u);
        const y = -1.25 + (d.apex + 1.25) * parabola;

        d.actor.root.position.set(x, y, z);

        // Direzione orizzontale (yaw) e beccheggio tangente esatto alla traiettoria (pitch)
        const horizDist = Math.hypot(d.dx, d.dz);
        const yaw = Math.atan2(-d.dx, -d.dz);
        const dyDu = (d.apex + 1.25) * (4.0 - 8.0 * u);
        const pitch = Math.atan2(dyDu, horizDist * 1.15);

        d.actor.root.rotation.set(0, yaw, 0);
        d.actor.bodyPivot.rotation.x = pitch;
        // Lieve rollio giocoso in aria + colpo di coda propulsivo
        d.actor.bodyPivot.rotation.z = Math.sin(u * Math.PI) * (i % 2 === 0 ? 0.16 : -0.16);
        d.actor.flukeGroup.rotation.x = Math.sin(time * 9.5 + i * 1.7) * 0.34;

        // Corone di gocce dorate all'uscita dall'acqua (u ~ 0.12) e al tuffo (u ~ 0.88)
        const breachBurst = Math.max(0, 1.0 - Math.abs(u - 0.13) / 0.13);
        const diveBurst = Math.max(0, 1.0 - Math.abs(u - 0.87) / 0.13);
        const burst = Math.max(breachBurst, diveBurst);
        const isDive = diveBurst > breachBurst;
        const anchorU = isDive ? 0.87 : 0.13;
        const sx = d.x0 + d.dx * anchorU;
        const sz = d.z0 + d.dz * anchorU;
        const localT = isDive ? Math.max(0, (u - 0.74) / 0.26) : Math.max(0, u / 0.26);

        for (let k = 0; k < splashPerDolphin; k++) {
          if (burst > 0.02) {
            const ang = (k / splashPerDolphin) * Math.PI * 2 + i;
            const rad = (0.35 + (k % 3) * 0.22) * (0.4 + localT * 1.5);
            const dropH = Math.sin(localT * Math.PI) * (0.85 + (k % 4) * 0.32);
            dummy.position.set(
              sx + Math.cos(ang) * rad,
              Math.max(-0.2, dropH),
              sz + Math.sin(ang) * rad
            );
            dummy.scale.setScalar(burst * (0.85 + (k % 2) * 0.45));
          } else {
            dummy.position.set(0, -20, 0);
            dummy.scale.setScalar(0.001);
          }
          dummy.updateMatrix();
          splashMesh.setMatrixAt(dropIdx++, dummy.matrix);
        }
      } else {
        d.actor.root.visible = false;
        for (let k = 0; k < splashPerDolphin; k++) {
          dummy.position.set(0, -20, 0);
          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          splashMesh.setMatrixAt(dropIdx++, dummy.matrix);
        }
      }
    }

    splashMesh.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}
