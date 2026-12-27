/* The 3D shop, as used on About and Insights. Generated from the same source as the homepage. */
const fail=e=>{console.warn('3D unavailable:',e);document.body.classList.add('nogl');setInterval(pageTick,200)};
try{
const THREE=await import('three');const [{Reflector},{mergeGeometries}]=await Promise.all([import('three/addons/objects/Reflector.js'),import('three/addons/utils/BufferGeometryUtils.js')]);
if(!window.DRESS)throw new Error('dress.js missing');
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=h=>new THREE.Color(h);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

const renderer=new THREE.WebGLRenderer({canvas:$('stage'),antialias:false,powerPreference:'high-performance'});
const small=Math.min(innerWidth,innerHeight)<600;
let dpr=Math.min(devicePixelRatio,small?1.6:1.5);
renderer.setPixelRatio(dpr);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(); scene.background=C('#17110d'); scene.fog=new THREE.Fog('#17110d',6,16);
/* a photographer's studio: big soft boxes in a warm dark room, for reflections */
const pm=new THREE.PMREMGenerator(renderer);
const env=(()=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.BoxGeometry(12,7,12),new THREE.MeshBasicMaterial({color:'#2b1c13',side:THREE.BackSide})));
  const box=(w,h,x,y,z,col,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(col).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(3.4,3.4,4,2.6,3.6,'#fff0dc',9);box(1,5,-5.4,.6,1.4,'#ffd2a0',7);box(5,1.2,0,3.3,-1,'#ffe9cf',4);box(.5,4,3.6,0,-4.6,'#ffc68c',6);box(2,2.4,-3,.2,5,'#cfdcf2',1.6);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshBasicMaterial({color:'#4a2d1b'}));f.rotation.x=-Math.PI/2;f.position.y=-3.4;s.add(f);return pm.fromScene(s,.03).texture})();
scene.environment=env;
const camera=new THREE.PerspectiveCamera(38,1,.05,80);

/* Lights: one key that follows the story, one fill */
const key=new THREE.SpotLight('#ffe2bd',90,14,.62,.7,1.6); key.castShadow=true;
key.shadow.mapSize.set(small?1024:2048,small?1024:2048); key.shadow.camera.near=1; key.shadow.camera.far=12; key.shadow.bias=-.0006; key.shadow.normalBias=.02; key.shadow.radius=small?5:9;
const rim=new THREE.DirectionalLight('#ffb36b',1.2), hemi=new THREE.HemisphereLight('#ffe9d0','#2a1a10',.5);
const front=new THREE.DirectionalLight('#ffd9ae',0);const lampL=new THREE.PointLight('#ffc793',0,7,1.7),lampR=lampL.clone();scene.add(lampL,lampR);
scene.add(key,key.target,rim,rim.target,hemi,front,front.target);

/* ---- textures drawn in code ---- */
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};
const weave=rep(canvasTex(512,512,(g,w)=>{ /* threads with slubs: over-under, uneven like real yarn */
  g.fillStyle='#777';g.fillRect(0,0,w,w);for(let y=0;y<w;y+=4)for(let x=0;x<w;x+=4){const v=((x+y)/4%2?138:104)+rnd()*22-11;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,4,4)}
  for(let i=0;i<420;i++){const v=rnd()>.5?255:0,h=rnd()>.5,l=20+rnd()*150;g.fillStyle=`rgba(${v},${v},${v},${.05+rnd()*.12})`;const x=Math.floor(rnd()*w/4)*4,y=Math.floor(rnd()*w/4)*4;g.fillRect(x,y,h?l:4,h?4:l)}},false),11,9);
function blotch(g,w,n,r0,r1,cols,a){for(let i=0;i<n;i++){const r=r0+rnd()*(r1-r0),x=rnd()*w,y=rnd()*w,c=cols[Math.floor(rnd()*cols.length)];for(const ox of [-w,0,w])for(const oy of [-w,0,w]){if(x+ox+r<0||x+ox-r>w||y+oy+r<0||y+oy-r>w)continue;const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}}
const lime=canvasTex(1024,1024,(g,w)=>{g.fillStyle='#dcd6d0';g.fillRect(0,0,w,w);blotch(g,w,90,60,240,['255,250,244','176,164,154'],.22);blotch(g,w,500,8,60,['255,255,255','150,138,128'],.09);
  g.globalAlpha=.022;for(let i=0;i<700;i++){g.strokeStyle=rnd()>.5?'#fff':'#6b5d52';g.lineWidth=5+rnd()*12;const x=rnd()*w,y=rnd()*w,a=rnd()*6.3,l=20+rnd()*70;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.6+8,y+Math.sin(a)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}g.globalAlpha=1});
/* oak herringbone, one 1.6 m tile */
const oakT=canvasTex(1024,1024,(g,w)=>{const L=256,B=64;g.fillStyle='#1d120b';g.fillRect(0,0,w,w);
  const plank=(x,y,rot)=>{const t=.78+rnd()*.34,c=[172*t,122*t+rnd()*8,78*t],off=rnd()*99;for(const ox of [-w,0,w])for(const oy of [-w,0,w]){if(x+ox>=w||x+ox<=-L||y+oy>=w||y+oy<=-L)continue;g.save();g.translate(x+ox,y+oy);if(rot){g.transform(0,1,1,0,0,0)}g.beginPath();g.rect(1,1,L-2,B-2);g.clip();g.fillStyle=`rgb(${c})`;g.fillRect(0,0,L,B);
    for(let i=0;i<34;i++){const yy=i/34*B,k=Math.sin(i*1.7+off)*.5+.5;g.strokeStyle=`rgba(${k>.6?'60,34,16':'255,214,160'},${.05+k*.13})`;g.lineWidth=.6+k*1.6;g.beginPath();for(let q=0;q<=L;q+=16)g.lineTo(q,yy+Math.sin(q*.013+off+i*.06)*3.2);g.stroke()}
    g.restore()}};
  for(let i=0;i<16;i++)for(let j=0;j<2;j++){const x=i*B+j*L*2;plank(x%w,i*B,0);plank((x+L)%w,(i*B-L+B+w)%w,1)}});
const goboT=canvasTex(512,512,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.filter='blur(5px)';g.save();g.translate(w*.5,w*.5);g.rotate(-.16);g.fillStyle='#fff';for(let i=0;i<3;i++)for(let j=0;j<4;j++)g.fillRect(-168+i*114,-206+j*104,102,92);g.restore();
  g.filter='blur(9px)';for(let i=0;i<70;i++){g.save();g.translate(w*(.05+rnd()*.5),w*(rnd()*.75));g.rotate(rnd()*6.3);g.fillStyle='rgba(0,0,0,.62)';g.beginPath();g.ellipse(0,0,34,9,0,0,7);g.fill();g.restore()}});
const plainT=canvasTex(8,8,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,8,8)});key.map=plainT;

/* ---- the dress: a profile, swept and pleated ---- */
const PROF=[[.2,.50,.45],[.45,.41,.37],[.7,.31,.275],[.92,.215,.178],[1.1,.137,.108],[1.24,.166,.132],[1.33,.182,.138],[1.42,.186,.1],[1.47,.135,.076],[1.51,.066,.063],[1.62,.056,.056]];
function prof(y,k){let i=0;while(i<PROF.length-2&&PROF[i+1][0]<y)i++;const p=j=>PROF[clamp(j,0,PROF.length-1)];
  const t=clamp((y-p(i)[0])/(p(i+1)[0]-p(i)[0])),a=p(i-1)[k],b=p(i)[k],c=p(i+1)[k],d=p(i+2)[k];
  return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}
const SIM=(()=>{const {nu,nv,data}=window.DRESS,b=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),n=nu*(nv+1),q=new Uint16Array(b.buffer,0,n*3),P=new Float32Array(n*3),ix=[];
  for(let i=0;i<n*3;i++)P[i]=q[i]/65535*2-(i%3===1?0:1);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=j*nu+i,r=j*nu+(i+1)%nu;ix.push(p,p+nu,r,r,p+nu,r+nu)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();return {nu,nv,P,N:g.attributes.normal.array,A:b.subarray(n*6)}})();
function dressGeo(su,sv){ /* same cloth at a lighter resolution */
  const cu=SIM.nu/su,cv=SIM.nv/sv,pos=[],nor=[],uv=[],ao=[],ix=[];
  for(let j=0;j<=cv;j++)for(let i=0;i<=cu;i++){const k=j*sv*SIM.nu+(i*su)%SIM.nu;for(let c=0;c<3;c++){pos.push(SIM.P[k*3+c]);nor.push(SIM.N[k*3+c])}uv.push(i/cu,1-j/cv);ao.push(SIM.A[k]/255);
    if(i<cu&&j<cv){const p=j*(cu+1)+i,q=p+cu+1;ix.push(p,q,p+1,p+1,q,q+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aAO',new THREE.Float32BufferAttribute(ao,1));g.setIndex(ix);return g}
const gHi=dressGeo(1,small?2:1), gLo=dressGeo(small?3:2,small?4:2);
/* a rolled edge gives the cloth thickness at the neckline and hem */
const edge=(row,rad)=>{const pts=[];for(let i=0;i<SIM.nu;i+=2){const k=(row*SIM.nu+i)*3;pts.push(V(SIM.P[k],SIM.P[k+1],SIM.P[k+2]))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),288,rad,6,true);g.setAttribute('aAO',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(.9),1));return g};
const gNeck=edge(0,.0036),gHem=edge(SIM.nv,.0022);
const gBody=(()=>{const pts=[],ix=[],nu=48,nv=40;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu*Math.PI*2,y=mix(1.1,1.62,j/nv);pts.push(Math.sin(a)*prof(y,1)*.975,y,Math.cos(a)*prof(y,2)*.975);if(i<nu&&j<nv){const p=j*(nu+1)+i,q=p+nu+1;ix.push(p,p+1,q,q,p+1,q+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(ix);g.computeVertexNormals();return g})();

const U={uT:{value:0},uGust:{value:0},uA:{value:C(CLOTHS[0].css)},uB:{value:C(CLOTHS[0].css)},uWipe:{value:1.4}};
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const clothMats=[];
function clothMat(){
  const m=new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,bumpMap:weave,roughness:.4,sheen:.4,sheenRoughness:.4,anisotropy:.45,anisotropyRotation:Math.PI/2});
  m.userData.dis={value:0};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uDis:m.userData.dis});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uGust;attribute float aAO;varying float vAO;varying vec3 vLP;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vLP=position;vAO=aAO;float lo=pow(clamp((1.05-position.y)/.85,0.,1.),1.6);
      transformed.x+=lo*(.014*sin(uT*1.1+position.y*3.+position.z*3.)+uGust*.05*sin(position.z*6.+uT*4.));
      transformed.z+=lo*(.014*sin(uT*.9+position.y*2.5+position.x*4.)+uGust*.22);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform vec3 uA,uB;uniform float uWipe,uDis;varying vec3 vLP;varying float vAO;\n${NOISE}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float nn=n3(vLP*16.);float w=smoothstep(-.015,.015,uWipe-vLP.y/1.5-nn*.16);
      diffuseColor.rgb*=mix(uA,uB,w);float occ=smoothstep(.0,.95,vAO);if(!gl_FrontFacing)occ*=.35;diffuseColor.rgb*=mix(diffuseColor.rgb*.5+.12,vec3(1.),occ);float dn=n3(vLP*34.)*.75+(1.-vLP.y/1.5)*.25;if(dn<uDis)discard;`)
      .replace('#include <aomap_fragment>',`reflectedLight.indirectDiffuse*=occ;reflectedLight.indirectSpecular*=occ*occ;reflectedLight.directSpecular*=mix(.25,1.,occ);sheenSpecularIndirect*=occ;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance+=vec3(1.,.5,.16)*(uDis>.001?smoothstep(.07,.0,dn-uDis)*2.:0.);
      totalEmissiveRadiance+=vec3(1.,.55,.2)*smoothstep(.05,.0,abs(uWipe-vLP.y/1.5-nn*.16))*step(uWipe,1.35)*.6;`)
      .replace('#include <opaque_fragment>','outgoingLight=clamp(outgoingLight,vec3(0.),vec3(1.5));\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'cloth'; clothMats.push(m); return m}
const mCloth=clothMat(), mClothQ=clothMat(), mPhoto=clothMat();
const mLinen=new THREE.MeshStandardMaterial({color:'#c4b092',roughness:.95,bumpMap:weave,bumpScale:1.2});
const mWood=new THREE.MeshPhysicalMaterial({color:'#5a3520',roughness:.5,clearcoat:.5,clearcoatRoughness:.25,map:rep(canvasTex(512,512,(g,w)=>{g.fillStyle='#c9a27c';g.fillRect(0,0,w,w);for(let i=0;i<240;i++){g.strokeStyle=`rgba(${rnd()>.5?'60,30,12':'255,225,190'},${.02+rnd()*.07})`;g.lineWidth=.5+rnd()*2.4;const y=rnd()*w,o=rnd()*9;g.beginPath();for(let q=0;q<=w;q+=16)g.lineTo(q,y+Math.sin(q*.0123*2+o)*5);g.stroke()}}),2,1)});
const mBrass=new THREE.MeshStandardMaterial({color:'#c98b48',roughness:.28,metalness:1});
const mBelt=new THREE.MeshStandardMaterial({color:'#1c1310',roughness:.4});
const gBelt=(()=>{const g=new THREE.CylinderGeometry(1,1,.036,72,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=1.105+p.getY(i);p.setXYZ(i,p.getX(i)*(prof(y,1)+.0135),y,p.getZ(i)*(prof(y,2)+.0135))}g.computeVertexNormals();return g})();
mBelt.side=THREE.DoubleSide;const gBuckle=new THREE.TorusGeometry(.021,.0032,8,4);gBuckle.rotateZ(Math.PI/4);gBuckle.scale(1.15,1,1);
const mesh=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o};
function dressForm(geo,mat){
  const g=new THREE.Group(), cloth=mesh(geo,mat); g.add(cloth);if(geo===gHi)cloth.add(mesh(gNeck,mat));
  g.add(mesh(gBody,mLinen)); g.add(mesh(gBelt,mBelt));{const b=mesh(gBuckle,mBrass,.0,1.105,.128);g.add(b)}
  g.add(mesh(new THREE.CylinderGeometry(.05,.058,.035,32),mWood,0,1.635,0), mesh(new THREE.SphereGeometry(.022,20,14),mBrass,0,1.665,0));
  g.add(mesh(new THREE.CylinderGeometry(.016,.016,1.1,14),mBrass,0,.55,0), mesh(new THREE.CylinderGeometry(.2,.23,.035,48),mWood,0,.02,0));
  g.userData.cloth=cloth; return g}

/* ---- velvet curtain, folded in the vertex shader ---- */
const velT=rep(weave.clone(),9,7);const curtains=[];
function curtain(W,H,folds,color='#8a4312'){
  const g=new THREE.Group(), u={uOpen:{value:0},uP:{value:V(99,0,0)},uCT:{value:0}};
  for(const side of [-1,1]){
    const geo=new THREE.PlaneGeometry(1,1,small?240:360,26);
    const m=new THREE.MeshPhysicalMaterial({color,roughness:.92,sheen:1,sheenRoughness:.32,sheenColor:C('#e8954c'),bumpMap:velT,bumpScale:.6,side:THREE.DoubleSide});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uW:{value:W},uH:{value:H},uS:{value:side},uN:{value:folds}});
      s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      uniform float uOpen,uCT,uW,uH,uS,uN;uniform vec3 uP;varying float vD;
      vec3 drape(vec2 q){float k=q.x,y=q.y*uH,lo=1.-q.y;
        float gather=mix(1.,.2,uOpen);
        float x=uS*(uW-k*uW*gather)+uS*uOpen*.25*sin(q.y*3.14)*k;
        float ph=k*uN*6.2831+sin(k*9.)*1.7+sin(k*23.+uS)*.8+lo*.35*sin(k*31.);
        float amp=mix(.085,.16,uOpen)*(.6+.4*lo)*(.72+.38*sin(k*17.+uS*2.));
        float z=amp*(sin(ph)+.32*sin(ph*2.+1.+lo))+.03*lo*sin(uCT*.8+k*7.);
        float d=distance(vec2(x,y),uP.xy);z-=uP.z*.34*exp(-d*d*2.6);
        x+=uS*uP.z*.1*exp(-d*d*2.)*sin(ph);
        return vec3(x,y,z);}`)
      .replace('#include <beginnormal_vertex>',`vec2 q=vec2(position.x+.5,position.y+.5);vec3 d0=drape(q);
        vec3 dx=drape(q+vec2(.0012,0.))-d0,dy=drape(q+vec2(0.,.01))-d0;vec3 objectNormal=normalize(cross(dx,dy));`)
      .replace('#include <begin_vertex>','vec3 transformed=d0;vD=d0.z+uP.z*.3*exp(-dot(d0.xy-uP.xy,d0.xy-uP.xy)*2.6);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;').replace('#include <color_fragment>','#include <color_fragment>\nfloat fo=smoothstep(-.12,.09,vD);diffuseColor.rgb*=mix(.16,1.,fo);').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=fo;reflectedLight.indirectSpecular*=fo;sheenSpecularIndirect*=fo;sheenSpecularDirect*=mix(.3,1.,fo);')};
    m.customProgramCacheKey=()=>'velvet';
    const o=new THREE.Mesh(geo,m);o.frustumCulled=false;g.add(o)}
  g.userData=u; curtains.push(u); return g}

/* ---- arched mirror ---- */
function archShape(w,h){const s=new THREE.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);return s}
const gArch=(()=>{const s=archShape(2.16,2.76),h=archShape(2.04,2.7);s.holes.push(new THREE.Path(h.getPoints(40).map(p=>new THREE.Vector2(p.x,p.y+.03)).reverse()));return new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:40})})();

/* ---- floor ---- */
const mFloor=new THREE.MeshPhysicalMaterial({color:'#fff',map:rep(oakT,25,50),bumpMap:oakT,bumpScale:.8,roughness:.42,clearcoat:.35,clearcoatRoughness:.3});

const mWall=new THREE.MeshStandardMaterial({color:'#8c7363',map:lime,bumpMap:lime,bumpScale:1.2,roughness:.95,side:THREE.DoubleSide});
const wallUV=(g,s=.36)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*s,p.getY(i)*s);return g};
lime.wrapS=lime.wrapT=THREE.RepeatWrapping;
const mTrim=new THREE.MeshStandardMaterial({color:'#6d4c3a',roughness:.6});
const glowT=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,190,120,.9)');q.addColorStop(.25,'rgba(255,160,85,.38)');q.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const mGlow=new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.42}),mBulb=new THREE.MeshBasicMaterial({color:C('#ffd9a8').multiplyScalar(5)});

/* soft-edged block */
function rbox(w,h,d,r=.012,seg=3){const s=new THREE.Shape(),a=w/2-r,b=h/2-r,q=Math.min(r,Math.min(a,b)*.9);s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:seg,curveSegments:5});g.translate(0,0,-(d-2*r)/2);return g}
/* a surface swept from P(angle, t), with fold shadow baked in */
function sweep(P,nu,nv){const p=[],c=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=P(i/nu*Math.PI*2,j/nv);p.push(q[0],q[1],q[2]);const k=clamp(q[3]??1,.2,1);c.push(k,k,k);uv.push(i/nu,1-j/nv);if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}return g}
const ribT=rep(canvasTex(64,64,(g,w)=>{for(let x=0;x<w;x++){const v=128+Math.sin(x/w*Math.PI*8)*90;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,0,1,w)}g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<w;y+=8)g.fillRect(0,y,w,2)},false),14,16);
const mAsh=new THREE.MeshPhysicalMaterial({color:'#b98a5c',map:mWood.map,roughness:.45,clearcoat:.35,clearcoatRoughness:.3}), mHorn=new THREE.MeshStandardMaterial({color:'#2b1d14',roughness:.3}), mCard2=new THREE.MeshStandardMaterial({color:'#f3ead9',roughness:.9,side:THREE.DoubleSide});
const tube=(pts,r,m,seg=32)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,8),m);
function garment(o){
 const g=new THREE.Group(),{len,w,sec,n,amp,nw=.075,nd=.09,sleeve=0,top=0}=o,s1=o.seed*2.1,s2=o.seed*3.7;
 const m=new THREE.MeshPhysicalMaterial({color:o.map?'#fff':o.color,map:o.map||null,vertexColors:true,side:THREE.DoubleSide,roughness:o.rough??.85,sheen:o.sheen??.5,sheenRoughness:.5,sheenColor:C(o.color).lerp(C('#fff'),.35),bumpMap:o.rib?ribT:weave,bumpScale:o.rib?2.2:1});
 const at=(t,k)=>{let i=0;while(i<sec.length-2&&sec[i+1][0]<t)i++;const e=clamp((t-sec[i][0])/(sec[i+1][0]-sec[i][0]));return mix(sec[i][k],sec[i+1][k],e*e*(3-2*e))};
 const P=(a,t)=>{const c=Math.cos(a),s=Math.sin(a),W=at(t,1),D=at(t,2),A=amp*Math.pow(t,.75);
  const f=(Math.sin(n*a+s1+Math.sin(t*2.6+s2)*.7)+.55*Math.sin((n*2+1)*a+s2+t*1.8)+.35*Math.sin((n+3)*a-s1-t*2.4))/1.5;
  const x0=W*Math.sign(c)*Math.pow(Math.abs(c),.82),sg=Math.sign(s)*Math.pow(Math.abs(s),.7);
  const ax=Math.abs(x0),dip=ax<nw?(s>0?nd:.018)*Math.sqrt(1-(ax/nw)**2):0;
  const drag=.0035*Math.sin(34*(t*len-ax*.9)+s1)*Math.exp(-t*3.2)*Math.min(1,t*12);
  const y0=top-(o.strap?0:.075*Math.pow(ax/w,1.25))-dip;
  return [x0+f*A*.45*c,y0*Math.pow(1-t,1.6)+(top?top*(1-Math.pow(1-t,1.6)):0)-t*len+.006*t*Math.sin(3*a+s1),D*sg+f*A*sg+drag*sg+(o.lean||0)*t,.72+f*.34*Math.min(1,t*5)]};
 g.add(mesh(sweep(P,small?84:128,small?30:44),m));
 if(sleeve)for(const k of [-1,1])g.add(mesh(sweep((a,t)=>{const r=Math.sqrt(clamp(t*sleeve/.075))*mix(.93,.72,t),wr=.0024*Math.sin(t*sleeve*52+a*2+s1)*(.35+Math.exp(-Math.pow((t-.5)/.16,2)))+.0025*Math.sin(3*a+t*5+s2);
   return [k*(w-.034+.05*Math.sin(t*1.5))+(.043*r+wr)*Math.cos(a),-.075-t*sleeve,.008+.05*t*t+(.058*r+wr)*Math.sin(a),.78+wr*40]},24,28),m));
 if(o.collar){const L=o.collar;g.add(mesh(sweep((a,t)=>{const c=Math.cos(a),s=Math.sin(a),q=P(Math.acos(clamp(nw*c/w,-1,1)**1)*(s<0?-1:1),0);const x=nw*1.04*c,y=top-(s>0?nd:.018)*Math.abs(s)-.075*Math.pow(Math.abs(x)/w,1.25);const e=Math.sin(t*Math.PI);
   return [x*(1+t*L*6)+0*q[0],y+.022*e-t*L*.75,(s>0?1:-1)*(.012+.02*Math.abs(s)+.02*e+.012*t),.95-.25*(1-t)]},72,8),m))}
 if(o.buttons)for(let i=0;i<o.buttons;i++){const t=.16+i*(o.gap||.13),q=P(Math.PI/2,t),b=mesh(new THREE.CylinderGeometry(.0085,.0085,.004,16),mHorn,q[0],q[1],q[2]+.004);b.rotation.x=Math.PI/2;g.add(b)}
 if(o.strap)for(const k of [-1,1]){const x=k*nw*1.05,a1=Math.acos(Math.pow(nw*1.05/at(0,1),1/.82));const f=P(k>0?a1:Math.PI-a1,0),b=P(k>0?-a1:a1-Math.PI,0);g.add(tube([[f[0],f[1]-.004,f[2]],[x,top*.4,.016],[x,-.012,.004],[x,top*.4,-.014],[b[0],b[1]-.004,b[2]]],.0032,m,40))}
 /* hanger and swing tag */
 g.add(tube([[-w*.94,-.085,.006],[-w*.6,-.05,0],[-.06,-.012,0],[0,-.004,0],[.06,-.012,0],[w*.6,-.05,0],[w*.94,-.085,.006]],.0095,mAsh,48));
 g.add(tube([[0,-.004,0],[0,.045,0],[.012,.062,0],[.026,.082,0],[.018,.106,0],[0,.115,0],[-.018,.106,0],[-.025,.088,0]],.0028,mBrass,36));
 if(o.tag){const a=k=>P(Math.PI*.5,k),z=.05;g.add(tube([[w*.5,-.09,.03],[w*.52,-.16,z],[w*.5,-.21,z+.004]],.0009,mCard2,10));const tg=mesh(rbox(.042,.072,.004,.0015,1),mCard2,w*.5,-.245,z+.006);tg.rotation.set(.1,.25,.07);g.add(tg)}
 return g}
const stripe=canvasTex(1024,8,(g,w,h)=>{g.fillStyle='#ece6d9';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='#6d84a8';g.fillRect(x,0,5,h)}});
const RAIL=1.7, wardrobe=[
 {len:1.16,w:.2,color:'#26304f',sec:[[0,.205,.016],[.1,.2,.045],[.36,.155,.045],[.6,.2,.07],[1,.265,.1]],n:7,amp:.034,nw:.085,nd:.15,seed:1,rough:.62,sheen:.8},
 {len:.74,w:.205,color:'#ece6d9',map:stripe,sec:[[0,.21,.016],[.12,.212,.045],[1,.215,.062]],n:4,amp:.017,nw:.062,nd:.05,sleeve:.56,collar:.045,buttons:6,gap:.135,seed:2,rough:.8},
 {len:1.02,w:.215,color:'#a9764a',sec:[[0,.22,.026],[.12,.226,.07],[.5,.215,.07],[1,.245,.082]],n:3,amp:.013,nw:.07,nd:.2,sleeve:.6,collar:.075,buttons:3,gap:.14,seed:3,rough:.95,sheen:1,tag:1},
 {len:1.0,w:.2,top:-.2,strap:1,color:'#841a2d',sec:[[0,.15,.03],[.14,.158,.045],[.38,.14,.042],[1,.23,.085]],n:6,amp:.03,nw:.095,nd:.05,seed:4,rough:.36,sheen:.3},
 {len:.62,w:.205,color:'#e3d8c3',rib:1,sec:[[0,.212,.024],[.12,.222,.06],[.85,.225,.066],[1,.19,.055]],n:3,amp:.01,nw:.075,nd:.045,sleeve:.55,collar:.018,seed:5,rough:1,sheen:1},
 {len:1.12,w:.2,color:'#59593a',sec:[[0,.205,.016],[.1,.202,.046],[.38,.165,.046],[1,.28,.105]],n:8,amp:.036,nw:.07,nd:.11,sleeve:.26,seed:6,rough:.8,tag:1}];
/* ===== The world: one street, one shop, one home ===== */
const G={street:new THREE.Group(),shop:new THREE.Group(),q:new THREE.Group(),home:new THREE.Group(),day:new THREE.Group()};
Object.values(G).forEach(g=>scene.add(g));
await Promise.race([Promise.all([document.fonts.load('80px "Instrument Serif"'),document.fonts.load('30px Inter')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
/* many small still parts become a few big ones */
function bake(g){g.updateMatrixWorld(true);const by=new Map(),inv=g.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh)return;const e=by.get(o.material)||[];const x=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();x.applyMatrix4(inv.clone().multiply(o.matrixWorld));
  for(const k of Object.keys(x.attributes))if(!['position','normal','uv'].includes(k)&&!(k==='color'&&o.material.vertexColors))x.deleteAttribute(k);{const n=x.attributes.position.count;if(!x.attributes.normal)x.computeVertexNormals();if(!x.attributes.uv)x.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));if(o.material.vertexColors&&!x.attributes.color)x.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3))}x.morphAttributes={};x.clearGroups();e.push(x);by.set(o.material,e)});
 const out=new THREE.Group();for(const [m,l] of by){const x=mesh(mergeGeometries(l),m);x.castShadow=!m.transparent;out.add(x)}out.position.copy(g.position);out.rotation.copy(g.rotation);return out}
const place=(g,x,y,z,r=0)=>{g.position.set(x,y,z);g.rotation.y=r;return g};
const glowAt=(g,x,y,z,s=1,ry=0)=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(1.7*s,1.7*s),mGlow);b.position.set(x,y,z);b.rotation.y=ry;g.add(b);return b};
const QZ=-9.6, ZB=-11, HX=60;

/* ---- things: rail of clothes, table, knits, bag, plant ---- */
function makeRack(){const rack=new THREE.Group(),L=1.86;const bar=mesh(new THREE.CylinderGeometry(.0125,.0125,L,16),mBrass,0,RAIL,0);bar.rotation.z=Math.PI/2;rack.add(bar);
 for(const e of [-1,1]){const x=e*L/2;rack.add(mesh(new THREE.CylinderGeometry(.0135,.0135,RAIL-.09,16),mBrass,x,(RAIL+.09)/2,0),mesh(new THREE.SphereGeometry(.021,20,14),mBrass,x,RAIL,0));
  const ft=mesh(new THREE.CylinderGeometry(.0125,.0125,.52,16),mBrass,x,.095,0);ft.rotation.x=Math.PI/2;rack.add(ft);
  for(const z of [-.25,.25]){const wh=mesh(new THREE.CylinderGeometry(.034,.034,.022,24),mHorn,x,.034,z);wh.rotation.z=Math.PI/2;rack.add(wh)}}
 rack.add(mesh(rbox(L-.03,.022,.4,.006),mAsh,0,.12,0));
 wardrobe.forEach((o,i)=>{const h=garment(o);h.position.set(-.69+i*.275+[0,.02,-.01,.015,-.02,0][i],RAIL-.1,0);h.rotation.y=Math.PI/2-[.5,.34,.44,.3,.42,.36][i];rack.add(h)});return bake(rack)}
const oak=new THREE.MeshPhysicalMaterial({color:'#cf9c68',map:mWood.map,bumpMap:mWood.map,bumpScale:.4,roughness:.5,clearcoat:.2,clearcoatRoughness:.4});
const knitM={};function knit(w,h,d,col,y,r){const g=new THREE.Group(),m=knitM[col]||=new THREE.MeshPhysicalMaterial({color:col,roughness:1,sheen:1,sheenRoughness:.5,sheenColor:C(col).lerp(C('#fff'),.4),bumpMap:ribT,bumpScale:1.5,side:THREE.DoubleSide,vertexColors:true});
 for(let k=0;k<2;k++)g.add(mesh(sweep((a,t)=>{const e=Math.pow(Math.sin(clamp(t*.96+.02)*Math.PI),.16),c=Math.cos(a),s=Math.sin(a),q=.012*Math.sin(t*9+k*2);return [(t-.5)*w,k*h*.5+h*.25+(h*.29)*e*Math.sign(s)*Math.pow(Math.abs(s),.75)+q*.35,(d/2+q*.4)*e*Math.sign(c)*Math.pow(Math.abs(c),.35),.62+.38*Math.abs(s)]},36,28),m));g.position.y=y;g.rotation.y=r;return g}
const pile=(cols,x,y,z,r=0)=>{const g=new THREE.Group();let h=0;cols.forEach((c,i)=>{const t=.085-i*.005;g.add(knit(.36-i*.012,t,.27-i*.008,c,h,(i%2?-1:1)*.05));h+=t*1.01});return place(g,x,y,z,r)};
const hide=new THREE.MeshPhysicalMaterial({color:'#6e3d1f',roughness:.48,clearcoat:.25,clearcoatRoughness:.5,bumpMap:lime,bumpScale:.8,side:THREE.DoubleSide,vertexColors:true}),hide2=hide.clone();hide2.vertexColors=false;
function tote(){const bag=new THREE.Group();bag.add(mesh(sweep((a,t)=>{const c=Math.cos(a),s=Math.sin(a),y=.27*(1-t),W=mix(.185,.155,t),D=mix(.03,.066,Math.sqrt(t))*(t>.97?.94:1),w=.006*Math.sin(3*a+t*5)*(1-t);return [W*Math.sign(c)*Math.pow(Math.abs(c),.45),y-.014*(1-t)*(1-c*c),D*Math.sign(s)*Math.pow(Math.abs(s),.45)+w*Math.sign(s),.7+.3*(1-t)]},72,20),hide),mesh(rbox(.3,.012,.125,.005),hide2,0,.007,0));
 for(const z of [-.03,.034])bag.add(tube([[-.075,.2,z],[-.075,.27,z],[-.055,.375,z*1.15],[0,.415,z*1.3],[.055,.375,z*1.15],[.075,.27,z],[.075,.2,z]],.0062,hide2,40));return bag}
const clay=new THREE.MeshStandardMaterial({color:'#d9cdb9',map:lime,bumpMap:lime,bumpScale:1,roughness:.9,side:THREE.DoubleSide});
const lm=new THREE.MeshPhysicalMaterial({color:'#36532f',roughness:.32,clearcoat:.4,clearcoatRoughness:.3,side:THREE.DoubleSide});
const leaf=new THREE.PlaneGeometry(.17,.36,6,10);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/.36+.5,x=p.getX(i)*Math.pow(Math.sin(clamp(t*.94+.03)*Math.PI),.7);p.setXYZ(i,x,t*.36*Math.cos(t*.5),Math.abs(x)*.35-t*t*.11)}leaf.computeVertexNormals()}
function plant(k=1){const g=new THREE.Group(),pt=[[0,0],[.13,0],[.15,.02],[.19,.32],[.2,.345],[.185,.35],[.17,.32],[0,.31]].map(p=>new THREE.Vector2(...p));g.add(mesh(new THREE.LatheGeometry(pt,48),clay));
 for(const [dx,H,tw] of [[-.03,1.15,0],[.05,.86,2]]){g.add(tube([[dx,.3,0],[dx*2,.3+H*.5,.01],[dx*3.4,.3+H,0]],.009,mHorn));for(let i=0;i<13;i++){const t=.2+i/13*.8,l=mesh(leaf,lm,dx*mix(1,3.4,t),.3+H*t,0);l.rotation.set(1.0-t*.55+rnd()*.25,i*2.4+tw,0,'YXZ');l.scale.setScalar(1.05-.35*t+rnd()*.15);g.add(l)}}g.scale.setScalar(k);const b=bake(g);b.scale.setScalar(1);return b}
const archHole=(x,w,h)=>new THREE.Path(archShape(w,h).getPoints(36).map(p=>new THREE.Vector2(p.x+x,p.y)).reverse());
const rect=(a,b,c,d)=>{const p=new THREE.Path();p.moveTo(a,b);p.lineTo(a,d);p.lineTo(c,d);p.lineTo(c,b);p.closePath();return p};

/* ---- the shop ---- */
const mIn=new THREE.MeshStandardMaterial({color:'#a98a74',map:lime,bumpMap:lime,bumpScale:1.2,roughness:.95,side:THREE.DoubleSide,emissive:'#5a2f16',emissiveMap:lime,emissiveIntensity:.32});
const shopFloor=mesh(new THREE.PlaneGeometry(8,13),mFloor,0,0,-6.4,false);shopFloor.rotation.x=-Math.PI/2;{const u=shopFloor.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8/40,u.getY(i)*13/80)}G.shop.add(shopFloor);
{const st=new THREE.Group();
 for(const s of [-1,1]){const w=mesh(wallUV(new THREE.PlaneGeometry(11,3.5)),mIn,s*4,1.75,-5.5,false);w.rotation.y=-s*Math.PI/2;st.add(w);for(const [y,h,d] of [[.09,.18,.03],[3.44,.12,.1]])st.add(mesh(new THREE.BoxGeometry(d,h,11),mTrim,s*(4-d/2),y,-5.5,false))}
 const bs=new THREE.Shape();bs.moveTo(-4,0);bs.lineTo(4,0);bs.lineTo(4,3.5);bs.lineTo(-4,3.5);bs.closePath();for(const x of [-2.45,0,2.45])bs.holes.push(archHole(x,1.7,2.6));st.add(mesh(wallUV(new THREE.ExtrudeGeometry(bs,{depth:.12,bevelEnabled:false,curveSegments:36})),mIn,0,0,ZB-.12,false));
 const bk=mesh(wallUV(new THREE.PlaneGeometry(8,3.5)),mIn,0,1.75,ZB-1.75,false);st.add(bk);for(const x of [-1.22,1.22]){const p=mesh(wallUV(new THREE.PlaneGeometry(1.7,3.5)),mIn,x,1.75,ZB-.9,false);p.rotation.y=Math.PI/2;st.add(p)}
 const ceil=mesh(wallUV(new THREE.PlaneGeometry(8,12.8)),new THREE.MeshStandardMaterial({color:'#5d4433',map:lime,roughness:1,emissive:'#2a160b',emissiveIntensity:.35,side:THREE.DoubleSide}),0,3.5,-6.4,false);ceil.rotation.x=Math.PI/2;st.add(ceil);
 for(let k=0;k<5;k++)st.add(mesh(new THREE.BoxGeometry(8,.16,.14),mTrim,0,3.42,-1.6-k*2.2,false));
 G.shop.add(bake(st))}
const gA2=(()=>{const s=archShape(1.82,2.66);s.holes.push(archHole(0,1.7,2.6));return new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:3,curveSegments:36})})();
const boothC=[-2.45,0,2.45].map((x,i)=>{G.shop.add(mesh(gA2,mBrass,x,0,ZB+.005,false));const c=curtain(.98,2.75,5);c.position.set(x,0,ZB-.24);c.userData.uOpen.value=i===1?.93:[.12,0,.3][i];G.shop.add(c);return c});
/* the fitting-room mirror: a true reflection while you stand in front of it, a still one from far away */
const mirS=()=>new THREE.ShapeGeometry(archShape(1.42,2.42),40),mirZ=ZB-1.7;
const mirFar=mesh(mirS(),new THREE.MeshStandardMaterial({color:'#8d8078',metalness:1,roughness:.12,envMapIntensity:.7}),0,.06,mirZ,false);G.shop.add(mirFar);
/* what the mirror looks back at: the front of the shop, seen only in the reflection */
const behind=new THREE.Group();{const w=mesh(wallUV(new THREE.PlaneGeometry(8,3.5)),mIn,0,1.75,-1.2,false);w.rotation.y=Math.PI;behind.add(w);for(const x of [-2.6,2.6]){const c=curtain(1.9,3,8,'#7c3a12');c.position.set(x,0,-1.45);behind.add(c)}const d=mesh(gArch,mBrass,0,0,-1.32);d.rotation.y=Math.PI;behind.add(d)}behind.visible=false;G.shop.add(behind);
const mirNear=new Reflector(mirS(),{textureWidth:small?384:820,textureHeight:small?640:1200,clipBias:.002,multisample:small?0:4,color:'#7a7976'});mirNear.position.set(0,.06,mirZ);mirNear.visible=false;G.shop.add(mirNear);
{const f=archShape(1.52,2.47);f.holes.push(archHole(0,1.42,2.42));G.shop.add(mesh(new THREE.ExtrudeGeometry(f,{depth:.04,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:36}),mBrass,0,.06,mirZ-.01,false))}
const podium=(x,z)=>{G.shop.add(mesh(new THREE.CylinderGeometry(.78,.8,.09,72),mWood,x,.045,z));const r=mesh(new THREE.TorusGeometry(.79,.008,10,96),mBrass,x,.09,z,false);r.rotation.x=Math.PI/2;G.shop.add(r)};
podium(0,-4.4);const dFloor=dressForm(gHi,mCloth);dFloor.position.set(0,.09,-4.4);G.shop.add(dFloor);
const dBooth=dressForm(gHi,mCloth);dBooth.position.set(0,0,ZB-.95);G.shop.add(dBooth);
const rackA=makeRack();rackA.rotation.y=.28;rackA.position.set(2.3,0,-6.15);G.shop.add(rackA);
for(const [x,z,r] of [[-2.65,-6.0,-.25],[-3.55,-3.1,Math.PI/2],[3.5,-9.6,-Math.PI/2]]){const c=rackA.clone();place(c,x,0,z,r);G.shop.add(c)}
{const t=new THREE.Group();t.add(mesh(rbox(1.5,.05,.8,.015),oak,0,.8,0));for(const x of [-.65,.65])for(const z of [-.3,.3])t.add(mesh(new THREE.CylinderGeometry(.03,.02,.78,18),oak,x,.39,z));t.add(mesh(rbox(1.3,.03,.6,.01),oak,0,.24,0));
 t.add(pile(['#8e2436','#e6dbc8','#4b5670'],-.45,.826,.05),pile(['#5d5b3b','#b98256'],.0,.826,-.05,.05),pile(['#e6dbc8','#8e2436','#5d5b3b','#4b5670'],-.35,.256,0),pile(['#4b5670','#b98256','#e6dbc8'],.25,.256,.03));const b=tote();place(b,.47,.826,.03,.3);t.add(b);G.shop.add(place(bake(t),2.65,0,-3.35,-1.1))}
/* shelves behind the desk */
{const w=new THREE.Group();for(let k=0;k<4;k++){w.add(mesh(rbox(2.3,.035,.32,.008),oak,0,1.15+k*.46,0));if(k<3){const c=[['#e6dbc8','#b98256','#e6dbc8'],['#4b5670','#8e2436'],['#5d5b3b','#e6dbc8','#4b5670'],['#8e2436','#b98256','#5d5b3b']];for(let i=0;i<4;i++)if((i+k)%4!==3)w.add(pile(c[(i+k)%4],-.84+i*.56,1.17+k*.46,0,.03*(i-1)));else w.add(place(tote(),-.84+i*.56,1.17+k*.46,0,.1))}}
 for(const x of [-1.1,0,1.1])w.add(mesh(new THREE.BoxGeometry(.03,1.5,.03),mBrass,x,1.85,-.14));G.shop.add(place(bake(w),3.8,0,-7.9,-Math.PI/2))}
/* pendant lamps */
const pend=[];for(const [x,z] of [[-1.7,-2.4],[1.7,-2.4],[-1.7,-7.4],[1.5,-7.4]]){G.shop.add(mesh(new THREE.CylinderGeometry(.004,.004,.9,6),mHorn,x,3.05,z,false),mesh(new THREE.CylinderGeometry(.05,.2,.13,36,1,true),mBrass,x,2.56,z,false));const b=new THREE.Mesh(new THREE.SphereGeometry(.06,20,14),mBulb);b.position.set(x,2.5,z);G.shop.add(b);pend.push(glowAt(G.shop,x,2.48,z,.9))}
G.shop.add(place(plant(1),-3.45,0,-10.2),place(plant(.95),3.5,0,-1.1,1));

/* ---- the desk and its notebook ---- */
const BX=2.86,BZ=-7.9,BY=1.03;
const bookC=document.createElement('canvas');bookC.width=small?1200:1720;bookC.height=Math.round(bookC.width*.66);
const bookT=new THREE.CanvasTexture(bookC);bookT.colorSpace=THREE.SRGBColorSpace;bookT.anisotropy=8;
function drawBook(m,p){const g=bookC.getContext('2d'),k=bookC.width/1720;g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;g.fillStyle='#f4ead8';g.fillRect(0,0,1720,1136);
 g.strokeStyle='rgba(120,90,60,.16)';g.lineWidth=1.5;for(let y=190;y<1080;y+=48){g.beginPath();g.moveTo(80,y);g.lineTo(800,y);g.moveTo(920,y);g.lineTo(1640,y);g.stroke()}
 const q=g.createLinearGradient(700,0,1020,0);q.addColorStop(0,'rgba(70,40,20,0)');q.addColorStop(.5,'rgba(60,34,16,.5)');q.addColorStop(1,'rgba(70,40,20,0)');g.fillStyle=q;g.fillRect(700,0,320,1136);
 const on=(a,b)=>clamp((p-a)/(b-a)),T=(t,x,y,s,a,c='#2a1c13')=>{g.globalAlpha=a;g.fillStyle=c;g.font=`${s}px "Instrument Serif", serif`;g.fillText(t,x,y);g.globalAlpha=1};
 if(P.list){g.textAlign='left';const B=[['Retail','intelligence','Between trying it on','and deciding what’s next.',['Smart fitting rooms,','without new hardware'],['What is fitting room','intelligence?'],['Fitting room analytics'],['In-store personalization']],['Personal','style','What works for you,','beyond trends.',['Personal style intelligence'],['Dressing like yourself'],['Outfit confidence'],['What feels “right”'],['AI style intelligence'],['The disconnected closet']]][m];
 T(B[0],90,170,118,on(0,.2));T(B[1],90,285,118,on(.05,.25));T(B[2],94,440,60,on(.3,.5));T(B[3],94,512,60,on(.4,.6));
 g.strokeStyle='#b85f1f';g.lineWidth=7;g.beginPath();g.moveTo(94,335);g.lineTo(94+520*on(.2,.5),331);g.stroke();
 let y=190;B.slice(4).forEach((L,i)=>{const a=on(.12+i*.1,.34+i*.1);g.globalAlpha=a;g.strokeStyle='#2a1c13';g.lineWidth=4;g.beginPath();g.moveTo(932,y);g.lineTo(932,y-28);g.arc(950,y-28,18,Math.PI,0);g.lineTo(968,y);g.closePath();g.stroke();g.globalAlpha=1;L.forEach(t=>{T(t,1000,y,68,a);y+=74});y+=m?68:78})}else{g.textAlign='left';const H=[['Where they','hesitate'],['What they','keep asking'],['What makes them','look twice']][m];T(H[0],90,170,104,on(0,.2));T(H[1],90,270,104,on(.05,.25));
 g.globalAlpha=on(.1,.3);g.fillStyle='#5b4636';g.font='500 30px Inter, sans-serif';g.fillText('Illustration, not customer data',94,1058);g.globalAlpha=1;
 {const k=S.choice,L=k==='leave'?['No sale']:k==='change'?['1 dress, '+CLOTHS[S.cloth].name.toLowerCase(),'1 belt, '+BELTS[S.cloth].name]:k?['1 dress, '+CLOTHS[S.cloth].name.toLowerCase()]:['1 dress'];
  g.save();g.translate(330,800);g.rotate(-.045);g.shadowColor='rgba(50,28,10,.35)';g.shadowBlur=18;g.shadowOffsetY=6;g.fillStyle='#fffdf6';g.beginPath();g.moveTo(-215,-140);g.lineTo(215,-140);for(let i=0;i<=20;i++)g.lineTo(215-i*21.5,150+(i%2)*12);g.closePath();g.fill();g.shadowColor='transparent';
  g.fillStyle='rgba(216,138,61,.55)';g.fillRect(-70,-166,140,44);g.fillStyle='#2a1c13';g.font='500 31px Inter, sans-serif';g.fillText('Till, 7:58 pm',-180,-74);g.fillRect(-180,-50,360,3);g.font='600 33px Inter, sans-serif';L.forEach((t,i)=>g.fillText(t,-180,8+i*50));g.restore();
  T('But why?',560,900,76,on(.6,.85),'#8e1b30')}
 const arch=(x,y,w,h)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h+w/2);g.arc(x+w/2,y-h+w/2,w/2,Math.PI,0);g.lineTo(x+w,y);g.closePath()};
 g.strokeStyle='#2a1c13';g.lineWidth=5;
 if(m===0){const v=[.35,.8,.5,.95,.25,.6];v.forEach((h,i)=>{const x=940+i%3*236,y=560+Math.floor(i/3)*470,a=on(.15+i*.08,.5+i*.08);g.save();arch(x,y,190,390);g.clip();g.fillStyle='#c9762f';g.globalAlpha=.88;g.fillRect(x,y-390*h*a,190,390);g.restore();g.globalAlpha=on(.05,.2);arch(x,y,190,390);g.stroke();g.globalAlpha=1});T('Six fitting rooms.',94,420,58,on(.3,.5));T('The fuller the arch,',94,490,58,on(.4,.6));T('the longer the pause.',94,560,58,on(.5,.7))}
 if(m===1){[['“Does it suit me?”',5],['“What shoes go with this?”',4],['“Is it right for work?”',3],['“Is it too much?”',2]].forEach(([t,n],i)=>{const y=250+i*225,a=on(.12+i*.13,.35+i*.13);T(t,930,y,66,a);for(let j=0;j<n;j++){const b=on(.3+i*.13+j*.05,.36+i*.13+j*.05);g.globalAlpha=b;g.strokeStyle='#b85f1f';g.lineWidth=8;g.beginPath();const x=940+j*34;if(j===4){g.moveTo(x-150,y+98);g.lineTo(x-6,y+42)}else{g.moveTo(x,y+36);g.lineTo(x+4,y+104)}g.stroke()}g.globalAlpha=1});T('The same few questions,',94,420,58,on(.3,.5));T('in different voices.',94,490,58,on(.4,.6))}
 if(m===2){const dress=(x,y,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.moveTo(x-46,y);g.lineTo(x,y+66);g.lineTo(x+46,y);g.lineTo(x+52,y+120);g.quadraticCurveTo(x+66,y+240,x+120,y+350);g.quadraticCurveTo(x,y+378,x-120,y+350);g.quadraticCurveTo(x-66,y+240,x-52,y+120);g.closePath();g.fill();g.stroke();g.globalAlpha=1};
  dress(1090,190,'#c9762f',on(.1,.3));dress(1450,190,'#c9762f',on(.2,.4));g.globalAlpha=on(.4,.55);g.fillStyle='#2a1c13';g.fillRect(1396,300,108,24);g.globalAlpha=1;
  const c=on(.55,.85);g.strokeStyle='#8e1b30';g.lineWidth=8;g.beginPath();g.ellipse(1450,312,110,62,-.1,0,6.283*c);g.stroke();T('as worn',1016,640,58,on(.2,.4));T('with a belt',1346,640,58,on(.6,.8));T('A small idea',94,420,58,on(.3,.5));T('that earned a second look.',94,490,58,on(.4,.6));
  [['Add a belt',.65],['Swap the shoes',.75],['Lose the scarf',.85]].forEach(([t,a],i)=>{T(t,1010,800+i*96,62,on(a-.1,a+.1));g.globalAlpha=on(a-.1,a+.1);g.strokeStyle='#2a1c13';g.lineWidth=4;g.strokeRect(940,762+i*96,40,40);if(!i){g.strokeStyle='#8e1b30';g.lineWidth=8;g.beginPath();g.moveTo(946,782);g.lineTo(960,798);g.lineTo(990,752);g.stroke()}g.globalAlpha=1})}
 }
 bookT.needsUpdate=true}
let bookM=0,bookP=0,bookOn=-1;drawBook(0,0);S.onMode=i=>{bookM=i;bookP=0};
{const d=new THREE.Group();d.add(mesh(rbox(2.3,.05,.86,.016),oak,0,1.0,0),mesh(new THREE.BoxGeometry(2.16,.94,.66),mTrim,0,.5,-.03));for(let i=0;i<4;i++)d.add(mesh(rbox(.46,.74,.02,.006),mTrim,-.81+i*.54,.5,.305));d.add(mesh(new THREE.BoxGeometry(2.18,.05,.68),mBrass,0,.03,-.03));
 d.add(mesh(new THREE.CylinderGeometry(.085,.095,.02,36),mBrass,.72,1.035,-.2),tube([[.72,1.04,-.2],[.72,1.3,-.2],[.7,1.46,-.17],[.6,1.5,-.12]],.008,mBrass,30));const sh=mesh(new THREE.CylinderGeometry(.045,.13,.13,36,1,true),mBrass,.55,1.46,-.1);sh.rotation.z=-.35;d.add(sh);
 const pen=mesh(new THREE.CylinderGeometry(.006,.006,.17,12),mHorn,.52,1.034,.2);pen.rotation.set(Math.PI/2,0,.5);d.add(pen);
 const cup=mesh(new THREE.LatheGeometry([[0,0],[.034,0],[.04,.01],[.044,.075],[.04,.075],[.036,.012],[0,.012]].map(p=>new THREE.Vector2(...p)),36),clay,-.66,1.026,.1);d.add(cup);d.add(pile(['#e6dbc8','#8e2436'],-.82,1.026,-.2,.2));
 G.shop.add(place(bake(d),3.05,0,BZ,-Math.PI/2));const b=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),mBulb);b.position.set(3.15,1.44,BZ+.55);G.shop.add(b);
 const bw=.92,bh=.607,geo=new THREE.PlaneGeometry(bw,bh,60,4),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i))/(bw/2);p.setZ(i,.03*Math.sin(Math.pow(x,.6)*Math.PI)*(1-x*.45)+.004)}geo.computeVertexNormals();
 const book=new THREE.Group(),pg=mesh(geo,new THREE.MeshStandardMaterial({map:bookT,roughness:.95,color:'#bdb4a7',envMapIntensity:.6}),0,0,.02);book.add(pg,mesh(rbox(bw+.03,bh+.03,.016,.006),hide2,0,0,0),mesh(rbox(bw-.01,bh-.006,.018,.003),mCard2,0,0,.008));
 book.rotation.set(-Math.PI/2+.32,0,0);const h=new THREE.Group();h.add(book,mesh(rbox(.6,.12,.03,.006),mAsh,0,-.03,-.2));place(h,BX,BY+.115,BZ-.02,-Math.PI/2);G.shop.add(h)}

/* ---- the shopfront, seen at night ---- */
const paintM=new THREE.MeshPhysicalMaterial({color:'#2c1a14',roughness:.42,clearcoat:.35,clearcoatRoughness:.35,side:THREE.DoubleSide});
const stone=new THREE.MeshStandardMaterial({color:'#6b615b',map:lime,bumpMap:lime,bumpScale:2,roughness:.95});
const DW=1.66,DH=2.7;
{const f=new THREE.Group(),s=new THREE.Shape();s.moveTo(-4.3,0);s.lineTo(4.3,0);s.lineTo(4.3,3.1);s.lineTo(-4.3,3.1);s.closePath();s.holes.push(archHole(0,DW,DH),rect(-3.85,.42,-1.2,2.72),rect(1.2,.42,3.85,2.72));
 f.add(mesh(new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:36}),paintM,0,0,-.2));
 for(const x of [-4.12,-1.03,1.03,4.12])f.add(mesh(rbox(.2,3.0,.07,.012),paintM,x,1.5,.05),mesh(rbox(.26,.16,.12,.012),paintM,x,.08,.06),mesh(rbox(.26,.1,.12,.012),paintM,x,3.02,.06));
 for(const c of [-2.525,2.525]){f.add(mesh(rbox(2.8,.07,.2,.012),paintM,c,.4,.06));for(const [x,y,w,h] of [[c,2.72,2.68,.025],[c,.44,2.68,.025],[c-1.325,1.57,.025,2.3],[c+1.325,1.57,.025,2.3]])f.add(mesh(new THREE.BoxGeometry(w,h,.03),mBrass,x,y,.01));for(const x of [-.86,0,.86])f.add(mesh(rbox(.76,.2,.03,.008),paintM,c+x,.2,.012))}
 f.add(mesh(rbox(8.8,.62,.24,.015),paintM,0,3.44,.04),mesh(rbox(9,.09,.44,.02),paintM,0,3.8,.12),mesh(rbox(8.8,.03,.27,.006),mBrass,0,3.14,.06));
 G.street.add(bake(f));G.street.add(mesh(wallUV(new THREE.PlaneGeometry(26,9),.3),stone,0,8.2,-.05,false));for(const s of [-1,1])G.street.add(mesh(wallUV(new THREE.PlaneGeometry(9,9),.3),stone,s*8.8,1.5,-.02,false));
 /* dark windows upstairs */for(const x of [-2.9,0,2.9]){G.street.add(mesh(rbox(1.0,1.7,.08,.01),paintM,x,5.2,-.02,false),mesh(new THREE.PlaneGeometry(.86,1.56),new THREE.MeshPhysicalMaterial({color:'#0b0f16',roughness:.08}),x,5.2,.03,false))}}
const glassM=new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.03,transparent:true,opacity:.07,envMapIntensity:2.2,depthWrite:false,side:THREE.DoubleSide});
for(const c of [-2.525,2.525])G.street.add(mesh(new THREE.PlaneGeometry(2.65,2.3),glassM,c,1.57,-.08,false));
/* the sign, lit from behind */
{const t=canvasTex(1024,220,(g,w,h)=>{g.save();g.translate(w/2-686*.52,h/2-73*1.04);g.scale(1.04,1.04);g.fillStyle='#fff';g.fill(new Path2D(document.querySelector('#logo path').getAttribute('d')));g.restore()});
 const h=canvasTex(1024,320,(g,w,H)=>{g.filter='blur(22px)';g.save();g.translate(w/2-686*.52,H/2-73*1.04);g.scale(1.04,1.04);g.fillStyle='#ffb060';g.fill(new Path2D(document.querySelector('#logo path').getAttribute('d')));g.restore()});
 const a=new THREE.Mesh(new THREE.PlaneGeometry(2.05,.44),new THREE.MeshBasicMaterial({map:t,transparent:true,color:C('#ffe2b8').multiplyScalar(1.7)}));a.position.set(0,3.44,.2);const b=new THREE.Mesh(new THREE.PlaneGeometry(2.05,.64),new THREE.MeshBasicMaterial({map:h,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.75}));b.position.set(0,3.44,.18);G.street.add(b,a)}
/* awnings */
const stripeA=canvasTex(1024,64,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#e9dcc4':'#9a4e1f';g.fillRect(i*64,0,64,h)}g.globalAlpha=.07;for(let i=0;i<500;i++){g.fillStyle=i%2?'#000':'#fff';g.fillRect(rnd()*w,rnd()*h,1,18)}});
const mAwn=new THREE.MeshStandardMaterial({map:stripeA,roughness:.9,side:THREE.DoubleSide,bumpMap:weave,bumpScale:1,emissive:'#fff',emissiveMap:stripeA,emissiveIntensity:.05});
for(const c of [-2.525,2.525]){const nu=128,p=[],uv=[],ix=[];const rows=[0,.25,.5,.75,1,1.08,1.2];rows.forEach((t,j)=>{for(let i=0;i<=nu;i++){const x=(i/nu-.5)*2.95,s=Math.abs(((i/nu*16)%1)-.5)*2;let z,y;if(t<=1){z=.12+t*.95;y=3.08-t*.5-.03*Math.sin(t*3.14)}else{z=1.07+.006*Math.sin(i*.6);y=2.58-(t-1)*(t>1.1?(.95-.35*s*s):.9)}p.push(c+x,y,z);uv.push(i/nu,1-t/1.2);if(i<nu&&j<rows.length-1){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();G.street.add(mesh(g,mAwn));for(const s of [-1,1])G.street.add(tube([[c+s*1.45,2.5,.06],[c+s*1.45,2.56,1.05]],.009,mBrass,4))}
/* doors */
const leafD=[-1,1].map(s=>{const g=new THREE.Group(),W=DW/2-.012,H=DH-.012,r=DW/2-.012,sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(W,0);sh.lineTo(W,H);sh.absarc(W,H-r,r,Math.PI/2,Math.PI,false);sh.closePath();const i=.075,h=new THREE.Path();h.moveTo(i,.62);h.lineTo(W-i*.7,.62);h.lineTo(W-i*.7,H-i);h.absarc(W,H-r,r-i,Math.PI/2+.05,Math.PI,false);h.closePath();sh.holes.push(h);
 g.add(mesh(new THREE.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:28}),paintM,0,0,-.022));g.add(mesh(rbox(W-.2,.42,.012,.004),paintM,W/2,.3,.03),mesh(new THREE.PlaneGeometry(W-.14,1.42),glassM,W/2+.02,1.34,0,false));
 for(const z of [-.07,.07])g.add(tube([[W-.05,1.0,z*.4],[W-.05,1.0,z],[W-.05,1.42,z],[W-.05,1.42,z*.4]],.009,mBrass,24));
 const o=new THREE.Group();o.position.set(s*DW/2-s*.006,0,-.1);o.scale.x=-s;o.add(g);scene.add(o);o.userData.s=s;return o});
const gA3=(()=>{const s=archShape(DW+.12,DH+.06);s.holes.push(archHole(0,DW,DH));return new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:36})})();
const doorArch=new THREE.Group();doorArch.add(mesh(gA3,mBrass,0,0,.005,false),mesh(gA3,mBrass,0,0,-.27,false));scene.add(doorArch);
/* window displays */
const winG=new THREE.Group();G.street.add(winG);
winG.add(mesh(rbox(2.7,.36,1.15,.012),mWood,2.525,.2,-.78),mesh(rbox(2.7,.36,1.15,.012),mWood,-2.525,.2,-.78));
{const c=curtain(1.4,2.45,7,'#7c3a12');c.position.set(2.525,.36,-1.42);winG.add(c);c.userData.uOpen.value=0}
const dWin=dressForm(gHi,mCloth);dWin.position.set(2.45,.38,-.72);winG.add(dWin);
{const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.2,.2,.5,48),clay,-3.2,.63,-.7),mesh(new THREE.CylinderGeometry(.24,.24,.26,48),clay,-2.55,.51,-.55));const t=tote();place(t,-3.2,.88,-.7,.35);g.add(t);g.add(pile(['#8e2436','#e6dbc8','#4b5670'],-2.55,.64,-.55,.3));winG.add(bake(g));const h=garment(wardrobe[2]);h.position.set(-1.75,2.02,-.75);h.rotation.y=.25;winG.add(h);winG.add(mesh(new THREE.CylinderGeometry(.003,.003,.7,6),mBrass,-1.76,2.42,-.75,false))}
/* pavement with a wet shine under the windows */
const paveT=rep(canvasTex(1024,1024,(g,w)=>{g.fillStyle='#4a4542';g.fillRect(0,0,w,w);for(let y=0;y<8;y++)for(let x=0;x<5;x++){const v=78+rnd()*26,o=y%2*102;for(const k of [0,-w]){g.fillStyle=`rgb(${v},${v*.95},${v*.9})`;g.fillRect(x*204.8+o+k+2,y*128+2,200.8,124)}}blotch(g,w,160,20,120,['20,18,18','150,140,132'],.16)}),7,3.2);
const pave=mesh(new THREE.PlaneGeometry(28,16),new THREE.MeshPhysicalMaterial({color:'#8b8480',emissiveMap:paveT,map:paveT,bumpMap:paveT,bumpScale:1.5,roughness:.5,clearcoat:.6,clearcoatRoughness:.22}),0,-.03,8,false);pave.rotation.x=-Math.PI/2;scene.add(pave);
scene.add(mesh(rbox(2.1,.07,.6,.012),stone,0,-.02,.25,false));
const spill=new THREE.Group();{const t=canvasTex(256,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,176,98,.62)');q.addColorStop(.35,'rgba(255,150,70,.26)');q.addColorStop(1,'rgba(255,130,50,0)');g.filter='blur(16px)';g.fillStyle=q;g.beginPath();g.moveTo(46,18);g.lineTo(210,18);g.lineTo(246,h);g.lineTo(10,h);g.fill()});
 for(const [x,w,l] of [[2.525,3.6,4.6],[-2.525,3.6,4.2],[0,2.2,5]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.8}));m.rotation.x=-Math.PI/2;m.position.set(x,-.02,l/2+.1);spill.add(m)}}G.street.add(spill);
for(const x of [-1.03,1.03]){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.05,.05,.02,24).rotateX(Math.PI/2),mBrass,x,2.18,.1,false),mesh(new THREE.CylinderGeometry(.009,.009,.13,10).rotateX(Math.PI/2),mBrass,x,2.18,.16,false),mesh(new THREE.CylinderGeometry(.034,.026,.05,20),mBrass,x,2.2,.23,false));G.street.add(g);const b=new THREE.Mesh(new THREE.SphereGeometry(.075,24,18),mBulb);b.position.set(x,2.29,.23);G.street.add(b);glowAt(G.street,x,2.29,.12,1.1)}
G.street.add(place(plant(1.05),-1.32,-.02,.62),place(plant(1.05),1.32,-.02,.62,2));

/* evening rain, only on the open street */
const rainN=small?260:620,rainG=new THREE.BufferGeometry();{const p=[],k=[];for(let i=0;i<rainN;i++){const x=(rnd()-.5)*13,z=1.5+rnd()*6.2,s=rnd(),v=5.5+rnd()*2.5;for(const e of [0,1]){p.push(x,s,z);k.push(e,v)}}rainG.setAttribute('position',new THREE.Float32BufferAttribute(p,3));rainG.setAttribute('aK',new THREE.Float32BufferAttribute(k,2))}
const rainU={uT:U.uT,uO:{value:.3}},rain=new THREE.LineSegments(rainG,new THREE.ShaderMaterial({uniforms:rainU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec2 aK;uniform float uT;varying float vA;void main(){float y=6.-mod(position.y*6.+uT*aK.y,6.);vec3 p=vec3(position.x+y*.05,y+aK.x*.2,position.z);vA=aK.x*smoothstep(0.,.3,y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float uO;varying float vA;void main(){gl_FragColor=vec4(vec3(.72,.8,1.),vA*uO);}`}));rain.frustumCulled=false;G.street.add(rain);

/* ---- the street by day, seen from inside ---- */
{const t=canvasTex(2048,1024,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h*.6);q.addColorStop(0,'#cfe2ee');q.addColorStop(1,'#f7efe0');g.fillStyle=q;g.fillRect(0,0,w,h);
  const cols=['#d9c3a2','#c99f79','#e4d5bd','#b98568','#d8cdbb','#cba98a'];let x=-40;for(let i=0;x<w;i++){const bw=270+rnd()*120,top=60+rnd()*150;g.fillStyle=cols[i%6];g.fillRect(x,top,bw,h);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,top,bw,14);for(let yy=top+60;yy<h*.62;yy+=150)for(let k=0;k<3;k++){const ww=bw/3-34,xx=x+18+k*(bw/3);g.fillStyle='#f3ebdd';g.fillRect(xx-6,yy-6,ww+12,106);g.fillStyle=rnd()>.5?'#5f7078':'#7c8d92';g.fillRect(xx,yy,ww,94);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(xx,yy,ww*.4,94)}
   g.fillStyle=['#5b3423','#3d4b40','#6f4a2d','#2f3c4c'][i%4];g.fillRect(x+10,h*.68,bw-20,h*.25);{const a=x+30,b=bw-60,c=h*.725,d=h*.165,q=g.createLinearGradient(a,c,a+b,c+d);q.addColorStop(0,'#5c6a6d');q.addColorStop(.45,'#38302a');q.addColorStop(1,'#7c6a55');g.fillStyle=q;g.fillRect(a,c,b,d);
   for(let k=0;k<5;k++){const X=a+20+k*(b-60)/5;g.fillStyle=['#d9b98c','#a9482c','#e9dcc6','#64748a','#8a8f5e'][(k+i)%5];g.beginPath();g.moveTo(X+8,c+34);g.lineTo(X+26,c+34);g.lineTo(X+42,c+d*.82);g.lineTo(X-8,c+d*.82);g.fill()}
   g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(a,c+d);g.lineTo(a+b*.35,c);g.lineTo(a+b*.6,c);g.lineTo(a+b*.25,c+d);g.fill();g.fillStyle='#2c211a';g.fillRect(x+bw*.62,c-6,46,d+34);g.fillStyle='rgba(190,208,210,.6)';g.fillRect(x+bw*.62+7,c+6,32,d-8)}g.fillStyle=['#b4502c','#e6d9c0','#5d7560'][i%3];g.fillRect(x+4,h*.655,bw-8,34);x+=bw}
  g.fillStyle='#c9bca9';g.fillRect(0,h*.93,w,h*.07);g.filter='blur(5px)';for(const tx of [380,1010,1660]){g.fillStyle='#5a4432';g.fillRect(tx-8,h*.45,16,h*.5);for(let i=0;i<70;i++){g.fillStyle=['rgba(94,122,66,.75)','rgba(132,154,84,.7)','rgba(180,190,116,.6)'][i%3];g.beginPath();g.arc(tx+(rnd()-.5)*250,h*.38+(rnd()-.5)*250,14+rnd()*30,0,7);g.fill()}}});
 const b=new THREE.Mesh(new THREE.PlaneGeometry(26,13),new THREE.MeshBasicMaterial({map:t,color:C('#fff').multiplyScalar(1.7),fog:false}));b.position.set(0,5.3,15);b.rotation.y=Math.PI;G.day.add(b)}

/* ---- home ---- */
G.home.position.set(HX,0,0);
const dHome=dressForm(gHi,mCloth);dHome.rotation.y=-.35;G.home.add(dHome,mesh(gArch,mBrass,0,0,-1.15));
const glassR=new Reflector(new THREE.ShapeGeometry(archShape(2.06,2.71),40),{textureWidth:small?384:900,textureHeight:small?512:1180,clipBias:.002,multisample:small?0:4,color:'#7a7976'});glassR.position.set(0,0,-1.125);G.home.add(glassR);
const homeKeep=[];
{const fl=mesh(new THREE.PlaneGeometry(16,9),mFloor,0,0,1.6,false);fl.rotation.x=-Math.PI/2;{const u=fl.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*16/40,u.getY(i)*9/80)}G.home.add(fl);homeKeep.push(fl);
const plaster=new THREE.MeshStandardMaterial({color:'#c3cdce',map:lime,bumpMap:lime,bumpScale:1,roughness:1});
 G.home.add(mesh(wallUV(new THREE.PlaneGeometry(14,6)),plaster,0,3,-2.2,false));{const seen=new THREE.Mesh(new THREE.PlaneGeometry(9,4.5),new THREE.MeshBasicMaterial({color:C('#fff').multiplyScalar(1.05),fog:false,map:canvasTex(1024,512,(g,w,h)=>{g.drawImage(lime.image,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle='#d3d6d0';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';g.fillStyle='#f0ebe1';g.fillRect(0,h-20,w,20);
  g.filter='blur(1.5px)';g.fillStyle='#ece6da';g.fillRect(610,150,128,362);g.fillStyle='#d8d0c1';g.fillRect(622,162,104,350);g.fillStyle='#c4baa8';for(const y of [178,346]){g.fillRect(636,y,34,146);g.fillRect(680,y,34,146)}g.fillStyle='#b07a3c';g.fillRect(630,338,8,14);
  for(const [x,y,a,b,c] of [[330,170,74,98,'#b8683a'],[420,190,56,72,'#53617c']]){g.fillStyle='#8a6440';g.fillRect(x-4,y-4,a+8,b+8);g.fillStyle='#f3eee4';g.fillRect(x,y,a,b);g.fillStyle=c;g.beginPath();g.ellipse(x+a/2,y+b/2,a*.24,b*.28,.3,0,7);g.fill()}})}));seen.position.set(0,2.25,5.2);seen.rotation.y=Math.PI;G.home.add(seen);homeKeep.push(seen)}
 const wm=new THREE.MeshBasicMaterial({color:C('#fff').multiplyScalar(2.3),map:canvasTex(512,768,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#dfeaf2');q.addColorStop(.55,'#f4f2e8');q.addColorStop(1,'#b9c39c');g.fillStyle=q;g.fillRect(0,0,w,h);g.filter='blur(14px)';for(let i=0;i<150;i++){g.fillStyle=['rgba(88,118,70,.42)','rgba(140,160,98,.42)','rgba(250,248,225,.5)'][i%3];g.beginPath();g.arc(rnd()*w,h*(.42+rnd()*.62),12+rnd()*46,0,7);g.fill()}})}),fr=new THREE.MeshStandardMaterial({color:'#f1ebe0',roughness:.6});
 const win=new THREE.Group();win.position.set(1.95,1.85,-2.15);G.home.add(win);win.add(mesh(new THREE.PlaneGeometry(1.3,1.9),wm,0,0,-.02,false));
 for(const [x,y,w,h,d] of [[0,.98,1.46,.1,.1],[0,-1,1.62,.05,.24],[-.68,0,.1,1.96,.1],[.68,0,.1,1.96,.1],[0,0,.05,1.9,.05],[0,.3,1.3,.032,.045],[0,-.35,1.3,.032,.045]])win.add(mesh(rbox(w,h,d,.008),fr,x,y,d/2-.01));
 /* linen curtains on a rod */
 const mSheer=new THREE.MeshPhysicalMaterial({color:'#efe6d6',vertexColors:true,side:THREE.DoubleSide,roughness:.95,bumpMap:weave,bumpScale:.8,sheen:.5,transparent:true,opacity:.94});
 for(const [x,W] of [[1.12,.2],[2.82,.24]]){const nu=120,nv=30,p=[],c=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=i/nu,t=j/nv,ph=k*6.283*6+Math.sin(k*7+x)*.9+t*.5*Math.sin(k*13),z=Math.sin(ph)*(.03+.016*t);p.push(x+(k-.5)*2*W*(1-.1*Math.sin(t*3.1))+.012*Math.cos(ph),2.98-t*2.95,-1.99+z);const s=.72+.28*Math.sin(ph);c.push(s,s,s);uv.push(k,1-t);if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();G.home.add(mesh(g,mSheer))}
 const rod=mesh(new THREE.CylinderGeometry(.012,.012,2.5,14),mBrass,1.97,3.0,-1.99);rod.rotation.z=Math.PI/2;G.home.add(rod);
 G.home.add(mesh(rbox(14,.17,.035,.008),fr,0,.085,-2.18,false));
 /* bench: rounded top, splayed turned legs */
 const bench=new THREE.Group();bench.position.set(1.98,0,-1.5);G.home.add(bench);
 bench.add(mesh(rbox(1.36,.042,.38,.014),oak,0,.465,0));for(const x of [-.56,.56])for(const z of [-.13,.13]){const l=mesh(new THREE.CylinderGeometry(.021,.013,.45,20),oak,x*1.03,.224,z*1.1);l.rotation.set(-Math.sign(z)*.09,0,Math.sign(x)*.11);l.rotation.x*=-1;bench.add(l)}
 const rail2=mesh(new THREE.CylinderGeometry(.01,.01,1.12,12),oak,0,.2,0);rail2.rotation.z=Math.PI/2;bench.add(rail2);
 /* folded knits */
 const knit=(w,h,d,col,y,r)=>{const g=new THREE.Group(),m=new THREE.MeshPhysicalMaterial({color:col,roughness:1,sheen:1,sheenRoughness:.5,sheenColor:C(col).lerp(C('#fff'),.4),bumpMap:ribT,bumpScale:1.5,side:THREE.DoubleSide,vertexColors:true});
  for(let k=0;k<2;k++)g.add(mesh(sweep((a,t)=>{const e=Math.pow(Math.sin(clamp(t*.96+.02)*Math.PI),.16),c=Math.cos(a),s=Math.sin(a),q=.012*Math.sin(t*9+k*2);return [(t-.5)*w,k*h*.5+h*.25+(h*.29)*e*Math.sign(s)*Math.pow(Math.abs(s),.75)+q*.35,(d/2+q*.4)*e*Math.sign(c)*Math.pow(Math.abs(c),.35),.62+.38*Math.abs(s)]},48,40),m));g.position.y=y;g.rotation.y=r;return g};
 const pile=new THREE.Group();pile.position.set(.24,.488,0);pile.add(knit(.36,.085,.27,'#8e2436',0,.05),knit(.34,.075,.26,'#e6dbc8',.086,-.06),knit(.33,.07,.25,'#4b5670',.162,.04));bench.add(pile);
 /* leather tote */
 const hide=new THREE.MeshPhysicalMaterial({color:'#6e3d1f',roughness:.48,clearcoat:.25,clearcoatRoughness:.5,bumpMap:lime,bumpScale:.8,side:THREE.DoubleSide,vertexColors:true}),bag=new THREE.Group();bag.position.set(-.36,.487,.02);bag.rotation.y=.22;bench.add(bag);
 bag.add(mesh(sweep((a,t)=>{const c=Math.cos(a),s=Math.sin(a),y=.27*(1-t),W=mix(.185,.155,t),D=mix(.03,.066,Math.sqrt(t))*(t>.97?.94:1),w=.006*Math.sin(3*a+t*5)*(1-t)+.0012*Math.sin(t*9+a);return [W*Math.sign(c)*Math.pow(Math.abs(c),.45),y-.014*(1-t)*(1-c*c),D*Math.sign(s)*Math.pow(Math.abs(s),.45)+w*Math.sign(s),.7+.3*(1-t)]},96,30),hide));const bb=mesh(rbox(.3,.012,.125,.005),hide.clone(),0,.007,0);bb.material.vertexColors=false;bag.add(bb);
 for(const z of [-.03,.034])bag.add(tube([[-.075,.2,z],[-.075,.27,z],[-.055,.375,z*1.15],[0,.415,z*1.3],[.055,.375,z*1.15],[.075,.27,z],[.075,.2,z]],.0062,bb.material,48));
 /* wool rug */
 const rug=mesh(rbox(2.7,.016,1.75,.006),new THREE.MeshStandardMaterial({color:'#b9a78a',roughness:1}),0,.007,.12);G.home.add(rug);
 const rt2=canvasTex(1024,664,(g,w,h)=>{g.fillStyle='#b9a78a';g.fillRect(0,0,w,h);g.strokeStyle='#8a4a26';g.lineWidth=7;g.strokeRect(46,46,w-92,h-92);g.lineWidth=2.5;g.strokeRect(62,62,w-124,h-124);for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=8){const v=rnd()>.5?255:70;g.fillStyle=`rgba(${v},${v*.9},${v*.78},${rnd()*.13})`;g.fillRect(x+(y/4%2)*4,y,7,3)}});
 const rugTop=mesh(new THREE.PlaneGeometry(2.69,1.74),new THREE.MeshStandardMaterial({map:rt2,bumpMap:rt2,bumpScale:2.5,roughness:1}),0,.0165,.12,false);rugTop.rotation.x=-Math.PI/2;G.home.add(rugTop);
 /* rubber plant: bent leaves with a midrib */
 const pt=[[0,0],[.13,0],[.15,.02],[.19,.32],[.2,.345],[.185,.35],[.17,.32],[0,.31]].map(p=>new THREE.Vector2(...p));G.home.add(mesh(new THREE.LatheGeometry(pt,56),new THREE.MeshStandardMaterial({color:'#d9cdb9',map:lime,bumpMap:lime,bumpScale:1,roughness:.9,side:THREE.DoubleSide}),-1.95,0,-1.5));
 const leaf=new THREE.PlaneGeometry(.17,.36,8,14);{const p=leaf.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/.36+.5,x=p.getX(i)*Math.pow(Math.sin(clamp(t*.94+.03)*Math.PI),.7);p.setXYZ(i,x,t*.36*Math.cos(t*.5),Math.abs(x)*.35-t*t*.11)}leaf.computeVertexNormals()}
 const lm=new THREE.MeshPhysicalMaterial({color:'#36532f',roughness:.32,clearcoat:.4,clearcoatRoughness:.3,side:THREE.DoubleSide});
 for(const [dx,H,tw] of [[-.03,1.15,0],[.05,.86,2]]){G.home.add(tube([[-1.95+dx,.3,-1.5],[-1.95+dx*2,.3+H*.5,-1.49],[-1.95+dx*3.4,.3+H,-1.5]],.009,mHorn));for(let i=0;i<13;i++){const t=.2+i/13*.8,l=mesh(leaf,lm,-1.95+dx*mix(1,3.4,t),.3+H*t,-1.5);l.rotation.set(1.0-t*.55+rnd()*.25,i*2.4+tw,0,'YXZ');l.scale.setScalar(1.05-.35*t+rnd()*.15);G.home.add(l)}}

}
{const off=G.home.children.filter(o=>!homeKeep.includes(o)&&o!==dHome&&o!==glassR),look=glassR.onBeforeRender;glassR.onBeforeRender=function(...a){off.forEach(o=>o.visible=false);look.apply(this,a);off.forEach(o=>o.visible=true)}}

/* dust in the light */
const dustN=small?140:280,dustP=new Float32Array(dustN*3);for(let i=0;i<dustN;i++){dustP[i*3]=(rnd()-.5)*6;dustP[i*3+1]=rnd()*3;dustP[i*3+2]=(rnd()-.5)*7}
const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(dustP,3)),new THREE.PointsMaterial({color:'#ffd6a0',size:.014,map:canvasTex(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32)}),transparent:true,opacity:.5,depthWrite:false}));dust.frustumCulled=false;scene.add(dust);

/* ===== The phone ===== */
const PH=1.17, phone=new THREE.Group();phone.position.set(0,PH,QZ);G.q.add(phone);
const QR='1111111010101010101111111|1000001000000110001000001|1011101011001101101011101|1011101001111110101011101|1011101001011110001011101|1000001011010000001000001|1111111010101010101111111|0000000000101010000000000|1010001100101001000100101|0001110000000011111101011|1110111010111111001011101|0010110001110000010001000|0110101001011001101100001|0110110111101011111100011|1110101011001111111001101|0011110101111001101111000|1110001100000110111110010|0000000010000100100010001|1111111010110000101010001|1000001000100100100010010|1011101001011101111110001|1011101000101001010010110|1011101010101111100111011|1000001000011010100110000|1111111010000110100001001'.split('|');
const qs=.76, cell=qs/25, sub=2, ends=[];
QR.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='1')for(let a=0;a<sub;a++)for(let b=0;b<sub;b++)ends.push([(x+(a+.5)/sub)*cell-qs/2,qs/2-(y+(b+.5)/sub)*cell+.2])}));
const qGeo=new THREE.InstancedBufferGeometry().copy(new THREE.BoxGeometry(1,1,.35));qGeo.instanceCount=ends.length;
{const st=[],en=[],rr=[],vp=gHi.attributes.position;ends.forEach(e=>{const i=Math.floor(rnd()*vp.count);st.push(vp.getX(i),vp.getY(i)+.09-PH,vp.getZ(i));en.push(...e);rr.push(rnd(),rnd(),rnd())});
qGeo.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(st),3));qGeo.setAttribute('aE',new THREE.InstancedBufferAttribute(new Float32Array(en),2));qGeo.setAttribute('aR',new THREE.InstancedBufferAttribute(new Float32Array(rr),3))}
const qU={uM:{value:0},uT:U.uT,uCol:U.uB,uCell:{value:cell/sub}};
const qMesh=new THREE.Mesh(qGeo,new THREE.ShaderMaterial({uniforms:qU,vertexShader:`attribute vec3 aS,aR;attribute vec2 aE;uniform float uM,uT,uCell;varying float vt,vl;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,s,0,1,0,-s,0,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,-s,0,s,c);}
void main(){float t=clamp(uM*1.7-aR.x*.7,0.,1.);t=t*t*(3.-2.*t);vt=t;float o=1.-t,m=sin(t*3.1416);
mat3 R=ry(o*(aR.y*9.+uT*.6))*rx(o*(aR.z*9.+uT*.4));float s=mix(.0135,uCell*1.03,t)*smoothstep(0.,.06,uM);
vec3 p=mix(aS,vec3(aE,.056),t);p+=vec3(sin(aR.y*30.+t*4.)*.55,(aR.z-.35)*.7,cos(aR.x*30.+t*4.)*.5+.25)*m;
vec3 n=R*normal;vl=.55+.45*max(0.,dot(n,normalize(vec3(.4,.7,.8))));
gl_Position=projectionMatrix*modelViewMatrix*vec4(p+R*position*s,1.);}`,
fragmentShader:`uniform vec3 uCol;varying float vt,vl;void main(){gl_FragColor=vec4(mix(uCol*vl*1.5,vec3(.011,.008,.007),smoothstep(.55,1.,vt)),1.);
#include <colorspace_fragment>
}`}));qMesh.frustumCulled=false;phone.add(qMesh);

function rr(w,h,r){const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s}
const PW=.98,PHH=2.0,SW=.91,SH=1.93;
const bodyS=rr(PW,PHH,.13);bodyS.holes.push(new THREE.Path(rr(SW,SH,.1).getPoints(14).reverse()));
const bodyG=new THREE.ExtrudeGeometry(bodyS,{depth:.06,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:4,curveSegments:16});bodyG.translate(0,0,-.03);
const mPhone=new THREE.MeshStandardMaterial({color:'#2a2320',roughness:.25,metalness:.9,transparent:true,opacity:0});
const bodyM=mesh(bodyG,mPhone);phone.add(bodyM);
const cardG=new THREE.ShapeGeometry(rr(PW,PHH,.13),16);{const p=cardG.attributes.position,u=cardG.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/PW+.5,p.getY(i)/PHH+.5)}
const logoPath=new Path2D(document.querySelector('#logo path').getAttribute('d'));
const cardT=canvasTex(784,1600,(g,w,h)=>{g.fillStyle='#fbf4e8';g.fillRect(0,0,w,h);g.fillStyle='#1b1613';g.save();g.translate(w/2-686*.27,150);g.scale(.54,.54);g.fill(logoPath);g.restore();
  g.textAlign='center';g.font='92px "Instrument Serif", serif';g.fillText('Not sure about it?',w/2,1130);g.fillText('Ask in private.',w/2,1230);g.font='500 34px Inter, sans-serif';g.fillStyle='#544b45';g.fillText('Scan with your own phone',w/2,1320)});
const mCard=new THREE.MeshBasicMaterial({map:cardT,transparent:true,opacity:0,toneMapped:false});
const card=new THREE.Mesh(cardG,mCard);card.position.z=.045;phone.add(card);

/* the phone's picture is a real, live photo of the visitor's dress */
const pScene=new THREE.Scene();pScene.background=C('#2a1a10');pScene.environment=env;pScene.environmentIntensity=.5;
const pDress=dressForm(gLo,mPhoto);pScene.add(pDress);
const pc=curtain(2.6,3.4,9);pc.position.z=-1.1;pScene.add(pc);
{const s=new THREE.DirectionalLight('#ffe8cc',2.6);s.position.set(1.5,2.5,3);pScene.add(s);const f=mesh(new THREE.PlaneGeometry(8,8),mFloor,0,0,0,false);f.rotation.x=-Math.PI/2;pScene.add(f)}
const pCam=new THREE.PerspectiveCamera(34,SW/SH,.1,20);pCam.position.set(.25,1.3,3.5);pCam.lookAt(0,.86,0);
const rt=new THREE.WebGLRenderTarget(small?420:560,small?890:1188,{type:THREE.HalfFloatType,samples:4});
const TX=17,TY=36,tG=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));tG.instanceCount=TX*TY;
{const c=[],r=[];for(let y=0;y<TY;y++)for(let x=0;x<TX;x++){c.push(x,y);r.push(rnd(),rnd(),rnd())}tG.setAttribute('aC',new THREE.InstancedBufferAttribute(new Float32Array(c),2));tG.setAttribute('aR',new THREE.InstancedBufferAttribute(new Float32Array(r),3))}
const tU={uMap:{value:rt.texture},uGone:{value:0},uT:U.uT};
const tiles=new THREE.Mesh(tG,new THREE.ShaderMaterial({uniforms:tU,side:THREE.DoubleSide,vertexShader:`attribute vec2 aC;attribute vec3 aR;uniform float uGone;varying vec2 vU,vS;varying float vt;
void main(){vec2 N=vec2(${TX}.,${TY}.),S=vec2(${SW},${SH});vU=(aC+uv)/N;vS=(vU-.5)*S;
float t=clamp(uGone*2.1-aR.x*.55-(1.-aC.y/N.y)*.55,0.,1.);vt=t;float e=t*t;
vec3 q=vec3(position.xy*S/N,0.);float a=e*(aR.y-.5)*14.,c=cos(a),s=sin(a);q=vec3(q.x*c,q.y,q.x*s);float b=e*(aR.z-.5)*12.;c=cos(b);s=sin(b);q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);
vec3 p=vec3(((aC+.5)/N-.5)*S,.0);p+=vec3((aR.y-.5)*1.5,.5+aR.x*1.3,.35+aR.z*1.1)*e;
gl_Position=projectionMatrix*modelViewMatrix*vec4(p+q*1.004*(1.-e),1.);}`,
fragmentShader:`uniform sampler2D uMap;varying vec2 vU,vS;varying float vt;void main(){vec2 d=abs(vS)-vec2(${SW/2-.1},${SH/2-.1});if(length(max(d,0.))>.1)discard;
gl_FragColor=vec4(texture2D(uMap,vU).rgb,1.);gl_FragColor.rgb+=vec3(1.,.5,.15)*smoothstep(0.,.25,vt)*.35;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));tiles.frustumCulled=false;
const back=new THREE.Group();back.rotation.y=Math.PI;back.position.z=-.034;back.add(tiles);phone.add(back);
const mUi=new THREE.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false});
const ui=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),mUi);ui.position.z=.012;back.add(ui);
function drawUi(){mUi.map?.dispose();mUi.map=canvasTex(728,1544,(g,w,h)=>{
  const r=80;g.beginPath();g.roundRect(0,0,w,h,r);g.clip();
  let gr=g.createLinearGradient(0,h*.68,0,h);gr.addColorStop(0,'rgba(20,14,10,0)');gr.addColorStop(.4,'rgba(20,14,10,.88)');gr.addColorStop(1,'rgba(20,14,10,.96)');g.fillStyle=gr;g.fillRect(0,h*.66,w,h);
  gr=g.createLinearGradient(0,0,0,190);gr.addColorStop(0,'rgba(20,14,10,.75)');gr.addColorStop(1,'rgba(20,14,10,0)');g.fillStyle=gr;g.fillRect(0,0,w,190);
  g.fillStyle='#f9f1e4';g.save();g.translate(w/2-686*.16,62);g.scale(.32,.32);g.fill(logoPath);g.restore();
  g.font='500 27px Inter, sans-serif';g.fillStyle='#eba75f';g.fillText('Overall read',56,1262);
  g.fillStyle='#f9f1e4';g.font='72px "Instrument Serif", serif';let line='',y=1342;for(const wd of CLOTHS[S.cloth].all.split(' ')){if(g.measureText(line+wd).width>w-112){g.fillText(line,56,y);y+=74;line=''}line+=wd+' '}g.fillText(line,56,y)});mUi.needsUpdate=true}
drawUi();
const glass=new THREE.Mesh(new THREE.ShapeGeometry(rr(SW,SH,.1),14),new THREE.MeshPhysicalMaterial({color:'#000',roughness:.06,metalness:0,transparent:true,opacity:.07,envMapIntensity:3,depthWrite:false}));glass.position.z=.018;back.add(glass);
for(const [y,l] of [[.42,.2],[.1,.12],[-.05,.12]])phone.add(mesh(new THREE.BoxGeometry(.012,l,.022),mPhone,(y>.3?-1:1)*(PW/2+.012),y+.2,0));

/* ---- choreography ---- */
const CAM=[ // u, position, look-at, shiftX (desktop), shiftY (phone)
 [0,[2.05,1.5,8.0],[1.75,1.78,0],.13,.215],[.4,[1.5,1.5,5.6],[1.2,1.6,0],.1,.19],[.78,[.05,1.5,2.1],[0,1.45,-3],.04,.06],[1,[0,1.5,-.55],[0,1.0,-4.4],.17,.2],[1.62,[-.7,1.42,-.75],[0,.98,-4.4],.17,.2],
 [1.9,[-1.45,1.5,-4.4],[-.2,1.3,-11],.1,.12],[2.15,[-.1,1.45,ZB+2.7],[0,1.2,ZB-1.2],.15,.2],[2.7,[.62,1.42,ZB+1.35],[.05,1.2,ZB-1.2],.17,.2],[2.92,[.55,1.42,ZB+1.7],[.05,1.2,ZB-1.2],.17,.2],
 [3.2,[0,1.35,QZ+3.9],[0,PH,QZ],.15,.2],[3.75,[0,1.22,QZ+3.75],[0,PH,QZ],.17,.2],[4.12,[-.5,1.3,QZ+3.7],[0,PH,QZ],.17,.22],[4.75,[.45,1.25,QZ+3.65],[0,PH,QZ],.17,.22],
 [5.12,[.4,1.4,ZB+3.0],[0,1.0,ZB-.9],.18,.2],[5.72,[-.2,1.36,ZB+2.5],[0,1.0,ZB-.9],.18,.2],
 [6.06,[1.6,2.12,-7.75],[BX,1.1,BZ],.19,.2],[6.8,[1.74,2.16,-7.95],[BX,1.1,BZ],.19,.2],[6.999,[1.74,2.2,-7.95],[BX,1.1,BZ],.19,.2],
 [7,[HX-.3,1.25,4.3],[HX,1.02,0],.19,.2],[7.999,[HX+.35,1.3,3.7],[HX,1.02,0],.19,.2],[8,[-.35,1.5,-5.2],[0,1.4,0],.17,.2],[8.7,[-.1,1.5,-3.3],[0,1.42,0],.17,.2],[10,[0,1.5,-2.6],[0,1.42,3],.17,.2]];
const MOOD=[ // u, bg, fog near, far, floor, env, key, key colour, hemi, rim
 [0,'#0c0f17',10,44,'#a98a74',.34,46,'#ffdcae',.42,.25],[.7,'#0c0f17',10,44,'#a98a74',.34,46,'#ffdcae',.36,.25],[1,'#1a110c',10,40,'#a8917d',.46,60,'#fff0dc',.42,.7],[2.1,'#1a110c',10,40,'#a8917d',.44,60,'#fff0dc',.38,.7],
 [2.5,'#120b08',8,30,'#a8917d',.2,30,'#ffdcb4',.12,.4],[2.95,'#120b08',8,30,'#a8917d',.2,30,'#ffdcb4',.12,.4],[3.25,'#1a110c',10,40,'#a8917d',.44,60,'#fff0dc',.36,.7],[5.9,'#1a110c',10,40,'#a8917d',.44,60,'#fff0dc',.36,.7],
 [6.06,'#120c09',10,34,'#a8917d',.36,44,'#ffe6c6',.24,.4],[6.999,'#120c09',10,34,'#a8917d',.36,40,'#ffe6c6',.24,.4],
 [7,'#c9d6db',9,40,'#ffeed6',1.1,120,'#ffeccc',2.5,.5],[7.999,'#c9d6db',9,40,'#ffeed6',1.1,120,'#ffeccc',2.5,.5],[8,'#e9eef0',14,60,'#c4ab92',.85,230,'#fff0d6',1.3,.3],[10,'#e9eef0',14,60,'#c4ab92',.85,230,'#fff0d6',1.3,.3]];
MOOD.forEach(m=>{for(const i of [1,4,7])m[i]=C(m[i])});
const seg=(K,u)=>{let i=0;while(i<K.length-2&&K[i+1][0]<=u)i++;return [K[i],K[i+1],clamp((u-K[i][0])/(K[i+1][0]-K[i][0]))]};
const cp=V(0,0,0),ct=V(0,0,0),t1=V(0,0,0),bgc=new THREE.Color();
function mood(m,n,t){const L=k=>mix(m[k],n[k],t);bgc.lerpColors(m[1],n[1],t);scene.background.copy(bgc);scene.fog.color.copy(bgc);scene.fog.near=L(2);scene.fog.far=L(3);mFloor.color.lerpColors(m[4],n[4],t);scene.environmentIntensity=L(5);key.intensity=L(6);key.color.lerpColors(m[7],n[7],t);hemi.intensity=L(8);rim.intensity=L(9)}
/* ---- the lens: focus blur, glow, grain ---- */
const mkRT=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,...o});
const RT=[0,1].map(()=>{const t=mkRT({samples:4});t.depthTexture=new THREE.DepthTexture(4,4);t.depthTexture.type=THREE.UnsignedIntType;return t});
const B=[mkRT(),mkRT(),mkRT(),mkRT()];
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs2=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);qs2.add(quad);quad.frustumCulled=false;
const QV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', raw=o=>new THREE.ShaderMaterial({vertexShader:QV,depthTest:false,depthWrite:false,...o});
const mPick=raw({uniforms:{t:{value:null},px:{value:new THREE.Vector2()},th:{value:.9}},fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,v+px*vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)).rgb,vec3(6.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(th,th+.8,l);}gl_FragColor=vec4(c*.25,1.);}`});
const mBlur=raw({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},fragmentShader:`uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.196;for(int i=1;i<6;i++){float f=float(i),w=exp(-f*f*.09)*.18;c+=(texture2D(t,v+d*f).rgb+texture2D(t,v-d*f).rgb)*w;}gl_FragColor=vec4(c*.76,1.);}`});
const mLens=raw({uniforms:{t:{value:null},z:{value:null},b1:{value:null},b2:{value:null},nf:{value:new THREE.Vector2(.05,80)},F:{value:4},K:{value:1},asp:{value:1},s:{value:0},vig:{value:.4},res:{value:new THREE.Vector2()}},fragmentShader:`uniform sampler2D t,b1,b2;uniform highp sampler2D z;uniform vec2 nf,res;uniform float F,K,asp,s,vig;varying vec2 v;
float D(vec2 p){float d=texture2D(z,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
float coc(float d){return clamp((d-F)/d,-1.,1.)*K;}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){float d0=D(v),c0=coc(d0);vec3 c=texture2D(t,v).rgb;float n=1.;float R=.013;float j=h(gl_FragCoord.xy)*6.283;
 if(K>.01)for(int i=0;i<${small?14:40};i++){float f=(float(i)+.5)/${small?14:40}.,r=sqrt(f)*R,a=float(i)*2.39996+j*.07;vec2 p=v+vec2(cos(a)/asp,sin(a))*r;float d=D(p),k=coc(d);
  float w=d>d0?min(abs(k),abs(c0)):abs(k);w=smoothstep(r*.6,r*1.1,w*R*1.6);vec3 s1=min(texture2D(t,p).rgb,vec3(2.6));c+=s1*w;n+=w;}
 c/=n;{vec2 q=1./res;float e=min(min(abs(coc(D(v+vec2(q.x,0.)))),abs(coc(D(v-vec2(q.x,0.))))),min(abs(coc(D(v+vec2(0.,q.y)))),abs(coc(D(v-vec2(0.,q.y))))));c=mix(c,texture2D(t,v).rgb,.75*step(e,abs(c0)*.5)*step(abs(e),.12));}
 c+=texture2D(b1,v).rgb*.16+texture2D(b2,v).rgb*.26;
 vec2 e=v-.5;c*=1.-vig*smoothstep(.15,.95,dot(e,e)*2.4);
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor.rgb+=(h(gl_FragCoord.xy+s)-.5)*.028;}`});
function pass(m,to){quad.material=m;renderer.setRenderTarget(to);renderer.render(qs2,qc)}
function shoot(i,x0,x1){ /* render to film, then develop */
  const t=RT[i],a=Math.floor(x0*dpr),b=Math.ceil((x1-x0)*dpr);t.scissorTest=true;t.scissor.set(a,0,b,t.height);renderer.setRenderTarget(t);renderer.render(scene,camera);
  const q=mPick.uniforms;q.t.value=t.texture;q.px.value.set(1/t.width,1/t.height);pass(mPick,B[0]);
  const l=(s,d,x,y)=>{mBlur.uniforms.t.value=s.texture;mBlur.uniforms.d.value.set(x/B[0].width,y/B[0].height);pass(mBlur,d)};
  l(B[0],B[1],1.2,0);l(B[1],B[0],0,1.2);l(B[0],B[2],5,0);l(B[2],B[3],0,5);
  const m=mLens.uniforms;m.t.value=t.texture;m.z.value=t.depthTexture;m.b1.value=B[0].texture;m.b2.value=B[3].texture;m.s.value=calm.matches?0:frame%61*7.3;
  renderer.setRenderTarget(null);renderer.setScissorTest(true);renderer.setScissor(x0,0,x1-x0,H);pass(mLens,null);renderer.setScissorTest(false)}
let W=0,H=0,wide=true;
function size(){W=document.documentElement.clientWidth;H=$('stage').clientHeight||innerHeight;wide=W>800;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);camera.aspect=W/H;camera.fov=W/H<.8?52:W/H<1.2?44:38;camera.updateProjectionMatrix();const w=Math.floor(W*dpr),h=Math.floor(H*dpr);RT.forEach(t=>t.setSize(w,h));B.forEach((t,i)=>t.setSize(Math.max(2,w>>(i<2?2:4)),Math.max(2,h>>(i<2?2:4))));mLens.uniforms.asp.value=W/H;mLens.uniforms.res.value.set(w,h)}
addEventListener('resize',size);size();


/* input */
const ptr={x:0,y:0,sx:0,sy:0};let spin=0,spinV=0,drag=null;
addEventListener('pointermove',e=>{ptr.x=e.clientX/W*2-1;ptr.y=1-e.clientY/H*2;if(drag!==null){const d=e.clientX-drag;drag=e.clientX;spinV=d*.011;spin+=spinV}});
addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,label,summary')&&(u>.8&&u<1.8||u>5.05&&u<5.9||u>7&&u<7.95))drag=e.clientX});
for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{drag=null});
let wipe=1.4;
let ownOn=false;S.onCloth=i=>{ownOn=false;bookOn=-1;U.uA.value.copy(U.uB.value);U.uB.value.set(CLOTHS[i].css);wipe=calm.matches?1.4:-.15;drawUi()};
S.onChoice=k=>{bookOn=-1;if(k!=='leave'&&!calm.matches)spinV+=.09;if(calm.matches)feel(1)};
let boothOpen=.93;const beltC=new THREE.Color();
function feel(k){const c=CLOTHS[ownOn?(S.cloth+2)%4:S.cloth],b=S.choice==='change'?BELTS[S.cloth]:null;
  mBelt.color.lerp(beltC.set(b?b.css:'#1c1310'),k);mBelt.metalness=mix(mBelt.metalness,b?b.metal:0,k);mBelt.roughness=mix(mBelt.roughness,b?.28:.4,k);for(const m of clothMats){m.roughness=mix(m.roughness,c.rough,k);m.metalness=mix(m.metalness,c.metal,k);m.sheen=mix(m.sheen,c.sheen,k);m.bumpScale=mix(m.bumpScale,c.bump,k);m.sheenColor.lerp(bgc.set(c.sheenCol),k)}}
feel(1);mCard.opacity=mPhone.opacity=1;mCard.transparent=mPhone.transparent=false;bodyM.castShadow=true;tU.uGone.value=0;mUi.opacity=1;

const REST=[0,1.3,2.6,3.5,4.3,5.4,6.4,7.4,8.45,9];
let u=storyAt(),last=performance.now(),sim=0,gust=0,frame=0,slow=0,avg=16;
function tick(now){
  requestAnimationFrame(tick);
  const raw=now-last;last=now;const dt=Math.min(.05,raw/1000);frame++;
  const target=pageTick(),goal=calm.matches?restAt():target;
  if(Math.abs(goal-u)>1.2)u=goal;
  const prev=u;u=calm.matches?goal:u+(goal-u)*(1-Math.exp(-dt*5.5));const vel=(u-prev)/Math.max(dt,.001);
  if(document.body.classList.contains('is-faq'))return;
  if(raw<200){avg+=(raw-avg)*.04;if(frame>60&&avg>20.5&&dpr>1&&frame-slow>60){dpr=Math.max(1,dpr-.2);slow=frame;size()}}
  if(!calm.matches)sim+=dt;gust+=(clamp(vel*1.1,-.6,.6)-gust)*(1-Math.exp(-dt*5));
  U.uT.value=sim;U.uGust.value=calm.matches?0:gust;if(wipe<1.4)wipe=Math.min(1.4,wipe+dt*1.15);U.uWipe.value=wipe;feel(1-Math.exp(-dt*4));

  const home=u>=7&&u<8,day=u>=8,booth=u>2.05&&u<3.02||u>4.97&&u<5.98;
  G.home.visible=home;G.shop.visible=!home;G.street.visible=u<1.0||day;winG.visible=u<.96||day;spill.visible=!day;pave.material.color.set(day?'#e9dccb':'#8b8480');pave.material.emissive.set(day?'#8d7f6e':'#000');pave.material.emissiveMap=paveT;pave.material.clearcoat=day?0:.6;G.day.visible=day;pave.visible=doorArch.visible=u<1.05||day;leafD.forEach(o=>o.visible=pave.visible);G.q.visible=u>2.98&&u<5.02;mirNear.visible=behind.visible=booth;mirFar.visible=!booth;rain.visible=u<.98&&!calm.matches;rainU.uO.value=.34*(1-ss(.5,.95,u));dFloor.visible=!day;dust.visible=!calm.matches&&u>.9&&!day&&!home;
  /* camera */
  let [a,b,t]=seg(CAM,u);t=t*t*(3-2*t)*.7+t*.3;
  cp.fromArray(a[1]).lerp(t1.fromArray(b[1]),t);ct.fromArray(a[2]).lerp(t1.fromArray(b[2]),t);
  if(!wide){const k=ss(.9,1,u);if(u<1){const q=1-ss(.52,.8,u);cp.x=mix(cp.x,2.0,q*.8);ct.x=mix(ct.x,2.0,q*.8)}else if(u>3.05&&u<4.9)cp.z+=.9*ss(3.05,3.2,u)*(1-ss(4.75,4.9,u));else if(home)cp.z+=1.3;else if(u>2.1&&u<3)cp.z+=.35;else if(u>5&&u<6)cp.z+=.5;else if(u>6&&u<7){cp.x-=.25;cp.y+=.25}else if(day)cp.z-=.1}
  ptr.sx+=(ptr.x-ptr.sx)*(1-Math.exp(-dt*4));ptr.sy+=(ptr.y-ptr.sy)*(1-Math.exp(-dt*4));
  if(!calm.matches&&wide){const k=u<.5?.28:.1;cp.x+=ptr.sx*k;cp.y+=ptr.sy*k*.4}
  camera.position.copy(cp);camera.lookAt(ct);
  const sx=wide?mix(a[3],b[3],t):0,sy=wide?0:mix(a[4],b[4],t);if(sx||sy)camera.setViewOffset(W,H,-sx*W,sy*H,W,H);else camera.clearViewOffset();

  /* light follows the walk */
  const kx=home?HX:u<.8?2.45:u>=6?BX:0,kz=u<.8?-.72:u<1.9?-4.4:u<6?mix(-4.4,ZB-.9,ss(1.9,2.15,u))+(QZ-ZB+.9)*ss(3,3.15,u)*(1-ss(4.9,5.05,u)):home?0:BZ,desk=u>5.96&&u<7;
  key.map=home?goboT:plainT;
  if(day){key.position.set(2.2,5.2,5.6);key.target.position.set(-.3,0,-2.2)}
  else if(u<.8){key.position.set(3.0,2.62,.02+.0);key.target.position.set(2.42,.95,-.75)}
  else if(desk){key.position.set(1.4,3.3,BZ+1.5);key.target.position.set(BX+.1,1,BZ)}
  else{key.position.set(kx+1.7,home?4.4:3.36,kz+2.9);key.target.position.set(kx,.85,kz)}
  key.angle=day?.5:u<.8?.95:.62;key.intensity*=u<.8?.16:desk?.62:1;
  rim.position.set(kx-3,3.4,kz-3);rim.target.position.set(kx,1,kz);front.intensity=u>1&&u<1.95?.75:u<.8?.05:u>5&&u<5.96?.45:0;front.position.set(kx+1.5,3,kz+8);front.target.position.set(kx,1,kz);
  hemi.color.set(u<.75?'#9db4e0':'#ffe9d0');
  if(u<.8){lampL.position.set(-1.03,2.25,.55);lampR.position.set(1.03,2.25,.55);lampL.intensity=lampR.intensity=4.2}else{const q=u<1.9?-2.4:-7.4;lampL.position.set(booth?.1:-1.7,booth?2.7:2.4,booth?ZB-.75:q);lampR.position.set(1.6,2.4,q);lampL.intensity=lampR.intensity=home?0:day?1.2:4.6;if(booth){lampL.intensity=u<3?mix(7,4.5,ss(2.2,2.5,u)):7;if(u<3)lampR.intensity=mix(4.6,.8,ss(2.2,2.5,u))}if(desk)lampR.intensity=1.6}
  const night=u<.96;mIn.emissiveIntensity=day?.1:night?.75:.32;
  pend.forEach(p=>p.lookAt(camera.position));pend.forEach(p=>p.visible=!day);
  dust.position.set(0,0,cp.z-3.2);if(dust.visible){for(let i=0;i<dustN;i++){dustP[i*3+1]-=dt*.05*(1+i%5*.3);if(dustP[i*3+1]<0)dustP[i*3+1]=3}dust.geometry.attributes.position.needsUpdate=true}

  /* doors, dress, phone, notebook */
  const op=day?ss(8.02,8.42,u)*.96:ss(.42,.76,u);leafD.forEach(o=>o.rotation.y=o.userData.s*op*1.62);
  if(drag===null){spinV*=Math.exp(-dt*2.6);spin+=spinV}
  const idle=calm.matches?0:Math.sin(sim*.35)*.12;for(const d of [dFloor,dHome])d.rotation.y=spin+idle-(d===dHome?.35:0);dWin.rotation.y=-.35+idle;dBooth.rotation.y=u<3.5?Math.PI*.93+idle*.4:.2+spin+idle*.5;
  boothC.forEach(c=>c.userData.uCT.value=sim);
  /* the middle curtain: half drawn while you think, shut while you ask, open again when you answer */
  {const to=u<2.2?.93:u<3?mix(.93,.66,ss(2.2,2.5,u)):u<5?mix(.66,0,ss(3,3.12,u)):S.choice==='leave'?.02:.93*ss(5,5.14,u);boothOpen=calm.matches?to:boothOpen+(to-boothOpen)*(1-Math.exp(-dt*(u>5?3.2:7)));boothC[1].userData.uOpen.value=boothOpen}
  /* if the dress was left behind, home is told with something already in the wardrobe */
  {const own=home&&S.choice==='leave';if(own!==ownOn){ownOn=own;U.uB.value.set(CLOTHS[own?(S.cloth+2)%4:S.cloth].css);U.uA.value.copy(U.uB.value);feel(1)}}
  if(G.q.visible){const rise=ss(3.04,3.26,u)*(1-ss(4.78,4.96,u));tU.uGone.value=calm.matches?0:ss(.4,.74,u-4);mUi.opacity=1-ss(.05,.5,tU.uGone.value);phone.position.y=PH-(1-rise)*2.6;phone.visible=rise>.002;
    qU.uM.value=clamp((u-3.1)/.27);const flip=ss(3.86,4.12,u);phone.rotation.y=flip*Math.PI+(calm.matches?0:Math.sin(sim*.6)*(u>4.1?.05:.0))+(1-rise)*.5;card.visible=qMesh.visible=u<4.2;back.visible=u>3.8;
    if(back.visible&&(frame%(small?6:2)===0||wipe<1.4)){pc.userData.uCT.value=sim;pDress.rotation.y=.3;renderer.setRenderTarget(rt);renderer.render(pScene,pCam);renderer.setRenderTarget(null)}}
  if(u>5.7&&u<7){if(u>5.95)bookP=calm.matches?1:Math.min(1,bookP+dt*.75);const s=bookM+Math.round(bookP*40)/40;if(s+.001!==bookOn){bookOn=s+.001;drawBook(bookM,bookP)}}

  /* cuts between places */
  const [va,vl]=veilAt(),v=$('veil'),n0=ss(5.84,5.95,u)*(1-ss(5.98,6.1,u)),n1=ss(6.88,6.98,u)*(1-ss(7,7.1,u)),n2=ss(7.88,7.98,u)*(1-ss(8,8.1,u));v.style.opacity=calm.matches?0:va;v.classList.toggle('late',!!vl);
  $('shade').style.opacity=home?0:u<.6?.8:1;
  /* focus */
  const fo=u<.6?cp.distanceTo(t1.set(2.3,1.3,-.5)):u<1?mix(cp.distanceTo(t1.set(2.3,1.3,-.5)),cp.distanceTo(t1.set(0,1,-4.4)),ss(.6,.9,u)):u<1.95?cp.distanceTo(t1.set(0,1,-4.4)):u<3.04?cp.distanceTo(t1.set(0,1.1,ZB-1.25)):u<4.92?cp.distanceTo(t1.set(0,PH,QZ)):u<5.96?cp.distanceTo(t1.set(0,1,ZB-.85)):u<7?cp.distanceTo(t1.set(BX,1.15,BZ)):home?cp.distanceTo(t1.set(HX,1,0)):cp.distanceTo(t1.set(0,1.4,0));
  const F=mLens.uniforms.F;F.value+=(fo-F.value)*(Math.abs(fo-F.value)>4?1:1-Math.exp(-dt*7));
  mLens.uniforms.K.value=u<.8?.3:u<6?.62:u<7?.5:home?.5:.6;mLens.uniforms.vig.value=home?.14:.5+.25*ss(2.2,2.5,u)*(1-ss(2.95,3.1,u));
  const [m0,m1,mt]=seg(MOOD,u);const ki=[u<.8?.16:desk?.62:1];mood(m0,m1,mt);key.intensity*=ki[0];shoot(0,0,W);
  if(frame===2)document.body.classList.add('ready');
}
/* get everything ready before the first frame, so nothing stutters later */
renderer.setRenderTarget(RT[0]);await Promise.race([renderer.compileAsync(scene,camera),new Promise(r=>setTimeout(r,5000))]).catch(()=>{});renderer.setRenderTarget(null);
{const was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});camera.position.set(0,1.3,8);camera.lookAt(0,1,0);mood(MOOD[0],MOOD[1],0);shoot(0,0,W);
 renderer.setRenderTarget(rt);renderer.render(pScene,pCam);renderer.setRenderTarget(null);was.forEach(([o,v,f])=>{o.visible=v;o.frustumCulled=f})}
renderer.getContext().finish();await new Promise(r=>setTimeout(r,60));last=performance.now();
requestAnimationFrame(tick);
}catch(e){fail(e)}
