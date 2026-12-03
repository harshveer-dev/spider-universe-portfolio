uniform float uTime;
uniform float uDelta;
uniform float uRadius;
uniform float uStrength;
uniform float uReturnSpeed;
uniform vec3 uCursorLocal;
uniform float uCursorActive;
uniform sampler2D uHomeTex;

vec3 hashDrift(vec3 p, float t) {
  return vec3(
    sin(p.y * 4.7 + t * 6.5 + p.z * 3.1),
    cos(p.x * 5.3 - t * 5.8 + p.z * 2.7),
    sin(p.x * 3.9 + p.y * 4.1 + t * 4.9)
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 posData = texture2D(texturePosition, uv);
  vec4 velData = texture2D(textureVelocity, uv);
  vec4 homeData = texture2D(uHomeTex, uv);

  vec3 pos = posData.xyz;
  vec3 vel = velData.xyz;
  vec3 home = homeData.xyz;
  float seed = homeData.w;

  // Idle subtle breathing / float offset
  vec3 target = home + vec3(
    sin(uTime * 0.9 + seed * 6.2831) * 0.015,
    sin(uTime * 1.45 + seed * 6.2831) * 0.045,
    cos(uTime * 1.1 + seed * 4.5) * 0.025
  );

  // Damped Hooke's spring pulling displaced particles smoothly back to home
  vec3 springForce = (target - pos) * (uReturnSpeed * 3.8);
  vel += springForce * uDelta;

  // Cursor repulsion inside radius R with turbulent ash drift
  if (uCursorActive > 0.01) {
    vec3 diff = pos - uCursorLocal;
    float dist = length(diff);
    if (dist < uRadius) {
      float falloff = 1.0 - smoothstep(0.0, uRadius, dist);
      falloff = falloff * falloff;
      vec3 pushDir = dist > 0.001 ? diff / dist : vec3(0.0, 0.2, 1.0);
      vec3 drift = hashDrift(pos + seed * 2.0, uTime);
      vec3 force = pushDir * (uStrength * 1.4) + drift * (uStrength * 0.75);
      vel += force * falloff * uCursorActive * uDelta * 3.2;
    }
  }

  float damping = exp(-(3.6 + uReturnSpeed * 0.55) * uDelta);
  vel *= damping;

  gl_FragColor = vec4(vel, seed);
}
