
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const key = (new URLSearchParams(location.search).get('c')||'taipei').replace(/[^a-z]/g,'');
const RING_API = 'https://now-city-api.vivkersatin.workers.dev';
/* 首屏加速：city.html 在頁面一開始（three.js 還在下載時）就先發出天氣與真實底圖（/ring）的請求，放在 window.__early。
   這裡只負責取用；條件不符（例如手工城市的座標要等模組才知道）就照原本流程自己抓 */
const EARLY = window.__early || {};
const ringFetch = id => fetch(`${RING_API}/ring?c=${encodeURIComponent(id)}&v=2`,{signal:AbortSignal.timeout(10000)}).then(r=>r.json());
const hashSpec = key==='auto' ? (()=>{ try{ return JSON.parse(decodeURIComponent(location.hash.slice(1))); }catch(e){ return null; } })() : null;
const mod = (await import(`./cities/${key}.js`)).default;
// c=auto：清單放在網址 # 後面（由主頁向 Worker 取得）
const city = key==='auto' ? mod(hashSpec||JSON.parse(decodeURIComponent(location.hash.slice(1)))) : mod;
document.title = '微縮'+city.name; document.querySelector('h1').textContent = city.name;
const $ = id => document.getElementById(id);
const wxGet = async()=>{ try{
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m&daily=sunrise,sunset&forecast_days=1&timezone=${encodeURIComponent(city.tz||'Asia/Taipei')}`);
  if(!r.ok) throw 0; return await r.json(); }catch(err){ return null; } };
let wxFirst = EARLY.wx && EARLY.wxKey===`${city.lat},${city.lon},${city.tz||'Asia/Taipei'}` ? EARLY.wx : (Number.isFinite(city.lat) && Number.isFinite(city.lon) ? wxGet() : null);   // 首屏加速：不等場景建完才抓天氣
let wxDone = false;
let RING = (()=>{ if(!city.ring) return 0;
  const rp=new URLSearchParams(location.search).get('ring');
  let n = rp!==null ? (+rp||0) : (city.ring.def||0);      // 沒帶 ?ring= 就用城市預設（taipei.js 的 ring.def）；?ring=0 可關掉
  if(rp===null && n){ try{ const q=JSON.parse(localStorage.getItem('now-city-q')||'null'); if(q&&q.l>=1&&Date.now()-q.t<864e5) n=0; }catch(e){} }   // 這台裝置最近自動降過畫質：退回輕量的舊版
  return Math.max(0,Math.min(15,Math.floor(n))); })();   // 外圍環格數（?ring=3~15，只有定義了 ring 的城市有效）
/* 真實底圖資料（粗：1 公里一格；細：250 公尺一格，含核心）由 Worker 的 /ring 提供。要先取得才知道這座城市能不能用，所以放在最前面 */
const PARAMS=new URLSearchParams(location.search);
let ringJ=null;
if(city.ring && (RING || PARAMS.get('real'))){
  try{ const j=await (EARLY.ring && EARLY.ringId===city.ring.id ? EARLY.ring : ringFetch(city.ring.id));
    if(j.ready && (j.fine || !city.ring.needFine)) ringJ=j; else console.warn('ring: 資料尚未建立'); }catch(e){ console.warn('ring:',e); }
  if(!ringJ) RING=0; }      // 沒有資料就維持原本大小的舊版（自動組裝的城市：背景建好前先看舊版）
const SC = (12+2*RING)/12;      // 場景相對 12×12 的倍率
const embed = new URLSearchParams(location.search).has('embed');
const still = new URLSearchParams(location.search).has('still');
document.documentElement.classList.toggle('embed', embed);
if(navigator.standalone && !embed) document.documentElement.style.setProperty('--screen', Math.max(screen.width,screen.height)+'px');

let renderer;
try{ renderer = new THREE.WebGLRenderer({antialias:true, alpha:embed}); }
catch(e){ $('err').textContent = '這個裝置無法顯示 3D 畫面'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();

/* ---------- 材質與靜態物件（同色合併，手機比較順） ---------- */
const mats = {}, bins = {};
const snowU = {value:0};            // 積雪程度 0~1：只讓「朝上的面」變白（屋頂、草地、樹頂、路面）
const snowYU = {value:999}, snowCapU = {value:0};   // 雪線：場景高度高過 snowYU 的朝上面變白（snowCapU=0 就關閉）。山頂積雪、寒冷的日子連低處也會白
function snowify(m){
  if(m.metalness>0 || m.roughness<.4) return m;      // 水面、玻璃不積雪
  m.onBeforeCompile = sh => { sh.uniforms.uSnow = snowU; sh.uniforms.uSnowY = snowYU; sh.uniforms.uCap = snowCapU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vWY;').replace('#include <begin_vertex>','#include <begin_vertex>\n  vWY = (modelMatrix*vec4(transformed,1.)).y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSnow; uniform float uSnowY; uniform float uCap; varying float vWY;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n  float snowUp = smoothstep(.55,.85,dot(normalize(normal), normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));\n  float snowCapUp = smoothstep(.2,.5,dot(normalize(normal), normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));\n  float snowK = max(snowUp*uSnow, snowCapUp*smoothstep(uSnowY-.06,uSnowY,vWY)*uCap);\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.94,.97,1.), snowK*.93);'); };
  m.customProgramCacheKey = () => 'snow3';
  return m;
}
const M = (color, o={}) => mats[color+JSON.stringify(o)] ||= snowify(new THREE.MeshStandardMaterial({color,roughness:.7,flatShading:true,...o}));
const winMat = new THREE.MeshStandardMaterial({color:0x39506a,roughness:.25,metalness:.35,emissive:0xffc873,emissiveIntensity:0});
const lampMat = new THREE.MeshStandardMaterial({color:0xffe6b0,emissive:0xffd27a,emissiveIntensity:0});
let OX=0, OZ=0;      // 整組搬位置用：E.at(dx,dz,fn) 期間畫的東西都平移 (dx,dz)
function put(geo, mat, x,y,z, ry=0, rx=0, rz=0){
  geo = geo.index ? geo.toNonIndexed() : geo;
  geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x+OX,y,z+OZ), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)), new THREE.Vector3(1,1,1)));
  (bins[mat.uuid] ||= {mat,list:[]}).list.push(geo);
}
const box = (x,y,z,w,h,d,mat,ry=0) => put(new THREE.BoxGeometry(w,h,d),mat,x,y+h/2,z,ry);
const cyl = (x,y,z,rt,rb,h,mat,n=16,ry=0) => put(new THREE.CylinderGeometry(rt,rb,h,n),mat,x,y+h/2,z,ry);
const ball = (x,y,z,r,mat) => put(new THREE.IcosahedronGeometry(r,1),mat,x,y,z);
const roof = (x,y,z,w,h,d,mat) => put(new THREE.CylinderGeometry(.22,Math.SQRT1_2,1,4).rotateY(Math.PI/4).scale(w,h,d),mat,x,y+h/2,z);

const white=M(0xf1eee6), stone=M(0xd9cfbb), red=M(0xb4402f), orange=M(0xe58f2c), blue=M(0x24508f), green=M(0x6d9c55),
      green2=M(0x86b063), brown=M(0x7d5a41), road_=M(0x565d67), pave=M(0xcdc8bd), water=M(0x3d86a6,{roughness:.15,metalness:.3,flatShading:false}),
      teal=M(0x4f9391,{roughness:.25,metalness:.5}), teal2=M(0x33696d,{metalness:.4}), steel=M(0xc3ccd4,{roughness:.3,metalness:.7}), gold=M(0xd9ad4f,{metalness:.7,roughness:.35});

/* ---------- 12×12 棋盤：i 欄、j 列 ---------- */
const X = i => i-5.5, used = new Set();
const claim = (i0,j0,w=1,d=1) => { for(let i=i0;i<i0+w;i++) for(let j=j0;j<j0+d;j++) used.add(i+','+j); };
const labels = [];
const label = (text,x,y,z) => { const el=document.createElement('div'); el.className='tag'; el.textContent=text; document.body.append(el); labels.push({el,p:new THREE.Vector3(x+OX,y,z+OZ)}); };
let seed=5; const rnd = () => (seed=(seed*16807)%2147483647)/2147483647;

const wet=new Set();
box(0,-.9,0,12.1+2*RING,.6,12.1+2*RING,M(0x8c7a68));
box(0,-.3,0,12.1+2*RING,.2,12.1+2*RING,M(0xa99c8d));


function tree(x,z,s=1,y=0){ cyl(x,y,z,.025*s,.035*s,.14*s,brown,6); ball(x,y+.23*s,z,.13*s,rnd()<.5?green:green2); }
function windows(x,y0,z,w,d,h){
  for(let y=y0+.1;y<y0+h-.08;y+=.17){
    box(x,y,z,w+.012,.075,d*.78,winMat); box(x,y,z,w*.78,.075,d+.012,winMat);
  }
}
function building(x,z,w,h,color){ box(x,0,z,w,h,w,M(color)); windows(x,0,z,w,w,h); box(x,h,z,w*.55,.08,w*.55,white); }
function mountain(x,z,r,h,m){
  const g = new THREE.ConeGeometry(r,h,11,3); const p=g.attributes.position;
  for(let k=0;k<p.count;k++){ const a=Math.sin(p.getX(k)*9+p.getZ(k)*7); p.setX(k,p.getX(k)*(1+.1*a)); p.setZ(k,p.getZ(k)*(1+.1*a)); }
  put(g,m,x,h/2,z);
}
/* 水域：佔格並鋪水面 */
function sea(i0,j0,w,d){
  claim(i0,j0,w,d);
  for(let i=i0;i<i0+w;i++) for(let j=j0;j<j0+d;j++){ wet.add(i+','+j); box(X(i),-.1,X(j),1,.05,1,water); }
}
function part(group,w,h,d,mat,x=0,y=0,z=0){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); m.castShadow=true; group.add(m); return m; }
const movers=[], floodlit=[];
const flood=(m,c,k)=>{ m.emissive.set(c); floodlit.push([m,c,k]); };
for(const [m,c,k] of [[blue,0x3f74e0,.55],[orange,0xff9a30,.45],[red,0xd8462c,.4],[white,0xfff1d6,.22],[gold,0xffc04d,.8]]) flood(m,c,k);

/* 道路：row 為橫向第幾列；cols 為縱向路段 */
function road(row){ for(let i=0;i<12;i++) if(!wet.has(i+','+row)){ claim(i,row); box(X(i),0,X(row),1,.025,.62,road_); box(X(i),.026,X(row),.34,.004,.035,white); } 
  for(let i=0;i<24;i+=2){ const x=X(i*.5+.1); for(const s of [-.4,.4]){ cyl(x,0,X(row)+s,.012,.012,.28,road_,5); ball(x,.3,X(row)+s,.03,lampMat); } } }
function crossRoad(col,j0,j1){ for(let j=j0;j<=j1;j++) if(!used.has(col+','+j)){ claim(col,j); box(X(col),0,X(j),.62,.025,1,road_); box(X(col),.026,X(j),.035,.004,.34,white); } }
function cars(row,n=10){
  const colors=[0xf2c230,0xf2c230,0xd9483b,0xf4f4f2,0x3c6ea8];
  for(let k=0;k<n;k++){ const g=new THREE.Group(), dir=k%2?1:-1;
    part(g,.3,.09,.15,M(colors[k%5]),0,.08,0); part(g,.15,.08,.14,winMat,-.02*dir,.16,0); part(g,.02,.04,.12,lampMat,.155*dir,.08,0); scene.add(g);
    const off=k*1.37, sp=.55+(k%3)*.12;
    movers.push(t=>{ g.position.set(dir*(((off+t*sp)%11.6)-5.8),0,X(row)+dir*.15); }); }
}
function boats(row,n=3,scale=1){
  for(let k=0;k<n;k++){ const g=new THREE.Group(), dir=k%2?1:-1;
    part(g,.5,.1,.2,M([0xb4402f,0x2d4a6b,0xd9ad4f][k%3])); part(g,.26,.1,.16,white,-.04*dir,.1,0); g.scale.setScalar(scale); scene.add(g);
    movers.push(t=>{ g.position.set(dir*(((k*11/n+t*(.25+k*.05))%11)-5.5),0,X(row)+(k%2?.18:-.18)); }); }
}
/* 高架或地面列車 */
function rail(row,color,elevated=true){
  claim(0,row,12,1);
  const y=elevated?.42:0;
  const dry=i=>!wet.has(Math.max(0,Math.min(11,Math.round(i)))+','+row);
  for(let i=0;i<12;i++) dry(i) ? box(X(i),0,X(row),1,.02,.7,green2) : box(X(i),-.1,X(row),.14,.18,.34,stone);
  if(elevated){ for(let i=0;i<12;i++) box(X(i),0,X(row),.12,.42,.12,stone); box(0,.42,X(row),12,.08,.42,stone); }
  for(const s of [-.1,.1]) box(0,y+.08,X(row)+s,12,.02,.025,road_);
  for(let i=0;i<24;i++) if(dry(i*.48)) tree(X(i*.48),X(row+.38),.55);
  const train=new THREE.Group(), stripe=M(color);
  for(let k=0;k<4;k++){ part(train,.52,.22,.22,white,k*.56,0,0); part(train,.44,.08,.224,winMat,k*.56,.02,0); part(train,.52,.03,.224,stripe,k*.56,-.07,0); }
  scene.add(train); movers.push(t=>{ train.position.set((t*1.3)%16-9,y+.21,X(row)); train.children.forEach(c=>c.visible=Math.abs(train.position.x+c.position.x)<5.8); });
}
function ferris(x,z,y=1.65,r=.9){
  for(const s of [-.45,.45]) put(new THREE.CylinderGeometry(.04,.04,y+.1,8),white,x+s*r*.55,y/2,z-.05,0,0,s*.52);
  const g=new THREE.Group(), spin=new THREE.Group(), cabins=[]; g.position.set(x+OX,y,z+.05+OZ); g.rotation.y=Math.PI/4; g.add(spin);
  spin.add(new THREE.Mesh(new THREE.TorusGeometry(r,.028,6,48),white));
  for(let k=0;k<12;k++){ const a=k*Math.PI/6;
    const spoke=new THREE.Mesh(new THREE.BoxGeometry(r,.014,.014),steel); spoke.position.set(Math.cos(a)*r/2,Math.sin(a)*r/2,0); spoke.rotation.z=a; spin.add(spoke);
    const c=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),M([0xe0574b,0xf0b53c,0x4fa9c9][k%3],{emissive:0x332200})); c.position.set(Math.cos(a)*r,Math.sin(a)*r,0); spin.add(c); }
  scene.add(g); movers.push(t=>{ spin.rotation.z=t*.18; });
}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function plane(points,period=34){
  if(still) return;
  const p=new THREE.Group();
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.1,.65,4,10).rotateX(Math.PI/2),white); body.castShadow=true; p.add(body);
  part(p,1.05,.025,.2,white,0,0,.03); part(p,.42,.02,.11,white,0,.03,-.38); part(p,.025,.24,.14,red,0,.15,-.38);
  for(const s of [-.25,.25]) part(p,.08,.08,.18,steel,s,-.07,.08);
  const blink=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0xff4030})); blink.position.set(0,-.12,0); p.add(blink);
  scene.add(p);
  const route=new THREE.CatmullRomCurve3(points.map(q=>V(q[0]+OX,q[1],q[2]+OZ)),true,'catmullrom',.5);
  movers.push(t=>{ const u=(t/period)%1; route.getPointAt(u,p.position); p.lookAt(route.getPointAt((u+.004)%1)); blink.visible=(t%1)<.15; });
}
function airport(){   // 右後方 5×3 格
  claim(7,0,5,3);
  box(X(9),0,X(.8),5,.03,.8,road_);
  for(let k=0;k<11;k++) box(X(7.1+k*.4),.032,X(.8),.2,.005,.04,white);
  box(X(9.4),0,X(2),2.2,.34,.55,white); box(X(9.4),.1,X(2),2.22,.14,.57,winMat);
  cyl(X(7.7),0,X(1.9),.09,.12,.85,white); cyl(X(7.7),.85,X(1.9),.22,.15,.2,winMat,8); cyl(X(7.7),1.05,X(1.9),.17,.22,.08,white,8);
  plane([[X(7.2),.18,X(.8)],[X(11),.2,X(.8)],[7.2,2.2,-3.5],[7,5,3],[2,6.2,7],[-5,6,4.5],[-7,5.2,-2],[-4,4,-6],[0,1.8,X(.8)-.4],[X(5),.55,X(.8)]]);
}
const flyover=()=>plane([[-8,5,2],[-2,5.6,6],[6,5,4],[8,5.4,-3],[0,6,-7],[-7,5.5,-5]]);
/* 剩下的格子自動填房子和樹 */
function fill(tall=()=>false, palette=[0xf1eee6,0xd8b9a0,0xc98f72,0xb9c9c4,0xd9cfbb,0xa9bccb,0xe4d3a1], greenery=.12){
  for(let i=0;i<12;i++) for(let j=0;j<12;j++){
    if(used.has(i+','+j)) continue;
    const x=X(i), z=X(j);
    if(rnd()<greenery){ box(x,0,z,.92,.03,.92,green2); for(let k=0;k<6;k++) tree(x+(rnd()-.5)*.7,z+(rnd()-.5)*.7,.8,.03); continue; }
    for(const [a,b] of [[-.23,-.23],[.23,-.23],[-.23,.23],[.23,.23]]){
      if(rnd()<.2){ tree(x+a,z+b,.7); continue; }
      building(x+a,z+b,.34, tall(i,j) ? .35+rnd()*.85 : .22+rnd()*.36, palette[rnd()*palette.length|0]);
    }
  }
}
/* 精緻版的「真實底圖」：資料由 Worker 的 /ring 提供（粗：1 公里一格；細：250 公尺一格，含核心）。有細資料時核心也用真實資料，手繪地標搬到真實座標 */
const keep=[];
const ENV={THREE,scene,M,put,box,cyl,ball,roof,X,claim,used,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,V,plane,airport,flyover,fill,
  winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold,
  real: ringJ&&ringJ.fine&&PARAMS.get('real')!=='0' ? ringJ : null, keep,
  lim:6+RING, off:()=>[OX,OZ],
  at:(dx,dz,fn)=>{ OX=dx; OZ=dz; try{ fn(); } finally{ OX=0; OZ=0; } }, keepout:(x,z,r)=>keep.push([x,z,r])};
city.build(ENV);
if(ringJ){ try{ (await import('./cities/ring.js')).default(ENV,RING,{...ringJ.data,fine:ENV.real?ringJ.fine:null,at:ringJ.at,labels:city.ring.labels,basin:city.ring.basin,tall:city.ring.tall,hs:city.ring.hs}); }catch(e){ console.warn('ring:',e); } }
if(!ENV.real) for(let i=0;i<12;i++) for(let j=0;j<12;j++) if(!wet.has(i+','+j)) box(X(i),-.1,X(j),.995,.1,.995,pave);
for(const {mat,list} of Object.values(bins)){
  list.forEach(g=>{ for(const n of Object.keys(g.attributes)) if(n!=='position'&&n!=='normal') g.deleteAttribute(n); });
  const mesh = new THREE.Mesh(mergeGeometries(list),mat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
}

/* 雲、雨、太陽、月亮、星星 */
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.9,roughness:1,flatShading:true,depthWrite:false});
const clouds=[];
for(let k=0;k<12;k++){ const g=new THREE.Group();
  for(const [x,y,r] of [[0,0,.42],[-.42,-.06,.3],[.45,-.05,.32],[.14,.18,.3]]){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),cloudMat); m.position.set(x,y,0); m.scale.z=.8; g.add(m); }
  g.userData={x:(rnd()*18-9)*SC,z:(rnd()*11-6.5)*SC,y:4.6+rnd()*1.6,v:.12+rnd()*.2}; g.scale.setScalar(.7+rnd()*.5); g.rotation.y=Math.PI/4; scene.add(g); clouds.push(g); }
const N=Math.round(900*Math.min(SC,2.5)), rp=new Float32Array(N*6), drop=Array.from({length:N},()=>[(rnd()*12-6)*SC,rnd()*6,(rnd()*12-6)*SC]);
const rainGeo=new THREE.BufferGeometry(); rainGeo.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.65})); rain.frustumCulled=false; scene.add(rain);
const SN=Math.round(600*Math.min(SC,2.5)), sp=new Float32Array(SN*3), flake=Array.from({length:SN},()=>[(rnd()*14-7)*SC,rnd()*6,(rnd()*14-7)*SC,rnd()*6.28]);
const snowGeo=new THREE.BufferGeometry(); snowGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
const snowPts=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:3.2,sizeAttenuation:false,transparent:true,opacity:.92,depthWrite:false})); snowPts.frustumCulled=false; snowPts.visible=false; scene.add(snowPts);
scene.fog=new THREE.FogExp2(0xcfd6dc,0);
const flashLight=new THREE.PointLight(0xcfe0ff,0,70,1.2); flashLight.position.set(0,10,0); scene.add(flashLight);
const boltGeo=new THREE.BufferGeometry(), bolt=new THREE.Line(boltGeo,new THREE.LineBasicMaterial({color:0xf4f8ff,transparent:true,opacity:.95,fog:false})); bolt.frustumCulled=false; bolt.visible=false; scene.add(bolt);
let flashAmt=0, flashNext=3, boltT=0, snowTarget=0, snowFirst=true, wind=.7, storm=false;
function strike(){
  const x=(rnd()*9-4.5)*SC, z=(rnd()*9-4.5)*SC, pts=[]; let cx=x, cz=z;
  for(let i=0;i<=8;i++){ const y=6.2-i*.75; pts.push(cx,Math.max(0,y),cz); cx+=(rnd()-.5)*.7; cz+=(rnd()-.5)*.7; }
  boltGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); boltGeo.attributes.position.needsUpdate=true;
  bolt.visible=true; boltT=.16; flashAmt=1; flashLight.position.set(x,6,z);
}

const hemi=new THREE.HemisphereLight(0xdfeaff,0x8d8274,1); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-10*SC,right:10*SC,top:10*SC,bottom:-10*SC,near:1,far:50*SC}); sun.shadow.bias=-.0004; sun.shadow.normalBias=.02; scene.add(sun);
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(.4,20,14),new THREE.MeshBasicMaterial({color:0xffd34d})); scene.add(sunBall);
const glow=new THREE.Mesh(new THREE.SphereGeometry(.6,20,14),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.28,depthWrite:false})); sunBall.add(glow);
const moon=new THREE.Mesh(new THREE.SphereGeometry(.32,20,14),new THREE.MeshBasicMaterial({color:0xf2f4ff})); scene.add(moon);
const starPos=[]; for(let k=0;k<160;k++){ const a=rnd()*6.283, r=(14+rnd()*4)*SC; starPos.push(Math.cos(a)*r,2+rnd()*10,Math.sin(a)*r); }
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(starPos,3)),new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true})); scene.add(stars);

/* ---------- 鏡頭 ---------- */
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,120*SC);
const target=new THREE.Vector3(0,1.5,0), e=Math.PI/4;
camera.position.set(Math.cos(e)*Math.SQRT1_2,Math.sin(e),Math.cos(e)*Math.SQRT1_2).multiplyScalar(40*SC).add(target);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.copy(target); controls.enablePan=false; controls.enableDamping=true; controls.minZoom=.8; controls.maxZoom=3.5*SC;
controls.minPolarAngle=.5; controls.maxPolarAngle=1.25;
let W=0,H=0;
function resize(){
  W=innerWidth; H=document.documentElement.clientHeight;
  if(navigator.standalone && !embed && H>W) H=Math.max(screen.width,screen.height);
  const half=Math.max(8.65, (embed?7.8:10.4)*W/H)*SC, v=half*H/W;
  Object.assign(camera,{left:-half,right:half,top:v,bottom:-v}); camera.updateProjectionMatrix(); renderer.setSize(W,H);
}
addEventListener('resize',resize); resize();

/* 自適應畫質：量測實際幀率，太慢就逐級降低像素比與陰影；結果記 24 小時，下次開啟直接沿用。?q=0~3 可強制指定 */
const QUALITY=[ {pr:Math.min(devicePixelRatio,2),shadow:2048}, {pr:Math.min(devicePixelRatio,1.5),shadow:1024}, {pr:1,shadow:1024}, {pr:1,shadow:0} ];
let qLevel=0, qForced=false;
try{
  const f=new URLSearchParams(location.search).get('q');
  if(f!==null && /^[0-3]$/.test(f)){ qLevel=+f; qForced=true; }
  else{ const s=JSON.parse(localStorage.getItem('now-city-q')||'null'); if(s && s.l>=0 && s.l<QUALITY.length && Date.now()-s.t<864e5) qLevel=s.l; }
}catch(e){}
function applyQuality(save){
  const q=QUALITY[qLevel];
  renderer.setPixelRatio(q.pr);
  const wasOn=renderer.shadowMap.enabled;
  renderer.shadowMap.enabled=q.shadow>0;
  if(q.shadow>0 && sun.shadow.mapSize.x!==q.shadow){ sun.shadow.mapSize.set(q.shadow,q.shadow); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } }
  if(wasOn!==renderer.shadowMap.enabled) scene.traverse(o=>{ if(o.material) [].concat(o.material).forEach(m=>m.needsUpdate=true); });
  resize();
  if(save && !qForced) try{ localStorage.setItem('now-city-q',JSON.stringify({l:qLevel,t:Date.now()})); }catch(e){}
}
applyQuality(false);
window.__quality=()=>qLevel;
window.__shot=()=>{ renderer.render(scene,camera); return renderer.domElement; };   // 主頁分享圖片用：立刻重畫一次再讀，不需要 preserveDrawingBuffer
let framesAfterWx=0;
window.__settled=()=>ready&&wxDone&&framesAfterWx>=3;     // 已畫出第一幀、天氣也抓完（雙城對比卡要等這個才截圖）
let qN=0,qSum=0,qPrev=0,qSkip=90;
function qWatch(now){
  if(qPrev){ const d=now-qPrev;
    if(d<1000){ if(qSkip>0) qSkip--; else{ qSum+=d; qN++;
      if(qN>=90){ const avg=qSum/qN; qN=qSum=0;
        if(avg>40 && qLevel<QUALITY.length-1 && !qForced){ qLevel++; applyQuality(true); qSkip=45; } } } } }
  qPrev=now;
}

/* ---------- 時間與天氣 ---------- */
let minutes=0, followNow=true, playing=false, mode='live', live=null, rise=6.4*60, set=17.1*60;
const taipei=()=>{ const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:city.tz||'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value])); return +p.hour*60 + +p.minute; };
/* 天氣狀態：由 WMO 天氣碼 + 雲量 + 風速換算，供天色、雲、雨、雪、霧、雷電共用 */
const PRESET={
  clear :{k:'clear' ,cover:.08,rain:0,snow:0,fog:0,storm:false,wind:.5},
  cloudy:{k:'cloudy',cover:.8 ,rain:0,snow:0,fog:0,storm:false,wind:.7},
  rain  :{k:'rain'  ,cover:.95,rain:.7,snow:0,fog:0,storm:false,wind:.9},
  snow  :{k:'snow'  ,cover:.9 ,rain:0,snow:.75,fog:0,storm:false,wind:.4},
  fog   :{k:'fog'   ,cover:.6 ,rain:0,snow:0,fog:1,storm:false,wind:.3},
  storm :{k:'storm' ,cover:1  ,rain:1,snow:0,fog:0,storm:true ,wind:1.6}
};
function codeState(code, cover, windKmh){
  const wind=Math.max(.3,Math.min(2.5,(windKmh||10)/18));
  const S={k:'cloudy',cover:Math.max(0,Math.min(1,cover)),rain:0,snow:0,fog:0,storm:false,wind};
  if(code<=1){ S.k='clear'; S.cover=Math.min(S.cover,.2); }
  else if(code===2){ S.cover=Math.min(Math.max(S.cover,.35),.7); }
  else if(code===3){ S.cover=Math.max(S.cover,.85); }
  else if(code===45||code===48){ S.k='fog'; S.fog=1; S.cover=Math.max(S.cover,.6); }
  else if(code>=51&&code<=57){ S.k='rain'; S.rain=.3; S.cover=Math.max(S.cover,.85); }
  else if((code>=61&&code<=67)||(code>=80&&code<=82)){ S.k='rain'; S.rain=code===61||code===80?.5:code===63||code===81?.75:1; S.cover=Math.max(S.cover,.9); }
  else if((code>=71&&code<=77)||code===85||code===86){ S.k='snow'; S.snow=code===71||code===85?.45:code===73?.7:code===77?.5:1; S.cover=Math.max(S.cover,.9); }
  else if(code>=95){ S.k='storm'; S.rain=1; S.storm=true; S.cover=1; }
  return S;
}
async function weather(){
  const d = wxFirst ? await wxFirst : await wxGet(); wxFirst = null;
  try{
    if(!d) throw 0;
    const c=d.current; live={temp:Math.round(c.temperature_2m),elev:Number.isFinite(d.elevation)?d.elevation:null,s:codeState(c.weather_code,(c.cloud_cover??60)/100,c.wind_speed_10m)};
    const mm=s=>{ const [h,m]=s.split('T')[1].split(':'); return +h*60 + +m; };
    rise=mm(d.daily.sunrise[0]); set=mm(d.daily.sunset[0]);
  }catch(err){ live=null; }
  wxDone = true;
  info(); sky();
}
const wstate=()=> mode==='live' ? (live?.s||PRESET.cloudy) : PRESET[mode]||PRESET.cloudy;
const kind=()=>wstate().k;
const wname=S=>S.k==='clear'?'晴':S.k==='cloudy'?(S.cover>.8?'陰':'多雲'):S.k==='fog'?'霧':S.k==='snow'?(S.snow<.5?'小雪':'下雪'):S.k==='storm'?'雷雨':(S.rain<.4?'小雨':S.rain<.8?'下雨':'大雨');
function info(){
  const hh=String(minutes/60|0).padStart(2,'0'), mm=String(minutes%60|0).padStart(2,'0');
  const name=wname(wstate());
  const w = mode!=='live' ? name+'（預覽）' : live ? `${name} ${live.temp}°C` : '天氣暫時無法取得';
  $('info').textContent=`${hh}:${mm}　${w}`;
}
const press=(el,on)=>el.setAttribute('aria-pressed',on);
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ mode=b.dataset.w; document.querySelectorAll('[data-w]').forEach(x=>press(x,x===b)); sky(); });
$('names').onclick=()=>{ const on=$('names').getAttribute('aria-pressed')!=='true'; press($('names'),on); labels.forEach(l=>l.el.hidden=!on); };
function timeMode(now,play){ followNow=now; playing=play; press($('now'),now); press($('play'),play); }
$('time').oninput=()=>{ timeMode(false,false); minutes=+$('time').value; sky(); };
$('now').onclick=()=>{ timeMode(true,false); minutes=taipei(); $('time').value=minutes; sky(); };
$('play').onclick=()=>{ timeMode(false,!playing); };

const C=h=>new THREE.Color(h);
/* 雪線：用氣溫與海拔估「0°C 附近」的高度（每升高 100 公尺約降 0.65°C），再換成場景高度。地形版與外圍真實底圖會提供 ENV.elevToY（公尺→場景高度） */
function snowLine(){
  const f=ENV.elevToY; if(!f){ snowCapU.value=0; return; }
  let y=999;
  if(mode==='snow') y=-5;                                              // 預覽「雪」：所有地面都積雪
  else if(live && Number.isFinite(live.temp) && Number.isFinite(live.elev)) y=f(live.elev+(live.temp-1)/.0065-(live.s.snow>0?300:0), live.elev);
  snowYU.value=y; snowCapU.value=y<900?1:0;
}
/* 太陽高度近似：用緯度與季節估當天最高仰角，高緯度冬季整天都低，也會有金黃光 */
function maxSunAlt(){
  if(!Number.isFinite(city.lat)) return 60;
  const d=new Date(), doy=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5;
  return Math.max(2,90-Math.abs(city.lat+23.44*Math.cos(2*Math.PI*(doy+10)/365)));
}
function sky(){
  snowLine();
  const S=wstate(), k=S.k, gr=Math.min(1,S.cover*1.15), rainy=S.rain>0;
  const day=(minutes-rise)/(set-rise);                       // 0 日出、1 日落
  const up=day>=0&&day<=1;
  const light=THREE.MathUtils.smoothstep(Math.min(minutes-rise+25,set+25-minutes),0,45);
  const warm=Math.max(up?Math.max(0,1-maxSunAlt()*Math.sin(Math.PI*day)/10):0, Math.max(0,1-Math.min(Math.abs(minutes-rise),Math.abs(minutes-set))/70));
  const greyC=C(rainy?0x8d9dad:k==='snow'?0xc4ccd6:k==='fog'?0xcdd3d8:0xb3c1cd);
  const bg=C(0x101c38).lerp(C(0x9fcbee).lerp(greyC,gr),light).lerp(C(0xffc796),warm*(.78-.3*gr));
  scene.background=embed?null:bg;
  // 太陽沿弧線東升西落
  const a=Math.PI*THREE.MathUtils.clamp(day,0,1);
  const dir=new THREE.Vector3(Math.cos(a)*.9, Math.max(Math.sin(a),.45), -Math.cos(a)*.35+.35).normalize();
  const nightDir=new THREE.Vector3(-.4,.8,.45).normalize();
  sun.position.copy(up?dir:nightDir).multiplyScalar(20*SC);
  sun.color.set(0xffffff).lerp(C(0xff9a4d),warm); if(!up) sun.color.set(0x8fa8e0);
  sun.intensity = up ? (2.4-(2.4-(rainy?.8:k==='fog'?1:1.3))*gr)*Math.max(light,.6) : .75;
  hemi.intensity = .6 + light*(.8+.3*gr) + warm*light*.5;
  // 天上的太陽與月亮：固定在鏡頭背景方向，依時間由左到右畫弧
  const right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0), upv=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1), back=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,2);
  const place=(obj,f)=>{ obj.position.copy(controls.target).addScaledVector(right,-7+14*f).addScaledVector(upv,(4.6+3.2*Math.sin(Math.PI*f))*Math.min(1,camera.top*.66/7.8)).addScaledVector(back,-14); };
  const night=((minutes-set+1440)%1440)/(1440-set+rise);
  place(sunBall,THREE.MathUtils.clamp(day,0,1)); place(moon,THREE.MathUtils.clamp(night,0,1));
  sunBall.visible=up&&gr<.72; moon.visible=!up&&gr<.72;
  stars.material.opacity=THREE.MathUtils.smoothstep(1-light,.5,1)*(.9-.65*gr);
  const dark=1-light;
  for(const [m,,k] of floodlit) m.emissiveIntensity=dark*k;
  winMat.emissiveIntensity=dark*.95; lampMat.emissiveIntensity=dark*2.2;
  cloudMat.color.set(S.storm?0x6f7a8a:rainy?0x9aa6b4:k==='snow'?0xc8d0da:0xffffff).lerp(C(0x4a5674),dark*.75);
  const n=Math.max(2,Math.round(2+S.cover*10)); clouds.forEach((c,i)=>c.visible=i<n);
  rain.visible=rainy; rainGeo.setDrawRange(0,Math.round(N*S.rain)*2);
  snowPts.visible=S.snow>0; snowGeo.setDrawRange(0,Math.round(SN*S.snow));
  snowTarget=S.snow>0?.35+.65*S.snow:0; if(still||snowFirst){ snowU.value=snowTarget; snowFirst=false; }
  scene.fog.color.copy(bg).lerp(C(0xdfe5ea),k==='fog'?.35*light:0); scene.fog.density=S.fog*.024+(rainy?.005:0);
  wind=S.wind; storm=S.storm;
  if(still){ sunBall.visible=moon.visible=false; clouds.forEach(c=>c.visible=false); stars.visible=false; }
  document.body.classList.toggle('night',light<.5);
  info();
}

if(embed && key!=='auto'){ press($('names'),false); labels.forEach(l=>l.el.hidden=true); }   // 自動組裝的城市預設顯示地名，方便辨認
minutes=taipei(); $('time').value=minutes; sky(); weather();
setInterval(()=>{ if(followNow){ minutes=taipei(); $('time').value=minutes; } info(); },5000);
setInterval(weather,10*60000);

let ready=false;
const v=new THREE.Vector3(); let last=performance.now(), T=0;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function placeLabels(){
  const placed=[];
  const list=labels.filter(l=>!l.el.hidden).map(l=>{ v.copy(l.p).project(camera);
    l.w||=l.el.offsetWidth; l.h||=l.el.offsetHeight;
    return {l,x:(v.x+1)/2*W-l.w/2,y:(1-v.y)/2*H-l.h}; }).sort((a,b)=>b.y-a.y);
  for(const r of list){
    for(let hit=true;hit;){ hit=false;
      for(const q of placed) if(r.x<q.x+q.l.w+2 && r.x+r.l.w+2>q.x && r.y<q.y+q.l.h+1 && r.y+r.l.h+1>q.y){ r.y=q.y-r.l.h-1; hit=true; } }
    r.x=Math.max(2,Math.min(W-r.l.w-2,r.x));
    placed.push(r); r.l.el.style.transform=`translate(${r.x}px,${r.y}px)`;
  }
}
function animate(now){
  qWatch(now); if(wxDone) framesAfterWx++;
  const dt=Math.max(0,Math.min((now-last)/1000,.05)); last=now; if(!calm) T+=dt;
  if(playing){ minutes=(minutes+dt*90)%1440; $('time').value=minutes; }
  controls.update(); camera.updateMatrixWorld(); sky();
  movers.forEach(f=>f(T));
  for(const c of clouds){ const u=c.userData; c.position.set(((u.x+T*u.v*(.6+wind*.6)+9*SC)%(18*SC))-9*SC,u.y,u.z); }
  if(rain.visible){ const nR=rainGeo.drawRange.count/2, sl=.03+wind*.07, fall=7+wind*2;
    for(let k=0;k<nR;k++){ const d=drop[k]; d[1]-=dt*fall; d[0]+=dt*wind*1.1; if(d[0]>6*SC) d[0]-=12*SC; if(d[1]<0) d[1]+=6; rp.set([d[0],d[1]+.22,d[2],d[0]+sl,d[1],d[2]],k*6); } rainGeo.attributes.position.needsUpdate=true; }
  if(snowPts.visible){ const nS=snowGeo.drawRange.count;
    for(let k=0;k<nS;k++){ const f=flake[k]; f[1]-=dt*(.55+(k%5)*.12); f[0]+=Math.sin(T*1.3+f[3])*dt*.35+dt*wind*.25; if(f[0]>7*SC) f[0]-=14*SC; if(f[1]<0) f[1]+=6; sp[k*3]=f[0]; sp[k*3+1]=f[1]; sp[k*3+2]=f[2]; } snowGeo.attributes.position.needsUpdate=true; }
  if(Math.abs(snowU.value-snowTarget)>.002) snowU.value+=Math.sign(snowTarget-snowU.value)*Math.min(Math.abs(snowTarget-snowU.value),dt*.3);
  if(storm){ flashNext-=dt; if(flashNext<=0){ strike(); flashNext=2.5+rnd()*5; if(rnd()<.4) flashNext=.25; } }
  if(boltT>0){ boltT-=dt; if(boltT<=0) bolt.visible=false; }
  flashAmt=Math.max(0,flashAmt-dt*5); flashLight.intensity=flashAmt*flashAmt*90;
  renderer.render(scene,camera);
  if(embed && !ready){ ready=true; parent.postMessage('3d-ready', location.origin); }
  placeLabels();
}
renderer.setAnimationLoop(animate);

// 頁面切換至背景、或主頁蓋了全螢幕卡片（雙城對比等）時暫停 3D 迴圈以節省電量，回到前景時恢復
let held=false;
function syncLoop(){
  if(document.hidden || held) renderer.setAnimationLoop(null);
  else{ last=performance.now(); renderer.setAnimationLoop(animate); }
}
document.addEventListener('visibilitychange', syncLoop);
addEventListener('message', ev=>{
  if(ev.origin!==location.origin || ev.source!==parent) return;
  if(ev.data==='pause'){ held=true; syncLoop(); } else if(ev.data==='resume'){ held=false; syncLoop(); }
  else if(ev.data && ev.data.type==='nc-get-view'){ /* 主頁視角分享連結：回報相機與時間 */
    parent.postMessage({type:'nc-view',pos:camera.position.toArray(),tgt:controls.target.toArray(),
      zoom:camera.zoom,minutes,followNow}, location.origin);
  }
  else if(ev.data && ev.data.type==='nc-set-view'){ /* 主頁還原分享連結的視角（逐項驗證，非法值忽略） */
    const d=ev.data, vec=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e4);
    if(vec(d.pos)&&vec(d.tgt)){ camera.position.fromArray(d.pos); controls.target.fromArray(d.tgt); }
    if(Number.isFinite(d.zoom)&&d.zoom>0&&d.zoom<=20){ camera.zoom=d.zoom; camera.updateProjectionMatrix(); }
    if(Number.isFinite(d.minutes)&&d.minutes>=0&&d.minutes<1440){
      timeMode(false,false); minutes=Math.floor(d.minutes); $('time').value=minutes; sky();
    }
    controls.update();
  }
});

// WebGL Context Lost 容錯：避免手機記憶體不足時出現空白畫面
renderer.domElement.addEventListener('webglcontextlost', e=>{
  e.preventDefault();
  renderer.setAnimationLoop(null);
  $('err').textContent = '3D 畫面暫時無法顯示';
  if(embed) parent.postMessage('3d-lost', location.origin);
});
