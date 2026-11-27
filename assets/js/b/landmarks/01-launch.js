// ─────────────────────────────────────────────────────────────────────────
//  01-launch.js — Tappa 1: LAUNCH (La Spiaggia di Partenza & Il Molo)
//  Baia sabbiosa con increspature del vento, scogliera FBM mediterranea,
//  pontile in legno vissuto con bitte e cavi catenaria, bandiere al vento,
//  tavole da surf in vetroresina e onda smeraldo di lancio.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import {
  createSculptedCoastalIsland,
  createSculptedRock,
  createOrganicTree,
  createBollard,
  createCatenaryRope,
  setShadowFlags
} from './_factory.js';

export function createLaunchLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  const detail = profile ? profile.rockDetail : 3;

  // 1. Spiaggia dorata scolpita con pendio dolce nel mare
  const beach = createSculptedCoastalIsland(mats, 13.5, 16.0, 2.8, {
    seed: 12,
    sandy: true,
    plateau: 0.2,
    segs: 34
  });
  beach.position.set(4.0, 0, -1.5);
  group.add(beach);

  // Scogliera rocciosa frastagliata alle spalle della spiaggia
  const cliffMain = createSculptedRock(mats, 6.8, 5.2, 6.2, 21, detail);
  cliffMain.position.set(9.8, 2.2, -9.2);
  group.add(cliffMain);

  const cliffSub = createSculptedRock(mats, 4.4, 3.6, 4.0, 35, detail);
  cliffSub.position.set(5.6, 1.4, -12.4);
  group.add(cliffSub);

  // Scogli bagnati sul bagnasciuga
  const shoreRock1 = createSculptedRock(mats, 2.2, 1.4, 1.9, 44, Math.max(2, detail - 1));
  shoreRock1.position.set(2.8, 0.5, 9.6);
  const shoreRock2 = createSculptedRock(mats, 1.5, 0.95, 1.4, 52, Math.max(2, detail - 1));
  shoreRock2.position.set(0.6, 0.3, 11.2);
  group.add(shoreRock1, shoreRock2);

  // Pini e cipressi mediterranei organici sulla scogliera
  const tree1 = createOrganicTree(mats, 'pine', 1.25, 3);
  tree1.position.set(8.8, 4.8, -8.5);
  const tree2 = createOrganicTree(mats, 'cypress', 1.15, 7);
  tree2.position.set(12.2, 4.2, -6.5);
  group.add(tree1, tree2);

  // 2. Pontile in legno vissuto su palafitte bagnate
  const pier = new THREE.Group();
  pier.position.set(-2.5, 0, 1.0);

  // Travi longitudinali + assi distanziate con venature PBR
  const beamGeo = new THREE.BoxGeometry(12.0, 0.22, 0.24);
  for (const bz of [-1.2, 0, 1.2]) {
    const beam = new THREE.Mesh(beamGeo, mats.woodDark);
    beam.position.set(0, 1.38, bz);
    pier.add(beam);
  }
  const plankGeo = new THREE.BoxGeometry(0.68, 0.1, 3.1);
  for (let i = -7; i <= 7; i++) {
    const plank = new THREE.Mesh(plankGeo, mats.wood);
    plank.position.set(i * 0.78, 1.54 + Math.sin(i * 1.7) * 0.015, 0);
    plank.rotation.z = Math.sin(i * 2.1) * 0.008;
    pier.add(plank);
  }

  // Palafitte robuste (scure e umide alla base grazie al wetness shader!)
  const postGeo = new THREE.CylinderGeometry(0.18, 0.22, 3.6, 10);
  const postXs = [-5.4, -2.7, 0.0, 2.7, 5.4];
  for (const px of postXs) {
    for (const pz of [-1.35, 1.35]) {
      const post = new THREE.Mesh(postGeo, mats.woodDark);
      post.position.set(px, 0.55, pz);
      pier.add(post);
    }
  }

  // Bitte in ferro + cavi catenaria morbidi lungo i pali del molo
  const bollardA = createBollard(mats);
  bollardA.position.set(-5.0, 1.58, 1.25);
  const bollardB = createBollard(mats);
  bollardB.position.set(-0.2, 1.58, 1.25);
  pier.add(bollardA, bollardB);

  pier.add(
    createCatenaryRope(mats, new THREE.Vector3(-5.4, 2.2, 1.35), new THREE.Vector3(-2.7, 2.2, 1.35), 0.38, 0.035),
    createCatenaryRope(mats, new THREE.Vector3(-2.7, 2.2, 1.35), new THREE.Vector3(0.0, 2.2, 1.35), 0.35, 0.035),
    createCatenaryRope(mats, new THREE.Vector3(-5.0, 1.9, 1.25), new THREE.Vector3(-5.8, 0.2, 2.4), 0.45, 0.032)
  );

  // Aste con bandierine in tessuto che sventolano
  const mastGeo = new THREE.CylinderGeometry(0.055, 0.075, 4.2, 8);
  const mastL = new THREE.Mesh(mastGeo, mats.steel);
  mastL.position.set(-5.3, 3.6, -1.32);
  const mastR = new THREE.Mesh(mastGeo, mats.steel);
  mastR.position.set(3.4, 3.6, -1.32);
  pier.add(mastL, mastR);

  // Corda catenaria tra le due aste + festoni colorati
  pier.add(createCatenaryRope(mats, new THREE.Vector3(-5.3, 5.4, -1.32), new THREE.Vector3(3.4, 5.4, -1.32), 0.65, 0.022));

  const flags = [];
  const flagMats = [mats.coral, mats.gold, mats.white, mats.turquoise];
  const flagGeo = new THREE.PlaneGeometry(0.95, 0.52, 4, 1);
  flagGeo.translate(0.47, 0, 0);

  // Bandiere principali sulle due aste
  const mainFlagL = new THREE.Mesh(flagGeo, mats.coral);
  mainFlagL.position.set(-5.28, 5.2, -1.32);
  const mainFlagR = new THREE.Mesh(flagGeo, mats.turquoise);
  mainFlagR.position.set(3.42, 5.2, -1.32);
  pier.add(mainFlagL, mainFlagR);
  flags.push({ mesh: mainFlagL, phase: 0.2 }, { mesh: mainFlagR, phase: 1.6 });

  // Piccoli gagliardetti lungo la corda
  const pennantGeo = new THREE.ConeGeometry(0.24, 0.55, 3);
  pennantGeo.rotateZ(Math.PI);
  for (let f = 0; f < 7; f++) {
    const t = (f + 1) / 8;
    const pen = new THREE.Mesh(pennantGeo, flagMats[f % flagMats.length]);
    pen.position.set(-5.3 + t * 8.7, 5.3 - Math.sin(t * Math.PI) * 0.65 - 0.26, -1.32);
    pier.add(pen);
    flags.push({ mesh: pen, phase: f * 0.8 + 0.5, isPennant: true });
  }
  setShadowFlags(pier, true, true);
  group.add(pier);

  // 3. Tavole da surf lucide piantate nella sabbia dorata
  const sbGeo = new THREE.CapsuleGeometry(0.28, 1.55, 6, 12);
  sbGeo.scale(1, 1, 0.16);
  const sb1 = new THREE.Mesh(sbGeo, mats.coral);
  sb1.position.set(4.8, 1.85, 4.4);
  sb1.rotation.set(0.12, 0.45, -0.18);
  const sb2 = new THREE.Mesh(sbGeo, mats.white);
  sb2.position.set(5.9, 1.78, 5.0);
  sb2.rotation.set(-0.08, -0.3, 0.14);
  setShadowFlags(sb1, true, true);
  setShadowFlags(sb2, true, true);
  group.add(sb1, sb2);

  // 4. Onda smeraldo traslucida che si alza davanti al molo
  const waveGroup = new THREE.Group();
  waveGroup.position.set(-10.2, 0.1, -5.8);
  const waveArc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.0, 3.5, 11.2, 22, 4, true, 0, Math.PI * 0.82),
    mats.waveSculpt
  );
  waveArc.rotation.z = Math.PI / 2;
  waveArc.rotation.y = 0.26;
  waveArc.position.y = -0.55;
  waveGroup.add(waveArc);

  const waveFoam = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.3, 8, 22, Math.PI * 0.62),
    mats.foam
  );
  waveFoam.rotation.y = 0.26;
  waveFoam.position.set(0.3, 2.05, -0.4);
  waveGroup.add(waveFoam);
  group.add(waveGroup);

  // Upgrade fotogrammetrico CC0 (Poly Haven) in background non bloccante
  if (modelLoader) {
    modelLoader.placePolyHaven('rock_face_01', group, { x: 9.8, y: -0.6, z: -9.5, size: 14.5, rotY: 0.55, hideOnReady: cliffMain });
    modelLoader.placePolyHaven('rock_09', group, { x: 2.8, y: -0.2, z: 9.6, size: 4.2, rotY: 0.9, hideOnReady: shoreRock1 });
    modelLoader.placePolyHaven('rock_07', group, { x: 0.6, y: -0.2, z: 11.2, size: 2.9, rotY: -0.4, hideOnReady: shoreRock2 });
    modelLoader.placePolyHaven('Barrel_02', pier, { x: 3.6, y: 1.56, z: 0.95, height: 1.05, rotY: 0.3 });
    modelLoader.placePolyHaven('Barrel_02', pier, { x: 4.55, y: 1.56, z: 0.65, height: 0.95, rotY: 1.2 });
  }

  function update(time) {
    for (let i = 0; i < flags.length; i++) {
      const fl = flags[i];
      if (fl.isPennant) {
        fl.mesh.rotation.x = Math.sin(time * 4.4 + fl.phase) * 0.28;
      } else {
        fl.mesh.rotation.y = Math.sin(time * 3.8 + fl.phase) * 0.24;
      }
    }
    waveGroup.position.y = 0.1 + Math.sin(time * 1.65) * 0.3;
  }

  return { group, update };
}
