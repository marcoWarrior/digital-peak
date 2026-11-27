// ─────────────────────────────────────────────────────────────────────────
//  sky.js — Digital Peak · Design A "Sunny Coast"
//  Cupola cielo solare (gradiente azzurro -> crema caldo + disco solare)
//  e nuvole low-poly instanziate che fluttuano lentamente sulla costa.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from '../../../vendor/three.module.min.js';

const SKY_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.55));
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    // Alone caldo + disco solare morbido
    col += uSunColor * pow(sunDot, 12.0) * 0.32;
    col += vec3(1.0, 0.99, 0.92) * smoothstep(0.9965, 0.9992, sunDot) * 0.95;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createCoastalSky(scene, profile) {
  const skyGeo = new THREE.SphereGeometry(520, 24, 14);
  const skyMat = new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#38A9E6') },
      uHorizonColor: { value: new THREE.Color('#FFF7E4') },
      uSunColor: { value: new THREE.Color('#FFE09A') },
      uSunDir: { value: new THREE.Vector3(0.45, 0.36, -0.82).normalize() }
    }
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Nuvole low-poly morbide tramite InstancedMesh (1 solo draw call)
  const puffGeo = new THREE.IcosahedronGeometry(1, 1);
  const puffMat = new THREE.MeshLambertMaterial({
    color: '#FFFFFF',
    flatShading: true,
    transparent: true,
    opacity: 0.9
  });

  const cloudsPerCluster = 4;
  const totalPuffs = profile.cloudCount * cloudsPerCluster;
  const cloudMesh = new THREE.InstancedMesh(puffGeo, puffMat, totalPuffs);
  cloudMesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const clusters = [];
  let idx = 0;

  for (let c = 0; c < profile.cloudCount; c++) {
    const seed = (c + 1) * 1.6180339;
    const cx = ((Math.sin(seed * 12.3) * 0.5) * 210);
    const cy = 44 + (Math.cos(seed * 5.7) * 0.5 + 0.5) * 32;
    const cz = 30 - (c / Math.max(1, profile.cloudCount - 1)) * 620;
    const speed = 0.6 + (c % 5) * 0.18;
    const baseScale = 5.5 + (c % 4) * 2.1;

    const offsets = [
      [0, 0, 0, 1.0],
      [-0.85, -0.18, 0.2, 0.72],
      [0.85, -0.15, -0.1, 0.78],
      [0.15, 0.32, 0.15, 0.68]
    ];

    clusters.push({ cx, cy, cz, speed, baseScale, startIdx: idx, offsets });

    for (let k = 0; k < offsets.length; k++) {
      const [ox, oy, oz, os] = offsets[k];
      dummy.position.set(
        cx + ox * baseScale,
        cy + oy * baseScale,
        cz + oz * baseScale
      );
      dummy.scale.set(
        baseScale * os * 1.35,
        baseScale * os * 0.62,
        baseScale * os * 0.95
      );
      dummy.rotation.set(0, seed * 0.4 + k, 0);
      dummy.updateMatrix();
      cloudMesh.setMatrixAt(idx++, dummy.matrix);
    }
  }
  cloudMesh.instanceMatrix.needsUpdate = true;
  scene.add(cloudMesh);

  function update(time, cameraPos) {
    skyMesh.position.set(cameraPos.x, 0, cameraPos.z);
    if (profile.reducedMotion) return;

    for (let c = 0; c < clusters.length; c++) {
      const cl = clusters[c];
      const driftX = ((cl.cx + time * cl.speed + 140) % 280) - 140;
      for (let k = 0; k < cl.offsets.length; k++) {
        const [ox, oy, oz, os] = cl.offsets[k];
        dummy.position.set(
          driftX + ox * cl.baseScale,
          cl.cy + oy * cl.baseScale,
          cl.cz + oz * cl.baseScale
        );
        dummy.scale.set(
          cl.baseScale * os * 1.35,
          cl.baseScale * os * 0.62,
          cl.baseScale * os * 0.95
        );
        dummy.rotation.set(0, k * 0.8, 0);
        dummy.updateMatrix();
        cloudMesh.setMatrixAt(cl.startIdx + k, dummy.matrix);
      }
    }
    cloudMesh.instanceMatrix.needsUpdate = true;
  }

  return { skyMesh, cloudMesh, update };
}
