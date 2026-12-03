precision highp float;

uniform float uTime;
uniform float uProgress;
uniform float uDirection; // 1.0 = enter dive, -1.0 = reverse return
uniform vec2 uResolution;
uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec2 vUv;

float hash(float n) {
  return fract(sin(n) * 43758.5453123);
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
  vec2 centered = (vUv - 0.5) * aspect;

  float p = uDirection > 0.0 ? uProgress : (1.0 - uProgress);
  float dist = length(centered);
  float angle = atan(centered.y, centered.x);

  // Jagged Spider-Verse multiverse angular portal boundary
  float jag =
    sin(angle * 7.0 + uTime * 5.2) * 0.045 +
    cos(angle * 13.0 - uTime * 8.4) * 0.024 +
    (hash(floor(angle * 18.0 + floor(uTime * 12.0))) - 0.5) * 0.03;

  float portalRadius = mix(0.02, 1.35, pow(p, 1.15)) + jag * (1.0 - smoothstep(0.75, 1.0, p));
  float ringDist = abs(dist - portalRadius);

  // Shockwave + radial chromatic aberration fringe along tear edge
  float ringThickness = 0.065 + (1.0 - p) * 0.05;
  float tearGlow = exp(-ringDist * (18.0 / max(0.04, ringThickness)));
  float innerVoid = smoothstep(portalRadius + 0.02, portalRadius - 0.03, dist);

  float fringeA = exp(-abs(dist - (portalRadius - 0.028)) * 26.0);
  float fringeB = exp(-abs(dist - (portalRadius + 0.028)) * 26.0);

  vec3 col = vec3(0.02, 0.024, 0.04);
  col += uColorA * fringeA * 1.45;
  col += uColorB * fringeB * 1.35;
  col += vec3(0.92, 0.96, 1.0) * tearGlow * 1.1;

  // Inner dive blackout / flash peak right at transition handoff
  float flashPeak = sin(uProgress * 3.14159);
  col = mix(col, vec3(0.02, 0.024, 0.04), innerVoid * smoothstep(0.25, 0.92, p));
  col += mix(uColorA, uColorB, 0.5) * flashPeak * 0.28;

  float alpha = clamp(tearGlow + innerVoid * smoothstep(0.15, 0.85, p) + flashPeak * 0.45, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
