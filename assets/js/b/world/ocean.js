// ─────────────────────────────────────────────────────────────────────────
//  ocean.js — Digital Peak · Design B "Sunny Coast Realistic (PBR)"
//  Oceano fotorealistico ad alte prestazioni (1 solo draw call):
//  - 6 onde Gerstner multi-direzionali con normali analitiche esatte
//  - Micro-increspature FBM in fragment shader per riflessi solari nitidi
//  - Effetto Fresnel fisico (turchese traslucido in basso, cielo riflesso all'orizzonte)
//  - Subsurface scattering smeraldo sulle creste controluce
//  - Schiuma organica frastagliata su creste, scia Kelvin del surfista e attorno a tutte le isole!
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { SUN_DIRECTION } from './lights.js';
import { FOG_COLOR, FOG_DENSITY } from '../core/renderer.js';

const OCEAN_VERT = `
  uniform float uTime;
  uniform vec2 uSurferXZ;
  uniform vec2 uSurferDir;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying float vWake;

  void addGerstner(vec2 pos, vec2 dir, float steep, float wl, float speed, float t,
                   inout vec3 disp, inout vec3 tang, inout vec3 bitang) {
    float k = 6.2831853 / wl;
    float c = sqrt(9.8 / k) * speed;
    vec2 d = normalize(dir);
    float f = k * (dot(d, pos) - c * t);
    float a = steep / k;
    float cf = cos(f);
    float sf = sin(f);

    disp.x += d.x * (a * cf);
    disp.y += a * sf;
    disp.z += d.y * (a * cf);

    tang += vec3(
      -d.x * d.x * (steep * sf),
      d.x * (steep * cf),
      -d.x * d.y * (steep * sf)
    );
    bitang += vec3(
      -d.x * d.y * (steep * sf),
      d.y * (steep * cf),
      -d.y * d.y * (steep * sf)
    );
  }

  void main() {
    vec4 baseWp = modelMatrix * vec4(position, 1.0);
    vec2 xz = baseWp.xz;

    vec3 disp = vec3(0.0);
    vec3 tang = vec3(1.0, 0.0, 0.0);
    vec3 bitang = vec3(0.0, 0.0, 1.0);

    // 6 onde Gerstner multi-direzionali naturali
    addGerstner(xz, vec2(0.18, 0.98),  0.14, 34.0, 0.85, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(-0.42, 0.91), 0.11, 21.0, 0.92, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(0.68, 0.73),  0.09, 14.5, 1.05, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(-0.82, 0.56), 0.07, 9.5,  1.15, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(0.32, -0.94), 0.05, 6.2,  1.25, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(-0.55, -0.83),0.04, 4.1,  1.35, uTime, disp, tang, bitang);

    // Scia Kelvin a V dietro la tavola del surfista
    vec2 rel = xz - uSurferXZ;
    vec2 fwd = normalize(uSurferDir + vec2(0.0001, -0.0001));
    vec2 right = vec2(-fwd.y, fwd.x);
    float behind = -dot(rel, fwd);
    float lateral = abs(dot(rel, right));

    float wakeMask = 0.0;
    float wakeWave = 0.0;
    if (behind > -1.2 && behind < 26.0) {
      float spread = 0.65 + max(0.0, behind) * 0.24;
      float edgeDist = abs(lateral - spread * 0.72);
      float fadeBack = smoothstep(-1.2, 1.2, behind) * exp(-max(0.0, behind) * 0.085);
      float vRidge = exp(-edgeDist * edgeDist * 0.85);
      float centerTrail = exp(-lateral * lateral * 1.1) * exp(-max(0.0, behind) * 0.16);
      wakeMask = clamp((vRidge * 0.85 + centerTrail * 0.95) * fadeBack, 0.0, 1.0);
      wakeWave = sin(edgeDist * 3.8 - uTime * 8.0) * vRidge * fadeBack * 0.22;
    }

    vec3 finalWp = baseWp.xyz + disp + vec3(0.0, wakeWave, 0.0);
    vWorldPos = finalWp;
    vNormal = normalize(cross(bitang, tang));
    vCrest = disp.y;
    vWake = wakeMask;

    gl_Position = projectionMatrix * viewMatrix * vec4(finalWp, 1.0);
  }
`;

const OCEAN_FRAG = `
  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uScatterColor;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyHorizon;
  uniform vec3 uFoamColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec4 uIslands[8]; // xy = center xz, z = radius, w = active

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying float vWake;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm3(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      s += a * vnoise(p);
      p = p * 2.06 + vec2(13.4, 7.8);
      a *= 0.5;
    }
    return s;
  }

  void main() {
    vec2 xz = vWorldPos.xz;
    float camDist = length(cameraPosition - vWorldPos);
    float detailFade = exp(-camDist * 0.0085);

    // 1. Micro-normali FBM bistrato per increspature finissime (stop effetto poligonale!)
    vec2 uvA = xz * 0.38 + vec2(uTime * 0.28, uTime * 0.22);
    vec2 uvB = xz * 0.82 + vec2(-uTime * 0.34, uTime * 0.41);
    float nA = fbm3(uvA);
    float nB = fbm3(uvB);
    float eps = 0.24;
    float dAx = fbm3(uvA + vec2(eps, 0.0)) - nA;
    float dAz = fbm3(uvA + vec2(0.0, eps)) - nA;
    float dBx = fbm3(uvB + vec2(eps, 0.0)) - nB;
    float dBz = fbm3(uvB + vec2(0.0, eps)) - nB;

    vec3 microPerturb = vec3((dAx + dBx * 0.65) * 1.45, 0.0, (dAz + dBz * 0.65) * 1.45) * detailFade;
    vec3 N = normalize(vNormal - microPerturb);

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uSunDir);

    // 2. Effetto Fresnel fisico (Schlick F0 = 0.02 per acqua)
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);

    // 3. Profondità / vicinanza coste (secca turchese cristallina + risacca attorno alle isole!)
    float shoreProximity = 0.0;
    float shoreFoam = 0.0;
    for (int i = 0; i < 8; i++) {
      if (uIslands[i].w > 0.5) {
        float d = length(xz - uIslands[i].xy) - uIslands[i].z;
        // Acqua più chiara e turchese sui fondali sabbiosi attorno a ogni isola
        shoreProximity = max(shoreProximity, 1.0 - smoothstep(-2.0, 18.0, d));
        // Onda di risacca schiumosa organica che lambisce gli scogli
        float waveLap = sin(d * 1.65 - uTime * 2.4 + nA * 3.8);
        float collar = (1.0 - smoothstep(-1.5, 4.2, d)) * smoothstep(-0.15, 0.65, waveLap + (1.0 - smoothstep(0.0, 2.0, d)));
        shoreFoam = max(shoreFoam, collar);
      }
    }

    // Colore rifratto dell'acqua (blu profondo al largo -> turchese cristallino su creste e secche)
    vec3 waterBody = mix(uDeepColor, uShallowColor, clamp(shoreProximity * 0.72 + smoothstep(-0.3, 0.85, vCrest) * 0.36, 0.0, 1.0));

    // Subsurface scattering solare attraverso le creste d'onda sottili
    float sss = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0) * smoothstep(0.1, 0.95, vCrest + 0.35);
    waterBody += uScatterColor * sss * 0.62;

    // 4. Riflesso cielo-orizzonte realistico
    vec3 R = reflect(-V, N);
    float rY = clamp(R.y, 0.0, 1.0);
    vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(rY, 0.55));
    // Scia dorata del sole riflessa nell'orizzonte
    float sunReflBroad = pow(max(dot(R, L), 0.0), 28.0);
    float sunReflTight = pow(max(dot(R, L), 0.0), 380.0);
    skyRefl += vec3(1.0, 0.92, 0.74) * sunReflBroad * 0.45;

    vec3 col = mix(waterBody, skyRefl, clamp(fresnel * 1.05, 0.04, 0.94));
    // Scintillio speculare nitido del sole sulle micro-increspature
    col += vec3(1.0, 0.98, 0.9) * sunReflTight * 3.8 * (0.4 + 0.6 * detailFade);

    // 5. Schiuma organica frastagliata (creste + scia surfista + risacca isole)
    float foamNoise = fbm3(xz * 0.95 + vec2(uTime * 0.18, -uTime * 0.24));
    float crestFoam = smoothstep(0.42, 0.92, vCrest + (foamNoise - 0.5) * 0.48) * 0.72;
    float wakeFoam = smoothstep(0.18, 0.72, vWake + (foamNoise - 0.45) * 0.38) * 0.92;
    float coastalFoam = smoothstep(0.22, 0.72, shoreFoam * (0.65 + foamNoise * 0.75)) * 0.88;
    float totalFoam = clamp(max(crestFoam, max(wakeFoam, coastalFoam)), 0.0, 0.95);

    vec3 shadedFoam = uFoamColor * (0.88 + 0.18 * clamp(dot(N, L), 0.0, 1.0));
    col = mix(col, shadedFoam, totalFoam);

    // 6. Foschia atmosferica coerente con THREE.FogExp2
    float fogFactor = 1.0 - exp(-pow(camDist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Campionatore CPU sincronizzato con le onde Gerstner principali per l'altezza della tavola
export function sampleOceanHeight(x, z, time) {
  const w1 = Math.sin((6.2831853 / 34.0) * (0.18 * x + 0.98 * z - Math.sqrt(9.8 / (6.2831853 / 34.0)) * 0.85 * time)) * (0.14 / (6.2831853 / 34.0));
  const w2 = Math.sin((6.2831853 / 21.0) * (-0.42 * x + 0.91 * z - Math.sqrt(9.8 / (6.2831853 / 21.0)) * 0.92 * time)) * (0.11 / (6.2831853 / 21.0));
  const w3 = Math.sin((6.2831853 / 14.5) * (0.68 * x + 0.73 * z - Math.sqrt(9.8 / (6.2831853 / 14.5)) * 1.05 * time)) * (0.09 / (6.2831853 / 14.5));
  return w1 + w2 + w3;
}

export function createRealisticOcean(scene, profile, stops) {
  const geo = new THREE.PlaneGeometry(520, 620, profile.oceanSegsX, profile.oceanSegsZ);
  geo.rotateX(-Math.PI / 2);

  // Pack delle posizioni/raggi delle 7 isole per schiuma di risacca e secche turchesi
  const islands = [];
  for (let i = 0; i < 8; i++) {
    if (stops && stops[i]) {
      islands.push(
        new THREE.Vector4(
          stops[i].landmarkPos[0],
          stops[i].landmarkPos[2],
          stops[i].islandRadius || 12,
          1.0
        )
      );
    } else {
      islands.push(new THREE.Vector4(0, 0, 1, 0));
    }
  }

  const mat = new THREE.ShaderMaterial({
    vertexShader: OCEAN_VERT,
    fragmentShader: OCEAN_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uSurferXZ: { value: new THREE.Vector2(0, 0) },
      uSurferDir: { value: new THREE.Vector2(0, -1) },
      uSunDir: { value: SUN_DIRECTION.clone() },
      uDeepColor: { value: new THREE.Color('#09464D') },
      uShallowColor: { value: new THREE.Color('#1E8C8E') },
      uScatterColor: { value: new THREE.Color('#56D6C4') },
      uSkyZenith: { value: new THREE.Color('#77A8B8') },
      uSkyHorizon: { value: new THREE.Color('#EFE7CC') },
      uFoamColor: { value: new THREE.Color('#F7F6EE') },
      uFogColor: { value: new THREE.Color(FOG_COLOR) },
      uFogDensity: { value: FOG_DENSITY },
      uIslands: { value: islands }
    }
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, -240);
  scene.add(mesh);

  function update(time, surferPos, surferTan) {
    mat.uniforms.uTime.value = time;
    if (surferPos) {
      mat.uniforms.uSurferXZ.value.set(surferPos.x, surferPos.z);
      mesh.position.z = Math.round(surferPos.z / 20) * 20 - 80;
      mesh.position.x = Math.round(surferPos.x / 20) * 20;
    }
    if (surferTan) {
      mat.uniforms.uSurferDir.value.set(surferTan.x, surferTan.z);
    }
  }

  function dispose() {
    geo.dispose();
    mat.dispose();
  }

  return { mesh, mat, update, dispose };
}
