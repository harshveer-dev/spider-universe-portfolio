import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/useStore';

interface WebStrandsProps {
  /** Normalized growth 0 -> 1 controlling how much of the web has woven outward. */
  growth: number;
  radius?: number;
  spokes?: number;
  rings?: number;
  color?: string;
  swayStrength?: number;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aOrder;
  attribute float aPin;

  uniform float uTime;
  uniform float uSway;

  varying float vOrder;

  void main() {
    vOrder = aOrder;
    vec3 pos = position;

    float waveA = sin(uTime * 1.5 + pos.x * 1.2 + pos.y * 0.9);
    float waveB = cos(uTime * 1.1 - pos.x * 0.8 + pos.y * 1.3);
    pos.z += (waveA * 0.7 + waveB * 0.3) * uSway * aPin;
    pos.y += waveB * 0.35 * uSway * aPin;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uGrowth;
  uniform vec3 uColor;
  uniform vec3 uTipColor;

  varying float vOrder;

  void main() {
    if (vOrder > uGrowth) discard;
    float tipGlow = smoothstep(max(0.0, uGrowth - 0.08), uGrowth, vOrder);
    vec3 col = mix(uColor, uTipColor, tipGlow);
    float alpha = 0.78 + tipGlow * 0.22;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function WebStrands({
  growth,
  radius = 4.6,
  spokes = 16,
  rings = 11,
  color = '#E8ECF5',
  swayStrength = 0.09,
}: WebStrandsProps) {
  const { geometry, material } = useMemo(() => {
    const positions: number[] = [];
    const orders: number[] = [];
    const pins: number[] = [];

    const pushSegment = (
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      orderStart: number,
      orderEnd: number,
      pinStart: number,
      pinEnd: number
    ) => {
      positions.push(x1, y1, z1, x2, y2, z2);
      orders.push(orderStart, orderEnd);
      pins.push(pinStart, pinEnd);
    };

    // Phase A (order 0.0 -> 0.35): radial spokes growing from hub to perimeter
    const spokeSegments = 8;
    for (let s = 0; s < spokes; s++) {
      const angle = (s / spokes) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      for (let seg = 0; seg < spokeSegments; seg++) {
        const r0 = (seg / spokeSegments) * radius;
        const r1 = ((seg + 1) / spokeSegments) * radius;
        const o0 = (seg / spokeSegments) * 0.35;
        const o1 = ((seg + 1) / spokeSegments) * 0.35;
        const p0 = Math.sin((seg / spokeSegments) * Math.PI);
        const p1 = Math.sin(((seg + 1) / spokeSegments) * Math.PI);

        pushSegment(
          cos * r0,
          sin * r0,
          0,
          cos * r1,
          sin * r1,
          0,
          o0,
          o1,
          p0,
          p1
        );
      }
    }

    // Phase B (order 0.32 -> 1.0): concentric sagging silk spirals
    for (let r = 1; r <= rings; r++) {
      const ringNorm = r / rings;
      const ringRadius = ringNorm * radius * 0.94;
      const orderBase = 0.32 + ringNorm * 0.65;

      for (let s = 0; s < spokes; s++) {
        const a0 = (s / spokes) * Math.PI * 2;
        const a1 = ((s + 1) / spokes) * Math.PI * 2;
        const aMid = (a0 + a1) * 0.5;
        const sagRadius = ringRadius * 0.93;

        const x0 = Math.cos(a0) * ringRadius;
        const y0 = Math.sin(a0) * ringRadius;
        const xm = Math.cos(aMid) * sagRadius;
        const ym = Math.sin(aMid) * sagRadius;
        const x1 = Math.cos(a1) * ringRadius;
        const y1 = Math.sin(a1) * ringRadius;

        const segOrder = orderBase + (s / spokes) * 0.03;
        pushSegment(x0, y0, 0, xm, ym, -0.05, segOrder, segOrder + 0.015, 0.35, 0.9);
        pushSegment(xm, ym, -0.05, x1, y1, 0, segOrder + 0.015, segOrder + 0.03, 0.9, 0.35);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aOrder', new THREE.Float32BufferAttribute(orders, 1));
    geo.setAttribute('aPin', new THREE.Float32BufferAttribute(pins, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSway: { value: swayStrength },
        uGrowth: { value: growth },
        uColor: { value: new THREE.Color(color) },
        uTipColor: { value: new THREE.Color('#19E6FF') },
      },
    });

    return { geometry: geo, material: mat };
  }, [radius, spokes, rings, color, swayStrength]);

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
  }, [color, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const { reducedMotion } = useStore.getState();
    material.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    material.uniforms.uSway.value = reducedMotion ? 0 : swayStrength;
    material.uniforms.uGrowth.value = growth;
  });

  return <lineSegments geometry={geometry} material={material} />;
}
