// ─────────────────────────────────────────────────────────────────────────
//  model-loader.js — Digital Peak · Design B "Golden Coast PBR"
//  Pipeline GLTFLoader + DRACOLoader locale (zero CDN) con cache GPU,
//  auto-normalizzazione bounding box, supporto animazioni GLTF e slot
//  automatici in assets/models/ (surfer, robot, cart, boat, lighthouse).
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

  // Normalizza un modello (centrato su XZ, appoggiato a y=0 e scalato alla dimensione voluta)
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

  // Slot hero opzionale in assets/models/{slotName}.glb: se il file esiste,
  // sostituisce automaticamente il soggetto procedurale (e avvia eventuali animazioni!)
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

    // Avvia eventuale animazione integrata nel .glb (es. surfer idle, robot, ecc.)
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
