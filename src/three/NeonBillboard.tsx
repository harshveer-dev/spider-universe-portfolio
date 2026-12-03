import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface NeonBillboardProps {
  indexLabel: string;
  title: string;
  subtitle: string;
  accent: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}

function createBillboardTexture(
  indexLabel: string,
  title: string,
  subtitle: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#060A18';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle diagonal comic halftone accent glow
    const grad = ctx.createRadialGradient(840, 110, 20, 840, 110, 420);
    grad.addColorStop(0, `${accent}44`);
    grad.addColorStop(1, 'rgba(6,10,24,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle CRT/billboard scanlines
    ctx.fillStyle = 'rgba(232, 236, 245, 0.04)';
    for (let y = 0; y < canvas.height; y += 8) {
      ctx.fillRect(0, y, canvas.width, 2);
    }

    // Outer neon border + corner brackets
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

    ctx.fillStyle = accent;
    ctx.fillRect(22, 22, 16, 68);
    ctx.fillRect(canvas.width - 38, canvas.height - 90, 16, 68);

    // Category tag
    ctx.font = '700 28px Orbitron, monospace';
    ctx.fillStyle = accent;
    ctx.fillText(indexLabel, 68, 108);

    // Main title
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.font = '400 124px "Bebas Neue", Impact, sans-serif';
    ctx.fillStyle = '#E8ECF5';
    ctx.fillText(title, 66, 265);
    ctx.shadowBlur = 0;

    // Divider bar
    ctx.fillStyle = accent;
    ctx.fillRect(68, 305, 220, 5);

    // Subtitle / tech stack
    ctx.font = '500 34px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#CBD5F0';
    ctx.fillText(subtitle, 68, 382);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

// TODO(asset): Upgrade procedural billboard housings with detailed truss meshes if needed.
export function NeonBillboard({
  indexLabel,
  title,
  subtitle,
  accent,
  position,
  rotation = [0, 0, 0],
  width = 5.4,
  height = 2.7,
}: NeonBillboardProps) {
  const texture = useMemo(
    () => createBillboardTexture(indexLabel, title, subtitle, accent),
    [indexLabel, title, subtitle, accent]
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <group position={position} rotation={rotation}>
      {/* Housing backplate */}
      <mesh position={[0, 0, -0.14]}>
        <boxGeometry args={[width + 0.34, height + 0.34, 0.2]} />
        <meshStandardMaterial color="#0A0F20" roughness={0.5} metalness={0.75} />
      </mesh>

      {/* Emissive neon screen */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Glowing perimeter edge rail for Bloom */}
      <mesh position={[0, height * 0.5 + 0.1, 0]}>
        <boxGeometry args={[width + 0.34, 0.07, 0.24]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.1} />
      </mesh>
      <mesh position={[0, -height * 0.5 - 0.1, 0]}>
        <boxGeometry args={[width + 0.34, 0.07, 0.24]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.1} />
      </mesh>

      {/* Mounting strut extending toward side building */}
      <mesh position={[0, 0, -1.6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 3.0, 6]} />
        <meshStandardMaterial color="#18203B" metalness={0.8} roughness={0.35} />
      </mesh>
    </group>
  );
}
