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
  maleHand: 'assets/models/assets_glb/male_hand.glb'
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
  // Nasconde il piano d'acqua statico (polySurface273) e allinea la battigia
  // (wet_sand / mix_sand) a y = 0 sul nostro oceano Gerstner dinamico.
  async loadDioramaBay(mats) {
    const gltf = await this.loadRaw(CUSTOM_GLB_PATHS.diorama);
    if (!gltf || !gltf.scene) return null;

    const wrapper = new THREE.Group();
    const diorama = gltf.scene.clone(true);

    // Scala proporzionale umana (~33.5m × 28.8m) e rotazione 180° su Y così la
    // spiaggia si affaccia verso il mare aperto (-Z) e casetta/bar/piscina
    // avvolgono l'utente per l'esplorazione a 360°!
    const scale = 1.15;
    diorama.scale.setScalar(scale);
    diorama.rotation.y = Math.PI;
    // Nel GLB il livello dell'acqua statica era a y = +0.63 -> portiamo la riva a y ≈ 0
    diorama.position.set(0, -0.68, 0);

    const terrainMeshes = [];
    diorama.traverse((obj) => {
      const nm = obj.name || '';
      if (nm.indexOf('polySurface273') !== -1) {
        obj.visible = false;
        return;
      }
      if (!obj.isMesh) return;

      // Sostituisce il fondo grigio Maya non texturizzato (lambert1) con sabbia PBR calda
      if (nm.indexOf('polySurface271_lambert1_0') !== -1 && mats && mats.sand) {
        obj.material = mats.sand;
      }
      if (nm.indexOf('polySurface271') !== -1 && obj.visible) {
        terrainMeshes.push(obj);
      }
      obj.receiveShadow = !!this.profile.shadows;
      obj.castShadow = !!this.profile.shadows && nm.indexOf('wet_sand') === -1;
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
    orientGroup.position.set(-center.x * s, -center.y * s + 0.09, -center.z * s);

    holder.add(orientGroup);
    return holder;
  }

  // ── 3. Loader dedicato Mano Realistica GLB (male_hand.glb) per il Wax ────
  // Orienta il palmo verso il basso (-Y) sopra il panetto di paraffina e le
  // dita in avanti (-Z) lungo la tavola da surf.
  async loadMaleHandGlb(targetLength = 0.23) {
    const gltf = await this.loadRaw(CUSTOM_GLB_PATHS.maleHand);
    if (!gltf || !gltf.scene) return null;

    const holder = new THREE.Group();
    const handClone = gltf.scene.clone(true);

    const orient = new THREE.Group();
    // Nel GLB le dita puntano a +Y e il palmo a -Z: ruotando -90° su X il palmo
    // appoggia verso il basso (-Y) e le dita puntano in avanti (-Z).
    orient.rotation.x = -Math.PI / 2;
    orient.rotation.z = -0.14;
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
    orient.position.set(-center.x * s, -box.min.y * s + 0.018, -center.z * s + 0.04);

    holder.add(orient);
    return holder;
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
