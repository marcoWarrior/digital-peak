// ─────────────────────────────────────────────────────────────────────────
//  01-launch.js — Baia Iniziale Diorama (01 STUDIO & 02 PREPARAZIONE)
//  Monta il diorama `dae_diorama_-_by_the_ocean.glb` raccordato all'oceano e
//  carica automaticamente il personaggio al Tiki Bar (`woman_sitting_v7.glb`
//  / `beach_girl.glb`, con fallback silenzioso se assente) proporzionato su
//  uno sgabello in legno davanti al bancone del Tiki Bar, rivolto verso l'utente.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { createSculptedCoastalIsland, setShadowFlags } from './_factory.js';

function createTikiBarStool(mats, seatTopY = 0.56) {
  const stool = new THREE.Group();

  const seat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.19, 0.055, 16),
    mats.wood
  );
  seat.position.y = seatTopY - 0.027;
  stool.add(seat);

  const legH = Math.max(0.2, seatTopY - 0.04);
  const legGeo = new THREE.CylinderGeometry(0.022, 0.018, legH, 8);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(legGeo, mats.woodDark);
    leg.position.set(Math.cos(ang) * 0.13, legH * 0.5, Math.sin(ang) * 0.13);
    leg.rotation.z = -Math.cos(ang) * 0.09;
    leg.rotation.x = Math.sin(ang) * 0.09;
    stool.add(leg);
  }

  const footRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.012, 8, 18),
    mats.brass
  );
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = Math.max(0.14, seatTopY * 0.34);
  stool.add(footRing);

  setShadowFlags(stool, true, true);
  return stool;
}

export function createLaunchLandmark(mats, position, profile, modelLoader, onTerrainReady) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // Fondale sabbioso sommerso morbido attorno al perimetro esterno del diorama
  const seabedApron = createSculptedCoastalIsland(mats, 22.0, 21.0, 0.85, {
    seed: 14,
    sandy: true,
    plateau: 0.72,
    segs: 32
  });
  seabedApron.position.set(0, -1.25, 1.2);
  group.add(seabedApron);

  // Slot personaggio al Tiki Bar (davanti al bancone del Tiki Bar, rivolta verso l'utente)
  const tikiCharAnchor = new THREE.Group();
  tikiCharAnchor.visible = false;
  group.add(tikiCharAnchor);

  let idleGirlRef = null;
  let readyPromise = Promise.resolve(null);

  if (modelLoader) {
    readyPromise = Promise.all([
      modelLoader.loadDioramaBay(mats),
      modelLoader.loadTikiBarGirl()
    ]).then(([res, girlData]) => {
      if (!res) return null;
      group.add(res.wrapper);
      group.updateMatrixWorld(true);

      const raycaster = new THREE.Raycaster();
      const down = new THREE.Vector3(0, -1, 0);
      const origin = new THREE.Vector3();

      const sampleGroundY = (wx, wz, fallbackY) => {
        if (!res.terrainMeshes || res.terrainMeshes.length === 0) return fallbackY;
        origin.set(wx, 25, wz);
        raycaster.set(origin, down);
        const hits = raycaster.intersectObjects(res.terrainMeshes, true);
        return hits.length > 0 ? hits[0].point.y : fallbackY;
      };

      if (typeof onTerrainReady === 'function') {
        onTerrainReady({ sampleGroundY });
      }

      // Monta il personaggio al Tiki Bar (se presente) con sgabello proporzionato
      if (girlData && girlData.holder) {
        const barX = -6.95;
        const barZ = -3.15;
        const barGroundY = sampleGroundY(barX, barZ, 0.56);

        tikiCharAnchor.position.set(barX, barGroundY, barZ);
        // Nel GLB il personaggio guarda verso +X: da (-6.95, -3.15) guarda dritto verso l'utente!
        tikiCharAnchor.rotation.y = -0.15;

        if (girlData.isSeated) {
          // L'altezza seduta sotto le cosce è ~30% dell'altezza seduta totale (1.35 * 0.30 = 0.405m)
          const stoolSeatH = 0.54;
          const stool = createTikiBarStool(mats, stoolSeatH);
          tikiCharAnchor.add(stool);
          // Solleva leggermente il personaggio così i glutei poggiano sullo sgabello e i piedi sul poggiapiedi!
          girlData.holder.position.y = stoolSeatH - girlData.height * 0.305;
        }

        tikiCharAnchor.add(girlData.holder);
        tikiCharAnchor.visible = true;

        if (!girlData.hasAnim) {
          idleGirlRef = girlData.holder;
        }
      }

      return res;
    });
  }

  function update(time) {
    // Micro-respiro naturale se il modello seduto è statico
    if (idleGirlRef) {
      idleGirlRef.rotation.y = Math.sin(time * 0.9) * 0.035;
    }
  }

  return { group, readyPromise, update };
}
