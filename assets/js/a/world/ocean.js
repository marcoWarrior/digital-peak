// ─────────────────────────────────────────────────────────────────────────
//  ocean.js — Digital Peak · Design A "Sunny Coast"
//  Oceano turchese-blu stilizzato con displacement leggero in vertex shader,
//  creste di schiuma bianca, riflesso solare morbido e scia attorno al surfista.
//  Zero raymarching: 1 singolo draw call ad altissima efficienza GPU.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

const OCEAN_VERT = `
  uniform float uTime;
  uniform vec2 uSurferXZ;
  varying float vWaveH;
  varying float vWake;
  varying vec3 vWorldPos;
  varying vec3 vNormalApprox;

  float evalWave(vec2 p, float t) {
    float w = 0.0;
    w += sin(p.x * 0.14 + p.y * 0.11 + t * 1.35) * 0.42;
    w += sin(p.x * -0.09 + p.y * 0.22 + t * 1.85) * 0.26;
    w += cos(p.x * 0.24 - p.y * 0.16 + t * 1.1) * 0.14;
    return w;
  }

  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float h = evalWave(wp.xz, uTime);

    // Piccola onda/scia che segue il surfista
    vec2 d = wp.xz - uSurferXZ;
    float dist = length(d);
    float wakeRing = exp(-dist * 0.28) * sin(dist * 1.9 - uTime * 7.0) * 0.22;
    float wakeFoam = exp(-dist * 0.22);

    wp.y += h + wakeRing;
    vWaveH = h;
    vWake = wakeFoam;
    vWorldPos = wp.xyz;

    // Normale approssimata con 2 campioni vicini (super veloce)
    float eps = 0.8;
    float hx = evalWave(wp.xz + vec2(eps, 0.0), uTime) - h;
    float hz = evalWave(wp.xz + vec2(0.0, eps), uTime) - h;
    vNormalApprox = normalize(vec3(-hx / eps, 1.0, -hz / eps));

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OCEAN_FRAG = `
  uniform vec3 uDeepColor;
  uniform vec3 uMidColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec3 uSunDir;

  varying float vWaveH;
  varying float vWake;
  varying vec3 vWorldPos;
  varying vec3 vNormalApprox;

  void main() {
    vec3 n = normalize(vNormalApprox);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float ndv = clamp(dot(n, viewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 3.0);

    // Gradiente naturale dal blu profondo al turchese luminoso sulle creste
    float crest = smoothstep(-0.45, 0.62, vWaveH);
    vec3 water = mix(uDeepColor, uMidColor, crest);
    water = mix(water, uShallowColor, fresnel * 0.55 + smoothstep(0.32, 0.72, vWaveH) * 0.35);

    // Scintillio solare caldo sulle onde
    vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 48.0);
    water += vec3(1.0, 0.97, 0.86) * spec * 0.65;

    // Schiuma bianca sulle creste più alte e nella scia del surfista
    float foamMask = smoothstep(0.56, 0.78, vWaveH) * 0.55 + vWake * 0.62;
    water = mix(water, uFoamColor, clamp(foamMask, 0.0, 0.88));

    // Fog esponenziale coerente con THREE.FogExp2
    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
    water = mix(water, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(water, 1.0);
  }
`;

export function sampleWaveHeight(x, z, time) {
  return (
    Math.sin(x * 0.14 + z * 0.11 + time * 1.35) * 0.42 +
    Math.sin(x * -0.09 + z * 0.22 + time * 1.85) * 0.26 +
    Math.cos(x * 0.24 - z * 0.16 + time * 1.1) * 0.14
  );
}

export function createCoastalOcean(scene, profile) {
  const geo = new THREE.PlaneGeometry(
    460,
    560,
    profile.oceanSegsX,
    profile.oceanSegsZ
  );
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    vertexShader: OCEAN_VERT,
    fragmentShader: OCEAN_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uSurferXZ: { value: new THREE.Vector2(0, 0) },
      uDeepColor: { value: new THREE.Color('#006BA6') },
      uMidColor: { value: new THREE.Color('#009FD4') },
      uShallowColor: { value: new THREE.Color('#6CE3F4') },
      uFoamColor: { value: new THREE.Color('#F5FCFF') },
      uFogColor: { value: new THREE.Color('#C7EBFA') },
      uFogDensity: { value: 0.0042 },
      uSunDir: { value: new THREE.Vector3(0.45, 0.42, -0.78).normalize() }
    }
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, -240);
  scene.add(mesh);

  function update(time, surferPos) {
    mat.uniforms.uTime.value = time;
    if (surferPos) {
      mat.uniforms.uSurferXZ.value.set(surferPos.x, surferPos.z);
      // L'oceano segue fluidamente lo scorrimento lungo Z così l'orizzonte è infinito
      mesh.position.z = Math.round(surferPos.z / 20) * 20 - 80;
      mesh.position.x = Math.round(surferPos.x / 20) * 20;
    }
  }

  return { mesh, mat, update };
}
