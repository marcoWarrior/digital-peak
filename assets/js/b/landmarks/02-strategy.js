// ─────────────────────────────────────────────────────────────────────────
//  02-strategy.js — Tappa 04: STRATEGY & DNA (Il Faro)
//  Monta esclusivamente l'asset 3D `assets/models/assets_glb/lighthouse.glb`
//  (faro + scogliera integrata) con fascio luminoso rotante nella lanterna,
//  senza alberi o case procedurali.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

export function createStrategyLandmark(mats, position, _profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  const beamRig = new THREE.Group();
  beamRig.position.y = 19.2;
  beamRig.visible = false;

  const coneGeo = new THREE.ConeGeometry(4.2, 28, 18, 1, true);
  coneGeo.translate(0, -14, 0);
  coneGeo.rotateZ(Math.PI / 2);
  const beam1 = new THREE.Mesh(coneGeo, mats.beamGlow);
  const beam2 = new THREE.Mesh(coneGeo, mats.beamGlow);
  beam2.rotation.y = Math.PI;
  beamRig.add(beam1, beam2);
  group.add(beamRig);

  let readyPromise = Promise.resolve(null);
  if (modelLoader && typeof modelLoader.loadLighthouseGlb === 'function') {
    readyPromise = modelLoader.loadLighthouseGlb(22.0).then((res) => {
      if (!res || !res.holder) return null;
      group.add(res.holder);
      beamRig.position.y = res.lanternY;
      beamRig.visible = true;
      return res;
    });
  }

  function update(time) {
    beamRig.rotation.y = time * 0.48;
  }

  return { group, readyPromise, update };
}
