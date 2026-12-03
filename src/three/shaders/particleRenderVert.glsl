attribute vec2 aRefUv;
attribute float aColorMix;

uniform sampler2D uPositionTex;
uniform sampler2D uHomeTex;
uniform float uPointSize;
uniform float uPixelRatio;

varying float vAshMix;
varying float vColorMix;
varying float vSeed;

void main() {
  vec4 posData = texture2D(uPositionTex, aRefUv);
  vec4 homeData = texture2D(uHomeTex, aRefUv);

  vAshMix = posData.w;
  vColorMix = aColorMix;
  vSeed = homeData.w;

  vec4 mvPosition = modelViewMatrix * vec4(posData.xyz, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Ash particles shrink as they drift away from home
  float sizeScale = mix(1.0, 0.46, vAshMix);
  float dist = max(1.2, -mvPosition.z);
  gl_PointSize = clamp((uPointSize * sizeScale * uPixelRatio * 12.0) / dist, 1.2, 22.0);
}
