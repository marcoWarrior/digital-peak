// ─────────────────────────────────────────────────────────────────────────
//  materials.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Generatore leggero (< 30ms, zero download esterni) di mappe PBR
//  procedurali (Albedo + NormalMap da derivate Sobel + RoughnessMap) con
//  mipmaps, filtro anisotropico e gradiente di umidità costiera (roccia
//  scura/lucida vicino al mare -> pietra asciutta opaca in alto).
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

// Fast deterministic periodic 2D value noise (tileable seamlessly!)
function hash2(ix, iy, period, seed) {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let n = x * 374761393 + y * 668265263 + seed * 1442695041;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function tileNoise(u, v, freq, seed) {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = hash2(ix, iy, freq, seed);
  const n10 = hash2(ix + 1, iy, freq, seed);
  const n01 = hash2(ix, iy + 1, freq, seed);
  const n11 = hash2(ix + 1, iy + 1, freq, seed);
  return (n00 + (n10 - n00) * sx) * (1 - sy) + (n01 + (n11 - n01) * sx) * sy;
}

function tileFbm(u, v, baseFreq, octaves, seed) {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += tileNoise(u, v, freq, seed + o * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function buildTexturesFromFields(size, albedoFn, heightFn, roughFn, normalStrength, repeatX, repeatY, aniso) {
  const heights = new Float32Array(size * size);
  const albedoData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const normalData = new Uint8Array(size * size * 4);

  const rgb = [0, 0, 0];
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const h = heightFn(u, v);
      heights[idx] = h;

      albedoFn(u, v, h, rgb);
      const p4 = idx * 4;
      albedoData[p4] = Math.max(0, Math.min(255, rgb[0] | 0));
      albedoData[p4 + 1] = Math.max(0, Math.min(255, rgb[1] | 0));
      albedoData[p4 + 2] = Math.max(0, Math.min(255, rgb[2] | 0));
      albedoData[p4 + 3] = 255;

      const rVal = Math.max(0, Math.min(255, (roughFn(u, v, h) * 255) | 0));
      roughData[p4] = rVal;
      roughData[p4 + 1] = rVal;
      roughData[p4 + 2] = rVal;
      roughData[p4 + 3] = 255;
    }
  }

  // Tangent-space Normal Map da derivate Sobel del campo altezza
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * normalStrength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * normalStrength;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      const nx = -dx * invLen;
      const ny = -dy * invLen;
      const nz = invLen;
      const p4 = (y * size + x) * 4;
      normalData[p4] = ((nx * 0.5 + 0.5) * 255) | 0;
      normalData[p4 + 1] = ((ny * 0.5 + 0.5) * 255) | 0;
      normalData[p4 + 2] = ((nz * 0.5 + 0.5) * 255) | 0;
      normalData[p4 + 3] = 255;
    }
  }

  const makeTex = (data, isSRGB) => {
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = aniso;
    tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: makeTex(albedoData, true),
    normalMap: makeTex(normalData, false),
    roughnessMap: makeTex(roughData, false)
  };
}

// Shader hook che aggiunge gradiente fisico di umidità costiera (bagnato scuro e lucido
// vicino al pelo dell'acqua y=0..wetHeight -> pietra/sabbia asciutta opaca in alto)
function applyShorelineWetness(material, wetHeight = 2.6, wetRoughness = 0.16, darken = 0.58) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWetHeight = { value: wetHeight };
    shader.uniforms.uWetRough = { value: wetRoughness };
    shader.uniforms.uWetDarken = { value: darken };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vCoastalWorldPos;'
      )
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvCoastalWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uWetHeight;\nuniform float uWetRough;\nuniform float uWetDarken;\nvarying vec3 vCoastalWorldPos;'
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float coastalWet = 1.0 - smoothstep(0.15, uWetHeight, vCoastalWorldPos.y);
         diffuseColor.rgb *= mix(1.0, uWetDarken, coastalWet);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         float coastalWetR = 1.0 - smoothstep(0.15, uWetHeight, vCoastalWorldPos.y);
         roughnessFactor = mix(roughnessFactor, uWetRough, coastalWetR * 0.88);`
      );
  };
  material.customProgramCacheKey = () => `wet_${wetHeight}_${wetRoughness}_${darken}`;
  return material;
}

export function createPBRMaterialLibrary(renderer, profile) {
  const size = Math.min(256, profile.texSize); // 256px procedural PBR = <20ms generation, super sharp with tiling!
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);

  // 1. GRANITO COSTIERO (grana minerale + venature stratificate + wetness shader)
  const graniteTex = buildTexturesFromFields(
    size,
    (u, v, h, out) => {
      const speck = tileNoise(u, v, 32, 11);
      const vein = Math.abs(tileFbm(u * 1.2, v * 0.6, 4, 3, 27) - 0.5);
      const strata = 0.92 + Math.sin(v * Math.PI * 10 + h * 4.5) * 0.08;
      const vMask = vein < 0.045 ? 1.12 : 1.0;
      const lum = (0.56 + h * 0.36 + (speck - 0.5) * 0.16) * strata * vMask;
      out[0] = lum * 172;
      out[1] = lum * 161;
      out[2] = lum * 143;
    },
    (u, v) => {
      const macro = tileFbm(u, v, 4, 4, 101);
      const ridge = 1.0 - Math.abs(tileFbm(u, v, 8, 3, 211) * 2 - 1);
      return macro * 0.65 + ridge * 0.35;
    },
    (u, v, h) => 0.72 + (1 - h) * 0.24,
    5.8,
    3,
    3,
    aniso
  );

  // 2. SABBIA DORATA CON INCRESPATURE DEL VENTO
  const sandTex = buildTexturesFromFields(
    size,
    (u, v, h, out) => {
      const grain = tileNoise(u, v, 64, 53);
      const lum = 0.86 + h * 0.14 + (grain - 0.5) * 0.07;
      out[0] = lum * 238;
      out[1] = lum * 212;
      out[2] = lum * 164;
    },
    (u, v) => {
      const warp = tileFbm(u, v, 4, 2, 77) * 0.16;
      const ripples = Math.sin((u * 10 + v * 3 + warp * 8) * Math.PI * 2) * 0.5 + 0.5;
      const fine = tileNoise(u, v, 32, 88);
      return ripples * 0.72 + fine * 0.28;
    },
    (u, v, h) => 0.78 + h * 0.16,
    2.6,
    4,
    4,
    aniso
  );

  // 3. LEGNO DEL PONTILE (venature fibrose + fughe tra le assi)
  const woodTex = buildTexturesFromFields(
    size,
    (u, v, h, out) => {
      const plankIdx = Math.floor(v * 6);
      const plankShade = 0.88 + ((plankIdx * 37) % 10) * 0.025;
      const seam = (v * 6) % 1 < 0.045 ? 0.42 : 1.0;
      const grain = 0.78 + h * 0.32;
      out[0] = 164 * grain * plankShade * seam;
      out[1] = 114 * grain * plankShade * seam;
      out[2] = 74 * grain * plankShade * seam;
    },
    (u, v) => {
      const seam = (v * 6) % 1 < 0.045 ? 0.0 : 1.0;
      const fibers = tileFbm(u * 0.5, v * 4.0, 8, 3, 313);
      return seam * (0.35 + fibers * 0.65);
    },
    (u, v, h) => 0.74 + (1 - h) * 0.22,
    4.2,
    2,
    2,
    aniso
  );

  // 4. METALLO SPAZZOLATO MARINO (micro-graffi direzionali)
  const metalTex = buildTexturesFromFields(
    size,
    (u, v, h, out) => {
      const lum = 0.86 + h * 0.14;
      out[0] = lum * 214;
      out[1] = lum * 222;
      out[2] = lum * 230;
    },
    (u, v) => {
      const brush = tileNoise(u * 0.25, v * 8.0, 32, 409);
      const fine = tileNoise(u, v * 16.0, 16, 419);
      return brush * 0.65 + fine * 0.35;
    },
    (u, v, h) => 0.18 + h * 0.18,
    1.5,
    2,
    2,
    aniso
  );

  // 5. PIETRA CALCARE / INTONACO MEDITERRANEO (banchine, faro, casetta)
  const stoneTex = buildTexturesFromFields(
    size,
    (u, v, h, out) => {
      const lum = 0.88 + h * 0.12;
      out[0] = lum * 226;
      out[1] = lum * 218;
      out[2] = lum * 204;
    },
    (u, v) => tileFbm(u, v, 8, 3, 521),
    (u, v, h) => 0.78 + (1 - h) * 0.18,
    2.4,
    3,
    3,
    aniso
  );

  // 6. FOGLIAME MEDITERRANEO ORGANICO
  const foliageTex = buildTexturesFromFields(
    size,
    (u, v, h, out) => {
      const lum = 0.76 + h * 0.36;
      out[0] = lum * 92;
      out[1] = lum * 138;
      out[2] = lum * 94;
    },
    (u, v) => tileFbm(u, v, 12, 3, 617),
    () => 0.82,
    3.6,
    2,
    2,
    aniso
  );

  // Costruzione libreria Materiali PBR (tutti riflettono la PMREM Environment Map!)
  const granite = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      map: graniteTex.map,
      normalMap: graniteTex.normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: graniteTex.roughnessMap,
      roughness: 0.92,
      metalness: 0.04,
      vertexColors: true
    }),
    2.7,
    0.16,
    0.55
  );

  const granitePlain = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      map: graniteTex.map,
      normalMap: graniteTex.normalMap,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughnessMap: graniteTex.roughnessMap,
      roughness: 0.9,
      metalness: 0.05
    }),
    2.5,
    0.16,
    0.56
  );

  const graniteDark = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      color: '#737D87',
      map: graniteTex.map,
      normalMap: graniteTex.normalMap,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: graniteTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.06
    }),
    2.9,
    0.14,
    0.52
  );

  const sand = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      map: sandTex.map,
      normalMap: sandTex.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: sandTex.roughnessMap,
      roughness: 0.9,
      metalness: 0.02
    }),
    1.5,
    0.22,
    0.66
  );

  const limestone = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: stoneTex.roughnessMap,
      roughness: 0.84,
      metalness: 0.02
    }),
    1.7,
    0.25,
    0.68
  );

  const wood = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      map: woodTex.map,
      normalMap: woodTex.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: woodTex.roughnessMap,
      roughness: 0.86,
      metalness: 0.02
    }),
    1.4,
    0.24,
    0.58
  );

  const woodDark = applyShorelineWetness(
    new THREE.MeshStandardMaterial({
      color: '#84654C',
      map: woodTex.map,
      normalMap: woodTex.normalMap,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughnessMap: woodTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.02
    }),
    1.8,
    0.22,
    0.52
  );

  const steel = new THREE.MeshStandardMaterial({
    map: metalTex.map,
    normalMap: metalTex.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: metalTex.roughnessMap,
    roughness: 0.26,
    metalness: 0.88
  });

  const chrome = new THREE.MeshPhysicalMaterial({
    color: '#EEF4FA',
    normalMap: metalTex.normalMap,
    normalScale: new THREE.Vector2(0.25, 0.25),
    roughness: 0.14,
    metalness: 0.95,
    clearcoat: 0.4
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: '#465466',
    normalMap: metalTex.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: metalTex.roughnessMap,
    roughness: 0.34,
    metalness: 0.82
  });

  const brass = new THREE.MeshStandardMaterial({
    color: '#D8A84E',
    normalMap: metalTex.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.24,
    metalness: 0.9
  });

  // Vernici nautiche lucide con clearcoat fisico
  const mkPaint = (color, rough = 0.3, cc = 0.5) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: rough,
      metalness: 0.08,
      clearcoat: cc,
      clearcoatRoughness: 0.18
    });

  const glass = new THREE.MeshPhysicalMaterial({
    color: '#D6F5FF',
    roughness: 0.05,
    metalness: 0.08,
    transparent: true,
    opacity: 0.48,
    reflectivity: 0.98,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04
  });

  const robotLens = new THREE.MeshPhysicalMaterial({
    color: '#0C2D48',
    roughness: 0.04,
    metalness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 1.0
  });

  const sage = new THREE.MeshStandardMaterial({
    color: '#88B489',
    map: foliageTex.map,
    normalMap: foliageTex.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.86,
    metalness: 0.0
  });

  const pine = new THREE.MeshStandardMaterial({
    color: '#4F8462',
    map: foliageTex.map,
    normalMap: foliageTex.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.88,
    metalness: 0.0
  });

  const olive = new THREE.MeshStandardMaterial({
    color: '#9AB87C',
    map: foliageTex.map,
    normalMap: foliageTex.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.85,
    metalness: 0.0
  });

  return {
    granite,
    granitePlain,
    graniteDark,
    sand,
    limestone,
    wood,
    woodDark,
    steel,
    chrome,
    steelDark,
    brass,
    glass,
    robotLens,
    sage,
    pine,
    olive,
    white: mkPaint('#F9F8F4', 0.34, 0.42),
    plaster: new THREE.MeshStandardMaterial({
      color: '#FAF6EE',
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.84,
      metalness: 0.0
    }),
    coral: mkPaint('#DF4E3D', 0.28, 0.55),
    terracotta: new THREE.MeshStandardMaterial({
      color: '#C76542',
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.82
    }),
    gold: mkPaint('#F2B21B', 0.25, 0.55),
    turquoise: mkPaint('#00A8C8', 0.26, 0.6),
    navy: mkPaint('#16314A', 0.32, 0.5),
    rubber: new THREE.MeshStandardMaterial({ color: '#1F242B', roughness: 0.88, metalness: 0.04 }),
    rope: new THREE.MeshStandardMaterial({
      color: '#C8AE82',
      normalMap: woodTex.normalMap,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.92
    }),
    robotBody: new THREE.MeshPhysicalMaterial({
      color: '#F3F7FA',
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12
    }),
    robotJoint: new THREE.MeshStandardMaterial({
      color: '#3A4D61',
      normalMap: metalTex.normalMap,
      roughness: 0.32,
      metalness: 0.8
    }),
    cyanGlow: new THREE.MeshStandardMaterial({
      color: '#34E8FF',
      emissive: '#16D9FF',
      emissiveIntensity: 1.5,
      roughness: 0.15
    }),
    goldGlow: new THREE.MeshStandardMaterial({
      color: '#FFF1AA',
      emissive: '#FFD048',
      emissiveIntensity: 1.65,
      roughness: 0.15
    }),
    beamGlow: new THREE.MeshBasicMaterial({
      color: '#FFE9A3',
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    }),
    foam: new THREE.MeshStandardMaterial({
      color: '#F7FCFF',
      roughness: 0.65,
      metalness: 0.0,
      transparent: true,
      opacity: 0.9
    }),
    waveSculpt: new THREE.MeshPhysicalMaterial({
      color: '#197D82',
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.9
    }),
    dispose() {
      [graniteTex, sandTex, woodTex, metalTex, stoneTex, foliageTex].forEach((set) => {
        set.map.dispose();
        set.normalMap.dispose();
        set.roughnessMap.dispose();
      });
    }
  };
}
