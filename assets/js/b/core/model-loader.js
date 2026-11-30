// ─────────────────────────────────────────────────────────────────────────
//  model-loader.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Pipeline GLTFLoader + DRACOLoader locale (zero CDN) con cache GPU,
//  auto-normalizzazione bounding box, supporto animazioni GLTF e loader
//  dedicati per gli asset in assets/models/assets_glb/ (Diorama Baia,
//  Tavola da Surf e Mano per il Wax).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { GLTFLoader } from '../../../vendor/GLTFLoader.js';
import { DRACOLoader } from '../../../vendor/DRACOLoader.js';

const BASE_PREFIX = window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '';

const POLYHAVEN_CATALOG = {
  rock_face_01: 'assets/models/polyhaven/rock_face_01/rock_face_01_1k.gltf',
  rock_09: 'assets/models/polyhaven/rock_09/rock_09_1k.gltf',
  rock_07: 'assets/models/polyhaven/rock_07/rock_07_1k.gltf',
  wooden_crate_01: 'assets/models/polyhaven/wooden_crate_01/wooden_crate_01_1k.gltf',
  Barrel_02: 'assets/models/polyhaven/Barrel_02/Barrel_02_1k.gltf'
};

export const CUSTOM_GLB_PATHS = {
  diorama: 'assets/models/assets_glb/dae_diorama_-_by_the_ocean.glb',
  surfboard: 'assets/models/assets_glb/prancha_de_surf_surfboard.glb',
  maleHand: 'assets/models/assets_glb/male_hand.glb',
  lighthouse: 'assets/models/assets_glb/lighthouse.glb',
  tikiGirlCandidates: [
    'assets/models/assets_glb/woman_sitting_v7.glb',
    'assets/models/assets_glb/beach_girl.glb',
    'assets/models/beach_girl.glb'
  ]
};

export class CoastalModelLoader {
  constructor(renderer, profile) {
    this.renderer = renderer;
    this.profile = profile;
    this.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);

    this.draco = new DRACOLoader();
    this.draco.setDecoderPath(`${BASE_PREFIX}assets/vendor/draco/`);

    this.loader = new GLTFLoader();
    this.loader.setDRACOLoader(this.draco);

    this.cache = new Map();       // url -> Promise<gltf | null>
    this.headCache = new Map();   // url -> Promise<boolean>
    this.mixers = [];             // THREE.AnimationMixer per eventuali GLB animati
    this.slotsConfigPromise = null;
  }

  async getSlotsConfig() {
    if (!this.slotsConfigPromise) {
      const url = `${BASE_PREFIX}assets/models/slots.json`;
      this.slotsConfigPromise = fetch(url)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}));
    }
    return this.slotsConfigPromise;
  }

  async exists(url) {
    if (!this.headCache.has(url)) {
      this.headCache.set(
        url,
        fetch(url, { method: 'HEAD' })
          .then((r) => r.ok)
          .catch(() => false)
      );
    }
    return this.headCache.get(url);
  }

  loadRaw(relativeUrl) {
    const url = `${BASE_PREFIX}${relativeUrl}`;
    if (!this.cache.has(url)) {
      this.cache.set(
        url,
        new Promise((resolve) => {
          this.loader.load(
            url,
            (gltf) => {
              this._tuneTextures(gltf.scene);
              resolve(gltf);
            },
            undefined,
            () => resolve(null)
          );
        })
      );
    }
    return this.cache.get(url);
  }

  _tuneTextures(root) {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = !!this.profile.shadows;
      obj.receiveShadow = !!this.profile.shadows;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((k) => {
          if (m[k]) {
            m[k].anisotropy = this.anisotropy;
            m[k].needsUpdate = true;
          }
        });
      });
    });
  }

  // ── 1. Loader dedicato Baia Diorama (01 Studio & 02 Preparazione) ──────
  // - Rimuove tutti i pesci (sia quello nella piscina sia quelli nel diorama)
  // - Mantiene il velo d'acqua statica bassa vicino alla riva (lambert31)
  //   nascondendo solo la parete scatolare blu esterna (lambert18), così il
  //   nostro oceano dinamico si innesta da metà del mare del diorama e si
  //   esaurisce esattamente alla linea del castello di sabbia senza bagnare
  //   tavole, capannina o spiaggia asciutta!
  async loadDioramaBay(mats) {
    const gltf = await this.loadRaw(CUSTOM_GLB_PATHS.diorama);
    if (!gltf || !gltf.scene) return null;

    const wrapper = new THREE.Group();
    const diorama = gltf.scene.clone(true);

    const scale = 1.15;
    diorama.scale.setScalar(scale);
    diorama.rotation.y = Math.PI;
    // Porta il pelo dell'acqua statica del diorama (y_native = 0.635) a quota y ≈ +0.02m
    diorama.position.set(0, -0.71, 0);

    const terrainMeshes = [];
    const fishNodeRegex = /^(group40|pasted__pCube(2|38|39|40|41|42|43))/i;

    diorama.traverse((obj) => {
      const nm = obj.name || '';

      // 1) Nasconde tutti i pesci (nella piscina e nel mare del diorama)
      if (fishNodeRegex.test(nm)) {
        obj.visible = false;
        return;
      }

      // 2) Nasconde SOLO la scatola verticale blu sotto l'acqua (lambert18),
      //    lasciando visibile il pelo d'acqua trasparente a riva (lambert31)
      if (nm.indexOf('polySurface273_lambert18') !== -1) {
        obj.visible = false;
        return;
      }

      if (!obj.isMesh) return;

      const matArr = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < matArr.length; i++) {
        const mName = (matArr[i] && matArr[i].name) || '';
        if (mName === 'pasted__lambert65' || mName === 'pasted__lambert66') {
          obj.visible = false;
          return;
        }
      }

      // Sostituisce il fondo grigio Maya non texturizzato (lambert1) con sabbia PBR calda
      if (nm.indexOf('polySurface271_lambert1_0') !== -1 && mats && mats.sand) {
        obj.material = mats.sand;
      }
      if (nm.indexOf('polySurface271') !== -1 && obj.visible) {
        terrainMeshes.push(obj);
      }

      const isStaticWaterTop = nm.indexOf('polySurface273_lambert31') !== -1;
      obj.receiveShadow = !!this.profile.shadows && !isStaticWaterTop;
      obj.castShadow =
        !!this.profile.shadows && nm.indexOf('wet_sand') === -1 && !isStaticWaterTop;
    });

    wrapper.add(diorama);
    wrapper.updateMatrixWorld(true);
    return { wrapper, terrainMeshes };
  }

  // ── 2. Loader dedicato Tavola da Surf GLB (prancha_de_surf_surfboard.glb) ──
  // Estrae il nodo "Prancha" (tavola + 3 pinne thruster), annulla la posa
  // obliqua da vetrina di Blender e orienta: Deck +Y, Pinne -Y, Prua -Z!
  async loadSurfboardGlb(targetLength = 2.62) {
    const gltf = await this.loadRaw(CUSTOM_GLB_PATHS.surfboard);
    if (!gltf || !gltf.scene) return null;

    let pranchaSource = null;
    gltf.scene.traverse((n) => {
      if (!pranchaSource && n.name === 'Prancha' && n.children && n.children.length > 0) {
        pranchaSource = n;
      }
    });

    const holder = new THREE.Group();
    const boardNode = (pranchaSource || gltf.scene).clone(true);

    // Reset della matrice obliqua da preview Sketchfab sul nodo contenitore Prancha
    boardNode.matrixAutoUpdate = true;
    boardNode.position.set(0, 0, 0);
    boardNode.rotation.set(0, 0, 0);
    boardNode.scale.set(1, 1, 1);
    boardNode.updateMatrixWorld(true);

    // Da spazio locale Blender (X = coda->prua, Y = larghezza, +Z = deck, -Z = pinne)
    // a spazio Three.js (+Y = deck sopra, -Y = pinne in acqua, -Z = prua in avanti)
    const orientGroup = new THREE.Group();
    orientGroup.rotation.order = 'YXZ';
    orientGroup.rotation.x = -Math.PI / 2;
    orientGroup.rotation.y = Math.PI / 2;
    orientGroup.add(boardNode);
    orientGroup.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(orientGroup);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const s = targetLength / Math.max(0.01, size.z);
    orientGroup.scale.setScalar(s);
    // Appoggia esattamente il punto più basso (box.min.y) a y = 0 così la tavola non affonda mai nella sabbia!
    orientGroup.position.set(-center.x * s, -box.min.y * s + 0.02, -center.z * s);

    holder.add(orientGroup);
    return holder;
  }

  // ── 3. Loader dedicato Mano Realistica GLB (male_hand.glb) per il Wax ────
  // Ruotata di 180° sull'asse longitudinale rispetto alla posa precedente così
  // usa il PALMO rivolto verso il basso (-Y) sul wax e il DORSO in alto (+Y)!
  async loadMaleHandGlb(targetLength = 0.23) {
    const gltf = await this.loadRaw(CUSTOM_GLB_PATHS.maleHand);
    if (!gltf || !gltf.scene) return null;

    const holder = new THREE.Group();
    const handClone = gltf.scene.clone(true);

    const orient = new THREE.Group();
    // +90° su X + 180° su Y capovolge esattamente di 180° il dorso/palmo rispetto
    // a (-90°, 0, 0), portando il PALMO in basso (-Y) sul panetto di wax e le dita a -Z!
    orient.rotation.order = 'YXZ';
    orient.rotation.x = Math.PI / 2;
    orient.rotation.y = Math.PI;
    orient.rotation.z = 0.12;
    orient.add(handClone);
    orient.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(orient);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const s = targetLength / maxDim;
    orient.scale.setScalar(s);
    orient.position.set(-center.x * s, -box.min.y * s + 0.015, -center.z * s + 0.03);

    holder.add(orient);
    return holder;
  }

  // ── 4. Loader automatico Personaggio al Tiki Bar (woman_sitting_v7 / beach_girl) ──
  // Cerca in ordine i path candidati con fallback silenzioso se assente.
  async loadTikiBarGirl() {
    let foundRel = null;
    for (const rel of CUSTOM_GLB_PATHS.tikiGirlCandidates) {
      const ok = await this.exists(`${BASE_PREFIX}${rel}`);
      if (ok) {
        foundRel = rel;
        break;
      }
    }
    if (!foundRel) return null;

    const gltf = await this.loadRaw(foundRel);
    if (!gltf || !gltf.scene) return null;

    const rawClone = gltf.scene.clone(true);
    rawClone.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(rawClone);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);

    // Rileva se il modello è in posa seduta (~1.34m) o in piedi (~1.68m)
    const horizSpan = Math.max(rawSize.x, rawSize.z, 0.001);
    const isSeated = rawSize.y / horizSpan < 2.35;
    const targetHeight = isSeated ? 1.35 : 1.68;
    const scale = targetHeight / Math.max(0.001, rawSize.y);

    const holder = new THREE.Group();
    rawClone.scale.setScalar(scale);
    // Centra fianchi/busto sull'asse dello sgabello e appoggia i piedi a y = 0
    rawClone.position.set(
      -rawCenter.x * scale + (isSeated ? 0.11 : 0),
      -rawBox.min.y * scale,
      -rawCenter.z * scale
    );
    holder.add(rawClone);

    if (gltf.animations && gltf.animations.length > 0) {
      const mixer = new THREE.AnimationMixer(rawClone);
      mixer.clipAction(gltf.animations[0]).play();
      this.mixers.push(mixer);
    }

    return {
      holder,
      isSeated,
      height: targetHeight,
      hasAnim: !!(gltf.animations && gltf.animations.length > 0)
    };
  }

  // ── 5. Loader dedicato Faro + Scoglio GLB (assets/models/assets_glb/lighthouse.glb) ──
  // Centra l'asse della torre del faro sull'origine del gruppo, immerge la base
  // della scogliera sotto il pelo dell'acqua e calibra i materiali PBR.
  async loadLighthouseGlb(targetHeight = 22.0) {
    const gltf = await this.loadRaw(CUSTOM_GLB_PATHS.lighthouse);
    if (!gltf || !gltf.scene) return null;

    const holder = new THREE.Group();
    const lighthouseScene = gltf.scene.clone(true);
    lighthouseScene.updateMatrixWorld(true);

    let towerMesh = null;
    let glassMesh = null;

    lighthouseScene.traverse((obj) => {
      if (!obj.isMesh) return;
      const nm = obj.name || '';
      if (nm.indexOf('Lighthouse_Lighthouse') !== -1) towerMesh = obj;
      if (nm.indexOf('Lighthouse_Glass') !== -1) glassMesh = obj;

      // Estende il bordo inferiore della roccia (local Z < 0.35) verso il fondale (-4.0)
      // così la scogliera è sempre ben radicata in mare anche nei cavi d'onda.
      if (nm.indexOf('Lighthouse_Rock') !== -1 && obj.geometry && !obj.geometry.userData.skirtExtended) {
        const geo = obj.geometry.clone();
        const pos = geo.attributes.position;
        if (pos) {
          for (let i = 0; i < pos.count; i++) {
            const z = pos.getZ(i);
            if (z < 0.35) {
              pos.setZ(i, z - 3.8);
            }
          }
          pos.needsUpdate = true;
          geo.computeVertexNormals();
        }
        geo.userData.skirtExtended = true;
        obj.geometry = geo;
      }

      // Corregge il metallicFactor eccessivo da export FBX su roccia e muratura
      if (nm.indexOf('Glass') === -1 && obj.material) {
        const mat = obj.material.clone();
        if (!mat.metalnessMap && typeof mat.metalness === 'number') {
          mat.metalness = Math.min(mat.metalness, 0.08);
        }
        if (!mat.roughnessMap && typeof mat.roughness === 'number') {
          mat.roughness = Math.max(mat.roughness, 0.72);
        }
        obj.material = mat;
      }
    });

    const fullBox = new THREE.Box3().setFromObject(lighthouseScene);
    const towerBox = towerMesh ? new THREE.Box3().setFromObject(towerMesh) : fullBox;
    const glassBox = glassMesh ? new THREE.Box3().setFromObject(glassMesh) : null;

    const towerCenter = new THREE.Vector3();
    towerBox.getCenter(towerCenter);

    const topY = Math.max(fullBox.max.y, towerBox.max.y, 1);
    const scale = targetHeight / topY;

    // Immergiamo quota y=0 nativa di 0.45m sotto il livello medio del mare
    const sinkY = -0.45;
    lighthouseScene.scale.setScalar(scale);
    lighthouseScene.position.set(
      -towerCenter.x * scale,
      sinkY,
      -towerCenter.z * scale
    );

    let lanternY = targetHeight * 0.88;
    if (glassBox) {
      const glassCenter = new THREE.Vector3();
      glassBox.getCenter(glassCenter);
      lanternY = glassCenter.y * scale + sinkY;
    }

    holder.add(lighthouseScene);
    return { holder, lanternY };
  }

  // Normalizza un modello generico (centrato su XZ, appoggiato a y=0)
  fitToSlot(sceneObj, opts = {}) {
    const wrapper = new THREE.Group();
    const model = sceneObj.clone(true);
    wrapper.add(model);

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const refDim = opts.targetHeight ? Math.max(size.y, 0.001) : maxDim;
    const target = opts.targetHeight || opts.targetSize || 2.0;
    const scale = (target / refDim) * (opts.scale || 1.0);

    model.scale.setScalar(scale);
    model.position.set(
      -center.x * scale + (opts.offsetX || 0),
      -box.min.y * scale + (opts.offsetY || 0),
      -center.z * scale + (opts.offsetZ || 0)
    );

    if (opts.rotY) wrapper.rotation.y = opts.rotY;
    if (opts.rotX) wrapper.rotation.x = opts.rotX;
    if (opts.rotZ) wrapper.rotation.z = opts.rotZ;

    return wrapper;
  }

  // Carica un asset fotogrammetrico CC0 di Poly Haven e lo monta in modo non bloccante
  async placePolyHaven(key, parent, placement = {}) {
    const rel = POLYHAVEN_CATALOG[key];
    if (!rel) return null;
    const gltf = await this.loadRaw(rel);
    if (!gltf || !gltf.scene) return null;

    const fitted = this.fitToSlot(gltf.scene, {
      targetSize: placement.size || 4.0,
      targetHeight: placement.height || 0,
      scale: placement.scale || 1.0,
      rotY: placement.rotY || 0,
      rotX: placement.rotX || 0,
      rotZ: placement.rotZ || 0
    });

    if (placement.scaleVec) {
      fitted.scale.set(placement.scaleVec[0], placement.scaleVec[1], placement.scaleVec[2]);
    }
    fitted.position.set(placement.x || 0, placement.y || 0, placement.z || 0);
    parent.add(fitted);

    if (placement.hideOnReady) {
      placement.hideOnReady.visible = false;
    }
    return fitted;
  }

  // Slot hero opzionale in assets/models/{slotName}.glb
  async mountHeroSlot(slotName, parent, fallbackObj, defaults = {}) {
    const rel = `assets/models/${slotName}.glb`;
    const url = `${BASE_PREFIX}${rel}`;
    const present = await this.exists(url);
    if (!present) return null;

    const slotsCfg = await this.getSlotsConfig();
    const userCfg = (slotsCfg && slotsCfg[slotName]) || {};
    if (userCfg.enabled === false) return null;

    const gltf = await this.loadRaw(rel);
    if (!gltf || !gltf.scene) return null;

    const merged = Object.assign({}, defaults, userCfg);
    const fitted = this.fitToSlot(gltf.scene, {
      targetHeight: merged.targetHeight || 0,
      targetSize: merged.targetSize || 0,
      scale: merged.scale || 1.0,
      offsetX: merged.offsetX || 0,
      offsetY: merged.offsetY || 0,
      offsetZ: merged.offsetZ || 0,
      rotY: ((merged.rotYDeg || 0) * Math.PI) / 180 + (merged.rotY || 0)
    });

    if (merged.pos) {
      fitted.position.set(merged.pos[0], merged.pos[1], merged.pos[2]);
    }
    parent.add(fitted);

    if (fallbackObj) {
      fallbackObj.visible = false;
    }
    if (typeof merged.onMounted === 'function') {
      merged.onMounted(fitted, merged);
    }

    if (gltf.animations && gltf.animations.length > 0) {
      const mixer = new THREE.AnimationMixer(fitted.children[0]);
      const action = mixer.clipAction(gltf.animations[0]);
      action.play();
      this.mixers.push(mixer);
    }

    return fitted;
  }

  update(dt) {
    for (let i = 0; i < this.mixers.length; i++) {
      this.mixers[i].update(dt);
    }
  }

  dispose() {
    this.draco.dispose();
    this.mixers.length = 0;
  }
}
