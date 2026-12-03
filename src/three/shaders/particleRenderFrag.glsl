uniform vec3 uColorA;
uniform vec3 uColorB;

varying float vAshMix;
varying float vColorMix;
varying float vSeed;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float r2 = dot(centered, centered);
  if (r2 > 0.25) discard;

  float radial = 1.0 - smoothstep(0.04, 0.25, r2);
  vec3 baseCol = mix(uColorA, uColorB, vColorMix);

  // Grey-orange ash tint for repelled particles
  vec3 greyAsh = vec3(0.46, 0.44, 0.46);
  vec3 emberOrange = vec3(1.0, 0.42, 0.14);
  vec3 ashColor = mix(greyAsh, emberOrange, smoothstep(0.35, 0.92, vSeed));

  vec3 finalColor = mix(baseCol, ashColor, vAshMix);
  float alpha = radial * mix(0.92, 0.42, vAshMix);

  gl_FragColor = vec4(finalColor, alpha);
}
