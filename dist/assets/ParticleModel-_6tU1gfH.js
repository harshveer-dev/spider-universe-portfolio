import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{o as t,s as n}from"./motion-stack-DDQySaME.js";import{$ as r,C as i,Mt as a,O as o,Q as s,S as c,St as l,Z as u,b as d,c as f,g as p,h as m,j as h,kt as g,l as _,p as v,vt as y}from"./r3f-stack-BnvD35iB.js";import{c as b,i as x}from"./index-C4Q8FcMw.js";import{n as S}from"./assetLoader-D1gLfo9q.js";import{n as C,t as w}from"./three-core-BMFa5Oyb.js";var T=e(n(),1),E=`uniform float uDelta;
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
`,D=`uniform float uTime;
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
`;function O(e,t,n,r,s){let l=new c(t.homeArray,t.texSize,t.texSize,y,o);l.needsUpdate=!0;let u=e.extensions.has(`EXT_color_buffer_float`)?o:h,d=new C(t.texSize,t.texSize,e);d.setDataType(u);let f=d.createTexture(),p=d.createTexture(),m=u===1016?i.toHalfFloat:e=>e,g=f.image.data,_=p.image.data;for(let e=0;e<t.texSize*t.texSize;e++)g[e*4]=m(t.homeArray[e*4]),g[e*4+1]=m(t.homeArray[e*4+1]),g[e*4+2]=m(t.homeArray[e*4+2]),g[e*4+3]=m(0),_[e*4]=m(0),_[e*4+1]=m(0),_[e*4+2]=m(0),_[e*4+3]=m(t.homeArray[e*4+3]);let v=d.addVariable(`texturePosition`,E,f),b=d.addVariable(`textureVelocity`,D,p);d.setVariableDependencies(v,[v,b]),d.setVariableDependencies(b,[v,b]),Object.assign(b.material.uniforms,{uTime:{value:0},uDelta:{value:.016},uRadius:{value:n},uStrength:{value:r},uReturnSpeed:{value:s},uCursorLocal:{value:new a},uCursorActive:{value:0},uHomeTex:{value:l}}),Object.assign(v.material.uniforms,{uDelta:{value:.016},uRadius:{value:n},uCursorLocal:{value:new a},uCursorActive:{value:0},uHomeTex:{value:l}});try{if(d.init()!==null)return d.dispose(),{simRig:null,fallbackHomeTex:l}}catch(e){return console.warn(`[SPIDERVERSE] Particle FBO simulation unsupported; using vertex fallback.`,e),d.dispose(),{simRig:null,fallbackHomeTex:l}}return{simRig:{gpu:d,posVar:v,velVar:b,homeTex:l},fallbackHomeTex:l}}function k(e){let t=e.getAttribute(`position`);if(!t)return 1;let n=e.getIndex(),r=new a,i=new a,o=new a,s=new a,c=new a,l=0,u=n?n.count/3:t.count/3;for(let e=0;e<u;e++){let a=n?n.getX(e*3):e*3,u=n?n.getX(e*3+1):e*3+1,d=n?n.getX(e*3+2):e*3+2;r.fromBufferAttribute(t,a),i.fromBufferAttribute(t,u),o.fromBufferAttribute(t,d),s.subVectors(i,r),c.subVectors(o,r),l+=s.cross(c).length()*.5}return Math.max(.001,l)}function A(e,t,n=2.6){let i=Math.max(1e3,t),o=Math.ceil(Math.sqrt(i)),c=o*o,l=[],d=[],f=new v;if(e instanceof p){let t=e.clone();d.push(t);let n=new r(t);l.push(n),f.setFromObject(n)}else{e.updateMatrixWorld(!0);let t=new s().copy(e.matrixWorld).invert();e.traverse(e=>{if(e instanceof r&&e.geometry){let n=e.geometry.clone(),i=new s().multiplyMatrices(t,e.matrixWorld);n.applyMatrix4(i),d.push(n);let a=new r(n);l.push(a),f.expandByObject(a)}})}let m=new a,h=new a;f.getSize(m),f.getCenter(h);let g=n/Math.max(.001,m.x,m.y,m.z),_=[],y=0;for(let e of l){e.geometry.translate(-h.x,-h.y,-h.z),e.geometry.scale(g,g,g);let t=k(e.geometry);y+=t,_.push({sampler:new w(e).build(),areaWeight:t})}let b=new Float32Array(c*4),x=new Float32Array(i*2),S=new Float32Array(i),C=new a,T=0;for(let e=0;e<_.length;e++){let t=e===_.length-1?i-T:Math.round(_[e].areaWeight/Math.max(.001,y)*i);for(let r=0;r<t&&T<i;r++){_[e].sampler.sample(C);let t=T%o,r=Math.floor(T/o);b[T*4]=C.x,b[T*4+1]=C.y,b[T*4+2]=C.z,b[T*4+3]=T*.6180339%1,x[T*2]=(t+.5)/o,x[T*2+1]=(r+.5)/o,S[T]=u.clamp((C.y+n*.5)/n,0,1),T+=1}}return d.forEach(e=>e.dispose()),{count:i,texSize:o,homeArray:b,refUvs:x,colorMix:S}}var j=`attribute vec2 aRefUv;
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
`,M=`uniform vec3 uColorA;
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
`,N=t();function P({url:e,onReady:t}){return(0,T.useEffect)(()=>{let n=!0;return S(e).then(e=>{n&&t(e)}),()=>{n=!1}},[e,t]),null}function F({sourceObject:e,count:t,radius:n,strength:r,returnSpeed:i,colorA:o,colorB:s,scale:c,position:h,rotation:g}){let{gl:v}=_(),y=(0,T.useRef)(null),x=(0,T.useRef)(null),S=(0,T.useRef)(new a),C=(0,T.useRef)(0),w=(0,T.useRef)(0),E=(0,T.useMemo)(()=>A(e,t,2.7),[e,t]),{simRig:D,fallbackHomeTex:k}=(0,T.useMemo)(()=>O(v,E,n,r,i),[v,E]),{pointsGeo:P,renderMat:F}=(0,T.useMemo)(()=>{let e=new p,t=new Float32Array(E.count*3);for(let e=0;e<E.count;e++)t[e*3]=E.homeArray[e*4],t[e*3+1]=E.homeArray[e*4+1],t[e*3+2]=E.homeArray[e*4+2];return e.setAttribute(`position`,new m(t,3)),e.setAttribute(`aRefUv`,new m(E.refUvs,2)),e.setAttribute(`aColorMix`,new m(E.colorMix,1)),{pointsGeo:e,renderMat:new l({vertexShader:j,fragmentShader:M,transparent:!0,depthWrite:!1,blending:2,uniforms:{uPositionTex:{value:k},uHomeTex:{value:k},uPointSize:{value:E.count>4e4?1.55:2.15},uPixelRatio:{value:Math.min(1.75,window.devicePixelRatio||1)},uColorA:{value:new d(o)},uColorB:{value:new d(s)}}})}},[E,k]),I=(0,T.useMemo)(()=>{let e=new Float32Array(480);for(let t=0;t<160;t++){let n=t*2.39996,r=1.45+t*19%10*.14;e[t*3]=Math.cos(n)*r,e[t*3+1]=(t*.37%1-.5)*3.4,e[t*3+2]=Math.sin(n)*r*.65}let t=new p;return t.setAttribute(`position`,new m(e,3)),t},[]);(0,T.useEffect)(()=>{F.uniforms.uColorA.value.set(o),F.uniforms.uColorB.value.set(s)},[o,s,F]),(0,T.useEffect)(()=>()=>{P.dispose(),F.dispose(),I.dispose(),k.dispose(),D&&D.gpu.dispose()},[P,F,I,k,D]);let L=e=>{y.current&&(S.current.copy(e.point),y.current.worldToLocal(S.current),S.current.z=.25,w.current=1)};return f(({clock:e},t)=>{let a=Math.min(t,.033),{reducedMotion:o}=b.getState(),s=o?0:e.getElapsedTime();if(C.current=u.damp(C.current,w.current,w.current>.5?18:7.5,a),y.current&&!o&&(y.current.rotation.y=g[1]+Math.sin(s*.45)*.16),x.current&&!o&&(x.current.rotation.y=s*.14,x.current.position.y=Math.sin(s*.8)*.12),D){let e=D.velVar.material.uniforms;e.uTime.value=s,e.uDelta.value=a,e.uRadius.value=n,e.uStrength.value=r,e.uReturnSpeed.value=i,e.uCursorLocal.value.copy(S.current),e.uCursorActive.value=C.current;let t=D.posVar.material.uniforms;t.uDelta.value=a,t.uRadius.value=n,t.uCursorLocal.value.copy(S.current),t.uCursorActive.value=C.current,D.gpu.compute(),F.uniforms.uPositionTex.value=D.gpu.getCurrentRenderTarget(D.posVar).texture}}),(0,N.jsxs)(`group`,{ref:y,position:h,rotation:g,scale:c,children:[(0,N.jsx)(`points`,{geometry:P,material:F,frustumCulled:!1}),(0,N.jsx)(`points`,{ref:x,geometry:I,children:(0,N.jsx)(`pointsMaterial`,{size:.042,color:`#FFB347`,transparent:!0,opacity:.45,blending:2,depthWrite:!1})}),(0,N.jsxs)(`mesh`,{position:[0,0,1.05],onPointerMove:L,onPointerDown:L,onPointerUp:()=>{w.current=0},onPointerLeave:()=>{w.current=0},onPointerOut:()=>{w.current=0},children:[(0,N.jsx)(`planeGeometry`,{args:[5.2,5.2]}),(0,N.jsx)(`meshBasicMaterial`,{transparent:!0,opacity:0,depthWrite:!1})]})]})}function I({source:e=`torusknot`,glbUrl:t=`/models/spider-sentinel.glb`,count:n,radius:r=1.25,strength:i=9.5,returnSpeed:a=5.5,colorA:o=`#E0182D`,colorB:s=`#19E6FF`,scale:c=1,position:l=[0,0,0],rotation:u=[0,0,0]}){let d=b(e=>e.qualityTier),[f,p]=(0,T.useState)(null),m=typeof window<`u`&&window.innerWidth<768,h=Math.min(m||d===`low`?2e4:12e4,Math.max(5e3,n??(m||d===`low`?2e4:72e3))),_=(0,T.useMemo)(()=>new g(.92,.28,180,28),[]);return(0,T.useEffect)(()=>()=>_.dispose(),[_]),(0,N.jsxs)(N.Fragment,{children:[e===`glb`&&(0,N.jsx)(P,{url:t,onReady:p}),(0,N.jsx)(x,{sceneId:`ParticleModel`,children:(0,N.jsx)(F,{sourceObject:e===`glb`&&f?f:_,count:h,radius:r,strength:i,returnSpeed:a,colorA:o,colorB:s,scale:c,position:l,rotation:u})})]})}export{I as t};