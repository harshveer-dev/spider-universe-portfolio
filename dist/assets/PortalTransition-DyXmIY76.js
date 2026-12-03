import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{o as t,s as n}from"./motion-stack-DDQySaME.js";import{$ as r,St as i,b as a,dt as o,jt as s,lt as c,u as l,xt as u}from"./r3f-stack-BnvD35iB.js";import{c as d,d as f}from"./index-C4Q8FcMw.js";import{n as p}from"./webglSupport-CyhadJez.js";var m=e(n(),1),h=`precision highp float;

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
`,g=t(),_=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;function v(){let e=d(e=>e.portalTransition),t=d(e=>e.reducedMotion),n=d(e=>e.setPortalProgress),v=d(e=>e.finishPortalTransition),y=(0,m.useRef)(null);if((0,m.useEffect)(()=>{if(!e.active)return;let r=t?220:e.direction===`enter`?1450:1150,i=performance.now(),a=0,o=e=>{let t=Math.min(1,(e-i)/r);n(t),t<1?a=window.requestAnimationFrame(o):v()};return a=window.requestAnimationFrame(o),()=>window.cancelAnimationFrame(a)},[e.active,e.direction,t,n,v]),(0,m.useEffect)(()=>{if(!e.active||!y.current||!p())return;let t=y.current,n;try{n=new l({canvas:t,alpha:!0,antialias:!1})}catch(e){console.warn(`[SPIDERVERSE] PortalTransition WebGL init failed; using CSS fade fallback.`,e);return}n.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));let m=new u,g=new c(-1,1,1,-1,0,1),v=f(e.dimensionId),b=new i({vertexShader:_,fragmentShader:h,transparent:!0,uniforms:{uTime:{value:0},uProgress:{value:0},uDirection:{value:e.direction===`enter`?1:-1},uResolution:{value:new s(window.innerWidth,window.innerHeight)},uColorA:{value:new a(v.colorA)},uColorB:{value:new a(v.colorB)}}}),x=new r(new o(2,2),b);m.add(x);let S=()=>{n.setSize(window.innerWidth,window.innerHeight,!1),b.uniforms.uResolution.value.set(window.innerWidth,window.innerHeight)};S(),window.addEventListener(`resize`,S);let C=0,w=performance.now(),T=e=>{let t=d.getState().portalTransition;b.uniforms.uTime.value=(e-w)/1e3,b.uniforms.uProgress.value=t.progress,n.render(m,g),C=window.requestAnimationFrame(T)};return C=window.requestAnimationFrame(T),()=>{window.cancelAnimationFrame(C),window.removeEventListener(`resize`,S),x.geometry.dispose(),b.dispose(),n.dispose()}},[e.active,e.dimensionId,e.direction]),!e.active)return null;let b=f(e.dimensionId);return(0,g.jsxs)(`div`,{role:`dialog`,"aria-label":`Portal transition ${e.direction===`enter`?`to`:`from`} ${b.name}`,className:`fixed inset-0 z-50 flex flex-col items-center justify-end pb-20`,children:[(0,g.jsx)(`canvas`,{ref:y,className:`pointer-events-none absolute inset-0 h-full w-full`}),(0,g.jsxs)(`div`,{className:`relative z-10 flex flex-col items-center gap-2 text-center`,children:[(0,g.jsx)(`p`,{className:`text-xs tracking-[0.28em] text-white`,style:{fontFamily:`var(--font-tech)`},children:e.direction===`enter`?`TEARING REALITY // ${b.name.toUpperCase()}`:`RETURNING TO MULTIVERSE HUB`}),(0,g.jsx)(`button`,{type:`button`,onClick:v,className:`rounded border border-white/25 bg-[var(--void)]/85 px-4 py-1.5 text-[10px] tracking-[0.2em] text-white transition hover:border-[var(--neon-cyan)]`,style:{fontFamily:`var(--font-tech)`},children:`SKIP PORTAL`})]})]})}export{v as default};