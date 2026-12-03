import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';

export interface SampledCloudData {
  count: number;
  texSize: number;
  homeArray: Float32Array;
  refUvs: Float32Array;
  colorMix: Float32Array;
}

interface WeightedSampler {
  sampler: MeshSurfaceSampler;
  areaWeight: number;
}

function estimateGeometryArea(geo: THREE.BufferGeometry): number {
  const pos = geo.getAttribute('position');
  if (!pos) return 1;
  const index = geo.getIndex();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  let total = 0;

  const triCount = index ? index.count / 3 : pos.count / 3;
  for (let i = 0; i < triCount; i++) {
    const i0 = index ? index.getX(i * 3) : i * 3;
    const i1 = index ? index.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = index ? index.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    total += ab.cross(ac).length() * 0.5;
  }
  return Math.max(0.001, total);
}

/**
 * Extracts and normalizes all mesh surfaces from a BufferGeometry or GLTF Object3D,
 * then samples `count` uniformly distributed points via MeshSurfaceSampler.
 */
export function sampleSurfacePoints(
  source: THREE.BufferGeometry | THREE.Object3D,
  requestedCount: number,
  targetDiameter = 2.6
): SampledCloudData {
  const count = Math.max(1000, requestedCount);
  const texSize = Math.ceil(Math.sqrt(count));
  const totalSlots = texSize * texSize;

  const tempMeshes: THREE.Mesh[] = [];
  const disposableGeos: THREE.BufferGeometry[] = [];
  const bbox = new THREE.Box3();

  if (source instanceof THREE.BufferGeometry) {
    const cloned = source.clone();
    disposableGeos.push(cloned);
    const mesh = new THREE.Mesh(cloned);
    tempMeshes.push(mesh);
    bbox.setFromObject(mesh);
  } else {
    source.updateMatrixWorld(true);
    const rootInverse = new THREE.Matrix4().copy(source.matrixWorld).invert();
    source.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        const cloned = obj.geometry.clone();
        const relMatrix = new THREE.Matrix4().multiplyMatrices(rootInverse, obj.matrixWorld);
        cloned.applyMatrix4(relMatrix);
        disposableGeos.push(cloned);
        const mesh = new THREE.Mesh(cloned);
        tempMeshes.push(mesh);
        bbox.expandByObject(mesh);
      }
    });
  }

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bbox.getSize(size);
  bbox.getCenter(center);
  const maxDim = Math.max(0.001, size.x, size.y, size.z);
  const normScale = targetDiameter / maxDim;

  const samplers: WeightedSampler[] = [];
  let totalWeight = 0;

  for (const mesh of tempMeshes) {
    mesh.geometry.translate(-center.x, -center.y, -center.z);
    mesh.geometry.scale(normScale, normScale, normScale);
    const areaWeight = estimateGeometryArea(mesh.geometry);
    totalWeight += areaWeight;
    samplers.push({
      sampler: new MeshSurfaceSampler(mesh).build(),
      areaWeight,
    });
  }

  const homeArray = new Float32Array(totalSlots * 4);
  const refUvs = new Float32Array(count * 2);
  const colorMix = new Float32Array(count);
  const pt = new THREE.Vector3();

  let cursor = 0;
  for (let sIdx = 0; sIdx < samplers.length; sIdx++) {
    const isLast = sIdx === samplers.length - 1;
    const share = isLast
      ? count - cursor
      : Math.round((samplers[sIdx].areaWeight / Math.max(0.001, totalWeight)) * count);

    for (let k = 0; k < share && cursor < count; k++) {
      samplers[sIdx].sampler.sample(pt);
      const texX = cursor % texSize;
      const texY = Math.floor(cursor / texSize);

      homeArray[cursor * 4] = pt.x;
      homeArray[cursor * 4 + 1] = pt.y;
      homeArray[cursor * 4 + 2] = pt.z;
      homeArray[cursor * 4 + 3] = ((cursor * 0.6180339) % 1);

      refUvs[cursor * 2] = (texX + 0.5) / texSize;
      refUvs[cursor * 2 + 1] = (texY + 0.5) / texSize;
      colorMix[cursor] = THREE.MathUtils.clamp((pt.y + targetDiameter * 0.5) / targetDiameter, 0, 1);
      cursor += 1;
    }
  }

  disposableGeos.forEach((g) => g.dispose());

  return { count, texSize, homeArray, refUvs, colorMix };
}
