// ─────────────────────────────────────────────────────────────────────────
//  ocean.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Superficie oceanica continua, organica e fotorealistica:
//  - 6 onde Gerstner multi-direzionali con normali analitiche
//  - Raccordo chirurgico con la Baia Diorama (uDioramaMode): l'oceano
//    avvolge tutto il perimetro esterno del diorama, inizia a smorzarsi a
//    metà del mare statico del diorama (z = -9.15) e si esaurisce/termina
//    esattamente alla linea del castello di sabbia (z = -6.25), lasciando
//    completamente asciutti castello, tavole sulla sabbia e capannina!
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { SUN_DIRECTION, SUNSET_DIRECTION } from './lights.js';
import { FOG_COLOR, FOG_DENSITY } from '../core/renderer.js';

const OCEAN_VERT = `
  uniform float uTime;
  uniform vec2 uSurferXZ;
  uniform vec2 uSurferDir;
  uniform float uWakeStrength;
  uniform float uDioramaMode;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying float vWake;
  varying float vDioramaShoreWash;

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

    addGerstner(xz, vec2(0.18, 0.98),  0.14, 34.0, 0.85, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(-0.42, 0.91), 0.11, 21.0, 0.92, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(0.68, 0.73),  0.09, 14.5, 1.05, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(-0.82, 0.56), 0.07, 9.5,  1.15, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(0.32, -0.94), 0.05, 6.2,  1.25, uTime, disp, tang, bitang);
    addGerstner(xz, vec2(-0.55, -0.83),0.04, 4.1,  1.35, uTime, disp, tang, bitang);

    // ── Smorzamento chirurgico sul perimetro della Baia Diorama ──
    float dioramaYOffset = 0.0;
    float shoreWash = 0.0;
    if (uDioramaMode > 0.5) {
      // Maschera larghezza X [-14.2 .. +14.8] e retro Z [<= +13.2] del blocco diorama
      float inX = smoothstep(-15.0, -13.1, xz.x) * (1.0 - smoothstep(13.5, 15.3, xz.x));
      float inBackZ = 1.0 - smoothstep(12.2, 13.8, xz.y);
      float inWidth = inX * inBackZ;

      // Lungo Z:
      // - z <= -13.6: mare aperto pieno attorno al diorama
      // - z = -9.15: metà esatta del mare statico del diorama (l'onda inizia a bassissima altezza)
      // - z = -6.25: perimetro esatto del castello di sabbia -> l'onda si esaurisce a 0 e
      //   la mesh scende sotto la sabbia così non bagna mai castello, tavole o capannina!
      float calmFactor = smoothstep(-13.8, -6.25, xz.y) * inWidth;
      float waveScale = mix(1.0, 0.0, calmFactor);

      // Piccola risacca leggerissima (max 2.5cm) che nasce da metà mare del diorama (-9.4)
      // e muore esattamente prima del castello di sabbia (-6.30)
      float gentleZone = smoothstep(-10.2, -8.4, xz.y) * (1.0 - smoothstep(-6.85, -6.25, xz.y)) * inWidth;
      float gentleLap = sin(xz.y * 2.6 - uTime * 2.3) * 0.024 * gentleZone;
      shoreWash = gentleZone * smoothstep(-0.005, 0.02, gentleLap);

      // Da metà mare del diorama (-9.15) verso terra (-6.20..+12.8) scende dolcemente sotto
      // il mare statico trasparente del diorama e poi ben sotto la sabbia asciutta!
      float shallowDip = smoothstep(-10.0, -7.2, xz.y) * inWidth * -0.055;
      float dryLandSink = smoothstep(-6.45, -5.55, xz.y) * inWidth * -1.45;

      disp *= waveScale;
      disp.y += gentleLap;
      dioramaYOffset = shallowDip + dryLandSink;
      tang = mix(vec3(1.0, 0.0, 0.0), tang, waveScale);
      bitang = mix(vec3(0.0, 0.0, 1.0), bitang, waveScale);
    }

    // Scia Kelvin a V dietro la tavola in surfata (attiva nello Step 03 Azione)
    float wakeMask = 0.0;
    float wakeWave = 0.0;
    if (uWakeStrength > 0.01) {
      vec2 rel = xz - uSurferXZ;
      vec2 fwd = normalize(uSurferDir + vec2(0.0001, -0.0001));
      vec2 right = vec2(-fwd.y, fwd.x);
      float behind = -dot(rel, fwd);
      float lateral = abs(dot(rel, right));

      if (behind > -1.4 && behind < 26.0) {
        float spread = 0.55 + max(0.0, behind) * 0.24;
        float edgeDist = abs(lateral - spread * 0.72);
        float fadeBack = smoothstep(-1.4, 1.0, behind) * exp(-max(0.0, behind) * 0.085);
        float vRidge = exp(-edgeDist * edgeDist * 0.9);
        float centerTrail = exp(-lateral * lateral * 1.2) * exp(-max(0.0, behind) * 0.16);
        wakeMask = clamp((vRidge * 0.85 + centerTrail * 0.95) * fadeBack * uWakeStrength, 0.0, 1.0);
        wakeWave = sin(edgeDist * 3.8 - uTime * 8.0) * vRidge * fadeBack * 0.2 * uWakeStrength;
      }
    }

    vec3 finalWp = baseWp.xyz + disp + vec3(0.0, wakeWave + dioramaYOffset, 0.0);
    vWorldPos = finalWp;
    vNormal = normalize(cross(bitang, tang));
    vCrest = disp.y;
    vWake = wakeMask;
    vDioramaShoreWash = shoreWash;

    gl_Position = projectionMatrix * viewMatrix * vec4(finalWp, 1.0);
  }
`;

const OCEAN_FRAG = `
  uniform float uTime;
  uniform float uScanCurrents;
  uniform vec3 uSunDir;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uScatterColor;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyHorizon;
  uniform vec3 uFoamColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec4 uIslands[8];

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying float vWake;
  varying float vDioramaShoreWash;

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

    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);

    float shoreProximity = 0.0;
    float shoreFoam = 0.0;
    for (int i = 0; i < 8; i++) {
      if (uIslands[i].w > 0.5) {
        float d = length(xz - uIslands[i].xy) - uIslands[i].z;
        shoreProximity = max(shoreProximity, 1.0 - smoothstep(-2.0, 18.0, d));
        float waveLap = sin(d * 1.65 - uTime * 2.4 + nA * 3.8);
        float collar = (1.0 - smoothstep(-1.5, 4.2, d)) * smoothstep(-0.15, 0.65, waveLap + (1.0 - smoothstep(0.0, 2.0, d)));
        shoreFoam = max(shoreFoam, collar);
      }
    }

    vec3 waterBody = mix(uDeepColor, uShallowColor, clamp(shoreProximity * 0.72 + smoothstep(-0.3, 0.85, vCrest) * 0.36, 0.0, 1.0));
    float sss = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0) * smoothstep(0.1, 0.95, vCrest + 0.35);
    waterBody += uScatterColor * sss * 0.62;

    vec3 R = reflect(-V, N);
    float rY = clamp(R.y, 0.0, 1.0);
    vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(rY, 0.55));
    float sunReflBroad = pow(max(dot(R, L), 0.0), 28.0);
    float sunReflTight = pow(max(dot(R, L), 0.0), 380.0);
    skyRefl += vec3(1.0, 0.92, 0.74) * sunReflBroad * 0.45;

    vec3 col = mix(waterBody, skyRefl, clamp(fresnel * 1.05, 0.04, 0.94));
    col += vec3(1.0, 0.98, 0.9) * sunReflTight * 3.8 * (0.4 + 0.6 * detailFade);

    if (uScanCurrents > 0.01) {
      float routeCenter = -10.0 * sin(-xz.y * 0.019);
      float laneDist = abs(xz.x - routeCenter);
      float laneEnv = exp(-laneDist * 0.055) * smoothstep(-12.0, -36.0, xz.y);
      float ribbon = smoothstep(0.76, 0.96, sin((xz.x - routeCenter) * 1.35 + nA * 2.2));
      float pulse = smoothstep(0.35, 0.95, sin(xz.y * 0.16 + uTime * 3.6));
      vec3 currentCol = mix(vec3(0.32, 0.94, 0.88), vec3(1.0, 0.86, 0.42), pulse * 0.55);
      col += currentCol * ribbon * (0.45 + 0.55 * pulse) * laneEnv * uScanCurrents * 0.85;
    }

    float foamNoise = fbm3(xz * 0.95 + vec2(uTime * 0.18, -uTime * 0.24));
    float crestFoam = smoothstep(0.44, 0.94, vCrest + (foamNoise - 0.5) * 0.48) * 0.7;
    float wakeFoam = smoothstep(0.18, 0.72, vWake + (foamNoise - 0.45) * 0.38) * 0.92;
    float coastalFoam = smoothstep(0.22, 0.72, max(shoreFoam, vDioramaShoreWash * 0.85) * (0.65 + foamNoise * 0.75)) * 0.88;
    float totalFoam = clamp(max(crestFoam, max(wakeFoam, coastalFoam)), 0.0, 0.95);

    vec3 shadedFoam = uFoamColor * (0.88 + 0.18 * clamp(dot(N, L), 0.0, 1.0));
    col = mix(col, shadedFoam, totalFoam);

    float fogFactor = 1.0 - exp(-pow(camDist * uFogDensity, 2.0));
    col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function sampleOceanHeight(x, z, time) {
  const k1 = 6.2831853 / 34.0;
  const k2 = 6.2831853 / 21.0;
  const k3 = 6.2831853 / 14.5;
  const w1 = Math.sin(k1 * (0.18 * x + 0.98 * z - Math.sqrt(9.8 / k1) * 0.85 * time)) * (0.14 / k1);
  const w2 = Math.sin(k2 * (-0.42 * x + 0.91 * z - Math.sqrt(9.8 / k2) * 0.92 * time)) * (0.11 / k2);
  const w3 = Math.sin(k3 * (0.68 * x + 0.73 * z - Math.sqrt(9.8 / k3) * 1.05 * time)) * (0.09 / k3);
  return w1 + w2 + w3;
}

export function createRealisticOcean(scene, profile, stops) {
  const geo = new THREE.PlaneGeometry(540, 640, profile.oceanSegsX, profile.oceanSegsZ);
  geo.rotateX(-Math.PI / 2);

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
      uWakeStrength: { value: 0 },
      uDioramaMode: { value: 1.0 },
      uScanCurrents: { value: 0 },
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

  let currentScanVal = 0;
  const cSkyZenDay = new THREE.Color('#77A8B8');
  const cSkyZenSet = new THREE.Color('#425982');
  const cSkyHorDay = new THREE.Color('#EFE7CC');
  const cSkyHorSet = new THREE.Color('#F5A76E');
  const cFogDay = new THREE.Color(FOG_COLOR);
  const cFogSet = new THREE.Color('#F2A872');

  function setStageIslands(stage) {
    mat.uniforms.uDioramaMode.value = stage === 'diorama' ? 1.0 : 0.0;
    for (let i = 0; i < 8; i++) {
      if (!stops || !stops[i]) {
        islands[i].w = 0;
      } else if (stage === 'diorama') {
        islands[i].w = i === 0 ? 1.0 : 0.0;
      } else {
        // Esclude idx 6 (09 The Peak), che ora è mare aperto al tramonto coi delfini senza scogli!
        islands[i].w = i >= 1 && i < 6 ? 1.0 : 0.0;
      }
    }
  }
  setStageIslands('diorama');

  function update(dt, time, focusPos, forwardDir, wakeActive = false, scanActive = false, sunsetBlend = 0) {
    mat.uniforms.uTime.value = time;
    const s = Math.max(0, Math.min(1, sunsetBlend));
    mat.uniforms.uSkyZenith.value.copy(cSkyZenDay).lerp(cSkyZenSet, s);
    mat.uniforms.uSkyHorizon.value.copy(cSkyHorDay).lerp(cSkyHorSet, s);
    mat.uniforms.uFogColor.value.copy(cFogDay).lerp(cFogSet, s);
    mat.uniforms.uSunDir.value.copy(SUN_DIRECTION).lerp(SUNSET_DIRECTION, s).normalize();
    const targetScan = scanActive ? 1.0 : 0.0;
    currentScanVal += (targetScan - currentScanVal) * Math.min(1, dt * 4.5);
    mat.uniforms.uScanCurrents.value = currentScanVal;

    const targetWake = wakeActive ? 1.0 : 0.0;
    mat.uniforms.uWakeStrength.value += (targetWake - mat.uniforms.uWakeStrength.value) * Math.min(1, dt * 5.0);

    if (focusPos) {
      mat.uniforms.uSurferXZ.value.set(focusPos.x, focusPos.z);
      mesh.position.z = Math.round(focusPos.z / 20) * 20 - 80;
      mesh.position.x = Math.round(focusPos.x / 20) * 20;
    }
    if (forwardDir) {
      mat.uniforms.uSurferDir.value.set(forwardDir.x, forwardDir.z);
    }
  }

  function dispose() {
    geo.dispose();
    mat.dispose();
  }

  return { mesh, mat, setStageIslands, update, dispose };
}
