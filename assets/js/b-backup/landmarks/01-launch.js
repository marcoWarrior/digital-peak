// ─────────────────────────────────────────────────────────────────────────
//  01-launch.js — Baia Iniziale Diorama (01 STUDIO & 02 PREPARAZIONE)
//  Nessun pontile procedurale né onde finte: monta esclusivamente il diorama
//  3D `dae_diorama_-_by_the_ocean.glb` con la sua mesh d'acqua statica nascosta
//  e un fondale sabbioso sommerso morbido per raccordarlo senza stacchi al
//  nostro oceano Gerstner dinamico (`ocean.js`).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createSculptedCoastalIsland } from './_factory.js';

export function createLaunchLandmark(mats, position, profile, modelLoader, onTerrainReady) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // Fondale sabbioso sommerso morbido attorno al perimetro del diorama (y <= -0.35m)
  // così nei cavi d'onda non si intravede mai il taglio inferiore del blocco diorama.
  const seabedApron = createSculptedCoastalIsland(mats, 21.5, 20.5, 1.05, {
    seed: 14,
    sandy: true,
    plateau: 0.72,
    segs: 32
  });
  seabedApron.position.set(0, -0.92, 1.2);
  group.add(seabedApron);

  let readyPromise = Promise.resolve(null);

  if (modelLoader) {
    readyPromise = modelLoader.loadDioramaBay(mats).then((res) => {
      if (!res) return null;
      group.add(res.wrapper);
      group.updateMatrixWorld(true);

      // Raycast verticale sui triangoli reali del terreno del diorama per restituire
      // quote millimetriche della sabbia per Step 01 (Studio) e Step 02 (Preparazione)
      if (typeof onTerrainReady === 'function' && res.terrainMeshes.length > 0) {
        const raycaster = new THREE.Raycaster();
        const down = new THREE.Vector3(0, -1, 0);
        const origin = new THREE.Vector3();

        const sampleGroundY = (wx, wz, fallbackY) => {
          origin.set(wx, 25, wz);
          raycaster.set(origin, down);
          const hits = raycaster.intersectObjects(res.terrainMeshes, true);
          return hits.length > 0 ? hits[0].point.y : fallbackY;
        };

        onTerrainReady({ sampleGroundY });
      }
      return res;
    });
  }

  function update() {
    // Il diorama è illuminato dinamicamente dal sole PBR e circondato da ocean.js
  }

  return { group, readyPromise, update };
}
