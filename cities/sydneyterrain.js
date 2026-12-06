/* 雪梨地形樣品：?grid=12 或 24。高度取自 Open-Meteo（Copernicus 90 公尺），取不到時用手繪近似 */
import kit from './kit.js';
import {makeParts} from './auto.js';

const N = new URLSearchParams(location.search).get('grid')==='24' ? 24 : 12;
const AREA = {south:-33.8780, north:-33.8420, west:151.1920, east:151.2350};   // 約 4 公里見方
/* 畫面朝南看：後方是南、前方是北，海灣在前、市區在後 */
const latOf = j => AREA.south + (AREA.north-AREA.south)*(j+.5)/N;
const lonOf = i => AREA.east  - (AREA.east-AREA.west)*(i+.5)/N;
const wx = lon => (AREA.east-lon)/(AREA.east-AREA.west)*12 - 6;
const wz = lat => (lat-AREA.south)/(AREA.north-AREA.south)*12 - 6;

/* 手繪近似的海灣輪廓 [緯度,經度]（備援用） */
const HARBOUR = [[-33.8445,151.186],[-33.848,151.199],[-33.846,151.206],[-33.8505,151.2105],[-33.846,151.214],[-33.848,151.222],[-33.843,151.228],[-33.848,151.233],[-33.844,151.240],
  [-33.866,151.240],[-33.872,151.232],[-33.866,151.228],[-33.8725,151.2225],[-33.862,151.2220],[-33.8700,151.2190],[-33.860,151.2195],[-33.8640,151.2165],[-33.856,151.2165],[-33.8555,151.2140],
  [-33.8615,151.2125],[-33.8615,151.2100],[-33.855,151.2090],[-33.856,151.2035],[-33.862,151.2015],[-33.877,151.2010],[-33.877,151.1975],[-33.866,151.1970],[-33.861,151.192],[-33.863,151.186]];
function inside(lat,lon,poly){ let c=false; for(let a=0,b=poly.length-1;a<poly.length;b=a++){ const [y1,x1]=poly[a],[y2,x2]=poly[b];
  if((y1>lat)!==(y2>lat) && lon<(x2-x1)*(lat-y1)/(y2-y1)+x1) c=!c; } return c; }
const approx = (lat,lon) => inside(lat,lon,HARBOUR) ? 0 : 6 + 28*Math.max(0,Math.sin(lat*420)*Math.cos(lon*300)+.5) + (lat<-33.872?14:0);

async function elevations(){
  const pts=[]; for(let j=0;j<N;j++) for(let i=0;i<N;i++) pts.push([latOf(j),lonOf(i)]);
  const key=`dem-sydney-${N}`;
  try{ const old=JSON.parse(localStorage.getItem(key)); if(old?.length===pts.length) return {h:old,real:true}; }catch(e){}
  // 一批 100 點；抓到多少存多少，被限流時下次從中斷處接著抓
  const partKey=key+'-part';
  let h=[]; try{ h=JSON.parse(localStorage.getItem(partKey))||[]; }catch(e){}
  try{
    while(h.length<pts.length){ const part=pts.slice(h.length,h.length+100);
      const r=await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${part.map(p=>p[0].toFixed(5))}&longitude=${part.map(p=>p[1].toFixed(5))}`,{signal:AbortSignal.timeout(12000)});
      if(!r.ok) throw 0; const d=await r.json(); if(d.elevation?.length!==part.length) throw 0; h.push(...d.elevation);
      try{ localStorage.setItem(partKey,JSON.stringify(h)); }catch(e){} }
    try{ localStorage.setItem(key,JSON.stringify(h)); localStorage.removeItem(partKey); }catch(e){}
    return {h,real:true};
  }catch(e){ return {h:pts.map(p=>approx(...p)),real:false,got:h.length,total:pts.length}; }
}
const {h:H, real, got, total} = await elevations();
/* 清掉過小的碎島（四向相連不足 MIN 格），避免畫面像漂浮的積木 */
{ const MIN=N===12?4:14, seen=new Set(), id=(i,j)=>j*N+i;
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ if(H[id(i,j)]<=.5||seen.has(id(i,j))) continue;
    const comp=[], st=[[i,j]]; seen.add(id(i,j));
    while(st.length){ const [a,b]=st.pop(); comp.push(id(a,b)); for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=a+da,y=b+db;
      if(x<0||y<0||x>=N||y>=N||seen.has(id(x,y))||H[id(x,y)]<=.5) continue; seen.add(id(x,y)); st.push([x,y]); } }
    if(comp.length<MIN && !(comp.some(k=>k%N===0||k%N===N-1||k<N||k>=N*(N-1)))) comp.forEach(k=>H[k]=0); } }

/* 公園範圍（手繪近似）：皇家植物園、海德公園 */
const PARKS = [[[-33.857,151.2150],[-33.862,151.2125],[-33.870,151.2135],[-33.870,151.2180],[-33.860,151.2205]], [[-33.8705,151.2095],[-33.8765,151.2095],[-33.8765,151.2125],[-33.8705,151.2125]]];

export default { name:`雪梨 ${N}×${N}・${real?'實測高度':`示意地形（已抓 ${got}/${total}）`}`, lat:-33.8688, lon:151.2093, tz:'Australia/Sydney', build(E){
  const {THREE,M,box,sea,label,rnd,tree,building,movers,flyover,ferris,winMat,pave,green,green2,stone,white}=E;
  const cell=12/N, rock=M(0xb8a888), sand=M(0xe3cf9a);
  const isWater=(i,j)=>i<0||j<0||i>=N||j>=N||H[j*N+i]<=.5;
  const off={x:0,y:0,z:0,k:1};   // 讓零件可以縮小並放在地形上
  const put=(g,m,x,y,z,...r)=>{ if(off.k!==1) g.scale(off.k,off.k,off.k); E.put(g,m,off.x+(x-off.x)*off.k,off.y+y*off.k,off.z+(z-off.z)*off.k,...r); };
  const E2={...E, put,
    box:(x,y,z,w,h,d,m,ry=0)=>put(new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z,ry),
    cyl:(x,y,z,rt,rb,h,m,n=16,ry=0)=>put(new THREE.CylinderGeometry(rt,rb,h,n),m,x,y+h/2,z,ry),
    ball:(x,y,z,r,m)=>put(new THREE.IcosahedronGeometry(r,1),m,x,y,z) };
  const PARTS=makeParts(E2);

  sea(0,0,12,12);
  const ground = h => h<=.5 ? null : .06+Math.min(.3,h/260);   // 低緩的起伏，不再浮在水面上
  const at = (x,z) => { const i=Math.max(0,Math.min(N-1,Math.floor((x+6)/cell))), j=Math.max(0,Math.min(N-1,Math.floor((z+6)/cell))); return ground(H[j*N+i]); };

  const marks=[
    {t:'opera',    n:'雪梨歌劇院', lat:-33.8568, lon:151.2153, k:.85, r:1.3, y:2.1},
    {t:'needle',   n:'雪梨塔',     lat:-33.8704, lon:151.2089, k:.9,  r:.7, y:4.4},
    {t:'museum',   n:'海事博物館', lat:-33.8695, lon:151.1980, k:.5,  r:.8, y:1.1},
    {t:null,       n:'月亮公園',   lat:-33.8478, lon:151.2098, r:.65, y:1.6},
    {t:null,       n:'丹尼森堡',   lat:-33.8546, lon:151.2255, r:.4,  y:.9},
  ];
  for(const m of marks){ m.x=wx(m.lon); m.z=wz(m.lat); }
  const bridge={x:wx(151.2108), z0:wz(-33.8570), z1:wz(-33.8475)};

  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x=-6+(i+.5)*cell, z=-6+(j+.5)*cell;
    if(H[j*N+i]<=.5) continue;
    const shore=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>isWater(i+a,j+b)) && H[j*N+i]<12;
    const y=shore?.06:ground(H[j*N+i]);
    const lat=latOf(j), lon=lonOf(i), park=PARKS.some(p=>inside(lat,lon,p));
    box(x,-.1,z,cell*.995,y+.1,cell*.995,shore?sand:park?green:pave);
    box(x,-.1,z,cell,.08,cell,rock);
    if(marks.some(m=>Math.hypot(x-m.x,z-m.z)<m.r+cell*.2) || (Math.abs(x-bridge.x)<.45 && z>bridge.z0-.3 && z<bridge.z1+.3)) continue;
    if(shore&&!park){ if(rnd()<.35) tree(x+(rnd()-.5)*cell*.6,z+(rnd()-.5)*cell*.6,.6,y); continue; }
    if(park){ for(let k=0;k<(N===12?7:2);k++) tree(x+(rnd()-.5)*cell*.8,z+(rnd()-.5)*cell*.8,N===12?.8:.65,y); continue; }
    const cbd = lat<-33.8615 && lat>-33.878 && lon>151.2020 && lon<151.2125;
    const spots = N===12 ? [[-.23,-.23],[.23,-.23],[-.23,.23],[.23,.23]] : [[-.11,-.11],[.11,.11],[.11,-.11],[-.11,.11]];
    spots.forEach(([a,b],s)=>{
      if(N===24 && s>1 && !cbd) { if(rnd()<.5) tree(x+a,z+b,.45,y); return; }
      if(rnd()<(cbd?.08:.45)){ tree(x+a,z+b,N===12?.7:.5,y); return; }
      const w=N===12?.34:.18, tall=cbd ? .35+rnd()*.85 : (N===12?.14+rnd()*.14:.08+rnd()*.1);
      const tone=[0xf1eee6,0xd8b9a0,0xc98f72,0xb9c9c4,0xa9bccb,0xe4d3a1][rnd()*6|0];
      box(x+a,y,z+b,w,tall,w,M(tone));
      for(let yy=y+.07;yy<y+tall-.04;yy+=N===12?.17:.11){ box(x+a,yy,z+b,w+.008,.04,w*.72,winMat); box(x+a,yy,z+b,w*.72,.04,w+.008,winMat); }
      if(!cbd) box(x+a,y+tall,z+b,w*.8,.04,w*.8,M(0xb4634a)); else box(x+a,y+tall,z+b,w*.5,.05,w*.5,white);
    });
  }

  for(const m of marks){
    const y=Math.max(.06,at(m.x,m.z)||0);
    if(m.t){ Object.assign(off,{x:m.x,y:y-.04*m.k,z:m.z,k:m.k}); PARTS[m.t].draw(m.x,m.z); off.k=1; off.y=0; }
    else if(m.n==='月亮公園'){ box(m.x,-.1,m.z,.9,y+.1,.7,stone); ferris(m.x,m.z,y+.75,.55); }
    else { E.cyl(m.x,-.1,m.z,.3,.36,.22,rock,12); E.cyl(m.x,.12,m.z,.2,.22,.2,M(0xcdb68f),14); E.cyl(m.x+.1,.12,m.z,.08,.09,.42,M(0xcdb68f),10); }
    label(m.n,m.x,y+m.y,m.z);
  }
  { const k=.75, len=bridge.z1-bridge.z0+.4, z=(bridge.z0+bridge.z1)/2;
    Object.assign(off,{x:bridge.x,y:-.04,z,k}); PARTS.archbridge.draw(bridge.x,z,null,len/k); off.k=1; off.y=0; label('雪梨港灣大橋',bridge.x,1.7,z); }
  label('皇家植物園',wx(151.2170),.9,wz(-33.8645));

  /* 渡輪：找前半部最長的水面航道 */
  const lanes=[];
  for(let j=Math.floor(N/2);j<N;j++){ let s=0; for(let i=0;i<=N;i++){ if(i===N || H[j*N+i]>.5){ if(i-s>=N/4) lanes.push({j,a:s,b:i}); s=i+1; } } }
  lanes.sort((p,q)=>(q.b-q.a)-(p.b-p.a));
  const picked=[]; for(const l of lanes) if(picked.length<3 && picked.every(p=>Math.abs(p.j-l.j)>N/12)) picked.push(l);
  picked.forEach((l,k)=>{ const g=new THREE.Group();
    for(const [w,h,d,m,py] of [[.44,.09,.17,M(0x2f6b55),0],[.3,.09,.15,M(0xf3e6c0),.09],[.12,.05,.1,M(0x2f6b55),.16]]){ const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); mesh.position.y=py; g.add(mesh); }
    E.scene.add(g); const x0=-6+l.a*cell+.3, x1=-6+l.b*cell-.3, z=-6+(l.j+.5)*cell;
    movers.push(t=>{ const u=(t*.06*(1+k*.2)+k*.37)%2; g.position.set(x0+(x1-x0)*(u<1?u:2-u),0,z); }); });
  flyover();
}};
