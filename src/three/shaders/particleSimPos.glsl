uniform float uDelta;
uniform float uRadius;
uniform vec3 uCursorLocal;
uniform float uCursorActive;
uniform sampler2D uHomeTex;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.xy;
  vec4 posData = texture2D(texturePosition, uv);
  vec4 velData = texture2D(textureVelocity, uv);
  vec4 homeData = texture2D(uHomeTex, uv);

  vec3 pos = posData.xyz + velData.xyz * uDelta;
  float ashMix = posData.w;

  float disp = length(pos - homeData.xyz);
  float cursorProx = 0.0;
  if (uCursorActive > 0.01) {
    float dist = length(pos - uCursorLocal);
    if (dist < uRadius) {
      cursorProx = (1.0 - smoothstep(0.0, uRadius, dist)) * uCursorActive;
    }
  }

  float targetAsh = clamp(max(cursorProx * 1.15, disp * 0.78), 0.0, 1.0);
  ashMix = mix(ashMix, targetAsh, clamp(uDelta * 8.5, 0.0, 1.0));

  gl_FragColor = vec4(pos, ashMix);
}
