// ─────────────────────────────────────────────────────────────────────────
//  sky.js — Digital Peak · Design B "POV Coastal Experience (PBR)"
//  Cielo atmosferico che sfuma dolcemente dal Golden Hour mediterraneo a un
//  tramonto caldo dorato-corallo sull'orizzonte arrivando a 09 · The Peak.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';
import { SUN_DIRECTION, SUNSET_DIRECTION } from './lights.js';
import { FOG_COLOR } from '../core/renderer.js';

const SKY_VERT = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = `
  uniform vec3 uZenithColor;
  uniform vec3 uMidSkyColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSeaBounceColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform float uSunsetBlend;
  varying vec3 vDir;

  void main() {
    vec3 dir = normalize(vDir);
    float y = dir.y;

    vec3 skyCol = mix(uHorizonColor, uMidSkyColor, smoothstep(0.0, 0.24, max(y, 0.0)));
    skyCol = mix(skyCol, uZenithColor, smoothstep(0.20, 0.85, max(y, 0.0)));

    vec3 sunD = normalize(uSunDir);
    float sunDot = max(dot(dir, sunD), 0.0);
    float wideHalo = pow(sunDot, mix(4.5, 3.2, uSunsetBlend)) * mix(0.42, 0.72, uSunsetBlend);
    float tightHalo = pow(sunDot, mix(36.0, 22.0, uSunsetBlend)) * mix(0.65, 0.95, uSunsetBlend);
    float discStart = mix(0.9968, 0.9942, uSunsetBlend);
    float discEnd = mix(0.9992, 0.9978, uSunsetBlend);
    float sunDisc = smoothstep(discStart, discEnd, sunDot);

    skyCol += uSunColor * (wideHalo + tightHalo) * smoothstep(-0.08, 0.18, y);
    vec3 discCol = mix(vec3(1.0, 0.98, 0.88), vec3(1.0, 0.92, 0.72), uSunsetBlend);
    skyCol += discCol * sunDisc * mix(2.8, 3.6, uSunsetBlend);

    vec3 lowerCol = mix(uHorizonColor, uSeaBounceColor, smoothstep(0.0, -0.35, y));
    vec3 finalCol = mix(lowerCol, skyCol, smoothstep(-0.02, 0.02, y));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function createSkyShaderMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenithColor: { value: new THREE.Color('#6EA3B8') },
      uMidSkyColor: { value: new THREE.Color('#B7D0CA') },
      uHorizonColor: { value: new THREE.Color(FOG_COLOR) },
      uSeaBounceColor: { value: new THREE.Color('#0E4F55') },
      uSunColor: { value: new THREE.Color('#FFD985') },
      uSunDir: { value: SUN_DIRECTION.clone() },
      uSunsetBlend: { value: 0.0 }
    }
  });
}

export function createRealisticSkyAndEnv(renderer, scene, profile) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), createSkyShaderMaterial());
  envScene.add(envDome);
  const envTarget = pmrem.fromScene(envScene, 0.032);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 1.15;
  envDome.geometry.dispose();
  envDome.material.dispose();
  pmrem.dispose();

  const skyGeo = new THREE.SphereGeometry(580, 28, 16);
  const skyMat = createSkyShaderMaterial();
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  const cZenDay = new THREE.Color('#6EA3B8');
  const cZenSet = new THREE.Color('#3D547A');
  const cMidDay = new THREE.Color('#B7D0CA');
  const cMidSet = new THREE.Color('#DF9478');
  const cHorDay = new THREE.Color(FOG_COLOR);
  const cHorSet = new THREE.Color('#F2A872');
  const cSunDay = new THREE.Color('#FFD985');
  const cSunSet = new THREE.Color('#FF8844');
  const cCloudDay = new THREE.Color('#FFF6E4');
  const cCloudSet = new THREE.Color('#FFCDA8');

  const puffGeo = new THREE.SphereGeometry(1, 10, 8);
  const puffMat = new THREE.MeshStandardMaterial({
    color: '#FFF6E4',
    roughness: 0.96,
    metalness: 0.0,
    transparent: true,
    opacity: 0.48
  });

  const puffsPerCloud = 4;
  const totalPuffs = profile.cloudCount * puffsPerCloud;
  const cloudMesh = new THREE.InstancedMesh(puffGeo, puffMat, totalPuffs);
  cloudMesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const clusters = [];
  let idx = 0;

  for (let c = 0; c < profile.cloudCount; c++) {
    const seed = (c + 1) * 1.6180339;
    const cx = Math.sin(seed * 13.7) * 165;
    const cy = 62 + (Math.cos(seed * 6.3) * 0.5 + 0.5) * 34;
    const cz = 35 - (c / Math.max(1, profile.cloudCount - 1)) * 650;
    const speed = 0.45 + (c % 5) * 0.14;
    const baseScale = 8.5 + (c % 4) * 3.0;

    const offsets = [
      [0.0, 0.05, 0.0, 1.1],
      [-1.1, -0.1, 0.15, 0.78],
      [1.1, -0.08, -0.12, 0.82],
      [0.2, 0.22, 0.14, 0.65]
    ];
    clusters.push({ cx, cy, cz, speed, baseScale, startIdx: idx, offsets });

    for (let k = 0; k < offsets.length; k++) {
      const [ox, oy, oz, os] = offsets[k];
      dummy.position.set(cx + ox * baseScale, cy + oy * baseScale, cz + oz * baseScale);
      dummy.scale.set(baseScale * os * 2.1, baseScale * os * 0.34, baseScale * os * 1.1);
      dummy.rotation.set(0, seed * 0.3, 0);
      dummy.updateMatrix();
      cloudMesh.setMatrixAt(idx++, dummy.matrix);
    }
  }
  cloudMesh.instanceMatrix.needsUpdate = true;
  scene.add(cloudMesh);

  function update(time, cameraPos, sunsetBlend = 0) {
    skyMesh.position.set(cameraPos.x, 0, cameraPos.z);

    const s = Math.max(0, Math.min(1, sunsetBlend));
    skyMat.uniforms.uSunsetBlend.value = s;
    skyMat.uniforms.uZenithColor.value.copy(cZenDay).lerp(cZenSet, s);
    skyMat.uniforms.uMidSkyColor.value.copy(cMidDay).lerp(cMidSet, s);
    skyMat.uniforms.uHorizonColor.value.copy(cHorDay).lerp(cHorSet, s);
    skyMat.uniforms.uSunColor.value.copy(cSunDay).lerp(cSunSet, s);
    skyMat.uniforms.uSunDir.value.copy(SUN_DIRECTION).lerp(SUNSET_DIRECTION, s).normalize();
    puffMat.color.copy(cCloudDay).lerp(cCloudSet, s);

    if (scene.fog) {
      scene.fog.color.copy(skyMat.uniforms.uHorizonColor.value);
    }

    if (profile.reducedMotion) return;

    for (let c = 0; c < clusters.length; c++) {
      const cl = clusters[c];
      const driftX = ((cl.cx + time * cl.speed + 180) % 360) - 180;
      for (let k = 0; k < cl.offsets.length; k++) {
        const [ox, oy, oz, os] = cl.offsets[k];
        dummy.position.set(driftX + ox * cl.baseScale, cl.cy + oy * cl.baseScale, cl.cz + oz * cl.baseScale);
        dummy.scale.set(cl.baseScale * os * 2.1, cl.baseScale * os * 0.34, cl.baseScale * os * 1.1);
        dummy.rotation.set(0, k * 0.5, 0);
        dummy.updateMatrix();
        cloudMesh.setMatrixAt(cl.startIdx + k, dummy.matrix);
      }
    }
    cloudMesh.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    envTarget.dispose();
    skyGeo.dispose();
    skyMat.dispose();
    puffGeo.dispose();
    puffMat.dispose();
  }

  return { skyMesh, cloudMesh, update, dispose };
}
