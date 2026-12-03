import * as THREE from 'three';
import {
  GPUComputationRenderer,
  type Variable,
} from 'three/examples/jsm/misc/GPUComputationRenderer.js';
import type { SampledCloudData } from './particleSampler';
import simPosShader from './shaders/particleSimPos.glsl?raw';
import simVelShader from './shaders/particleSimVel.glsl?raw';

export interface GpuSimRig {
  gpu: GPUComputationRenderer;
  posVar: Variable;
  velVar: Variable;
  homeTex: THREE.DataTexture;
}

export interface GpuRigBundle {
  simRig: GpuSimRig | null;
  fallbackHomeTex: THREE.DataTexture;
}

/**
 * Initializes ping-pong Float/HalfFloat FBO textures for GPU particle spring physics.
 * Returns `simRig: null` along with a static `fallbackHomeTex` if the GPU rejects float FBOs.
 */
export function createParticleGpuRig(
  gl: THREE.WebGLRenderer,
  sampled: SampledCloudData,
  initialRadius: number,
  initialStrength: number,
  initialReturnSpeed: number
): GpuRigBundle {
  const homeTex = new THREE.DataTexture(
    sampled.homeArray,
    sampled.texSize,
    sampled.texSize,
    THREE.RGBAFormat,
    THREE.FloatType
  );
  homeTex.needsUpdate = true;

  const texType = gl.extensions.has('EXT_color_buffer_float')
    ? THREE.FloatType
    : THREE.HalfFloatType;

  const gpu = new GPUComputationRenderer(sampled.texSize, sampled.texSize, gl);
  gpu.setDataType(texType);

  const posInit = gpu.createTexture();
  const velInit = gpu.createTexture();

  const encodeValue =
    texType === THREE.HalfFloatType ? THREE.DataUtils.toHalfFloat : (v: number) => v;
  const posArr = posInit.image.data as Float32Array | Uint16Array;
  const velArr = velInit.image.data as Float32Array | Uint16Array;
  for (let i = 0; i < sampled.texSize * sampled.texSize; i++) {
    posArr[i * 4] = encodeValue(sampled.homeArray[i * 4]);
    posArr[i * 4 + 1] = encodeValue(sampled.homeArray[i * 4 + 1]);
    posArr[i * 4 + 2] = encodeValue(sampled.homeArray[i * 4 + 2]);
    posArr[i * 4 + 3] = encodeValue(0);
    velArr[i * 4] = encodeValue(0);
    velArr[i * 4 + 1] = encodeValue(0);
    velArr[i * 4 + 2] = encodeValue(0);
    velArr[i * 4 + 3] = encodeValue(sampled.homeArray[i * 4 + 3]);
  }

  const posVar = gpu.addVariable('texturePosition', simPosShader, posInit);
  const velVar = gpu.addVariable('textureVelocity', simVelShader, velInit);
  gpu.setVariableDependencies(posVar, [posVar, velVar]);
  gpu.setVariableDependencies(velVar, [posVar, velVar]);

  Object.assign(velVar.material.uniforms, {
    uTime: { value: 0 },
    uDelta: { value: 0.016 },
    uRadius: { value: initialRadius },
    uStrength: { value: initialStrength },
    uReturnSpeed: { value: initialReturnSpeed },
    uCursorLocal: { value: new THREE.Vector3() },
    uCursorActive: { value: 0 },
    uHomeTex: { value: homeTex },
  });

  Object.assign(posVar.material.uniforms, {
    uDelta: { value: 0.016 },
    uRadius: { value: initialRadius },
    uCursorLocal: { value: new THREE.Vector3() },
    uCursorActive: { value: 0 },
    uHomeTex: { value: homeTex },
  });

  try {
    const err = gpu.init();
    if (err !== null) {
      gpu.dispose();
      return { simRig: null, fallbackHomeTex: homeTex };
    }
  } catch (err) {
    console.warn('[SPIDERVERSE] Particle FBO simulation unsupported; using vertex fallback.', err);
    gpu.dispose();
    return { simRig: null, fallbackHomeTex: homeTex };
  }

  return { simRig: { gpu, posVar, velVar, homeTex }, fallbackHomeTex: homeTex };
}
