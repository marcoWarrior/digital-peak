// ─────────────────────────────────────────────────────────────────────────
//  01-launch.js — Tappa 1: LAUNCH (La Spiaggia di Partenza & Il Molo)
//  Baia sabbiosa luminosa, pontile in legno su palafitte, bandierine al
//  vento, tavole da surf piantate nella sabbia e grande onda perfetta.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound, createRock, createMediterraneanTree } from './_factory.js';

export function createLaunchLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Baia sabbiosa dorata
  const bay = createIslandMound(mats, 12.5, 15.5, 3.2, true);
  bay.position.set(3.5, 0, -2);
  group.add(bay);

  // Scogliera laterale con vegetazione verde salvia
  const bluff = createIslandMound(mats, 6.2, 6.8, 5.2, false);
  bluff.position.set(8.5, 0.6, -9.5);
  group.add(bluff);

  const tree1 = createMediterraneanTree(mats, 'pine', 1.2);
  tree1.position.set(7.5, 3.2, -9.2);
  group.add(tree1);

  const tree2 = createMediterraneanTree(mats, 'cypress', 1.05);
  tree2.position.set(10.6, 3.0, -7.2);
  group.add(tree2);

  // Qualche scoglio dorato/granitico a bordo spiaggia
  const r1 = createRock(mats, 1.5);
  r1.position.set(3.2, 0.5, 9.2);
  group.add(r1);
  const r2 = createRock(mats, 1.1, true);
  r2.position.set(1.2, 0.3, 10.6);
  group.add(r2);

  // 2. Pontile in legno che si protende verso il surfista (-X)
  const pier = new THREE.Group();
  pier.position.set(-2.5, 0, 1.2);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.34, 2.8), mats.wood);
  deck.position.set(0, 1.55, 0);
  pier.add(deck);

  // Assi trasversali in rilievo
  for (let i = -5; i <= 5; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 2.9), mats.woodDark);
    plank.position.set(i * 1.02, 1.74, 0);
    pier.add(plank);
  }

  // Palafitte
  const pilingGeo = new THREE.CylinderGeometry(0.18, 0.22, 3.4, 6);
  for (let i = -2; i <= 2; i++) {
    for (const zOff of [-1.15, 1.15]) {
      const post = new THREE.Mesh(pilingGeo, mats.woodDark);
      post.position.set(i * 2.5, 0.4, zOff);
      pier.add(post);
    }
  }

  // Pali per le bandierine sul pontile
  const mastGeo = new THREE.CylinderGeometry(0.08, 0.1, 3.6, 5);
  const mastA = new THREE.Mesh(mastGeo, mats.white);
  mastA.position.set(-5.0, 3.4, -1.25);
  pier.add(mastA);

  const mastB = new THREE.Mesh(mastGeo, mats.white);
  mastB.position.set(4.5, 3.4, -1.25);
  pier.add(mastB);

  // Bandierine colorate che sventolano
  const flags = [];
  const flagColors = [mats.coral, mats.gold, mats.turquoise, mats.white];
  const flagGeo = new THREE.ConeGeometry(0.42, 0.95, 3);
  flagGeo.rotateZ(Math.PI);

  for (let f = 0; f < 8; f++) {
    const t = f / 7;
    const flag = new THREE.Mesh(flagGeo, flagColors[f % flagColors.length]);
    flag.position.set(-4.4 + t * 8.3, 4.75 - Math.sin(t * Math.PI) * 0.65, -1.25);
    pier.add(flag);
    flags.push({ mesh: flag, phase: f * 0.7 });
  }
  group.add(pier);

  // 3. Tavole da surf piantate nella sabbia (dettaglio iconico)
  const surfGeo = new THREE.CapsuleGeometry(0.32, 1.65, 3, 6);
  surfGeo.scale(1, 1, 0.18);
  const sb1 = new THREE.Mesh(surfGeo, mats.coral);
  sb1.position.set(4.8, 2.2, 4.2);
  sb1.rotation.set(0.1, 0.4, -0.18);
  group.add(sb1);

  const sb2 = new THREE.Mesh(surfGeo, mats.turquoise);
  sb2.position.set(5.9, 2.1, 4.8);
  sb2.rotation.set(-0.08, -0.25, 0.16);
  group.add(sb2);

  // 4. Onda perfetta di lancio che si alza davanti al molo
  const waveGroup = new THREE.Group();
  waveGroup.position.set(-10.5, 0.2, -5.5);
  const waveArc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.6, 11.5, 10, 1, true, 0, Math.PI * 0.8),
    mats.waveSculpt
  );
  waveArc.rotation.z = Math.PI / 2;
  waveArc.rotation.y = 0.28;
  waveArc.position.y = -0.6;
  waveGroup.add(waveArc);

  const waveFoam = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.32, 5, 14, Math.PI * 0.6),
    mats.foam
  );
  waveFoam.rotation.y = 0.28;
  waveFoam.position.set(0.4, 2.2, -0.5);
  waveGroup.add(waveFoam);
  group.add(waveGroup);

  function update(time) {
    for (let i = 0; i < flags.length; i++) {
      const fl = flags[i];
      fl.mesh.rotation.x = Math.sin(time * 4.2 + fl.phase) * 0.28;
      fl.mesh.rotation.z = Math.PI + Math.cos(time * 3.1 + fl.phase) * 0.12;
    }
    waveGroup.position.y = 0.15 + Math.sin(time * 1.8) * 0.35;
  }

  return { group, update };
}
