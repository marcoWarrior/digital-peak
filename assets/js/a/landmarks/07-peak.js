// ─────────────────────────────────────────────────────────────────────────
//  07-peak.js — Tappa 7: THE PEAK (L'Onda Gigante & La Vetta sull'Isola Finale)
//  Climax solare del viaggio: onda maestosa con cresta di schiuma, arco
//  trionfale naturale di granito e l'isola montuosa "The Peak" illuminata
//  dal sole con molo d'attracco finale.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createIslandMound, createRock, createMediterraneanTree } from './_factory.js';

export function createPeakLandmark(mats, position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // 1. Arco trionfale naturale in granito davanti all'isola (il surfista vi si affaccia)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 22);

  const archLegL = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, 13.5, 7), mats.granite);
  archLegL.position.set(-10.5, 5.5, 0);
  archLegL.rotation.z = -0.18;
  archGroup.add(archLegL);

  const archLegR = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, 13.5, 7), mats.granite);
  archLegR.position.set(10.5, 5.5, 0);
  archLegR.rotation.z = 0.18;
  archGroup.add(archLegR);

  const archBridge = new THREE.Mesh(
    new THREE.TorusGeometry(9.6, 2.15, 6, 12, Math.PI),
    mats.graniteDark
  );
  archBridge.position.set(0, 10.4, 0);
  archGroup.add(archBridge);

  const archTree = createMediterraneanTree(mats, 'pine', 1.15);
  archTree.position.set(6.2, 17.4, 0.2);
  archGroup.add(archTree);
  group.add(archGroup);

  // 2. Onda gigante spettacolare a lato della rotta (+X)
  const giantWave = new THREE.Group();
  giantWave.position.set(17.5, 0, 12);

  const waveBody = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 8.4, 22.0, 12, 1, true, 0, Math.PI * 0.85),
    mats.waveSculpt
  );
  waveBody.rotation.z = Math.PI / 2;
  waveBody.rotation.y = -0.45;
  waveBody.position.y = 0.2;
  giantWave.add(waveBody);

  const waveCrest = new THREE.Mesh(
    new THREE.TorusGeometry(7.4, 0.72, 6, 16, Math.PI * 0.65),
    mats.foam
  );
  waveCrest.rotation.y = -0.45;
  waveCrest.position.set(-1.5, 6.4, 1.5);
  giantWave.add(waveCrest);
  group.add(giantWave);

  // 3. Isola Montuosa "THE PEAK" (strati rocciosi, pendii verdi e vetta dorata)
  const islandBase = createIslandMound(mats, 24.0, 22.0, 5.0, true);
  islandBase.position.set(0, 0, -6);
  group.add(islandBase);

  const mainPeak = new THREE.Mesh(new THREE.ConeGeometry(16.5, 32.0, 7), mats.granite);
  mainPeak.position.set(0, 17.5, -8);
  group.add(mainPeak);

  const shoulderL = new THREE.Mesh(new THREE.ConeGeometry(11.5, 20.0, 7), mats.sage);
  shoulderL.position.set(-12.5, 11.0, -4.5);
  group.add(shoulderL);

  const shoulderR = new THREE.Mesh(new THREE.ConeGeometry(10.5, 18.5, 7), mats.pine);
  shoulderR.position.set(12.2, 10.2, -5.0);
  group.add(shoulderR);

  // Calotta luminosa sulla cima ("The Peak")
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(5.3, 10.2, 7), mats.white);
  snowCap.position.set(0, 28.6, -8);
  group.add(snowCap);

  // Cristallo / Sole stilizzato sulla vetta
  const summitBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), mats.goldGlow);
  summitBeacon.position.set(0, 36.2, -8);
  group.add(summitBeacon);

  const summitHalo = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.16, 6, 20),
    new THREE.MeshBasicMaterial({ color: '#FFE066', transparent: true, opacity: 0.7 })
  );
  summitHalo.position.set(0, 36.2, -8);
  group.add(summitHalo);

  // Molo d'attracco accogliente ai piedi dell'isola
  const dock = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.5, 11.0), mats.wood);
  dock.position.set(0, 1.35, 11.5);
  group.add(dock);

  // Vegetazione costiera ai piedi della montagna
  const treeCoords = [
    [-7.5, 3.2, 6.2, 'pine'],
    [7.8, 3.1, 5.5, 'cypress'],
    [-14.2, 3.4, 2.2, 'cypress'],
    [13.5, 3.2, 1.8, 'pine']
  ];
  treeCoords.forEach(([x, y, z, type]) => {
    const tr = createMediterraneanTree(mats, type, 1.25);
    tr.position.set(x, y, z);
    group.add(tr);
  });

  const rk = createRock(mats, 2.4);
  rk.position.set(-14.5, 1.0, 14.2);
  group.add(rk);

  function update(time) {
    summitBeacon.rotation.y = time * 0.9;
    summitBeacon.position.y = 36.2 + Math.sin(time * 2.0) * 0.55;
    summitHalo.rotation.x = Math.PI / 3 + Math.sin(time * 0.7) * 0.25;
    summitHalo.rotation.y = -time * 0.6;
    giantWave.position.y = Math.sin(time * 1.5) * 0.45;
  }

  return { group, update };
}
