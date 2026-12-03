import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { DimensionTheme } from '../dimensions/themes';

interface PortalCardProps {
  dimension: DimensionTheme;
  position: [number, number, number];
  rotationY: number;
  isSelected: boolean;
  onSelect: (dimension: DimensionTheme) => void;
  onEnterPortal: (dimension: DimensionTheme, pos: [number, number, number]) => void;
}

function createDimensionCardTexture(dim: DimensionTheme): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = dim.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Style-specific background motif
    const grad = ctx.createRadialGradient(256, 300, 30, 256, 300, 340);
    grad.addColorStop(0, `${dim.colorA}55`);
    grad.addColorStop(0.65, `${dim.colorB}22`);
    grad.addColorStop(1, 'rgba(5,6,10,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (dim.effectStyle === 'halftone') {
      ctx.fillStyle = `${dim.colorB}28`;
      for (let y = 32; y < canvas.height - 32; y += 22) {
        for (let x = 32; x < canvas.width - 32; x += 22) {
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (dim.effectStyle === 'cyberpunk' || dim.effectStyle === 'glitch') {
      ctx.strokeStyle = `${dim.colorA}33`;
      ctx.lineWidth = 2;
      for (let y = 40; y < canvas.height - 40; y += 36) {
        ctx.beginPath();
        ctx.moveTo(28, y);
        ctx.lineTo(canvas.width - 28, y);
        ctx.stroke();
      }
    }

    // Outer frame
    ctx.strokeStyle = dim.colorA;
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Designation label
    ctx.font = '700 22px Orbitron, monospace';
    ctx.fillStyle = dim.colorB;
    ctx.fillText(dim.designation, 48, 86);

    // Portal emblem ring
    ctx.beginPath();
    ctx.arc(256, 320, 118, 0, Math.PI * 2);
    ctx.strokeStyle = dim.colorA;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 320, 88, 0, Math.PI * 2);
    ctx.strokeStyle = dim.colorB;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Dimension Name
    ctx.textAlign = 'center';
    ctx.shadowColor = dim.colorA;
    ctx.shadowBlur = 16;
    ctx.font = '700 54px "Bebas Neue", Impact, sans-serif';
    ctx.fillStyle = dim.text;
    ctx.fillText(dim.name.toUpperCase(), 256, 540);
    ctx.shadowBlur = 0;

    // Tagline
    ctx.font = '500 22px "Space Grotesk", sans-serif';
    ctx.fillStyle = `${dim.text}CC`;
    ctx.fillText(dim.tagline, 256, 586);

    // Enter cue
    ctx.font = '700 20px Orbitron, monospace';
    ctx.fillStyle = dim.colorA;
    ctx.fillText('CLICK TO ENTER PORTAL', 256, 654);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

// TODO(asset): Replace procedural card frames with custom stylized multiverse portal rims.
export function PortalCard({
  dimension,
  position,
  rotationY,
  isSelected,
  onSelect,
  onEnterPortal,
}: PortalCardProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(() => createDimensionCardTexture(dimension), [dimension]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const targetScale = hovered || isSelected ? 1.09 : 0.96;
    const bob = Math.sin(t * 1.4 + position[0] * 0.7) * 0.14;
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      position[1] + bob + (isSelected ? 0.25 : 0),
      6,
      delta
    );
    const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, delta);
    groupRef.current.scale.setScalar(s);
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onEnterPortal(dimension, position);
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onSelect(dimension);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
    >
      <mesh position={[0, 0, -0.09]}>
        <boxGeometry args={[2.38, 3.35, 0.14]} />
        <meshStandardMaterial color={dimension.bg} roughness={0.45} metalness={0.65} />
      </mesh>

      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.22, 3.16]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Glowing portal halo behind active/hovered card */}
      <mesh position={[0, 0, -0.18]}>
        <ringGeometry args={[1.25, isSelected || hovered ? 1.48 : 1.33, 32]} />
        <meshBasicMaterial
          color={dimension.colorA}
          transparent
          opacity={isSelected || hovered ? 0.9 : 0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
