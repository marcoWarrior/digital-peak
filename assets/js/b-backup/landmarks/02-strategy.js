// ─────────────────────────────────────────────────────────────────────────
//  02-strategy.js — Tappa 2: STRATEGY & DNA (Il Faro & La Rosa dei Venti)
//  Promontorio granitico FBM scosceso, faro mediterraneo bianco/terracotta
//  con lanterna in vetro fisico Fresnel e fascio dorato volumetrico,
//  casetta del guardiano e rosa dei venti incisa nella pietra sull'acqua.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import {
  createSculptedCoastalIsland,
  createSculptedRock,
  createOrganicTree,
  setShadowFlags
} from './_factory.js';

export function createStrategyLandmark(mats, position, profile, modelLoader) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  const detail = profile ? profile.rockDetail : 3;

  // 1. Promontorio roccioso FBM stratificato a due livelli
  const headland = createSculptedCoastalIsland(mats, 12.2, 13.0, 6.2, {
    seed: 29,
    sandy: false,
    plateau: 0.36,
    segs: 36
  });
  group.add(headland);

  const crag1 = createSculptedRock(mats, 5.8, 4.6, 5.2, 31, detail);
  crag1.position.set(-4.5, 2.4, 5.2);
  const crag2 = createSculptedRock(mats, 4.8, 3.8, 4.5, 37, detail);
  crag2.position.set(5.2, 1.6, -5.8);
  const crag3 = createSculptedRock(mats, 3.2, 2.4, 3.0, 41, Math.max(2, detail - 1));
  crag3.position.set(7.4, 0.7, 4.5);
  group.add(crag1, crag2, crag3);

  const tree1 = createOrganicTree(mats, 'cypress', 1.25, 11);
  tree1.position.set(-6.4, 4.2, 2.6);
  const tree2 = createOrganicTree(mats, 'pine', 1.08, 17);
  tree2.position.set(4.5, 3.8, -4.4);
  group.add(tree1, tree2);

  // 2. Faro mediterraneo in pietra intonacata + fasce rosso terracotta
  const lighthouse = new THREE.Group();
  lighthouse.position.set(-0.8, 3.8, -0.6);

  // Basamento in pietra squadrata
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 3.0, 1.8, 16), mats.limestone);
  plinth.position.y = 0.9;
  lighthouse.add(plinth);

  const bands = [
    { rTop: 2.1, rBot: 2.45, h: 2.6, y: 3.1, mat: mats.plaster },
    { rTop: 1.84, rBot: 2.1, h: 2.2, y: 5.5, mat: mats.coral },
    { rTop: 1.6, rBot: 1.84, h: 2.4, y: 7.8, mat: mats.plaster },
    { rTop: 1.4, rBot: 1.6, h: 2.1, y: 10.05, mat: mats.coral },
    { rTop: 1.28, rBot: 1.4, h: 1.5, y: 11.85, mat: mats.plaster }
  ];
  bands.forEach((b) => {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(b.rTop, b.rBot, b.h, 20), b.mat);
    seg.position.y = b.y;
    lighthouse.add(seg);
  });

  // Ballatoio aggettante con ringhiera metallica dettagliata
  const galleryDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.45, 0.45, 20), mats.steelDark);
  galleryDeck.position.y = 12.8;
  lighthouse.add(galleryDeck);

  const railTop = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.05, 8, 24), mats.steelDark);
  railTop.rotation.x = Math.PI / 2;
  railTop.position.y = 13.55;
  lighthouse.add(railTop);

  const stanchionGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const st = new THREE.Mesh(stanchionGeo, mats.steelDark);
    st.position.set(Math.cos(a) * 1.85, 13.18, Math.sin(a) * 1.85);
    lighthouse.add(st);
  }

  // Lanterna con vetro Fresnel riflettente e nucleo dorato caldo
  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 1.85, 16), mats.glass);
  lanternGlass.position.y = 13.95;
  lighthouse.add(lanternGlass);

  const lensCore = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.25, 12), mats.goldGlow);
  lensCore.position.y = 13.95;
  lighthouse.add(lensCore);

  // Cupola metallica + parafulmine in ottone
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.25, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.coral);
  dome.position.y = 14.85;
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 1.2, 8), mats.brass);
  finial.position.y = 16.4;
  lighthouse.add(dome, finial);

  // Casetta mediterranea del guardiano con tetto in coppi terracotta
  const cottage = new THREE.Group();
  cottage.position.set(3.2, 1.3, 2.0);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.3, 3.0), mats.plaster);
  walls.position.y = 1.15;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.35, 4), mats.terracotta);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.95;
  const winL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.1), mats.robotLens);
  winL.position.set(-0.85, 1.3, 1.52);
  const winR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.1), mats.robotLens);
  winR.position.set(0.85, 1.3, 1.52);
  cottage.add(walls, roof, winL, winR);
  lighthouse.add(cottage);

  setShadowFlags(lighthouse, true, true);

  // Fascio di luce dorato caldo che taglia la foschia (no shadow)
  const beamRig = new THREE.Group();
  beamRig.position.y = 13.95;
  const coneGeo = new THREE.ConeGeometry(4.6, 30, 18, 1, true);
  coneGeo.translate(0, -15, 0);
  coneGeo.rotateZ(Math.PI / 2);
  const beam1 = new THREE.Mesh(coneGeo, mats.beamGlow);
  const beam2 = new THREE.Mesh(coneGeo, mats.beamGlow);
  beam2.rotation.y = Math.PI;
  beamRig.add(beam1, beam2);
  lighthouse.add(beamRig);

  group.add(lighthouse);

  // 3. Rosa dei Venti scolpita nella pietra calcarea a pelo d'acqua (lato surfista +X)
  const compass = new THREE.Group();
  compass.position.set(11.4, 0.35, 6.4);

  const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.2, 0.68, 24), mats.limestone);
  const brassRing = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.14, 10, 32), mats.brass);
  brassRing.rotation.x = Math.PI / 2;
  brassRing.position.y = 0.38;
  compass.add(stoneBase, brassRing);

  const ptrMainGeo = new THREE.ConeGeometry(0.58, 3.8, 4);
  ptrMainGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const ptr = new THREE.Mesh(ptrMainGeo, i === 0 ? mats.coral : mats.navy);
    const a = (i * Math.PI) / 2;
    ptr.position.set(Math.sin(a) * 1.95, 0.5, Math.cos(a) * 1.95);
    ptr.rotation.y = a;
    compass.add(ptr);
  }
  const ptrDiagGeo = new THREE.ConeGeometry(0.36, 2.5, 4);
  ptrDiagGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const ptr = new THREE.Mesh(ptrDiagGeo, mats.brass);
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ptr.position.set(Math.sin(a) * 1.45, 0.45, Math.cos(a) * 1.45);
    ptr.rotation.y = a;
    compass.add(ptr);
  }

  const centerHub = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), mats.goldGlow);
  centerHub.scale.set(0.75, 1.35, 0.75);
  centerHub.position.y = 0.92;
  compass.add(centerHub);
  setShadowFlags(compass, true, true);
  group.add(compass);

  // Slot opzionale assets/models/lighthouse.glb + scogliere fotogrammetriche CC0 Poly Haven
  if (modelLoader) {
    modelLoader.placePolyHaven('rock_face_01', group, { x: -4.2, y: -0.5, z: 5.0, size: 12.0, rotY: -0.65, hideOnReady: crag1 });
    modelLoader.placePolyHaven('rock_09', group, { x: 5.2, y: -0.3, z: -5.8, size: 8.8, rotY: 1.1, hideOnReady: crag2 });
    modelLoader.placePolyHaven('rock_07', group, { x: 7.4, y: -0.2, z: 4.5, size: 5.8, rotY: 0.4, hideOnReady: crag3 });
    modelLoader.mountHeroSlot('lighthouse', lighthouse, null, {
      targetHeight: 16.5,
      onMounted() {
        // Nasconde i segmenti procedurali della torre ma mantiene il fascio di luce dorata rotante!
        lighthouse.children.forEach((ch) => {
          if (ch !== beamRig && ch !== cottage && ch.userData && !ch.userData.isHeroGlb) {
            ch.visible = false;
          }
        });
      }
    }).then((mounted) => {
      if (mounted) {
        mounted.userData.isHeroGlb = true;
        lighthouse.children.forEach((ch) => {
          if (ch !== beamRig && ch !== cottage && ch !== mounted) ch.visible = false;
        });
      }
    });
  }

  function update(time) {
    beamRig.rotation.y = time * 0.48;
    centerHub.rotation.y = -time * 0.85;
    compass.position.y = 0.3 + Math.sin(time * 1.35) * 0.14;
  }

  return { group, update };
}
