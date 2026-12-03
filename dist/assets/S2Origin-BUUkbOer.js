import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{o as t,s as n}from"./motion-stack-DDQySaME.js";import{D as r,St as i,Z as a,b as o,c as s,g as c}from"./r3f-stack-BnvD35iB.js";import{c as l}from"./index-C4Q8FcMw.js";var u=e(n(),1),d=t(),f=`
  attribute float aOrder;
  attribute float aPin;

  uniform float uTime;
  uniform float uSway;

  varying float vOrder;

  void main() {
    vOrder = aOrder;
    vec3 pos = position;

    float waveA = sin(uTime * 1.5 + pos.x * 1.2 + pos.y * 0.9);
    float waveB = cos(uTime * 1.1 - pos.x * 0.8 + pos.y * 1.3);
    pos.z += (waveA * 0.7 + waveB * 0.3) * uSway * aPin;
    pos.y += waveB * 0.35 * uSway * aPin;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,p=`
  uniform float uGrowth;
  uniform vec3 uColor;
  uniform vec3 uTipColor;

  varying float vOrder;

  void main() {
    if (vOrder > uGrowth) discard;
    float tipGlow = smoothstep(max(0.0, uGrowth - 0.08), uGrowth, vOrder);
    vec3 col = mix(uColor, uTipColor, tipGlow);
    float alpha = 0.78 + tipGlow * 0.22;
    gl_FragColor = vec4(col, alpha);
  }
`;function m({growth:e,radius:t=4.6,spokes:n=16,rings:a=11,color:m=`#E8ECF5`,swayStrength:h=.09}){let{geometry:g,material:_}=(0,u.useMemo)(()=>{let s=[],l=[],u=[],d=(e,t,n,r,i,a,o,c,d,f)=>{s.push(e,t,n,r,i,a),l.push(o,c),u.push(d,f)};for(let e=0;e<n;e++){let r=e/n*Math.PI*2,i=Math.cos(r),a=Math.sin(r);for(let e=0;e<8;e++){let n=e/8*t,r=(e+1)/8*t,o=e/8*.35,s=(e+1)/8*.35,c=Math.sin(e/8*Math.PI),l=Math.sin((e+1)/8*Math.PI);d(i*n,a*n,0,i*r,a*r,0,o,s,c,l)}}for(let e=1;e<=a;e++){let r=e/a,i=r*t*.94,o=.32+r*.65;for(let e=0;e<n;e++){let t=e/n*Math.PI*2,r=(e+1)/n*Math.PI*2,a=(t+r)*.5,s=i*.93,c=Math.cos(t)*i,l=Math.sin(t)*i,u=Math.cos(a)*s,f=Math.sin(a)*s,p=Math.cos(r)*i,m=Math.sin(r)*i,h=o+e/n*.03;d(c,l,0,u,f,-.05,h,h+.015,.35,.9),d(u,f,-.05,p,m,0,h+.015,h+.03,.9,.35)}}let g=new c;return g.setAttribute(`position`,new r(s,3)),g.setAttribute(`aOrder`,new r(l,1)),g.setAttribute(`aPin`,new r(u,1)),{geometry:g,material:new i({vertexShader:f,fragmentShader:p,transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0},uSway:{value:h},uGrowth:{value:e},uColor:{value:new o(m)},uTipColor:{value:new o(`#19E6FF`)}}})}},[t,n,a,m,h]);return(0,u.useEffect)(()=>{_.uniforms.uColor.value.set(m)},[m,_]),(0,u.useEffect)(()=>()=>{g.dispose(),_.dispose()},[g,_]),s(({clock:t})=>{let{reducedMotion:n}=l.getState();_.uniforms.uTime.value=n?0:t.getElapsedTime(),_.uniforms.uSway.value=n?0:h,_.uniforms.uGrowth.value=e}),(0,d.jsx)(`lineSegments`,{geometry:g,material:_})}var h=[[-.95,.35],[-.48,.55],[.48,.55],[.95,.35]];function g(){let e=(0,u.useRef)(null),t=(0,u.useRef)([]),n=l(e=>e.themeMode),r=n===`symbiote`?`#7B2CFF`:`#E0182D`,i=n===`symbiote`?`#E8ECF5`:`#19E6FF`;return s(({clock:n})=>{let{reducedMotion:r}=l.getState(),i=r?0:n.getElapsedTime();e.current&&(e.current.position.y=Math.sin(i*1.4)*.11,e.current.rotation.z=Math.sin(i*.7)*.06),t.current.forEach((e,t)=>{if(!e)return;let n=t<4?-1:1,r=Math.sin(i*2.8+t*.9)*.14;e.rotation.z=n*(.35+r)})}),(0,d.jsxs)(`group`,{ref:e,position:[0,0,.32],scale:.78,children:[(0,d.jsxs)(`mesh`,{position:[0,.18,.18],children:[(0,d.jsx)(`icosahedronGeometry`,{args:[.26,1]}),(0,d.jsx)(`meshStandardMaterial`,{color:`#0A0E1B`,roughness:.35,metalness:.65})]}),(0,d.jsxs)(`mesh`,{position:[0,-.35,.08],scale:[.92,1.35,.85],children:[(0,d.jsx)(`dodecahedronGeometry`,{args:[.38,1]}),(0,d.jsx)(`meshStandardMaterial`,{color:`#070912`,roughness:.3,metalness:.7})]}),(0,d.jsxs)(`mesh`,{position:[0,-.34,.41],rotation:[0,0,Math.PI/4],children:[(0,d.jsx)(`ringGeometry`,{args:[.09,.15,4]}),(0,d.jsx)(`meshStandardMaterial`,{color:r,emissive:r,emissiveIntensity:2.6,side:2})]}),(0,d.jsxs)(`mesh`,{position:[-.09,.34,.38],children:[(0,d.jsx)(`sphereGeometry`,{args:[.045,8,8]}),(0,d.jsx)(`meshStandardMaterial`,{color:i,emissive:i,emissiveIntensity:3})]}),(0,d.jsxs)(`mesh`,{position:[.09,.34,.38],children:[(0,d.jsx)(`sphereGeometry`,{args:[.045,8,8]}),(0,d.jsx)(`meshStandardMaterial`,{color:i,emissive:i,emissiveIntensity:3})]}),[-1,1].map((e,n)=>h.map(([r,a],o)=>{let s=n*4+o;return(0,d.jsxs)(`group`,{ref:e=>{t.current[s]=e},position:[e*.2,.18-o*.08,.15],rotation:[a,e*r*.45,e*.4],children:[(0,d.jsxs)(`mesh`,{position:[e*.34,.18,0],rotation:[0,0,e*-.55],children:[(0,d.jsx)(`cylinderGeometry`,{args:[.024,.032,.72,6]}),(0,d.jsx)(`meshStandardMaterial`,{color:`#121933`,metalness:.75,roughness:.35})]}),(0,d.jsxs)(`mesh`,{position:[e*.74,-.14,.06],rotation:[.15,0,e*.38],children:[(0,d.jsx)(`cylinderGeometry`,{args:[.015,.025,.78,6]}),(0,d.jsx)(`meshStandardMaterial`,{color:`#182245`,emissive:i,emissiveIntensity:.35,metalness:.8,roughness:.3})]})]},`${e}-${o}`)}))]})}function _(){let e=l(e=>e.themeMode),[t,n]=(0,u.useState)(.05),r=(0,u.useRef)(.05);return s(()=>{let e=l.getState().scrollProgress,t=a.clamp((e-.18)/.16,.04,1);Math.abs(t-r.current)>.008&&(r.current=t,n(t))}),(0,d.jsxs)(`group`,{position:[-.2,2.45,-10.5],rotation:[.08,-.14,0],children:[(0,d.jsx)(`pointLight`,{position:[0,1.5,3.5],intensity:18,distance:16,color:e===`symbiote`?`#7B2CFF`:`#19E6FF`}),(0,d.jsx)(m,{growth:t,radius:4.8,spokes:16,rings:12,color:e===`symbiote`?`#A46BFF`:`#E8ECF5`,swayStrength:.08}),(0,d.jsx)(g,{})]})}export{_ as default};