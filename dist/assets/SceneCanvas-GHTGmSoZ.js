const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/S2Origin-BUUkbOer.js","assets/rolldown-runtime-BLXQ4ufn.js","assets/motion-stack-DDQySaME.js","assets/r3f-stack-BnvD35iB.js","assets/index-C4Q8FcMw.js","assets/audio-B2q30ykF.js","assets/index-_UzX7ReP.css","assets/S3WebSwing-CZxb0A6S.js","assets/s3Skills-BAsXPjhx.js","assets/S4Hub-C3vsyGFx.js","assets/ParticleModel-_6tU1gfH.js","assets/assetLoader-D1gLfo9q.js","assets/three-core-BMFa5Oyb.js","assets/S5Climax-Bjej2rwl.js","assets/S6Contact-lKsSCPoY.js","assets/S7Credits-dnAUzP80.js"])))=>i.map(i=>d[i]);
import{n as e,r as t}from"./rolldown-runtime-BLXQ4ufn.js";import{o as n,s as r}from"./motion-stack-DDQySaME.js";import{B as i,Mt as a,N as o,St as s,V as c,Z as l,a as u,b as d,c as f,ct as p,g as m,h,i as g,jt as _,k as v,l as y,m as b,n as x,r as S,s as C,t as w,ut as T}from"./r3f-stack-BnvD35iB.js";import{a as E,c as D,i as O,n as k,o as A,r as j,t as M}from"./index-C4Q8FcMw.js";import{i as N,n as P,r as F,t as ee}from"./cameraRail-SqxPYNmx.js";import{t as I}from"./webglSupport-CyhadJez.js";var L=t(r(),1),R=n(),z=`
  attribute float aSeed;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying float vSeed;
  varying float vDepth;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vNormalDir = normalize(mat3(instanceMatrix) * normal);
    vec4 worldPosition = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vec4 mvPosition = viewMatrix * worldPosition;
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`,B=`
  uniform float uTime;
  uniform float uLightning;
  uniform vec3 uPrimaryNeon;
  uniform vec3 uSecondaryNeon;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying float vSeed;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 baseCol = vec3(0.025, 0.036, 0.085);
    float sideMask = step(0.15, abs(vNormalDir.x) + abs(vNormalDir.z));

    vec2 grid = vec2(floor(vUv.x * 10.0), floor(vUv.y * 28.0));
    vec2 cellUv = fract(vec2(vUv.x * 10.0, vUv.y * 28.0));
    float windowBox =
      step(0.22, cellUv.x) * step(cellUv.x, 0.78) *
      step(0.24, cellUv.y) * step(cellUv.y, 0.76);

    float litRand = hash(grid + vSeed * 37.0);
    float litMask = step(0.64, litRand) * windowBox * sideMask;

    vec3 winColor = mix(vec3(0.75, 0.85, 1.0), uSecondaryNeon, step(0.84, litRand));
    winColor = mix(winColor, uPrimaryNeon, step(0.94, litRand));

    float roofBand = smoothstep(0.94, 0.99, vUv.y) * sideMask;
    float accentPulse = 0.75 + 0.25 * sin(uTime * 1.8 + vSeed * 12.0);
    vec3 neonColor = mix(uSecondaryNeon, uPrimaryNeon, step(0.5, fract(vSeed * 4.3)));

    vec3 color = baseCol;
    color += winColor * litMask * 0.92;
    color += neonColor * roofBand * 1.45 * accentPulse;
    color += vec3(0.28, 0.36, 0.52) * uLightning * (0.35 + 0.65 * abs(vNormalDir.y));

    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
    color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
  }
`;function V({zStart:e=28,zEnd:t=-56,count:n=84,minLaneOffset:r=8.4,laneSpread:i=14,minHeight:a=14,maxHeight:c=38,seedOffset:u=0}){let m=(0,L.useRef)(null),h=D(e=>e.themeMode),g=(0,L.useMemo)(()=>{let o=[],s=Math.max(1,c-a);for(let c=0;c<n;c++){let d=c+u,f=c/Math.max(1,n-1),p=c%2==0?-1:1,m=r+d*37%100/100*i,h=l.lerp(e,t,f)+(d*19%5-2)*.7,g=a+d*53%s;o.push({x:p*m,z:h,width:2.8+d%3*1.15,height:g,depth:2.8+d*7%3*1.05,seed:d*.6180339%1})}return o},[n,e,t,r,i,a,c,u]),_=(0,L.useMemo)(()=>{let e=new b(1,1,1),t=new Float32Array(n);return g.forEach((e,n)=>{t[n]=e.seed}),e.setAttribute(`aSeed`,new o(t,1)),e},[g,n]),v=(0,L.useMemo)(()=>new s({vertexShader:z,fragmentShader:B,uniforms:{uTime:{value:0},uLightning:{value:0},uPrimaryNeon:{value:new d(`#E0182D`)},uSecondaryNeon:{value:new d(`#19E6FF`)},uFogColor:{value:new d(`#05060A`)},uFogDensity:{value:.021}}}),[]);return(0,L.useEffect)(()=>{let e=m.current;if(!e)return;let t=new p;g.forEach((n,r)=>{t.position.set(n.x,n.height*.5-2.5,n.z),t.scale.set(n.width,n.height,n.depth),t.updateMatrix(),e.setMatrixAt(r,t.matrix)}),e.instanceMatrix.needsUpdate=!0},[g]),(0,L.useEffect)(()=>{v.uniforms.uPrimaryNeon.value.set(h===`symbiote`?`#7B2CFF`:`#E0182D`),v.uniforms.uSecondaryNeon.value.set(h===`symbiote`?`#E8ECF5`:`#19E6FF`),v.uniforms.uFogColor.value.set(h===`symbiote`?`#0A0A0F`:`#05060A`)},[h,v]),(0,L.useEffect)(()=>()=>{_.dispose(),v.dispose()},[_,v]),f(({clock:e})=>{let{reducedMotion:t}=D.getState(),n=e.getElapsedTime();if(v.uniforms.uTime.value=t?0:n,t)v.uniforms.uLightning.value=0;else{let e=n%9.5,t=e>8.8&&e<9.02?Math.sin((e-8.8)/.22*Math.PI):e>9.1&&e<9.24?Math.sin((e-9.1)/.14*Math.PI)*.75:0;v.uniforms.uLightning.value=t}}),(0,R.jsx)(`instancedMesh`,{ref:m,args:[_,v,n],frustumCulled:!1})}var H=`
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTip;

  uniform float uTime;
  uniform float uSpanY;

  varying float vTip;

  void main() {
    vTip = aTip;
    vec3 pos = position;
    float fall = mod(aPhase + uTime * aSpeed, uSpanY);
    pos.y = uSpanY - fall - 2.0;
    pos.y -= aTip * 1.15;
    pos.x -= aTip * 0.14;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,U=`
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vTip;

  void main() {
    float alpha = mix(0.08, 0.55, vTip) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;function W(){let e=D(e=>e.qualityTier),t=D(e=>e.themeMode),n=D(e=>e.reducedMotion),r=e===`high`?850:e===`medium`?450:180,{rainGeo:i,rainMat:a}=(0,L.useMemo)(()=>{let e=new Float32Array(r*2*3),t=new Float32Array(r*2),n=new Float32Array(r*2),i=new Float32Array(r*2);for(let a=0;a<r;a++){let r=Math.sin(a*78.233)*.5*42,o=28-a*.6180339%1*52,s=a*13.37%24,c=16+a%7*2.1;for(let l=0;l<2;l++){let u=a*2+l;e[u*3]=r,e[u*3+1]=0,e[u*3+2]=o,t[u]=s,n[u]=c,i[u]=l}}let a=new m;return a.setAttribute(`position`,new h(e,3)),a.setAttribute(`aPhase`,new h(t,1)),a.setAttribute(`aSpeed`,new h(n,1)),a.setAttribute(`aTip`,new h(i,1)),{rainGeo:a,rainMat:new s({vertexShader:H,fragmentShader:U,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uSpanY:{value:24},uColor:{value:new d(`#9EC7FF`)},uOpacity:{value:.8}}})}},[r]);(0,L.useEffect)(()=>()=>{i.dispose(),a.dispose()},[i,a]),f(({clock:e})=>{let{scrollProgress:t,reducedMotion:n}=D.getState();a.uniforms.uTime.value=n?0:e.getElapsedTime();let r=1-l.smoothstep(t,.19,.27);a.uniforms.uOpacity.value=n?.35*r:.85*r});let o=t===`symbiote`?`#7B2CFF`:`#E0182D`,c=t===`symbiote`?`#E8ECF5`:`#19E6FF`;return(0,R.jsxs)(`group`,{children:[(0,R.jsx)(V,{zStart:28,zEnd:-56,count:84}),!n&&(0,R.jsx)(`lineSegments`,{geometry:i,material:a}),(0,R.jsxs)(`group`,{position:[0,0,5],children:[(0,R.jsxs)(`mesh`,{position:[0,1.35,0],children:[(0,R.jsx)(`boxGeometry`,{args:[10,2.7,8]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#090D1C`,roughness:.22,metalness:.68})]}),(0,R.jsxs)(`mesh`,{position:[0,2.75,3.9],children:[(0,R.jsx)(`boxGeometry`,{args:[10.1,.14,.25]}),(0,R.jsx)(`meshStandardMaterial`,{color:c,emissive:c,emissiveIntensity:1.6})]}),(0,R.jsxs)(`mesh`,{position:[-3.2,3.25,-1.6],children:[(0,R.jsx)(`boxGeometry`,{args:[1.9,1.1,1.6]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#0E1428`,roughness:.5,metalness:.5})]}),(0,R.jsxs)(`mesh`,{position:[3.8,4.9,-2.5],children:[(0,R.jsx)(`cylinderGeometry`,{args:[.04,.08,4.6,8]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#1D2645`,metalness:.7,roughness:.35})]}),(0,R.jsxs)(`mesh`,{position:[3.8,7.25,-2.5],children:[(0,R.jsx)(`sphereGeometry`,{args:[.14,8,8]}),(0,R.jsx)(`meshStandardMaterial`,{color:o,emissive:o,emissiveIntensity:3.2})]}),(0,R.jsxs)(`group`,{position:[0,2.72,2.8],children:[(0,R.jsxs)(`mesh`,{position:[0,.72,0],rotation:[.25,0,0],children:[(0,R.jsx)(`capsuleGeometry`,{args:[.24,.55,6,12]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#0A0D18`,roughness:.45,metalness:.3})]}),(0,R.jsxs)(`mesh`,{position:[0,1.32,.14],children:[(0,R.jsx)(`sphereGeometry`,{args:[.2,12,12]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#0A0D18`,roughness:.4,metalness:.35})]}),(0,R.jsxs)(`mesh`,{position:[-.075,1.34,.31],rotation:[0,-.2,.25],children:[(0,R.jsx)(`boxGeometry`,{args:[.09,.035,.02]}),(0,R.jsx)(`meshStandardMaterial`,{color:c,emissive:c,emissiveIntensity:2.8})]}),(0,R.jsxs)(`mesh`,{position:[.075,1.34,.31],rotation:[0,.2,-.25],children:[(0,R.jsx)(`boxGeometry`,{args:[.09,.035,.02]}),(0,R.jsx)(`meshStandardMaterial`,{color:c,emissive:c,emissiveIntensity:2.8})]}),(0,R.jsxs)(`mesh`,{position:[0,1.4,-2.2],children:[(0,R.jsx)(`torusGeometry`,{args:[1.45,.04,8,6]}),(0,R.jsx)(`meshStandardMaterial`,{color:o,emissive:o,emissiveIntensity:2.1})]})]})]})]})}function G(){let{camera:e,scene:t}=y(),n=(0,L.useRef)(null),r=(0,L.useRef)(null),o=(0,L.useRef)(0),s=(0,L.useMemo)(()=>new a,[]),u=(0,L.useMemo)(()=>new a,[]),p=(0,L.useMemo)(()=>new a,[]),g=(0,L.useMemo)(()=>new a(0,2.2,22),[]),_=(0,L.useMemo)(()=>new d(`#05060A`),[]),b=(0,L.useMemo)(()=>new d(`#0A0A0F`),[]),x=(0,L.useMemo)(()=>new d(`#231618`),[]),S=(0,L.useMemo)(()=>new d(`#05060A`),[]),C=(0,L.useMemo)(()=>new d(`#19E6FF`),[]),w=(0,L.useMemo)(()=>new d(`#FFB347`),[]),E=(0,L.useMemo)(()=>{let e=ee.getPoints(150).map(e=>new a(e.x,Math.max(.15,e.y-2.3),e.z)),t=new m().setFromPoints(e),n=new c({color:`#19E6FF`,transparent:!0,opacity:.36});return new i(t,n)},[]),O=(0,L.useMemo)(()=>{let e=new Float32Array(780);for(let t=0;t<260;t++)e[t*3]=Math.sin(t*12.9898)*.5*34,e[t*3+1]=t*7.13%14+.5,e[t*3+2]=32-t/260*165;let t=new m;return t.setAttribute(`position`,new h(e,3)),t},[]),k=D(e=>e.themeMode),A=k===`symbiote`?`#7B2CFF`:`#E0182D`;return(0,L.useEffect)(()=>{E.material.color.set(k===`symbiote`?`#E8ECF5`:`#19E6FF`)},[k,E]),(0,L.useEffect)(()=>()=>{E.geometry.dispose(),E.material.dispose(),O.dispose()},[E,O]),f((i,a)=>{let{scrollProgress:c,scrollVelocity:d,themeMode:f,reducedMotion:m,portalTransition:h}=D.getState();N(c,s,u);let y=0;if(h.active&&h.direction===`enter`&&h.divePosition&&!m){p.set(...h.divePosition);let e=l.smoothstep(h.progress,0,.85);s.lerp(p,e),u.lerp(p,e),y=e*22}let E=m?24:8.5;e.position.x=l.damp(e.position.x,s.x,E,a),e.position.y=l.damp(e.position.y,s.y,E,a),e.position.z=l.damp(e.position.z,s.z,E,a),g.x=l.damp(g.x,u.x,E,a),g.y=l.damp(g.y,u.y,E,a),g.z=l.damp(g.z,u.z,E,a),e.lookAt(g);let O=P(c,d,m);if(o.current=l.damp(o.current,O,6.5,a),Math.abs(o.current)>5e-4&&e.rotateZ(o.current),e instanceof T){let t=F(50,d,c,m)+y;Math.abs(e.fov-t)>.05&&(e.fov=l.damp(e.fov,t,7,a),e.updateProjectionMatrix())}let k=f===`symbiote`?b:_,A=l.smoothstep(c,.88,.96)*(1-l.smoothstep(c,.97,1)*.75);S.copy(k).lerp(x,A),t.background=S,t.fog instanceof v&&t.fog.color.copy(S),r.current&&(r.current.color.copy(C).lerp(w,A),r.current.intensity=1.6+A*1.1),n.current&&(n.current.intensity=.45+A*.35)}),(0,R.jsxs)(R.Fragment,{children:[(0,R.jsx)(`fogExp2`,{attach:`fog`,args:[`#05060A`,.021]}),(0,R.jsx)(`ambientLight`,{ref:n,intensity:.45,color:`#0B1026`}),(0,R.jsx)(`directionalLight`,{ref:r,position:[14,24,18],intensity:1.6,color:`#19E6FF`}),(0,R.jsx)(`pointLight`,{position:[0,8,6],intensity:14,distance:36,color:A}),(0,R.jsx)(`pointLight`,{position:[0,8,-112],intensity:24,distance:48,color:`#FFB347`}),(0,R.jsx)(`gridHelper`,{args:[260,80,`#1B254B`,`#0B1026`],position:[0,-.5,-45]}),(0,R.jsx)(`primitive`,{object:E}),(0,R.jsx)(`points`,{geometry:O,children:(0,R.jsx)(`pointsMaterial`,{size:.09,color:`#E8ECF5`,transparent:!0,opacity:.45,sizeAttenuation:!0})}),(0,R.jsxs)(`mesh`,{position:[0,2.5,22],rotation:[0,0,Math.PI/8],children:[(0,R.jsx)(`torusGeometry`,{args:[2.6,.05,8,8]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#19E6FF`,emissive:`#19E6FF`,emissiveIntensity:1.6})]})]})}var K=18;function q(){let e=(0,L.useRef)(null),t=(0,L.useRef)(null),n=(0,L.useMemo)(()=>new p,[]),r=(0,L.useMemo)(()=>{let e=[[0,2.8,6.2],[-.2,2.45,-10.3],[-7.2,7.5,-24],[7.2,6.8,-36],[0,4.9,-76],[-2.8,3.6,-112]];return Array.from({length:K},(t,n)=>{let r=e[n%e.length];return{center:[r[0]+(n%3-1)*1.1,r[1]+(n%2-.5)*.8,r[2]+(n*7%5-2)*.6],radiusX:.7+n%4*.45,radiusY:.45+n%3*.35,speed:.55+n%5*.16,phase:n*1.37,plane:n%2==0?`xy`:`xz`}})},[]);return f(({clock:i})=>{let{reducedMotion:a,qualityTier:o}=D.getState(),s=e.current,c=t.current;if(!s||!c||o===`low`)return;let l=a?0:i.getElapsedTime();r.forEach((e,t)=>{let r=l*e.speed+e.phase,i=Math.cos(r)*e.radiusX,a=Math.sin(r*1.3)*e.radiusY,o=e.center[0]+i,u=e.plane===`xy`?e.center[1]+a:e.center[1],d=e.plane===`xz`?e.center[2]+a:e.center[2];n.position.set(o,u,d),n.rotation.set(0,-r,e.plane===`xy`?r:0),n.scale.set(.11,.08,.16),n.updateMatrix(),s.setMatrixAt(t,n.matrix),n.scale.set(.24,.05,.24),n.rotation.y=r*4,n.updateMatrix(),c.setMatrixAt(t,n.matrix)}),s.instanceMatrix.needsUpdate=!0,c.instanceMatrix.needsUpdate=!0}),(0,R.jsxs)(`group`,{children:[(0,R.jsxs)(`instancedMesh`,{ref:e,args:[void 0,void 0,K],children:[(0,R.jsx)(`dodecahedronGeometry`,{args:[1,0]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#0A0E1C`,emissive:`#E0182D`,emissiveIntensity:.45})]}),(0,R.jsxs)(`instancedMesh`,{ref:t,args:[void 0,void 0,K],children:[(0,R.jsx)(`torusGeometry`,{args:[1,.14,4,8]}),(0,R.jsx)(`meshStandardMaterial`,{color:`#19E6FF`,emissive:`#19E6FF`,emissiveIntensity:.85,wireframe:!0})]})]})}var J=e({default:()=>$}),Y=(0,L.lazy)(()=>M(()=>import(`./S2Origin-BUUkbOer.js`),__vite__mapDeps([0,1,2,3,4,5,6]))),X=(0,L.lazy)(()=>M(()=>import(`./S3WebSwing-CZxb0A6S.js`),__vite__mapDeps([7,1,2,3,4,5,6,8]))),Z=(0,L.lazy)(()=>M(()=>import(`./S4Hub-C3vsyGFx.js`),__vite__mapDeps([9,1,4,2,3,5,6,10,11,12]))),Q=(0,L.lazy)(()=>M(()=>import(`./S5Climax-Bjej2rwl.js`),__vite__mapDeps([13,1,2,3,4,5,6]))),te=(0,L.lazy)(()=>M(()=>import(`./S6Contact-lKsSCPoY.js`),__vite__mapDeps([14,1,2,3,4,5,6]))),ne=(0,L.lazy)(()=>M(()=>import(`./S7Credits-dnAUzP80.js`),__vite__mapDeps([15,1,2,3,4,5,6])));function re({label:e}){return(0,L.useEffect)(()=>(D.getState().setLazySceneLoading(e),()=>D.getState().setLazySceneLoading(null)),[e]),(0,R.jsxs)(`mesh`,{position:[0,3,0],children:[(0,R.jsx)(`octahedronGeometry`,{args:[.55,0]}),(0,R.jsx)(`meshBasicMaterial`,{color:`#19E6FF`,wireframe:!0})]})}function ie(){let e=D(e=>e.qualityTier),t=D(e=>e.reducedMotion),n=(0,L.useRef)(null),r=(0,L.useRef)(null),i=(0,L.useMemo)(()=>new _(8e-4,5e-4),[]);return f((e,t)=>{let{scrollVelocity:i,scrollProgress:a,reducedMotion:o,themeMode:s,portalTransition:c,qualityTier:u}=D.getState(),d=c.active?Math.sin(c.progress*Math.PI):0,f=n.current;if(f){if(o)f.offset.set(0,0);else{let e=s===`symbiote`?.0016:75e-5,n=a>=.34&&a<=.62?1:.35,r=a>=.8&&a<=.9?.0038:0,o=Math.min(.0075,Math.abs(i)*.016)*n,c=d*.022,u=e+o+c+r,p=(e+o+c+r)*.65;f.offset.x=l.damp(f.offset.x,u,8,t),f.offset.y=l.damp(f.offset.y,p,8,t)}}let p=r.current;if(p){let e=u===`high`?.72:.42;p.intensity=l.damp(p.intensity,e+d*2.1,8,t)}}),e===`low`?null:(0,R.jsxs)(S,{multisampling:0,children:[(0,R.jsx)(w,{ref:r,intensity:e===`high`?.72:.42,luminanceThreshold:.7,mipmapBlur:!0}),(0,R.jsx)(g,{opacity:e===`high`?.025:0}),(0,R.jsx)(x,{ref:n,offset:t?new _(0,0):i,radialModulation:!0,modulationOffset:.18}),(0,R.jsx)(u,{eskil:!1,offset:.22,darkness:.72})]})}function ae(){let e=D(e=>e.scrollProgress),t=D(e=>e.activeScene),n=e<=.28,r=e>=.14&&e<=.42,i=e>=.29&&e<=.66,a=e>=.54&&e<=.86,o=e>=.74&&e<=.95,s=e>=.84,c=e>=.91;return(0,R.jsxs)(R.Fragment,{children:[n&&(0,R.jsx)(O,{sceneId:`S1`,children:(0,R.jsx)(W,{})}),(0,R.jsxs)(L.Suspense,{fallback:(0,R.jsx)(re,{label:t.title}),children:[r&&(0,R.jsx)(O,{sceneId:`S2`,children:(0,R.jsx)(Y,{})}),i&&(0,R.jsx)(O,{sceneId:`S3`,children:(0,R.jsx)(X,{})}),a&&(0,R.jsx)(O,{sceneId:`S4`,children:(0,R.jsx)(Z,{})}),o&&(0,R.jsx)(O,{sceneId:`S5`,children:(0,R.jsx)(Q,{})}),s&&(0,R.jsx)(O,{sceneId:`S6`,children:(0,R.jsx)(te,{})}),c&&(0,R.jsx)(O,{sceneId:`S7`,children:(0,R.jsx)(ne,{})})]})]})}function $(){let e=D(e=>e.setStaticFallback),t=D(e=>e.setWebglReason),n=D(e=>e.setCanvasReady),r=D(e=>e.lazySceneLoading),i=D(e=>e.qualityTier),[a,o]=(0,L.useState)(0),s=i===`high`?1.5:i===`medium`?1.25:1,c=(0,L.useMemo)(()=>I(),[]);return(0,L.useEffect)(()=>{c.supported||(console.warn(`[SPIDERVERSE] WebGL context check failed:`,c.reason),t(c.reason??`WebGL context creation returned null.`),e(!0),n(!0))},[c,t,e,n]),c.supported?(0,R.jsxs)(E,{sceneName:`WebGL Stage`,onSkipIntro:()=>{o(e=>e+1)},children:[(0,R.jsx)(`div`,{className:`fixed inset-0 z-0 h-full w-full`,"aria-hidden":`true`,children:(0,R.jsxs)(C,{dpr:[1,s],camera:{position:[0,3.2,34],fov:50,near:.1,far:280},onCreated:({gl:r})=>{r.domElement.dataset.mainCanvas=`true`,n(!0),r.domElement.addEventListener(`webglcontextlost`,n=>{n.preventDefault(),t(`WebGL GPU context was lost.`),e(!0)},{once:!0})},gl:{antialias:!0,preserveDrawingBuffer:!0,powerPreference:`high-performance`,toneMapping:4,toneMappingExposure:1.08},children:[(0,R.jsx)(O,{sceneId:`Stage`,children:(0,R.jsx)(G,{})}),(0,R.jsx)(O,{sceneId:`SpiderSwarm3D`,children:(0,R.jsx)(q,{})}),(0,R.jsx)(ae,{}),(0,R.jsx)(O,{sceneId:`PostEffects`,children:(0,R.jsx)(ie,{})})]},a)}),r&&(0,R.jsx)(A,{label:r}),(0,R.jsx)(j,{onRetry:()=>o(e=>e+1)})]}):(0,R.jsx)(k,{webglUnavailableReason:c.reason})}export{$ as default,V as n,J as t};