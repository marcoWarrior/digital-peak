// ─────────────────────────────────────────────────────────────────────────
//  07-peak.js — Tappa 7: THE PEAK (Arco Naturale, Onda Gigante & La Vetta)
//  Climax cinematografico fedele alla reference: grande arco roccioso
//  naturale scolpito FBM che incornicia un'onda a tubo smeraldo con cresta
//  di schiuma, e dietro l'isola montuosa "The Peak" baciata dal sole d'oro.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import {
  createSculptedPeakMountain,
  createSculptedRock,
  createOrganicTree,
  createBollard,
  ridged3D,
  setShadowFlags
} from './_factory.js';

function createNaturalSeaArch(mats, detail) {
  const archGroup = new THREE.Group();

  // Arco curvo scolpito con TubeGeometry + deformazione frattale ridged3D!
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-13.5, -1.5, 1.5),
    new THREE.Vector3(-11.4, 7.2, 0.5),
    new THREE.Vector3(-5.2, 13.8, -0.4),
    new THREE.Vector3(0.4, 15.6, -0.8),
    new THREE.Vector3(6.2, 13.2, -0.2),
    new THREE.Vector3(11.8, 6.8, 0.6),
    new THREE.Vector3(13.8, -1.5, 1.4)
  ]);

  const tubeSegs = detail >= 3 ? 44 : 28;
  const radSegs = detail >= 3 ? 16 : 10;
  const geo = new THREE.TubeGeometry(curve, tubeSegs, 3.4, radSegs, false);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpC = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Pilastri più massicci alla base e chiave d'arco leggermente più snella
    const pillarBulk = 1.0 + Math.max(0, 1.0 - y / 10.0) * 0.42;
    const rn = ridged3D(x * 0.24, y * 0.26, z * 0.24, 4, 131);
    const disp = (rn - 0.35) * 1.95 * pillarBulk;

    x += Math.sign(x || 1) * disp * 0.42;
    y += disp * 0.48;
    z += disp * 0.55;
    pos.setXYZ(i, x, y, z);

    const hNorm = Math.max(0, Math.min(1, y / 16.0));
    tmpC.setRGB(
      0.86 + rn * 0.14 + hNorm * 0.06,
      0.82 + rn * 0.12 + hNorm * 0.04,
      0.74 + rn * 0.09
    );
    colors[i * 3] = tmpC.r;
    colors[i * 3 + 1] = tmpC.g;
    colors[i * 3 + 2] = tmpC.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const archMesh = new THREE.Mesh(geo, mats.granite);
  archGroup.add(archMesh);

  // Scogli massicci alla base dei due piloni dell'arco
  const footL = createSculptedRock(mats, 6.2, 4.4, 5.8, 137, detail);
  footL.position.set(-14.2, 1.4, 2.2);
  const footR = createSculptedRock(mats, 6.5, 4.8, 5.6, 149, detail);
  footR.position.set(14.4, 1.6, 1.8);
  archGroup.add(footL, footR);

  // Qualche pino abbarbicato sulla sommità rocciosa dell'arco
  const pine = createOrganicTree(mats, 'pine', 1.05, 41);
  pine.position.set(6.8, 15.2, 0.2);
  archGroup.add(pine);

  setShadowFlags(archGroup, true, true);
  return archGroup;
}

export function createPeakLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  const detail = profile ? profile.rockDetail : 3;

  // 1. Grande arco naturale in granito che incornicia l'onda gigante (come nella reference!)
  const arch = createNaturalSeaArch(mats, detail);
  arch.position.set(0, 0, 21);
  group.add(arch);

  // 2. Onda gigante a tubo smeraldo visibile attraverso l'arco e a fianco della rotta
  const giantWave = new THREE.Group();
  giantWave.position.set(3.2, 0.0, 14.5);

  const waveGeo = new THREE.CylinderGeometry(6.8, 8.2, 18.5, 28, 6, true, 0, Math.PI * 0.92);
  waveGeo.rotateZ(Math.PI / 2);
  const waveMesh = new THREE.Mesh(waveGeo, mats.waveSculpt);
  waveMesh.rotation.y = -0.35;
  waveMesh.position.y = 0.8;
  giantWave.add(waveMesh);

  // Cresta di schiuma organica sulla bocca dell'onda
  const crestGroup = new THREE.Group();
  crestGroup.rotation.y = -0.35;
  for (let k = -6; k <= 6; k++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.85 + Math.abs(Math.sin(k * 1.4)) * 0.55, 8, 6), mats.foam);
    puff.position.set(k * 1.32, 6.6 + Math.cos(k * 0.6) * 0.45, 2.2 + Math.sin(k * 0.9) * 0.35);
    crestGroup.add(puff);
  }
  giantWave.add(crestGroup);
  group.add(giantWave);

  // 3. Montagna scultorea "THE PEAK" (ridged multifractal dorata dal sole)
  const mountain = createSculptedPeakMountain(mats, 34.0, 44.0, 173);
  mountain.position.set(3.0, 0, -16.0);
  group.add(mountain);

  // Cristallo / bagliore solare caldo in cima a The Peak
  const summitHalo = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 5.8, 28),
    new THREE.MeshBasicMaterial({
      color: '#FFE599',
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  summitHalo.position.set(3.0, 40.5, -16.0);
  group.add(summitHalo);

  // 4. Molo d'attracco accogliente nella baia ai piedi di The Peak
  const dock = new THREE.Group();
  dock.position.set(-1.5, 0, 8.5);
  const dockDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 12.0), mats.wood);
  dockDeck.position.y = 1.45;
  dock.add(dockDeck);
  const pilingGeo = new THREE.CylinderGeometry(0.18, 0.22, 3.4, 8);
  for (const dz of [-4.5, 0, 4.5]) {
    for (const dx of [-1.9, 1.9]) {
      const p = new THREE.Mesh(pilingGeo, mats.woodDark);
      p.position.set(dx, 0.3, dz);
      dock.add(p);
    }
  }
  const bl = createBollard(mats);
  bl.position.set(1.7, 1.65, 5.2);
  dock.add(bl);
  setShadowFlags(dock, true, true);
  group.add(dock);

  // Vegetazione mediterranea ai piedi della montagna
  const treeCoords = [
    [-11.5, 3.2, 4.2, 'pine'],
    [12.2, 3.4, 3.5, 'cypress'],
    [-16.8, 3.6, -2.0, 'cypress'],
    [16.5, 3.8, -1.5, 'pine']
  ];
  treeCoords.forEach(([x, y, z, type], idx) => {
    const tr = createOrganicTree(mats, type, 1.3, 60 + idx * 7);
    tr.position.set(x, y, z);
    group.add(tr);
  });

  // Scogliere fotogrammetriche CC0 Poly Haven ai piedi dell'arco e della baia di The Peak
  if (modelLoader) {
    modelLoader.placePolyHaven('rock_face_01', group, { x: -14.8, y: -0.6, z: 23.0, size: 15.5, rotY: 0.45 });
    modelLoader.placePolyHaven('rock_face_01', group, { x: 15.0, y: -0.6, z: 22.4, size: 16.0, rotY: -0.75 });
    modelLoader.placePolyHaven('rock_09', group, { x: -13.0, y: -0.4, z: 11.5, size: 8.5, rotY: 1.2 });
    modelLoader.placePolyHaven('rock_07', group, { x: 13.5, y: -0.4, z: 10.8, size: 8.2, rotY: -0.5 });
  }

  function update(time) {
    giantWave.position.y = Math.sin(time * 1.45) * 0.42;
    summitHalo.rotation.z = time * 0.25;
    summitHalo.scale.setScalar(0.92 + Math.sin(time * 1.8) * 0.12);
  }

  return { group, update };
}
