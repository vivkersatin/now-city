
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const key = (new URLSearchParams(location.search).get('c')||'taipei').replace(/[^a-z]/g,'');
const mod = (await import(`./cities/${key}.js`)).default;
// c=auto：清單放在網址 # 後面（由主頁向 Worker 取得）
const city = key==='auto' ? mod(JSON.parse(decodeURIComponent(location.hash.slice(1)))) : mod;
document.title = '微縮'+city.name; document.querySelector('h1').textContent = city.name;
const $ = id => document.getElementById(id);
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
const M = (color, o={}) => mats[color+JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({color,roughness:.7,flatShading:true,...o});
const winMat = new THREE.MeshStandardMaterial({color:0x39506a,roughness:.25,metalness:.35,emissive:0xffc873,emissiveIntensity:0});
const lampMat = new THREE.MeshStandardMaterial({color:0xffe6b0,emissive:0xffd27a,emissiveIntensity:0});
function put(geo, mat, x,y,z, ry=0, rx=0, rz=0){
  geo = geo.index ? geo.toNonIndexed() : geo;
  geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)), new THREE.Vector3(1,1,1)));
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
const label = (text,x,y,z) => { const el=document.createElement('div'); el.className='tag'; el.textContent=text; document.body.append(el); labels.push({el,p:new THREE.Vector3(x,y,z)}); };
let seed=5; const rnd = () => (seed=(seed*16807)%2147483647)/2147483647;

const wet=new Set();
box(0,-.9,0,12.1,.6,12.1,M(0x8c7a68));
box(0,-.3,0,12.1,.2,12.1,M(0xa99c8d));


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
  const g=new THREE.Group(), spin=new THREE.Group(), cabins=[]; g.position.set(x,y,z+.05); g.rotation.y=Math.PI/4; g.add(spin);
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
  const route=new THREE.CatmullRomCurve3(points.map(q=>V(...q)),true,'catmullrom',.5);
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
city.build({THREE,scene,M,put,box,cyl,ball,roof,X,claim,used,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,V,plane,airport,flyover,fill,
  winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold});
for(let i=0;i<12;i++) for(let j=0;j<12;j++) if(!wet.has(i+','+j)) box(X(i),-.1,X(j),.995,.1,.995,pave);
for(const {mat,list} of Object.values(bins)){
  list.forEach(g=>{ for(const n of Object.keys(g.attributes)) if(n!=='position'&&n!=='normal') g.deleteAttribute(n); });
  const mesh = new THREE.Mesh(mergeGeometries(list),mat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
}

/* 雲、雨、太陽、月亮、星星 */
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.9,roughness:1,flatShading:true,depthWrite:false});
const clouds=[];
for(let k=0;k<12;k++){ const g=new THREE.Group();
  for(const [x,y,r] of [[0,0,.42],[-.42,-.06,.3],[.45,-.05,.32],[.14,.18,.3]]){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),cloudMat); m.position.set(x,y,0); m.scale.z=.8; g.add(m); }
  g.userData={x:rnd()*18-9,z:rnd()*11-6.5,y:4.6+rnd()*1.6,v:.12+rnd()*.2}; g.scale.setScalar(.7+rnd()*.5); g.rotation.y=Math.PI/4; scene.add(g); clouds.push(g); }
const N=900, rp=new Float32Array(N*6), drop=Array.from({length:N},()=>[rnd()*12-6,rnd()*6,rnd()*12-6]);
const rainGeo=new THREE.BufferGeometry(); rainGeo.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.65})); rain.frustumCulled=false; scene.add(rain);

const hemi=new THREE.HemisphereLight(0xdfeaff,0x8d8274,1); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:50}); sun.shadow.bias=-.0004; sun.shadow.normalBias=.02; scene.add(sun);
const sunBall=new THREE.Mesh(new THREE.SphereGeometry(.4,20,14),new THREE.MeshBasicMaterial({color:0xffd34d})); scene.add(sunBall);
const glow=new THREE.Mesh(new THREE.SphereGeometry(.6,20,14),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.28,depthWrite:false})); sunBall.add(glow);
const moon=new THREE.Mesh(new THREE.SphereGeometry(.32,20,14),new THREE.MeshBasicMaterial({color:0xf2f4ff})); scene.add(moon);
const starPos=[]; for(let k=0;k<160;k++){ const a=rnd()*6.283, r=14+rnd()*4; starPos.push(Math.cos(a)*r,2+rnd()*10,Math.sin(a)*r); }
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(starPos,3)),new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true})); scene.add(stars);

/* ---------- 鏡頭 ---------- */
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,120);
const target=new THREE.Vector3(0,1.5,0), e=Math.PI/4;
camera.position.set(Math.cos(e)*Math.SQRT1_2,Math.sin(e),Math.cos(e)*Math.SQRT1_2).multiplyScalar(40).add(target);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.copy(target); controls.enablePan=false; controls.enableDamping=true; controls.minZoom=.8; controls.maxZoom=3.5;
controls.minPolarAngle=.5; controls.maxPolarAngle=1.25;
let W=0,H=0;
function resize(){
  W=innerWidth; H=document.documentElement.clientHeight;
  if(navigator.standalone && !embed && H>W) H=Math.max(screen.width,screen.height);
  const half=Math.max(8.65, (embed?7.8:10.4)*W/H), v=half*H/W;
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
const kindOf=c=>c<=1?'clear':(c<=48?'cloudy':'rain');
async function weather(){
  try{
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code&daily=sunrise,sunset&forecast_days=1&timezone=${encodeURIComponent(city.tz||'Asia/Taipei')}`);
    if(!r.ok) throw 0; const d=await r.json();
    live={temp:Math.round(d.current.temperature_2m),kind:kindOf(d.current.weather_code)};
    const mm=s=>{ const [h,m]=s.split('T')[1].split(':'); return +h*60 + +m; };
    rise=mm(d.daily.sunrise[0]); set=mm(d.daily.sunset[0]);
  }catch(err){ live=null; }
  info();
}
const kind=()=> mode==='live' ? (live?.kind||'cloudy') : mode;
function info(){
  const hh=String(minutes/60|0).padStart(2,'0'), mm=String(minutes%60|0).padStart(2,'0');
  const name={clear:'晴',cloudy:'多雲',rain:'下雨'}[kind()];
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
function sky(){
  const k=kind(), grey=k!=='clear';
  const day=(minutes-rise)/(set-rise);                       // 0 日出、1 日落
  const up=day>=0&&day<=1;
  const light=THREE.MathUtils.smoothstep(Math.min(minutes-rise+25,set+25-minutes),0,45);
  const warm=Math.max(0,1-Math.min(Math.abs(minutes-rise),Math.abs(minutes-set))/70);
  const bg=C(0x101c38).lerp(C(grey?(k==='rain'?0x8d9dad:0xb3c1cd):0x9fcbee),light).lerp(C(0xffc796),warm*(grey?.25:.7));
  scene.background=embed?null:bg;
  // 太陽沿弧線東升西落
  const a=Math.PI*THREE.MathUtils.clamp(day,0,1);
  const dir=new THREE.Vector3(Math.cos(a)*.9, Math.max(Math.sin(a),.45), -Math.cos(a)*.35+.35).normalize();
  const nightDir=new THREE.Vector3(-.4,.8,.45).normalize();
  sun.position.copy(up?dir:nightDir).multiplyScalar(20);
  sun.color.set(0xffffff).lerp(C(0xff9a4d),warm); if(!up) sun.color.set(0x8fa8e0);
  sun.intensity = up ? (grey?(k==='rain'?.8:1.3):2.4)*Math.max(light,.6) : .75;
  hemi.intensity = .6 + light*(grey?1.1:.8) + warm*light*.5;
  // 天上的太陽與月亮：固定在鏡頭背景方向，依時間由左到右畫弧
  const right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0), upv=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1), back=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,2);
  const place=(obj,f)=>{ obj.position.copy(controls.target).addScaledVector(right,-7+14*f).addScaledVector(upv,(4.6+3.2*Math.sin(Math.PI*f))*Math.min(1,camera.top*.66/7.8)).addScaledVector(back,-14); };
  const night=((minutes-set+1440)%1440)/(1440-set+rise);
  place(sunBall,THREE.MathUtils.clamp(day,0,1)); place(moon,THREE.MathUtils.clamp(night,0,1));
  sunBall.visible=up&&k!=='rain'; moon.visible=!up&&k!=='rain';
  stars.material.opacity=THREE.MathUtils.smoothstep(1-light,.5,1)*(grey?.25:.9);
  const dark=1-light;
  for(const [m,,k] of floodlit) m.emissiveIntensity=dark*k;
  winMat.emissiveIntensity=dark*.95; lampMat.emissiveIntensity=dark*2.2;
  cloudMat.color.set(k==='rain'?0x9aa6b4:0xffffff).lerp(C(0x4a5674),dark*.75);
  const n={clear:3,cloudy:9,rain:12}[k]; clouds.forEach((c,i)=>c.visible=i<n);
  rain.visible=k==='rain';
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
  qWatch(now);
  const dt=Math.max(0,Math.min((now-last)/1000,.05)); last=now; if(!calm) T+=dt;
  if(playing){ minutes=(minutes+dt*90)%1440; $('time').value=minutes; }
  controls.update(); camera.updateMatrixWorld(); sky();
  movers.forEach(f=>f(T));
  for(const c of clouds){ const u=c.userData; c.position.set(((u.x+T*u.v+9)%18)-9,u.y,u.z); }
  if(rain.visible){ for(let k=0;k<N;k++){ const d=drop[k]; d[1]-=dt*7; if(d[1]<0) d[1]+=6; rp.set([d[0],d[1]+.22,d[2],d[0]+.02,d[1],d[2]],k*6); } rainGeo.attributes.position.needsUpdate=true; }
  renderer.render(scene,camera);
  if(embed && !ready){ ready=true; parent.postMessage('3d-ready', location.origin); }
  placeLabels();
}
renderer.setAnimationLoop(animate);

// 頁面切換至背景時暫停 3D 迴圈以節省電量，回到前景時恢復
document.addEventListener('visibilitychange', ()=>{
  if(document.hidden) renderer.setAnimationLoop(null);
  else{ last=performance.now(); renderer.setAnimationLoop(animate); }
});

// WebGL Context Lost 容錯：避免手機記憶體不足時出現空白畫面
renderer.domElement.addEventListener('webglcontextlost', e=>{
  e.preventDefault();
  renderer.setAnimationLoop(null);
  $('err').textContent = '3D 畫面暫時無法顯示';
  if(embed) parent.postMessage('3d-lost', location.origin);
});
