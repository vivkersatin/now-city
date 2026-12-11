/* 24×24 實測地形：範圍、高度、地標座標都來自 spec.terrain / spec.items（由 Worker 準備） */
export function validTerrain(spec){
  const t=spec.terrain;
  return !!(t && t.n===24 && Array.isArray(t.h) && t.h.length===576 && t.h.every(Number.isFinite) && [t.south,t.north,t.west,t.east].every(Number.isFinite)
    && spec.items.filter(i=>Number.isFinite(i.lat)&&Number.isFinite(i.lon)).length>=3);
}

export function buildTerrain(E, spec, makeParts){
  const {THREE,M,box,sea,label,rnd,tree,building,movers,flyover,ferris,winMat,green,green2,stone,white}=E;
  const T=spec.terrain, N=T.n, H=T.h.slice(), cell=12/N;
  const wx=lon=>(T.east-lon)/(T.east-T.west)*12-6, wz=lat=>(lat-T.south)/(T.north-T.south)*12-6;
  const rock=M(0xb8a888), sand=M(0xe3cf9a), pave=E.pave;
  const id=(i,j)=>j*N+i, isWater=(i,j)=>i<0||j<0||i>=N||j>=N||H[id(i,j)]<=.5;

  /* 內陸湖：高度資料會把湖面壓成同一個高度。找出「相連、高度完全一致、至少 6 格、四周比它高」的區塊當成水面 */
  { const seen=new Set(), lakes=[];
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const k0=id(i,j), h0=H[k0]; if(h0<=.5||seen.has(k0)) continue;
      const comp=[], st=[[i,j]]; seen.add(k0);
      while(st.length){ const [a,b]=st.pop(); comp.push([a,b]); for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=a+da,y=b+db;
        if(x<0||y<0||x>=N||y>=N||seen.has(id(x,y))||H[id(x,y)]!==h0) continue; seen.add(id(x,y)); st.push([x,y]); } }
      if(comp.length<6) continue;
      const rim=new Map(); let touchSea=false;
      for(const [a,b] of comp) for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){ const x=a+da,y=b+db;
        if(x<0||y<0||x>=N||y>=N) continue; const v=H[id(x,y)]; if(v<=.5){ touchSea=true; continue; } if(v!==h0) rim.set(id(x,y),v); }
      if(touchSea||rim.size<4) continue;
      const avg=[...rim.values()].reduce((q,v)=>q+v,0)/rim.size, higher=[...rim.values()].filter(v=>v>h0).length/rim.size;
      if(avg-h0>=2 && higher>=.6) lakes.push(comp); }
    for(const comp of lakes) for(const [a,b] of comp) H[id(a,b)]=0; }

  /* 清掉過小的碎島（不貼邊、相連少於 14 格）。海佔大半的群島（澎湖）不清，否則島都不見了 */
  if(H.filter(v=>v>.5).length>N*N*.2){ const seen=new Set();
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ if(H[id(i,j)]<=.5||seen.has(id(i,j))) continue;
      const comp=[], st=[[i,j]]; seen.add(id(i,j));
      while(st.length){ const [a,b]=st.pop(); comp.push(id(a,b)); for(const [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=a+da,y=b+db;
        if(x<0||y<0||x>=N||y>=N||seen.has(id(x,y))||H[id(x,y)]<=.5) continue; seen.add(id(x,y)); st.push([x,y]); } }
      if(comp.length<14 && !comp.some(k=>k%N===0||k%N===N-1||k<N||k>=N*(N-1))) comp.forEach(k=>H[k]=0); } }

  /* OSM 的湖、水庫：整格改成水面（地標所在的格子保留）。要放在平滑地形之前 */
  { const Wd=spec.osm && spec.osm.v>=3 && typeof spec.osm.w==='string' && spec.osm.w.length===N*N ? spec.osm.w : null;   // v3 之前的湖資料不可靠（會把農地畫成水），不採用
    if(Wd){
      const keep=new Set(spec.items.filter(it=>Number.isFinite(it.lat)&&Number.isFinite(it.lon)).map(it=>{
        const i=Math.max(0,Math.min(N-1,Math.floor((wx(it.lon)+6)/cell))), j=Math.max(0,Math.min(N-1,Math.floor((wz(it.lat)+6)/cell))); return id(i,j); }));
      for(let k=0;k<N*N;k++) if(Wd[k]==='2' && H[k]>.5 && !keep.has(k)) H[k]=0; } }

  /* 讓零件可以縮小、旋轉並貼在地形上 */
  const off={x:0,y:0,z:0,k:1,rot:0};
  const put=(g,m,x,y,z,...r)=>{
    if(off.k!==1) g.scale(off.k,off.k,off.k);
    let px=off.x+(x-off.x)*off.k, pz=off.z+(z-off.z)*off.k;
    if(off.rot){ g.rotateY(off.rot); const dx=px-off.x, dz=pz-off.z, c=Math.cos(off.rot), s=Math.sin(off.rot); px=off.x+dx*c+dz*s; pz=off.z-dx*s+dz*c; }
    E.put(g,m,px,off.y+y*off.k,pz,...r); };
  const E2={...E, put,
    box:(x,y,z,w,h,d,m,ry=0)=>put(new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z,ry),
    cyl:(x,y,z,rt,rb,h,m,n=16,ry=0)=>put(new THREE.CylinderGeometry(rt,rb,h,n),m,x,y+h/2,z,ry),
    ball:(x,y,z,r,m)=>put(new THREE.IcosahedronGeometry(r,1),m,x,y,z) };
  const PARTS=makeParts(E2);

  sea(0,0,12,12);
  for(let pass=0;pass<3;pass++){   // 只平滑陸地，讓山坡一格一格漸升，不要變成方塊懸崖
    const src=H.slice();
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ if(src[id(i,j)]<=.5) continue; let s=0,w=0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const a=i+di,b=j+dj; if(a<0||b<0||a>=N||b>=N) continue; const v=src[id(a,b)]; if(v<=.5) continue; const k=di||dj?1:2; s+=v*k; w+=k; }
      H[id(i,j)]=s/w; }
  }
  /* 高低以「相對於這一帶的低處」計算：高原上的城市（馬拉喀什、墨西哥城）不會整片被當成山 */
  const land=H.filter(v=>v>.5).sort((a,b)=>a-b), base=land.length?land[Math.floor(land.length*.05)]:0, rel=h=>Math.max(0,h-base);
  const hmax=Math.max(...H.map(rel)), top=hmax>1500?.7:hmax>400?.55:.3, scale=hmax>400?hmax:260;
  const ground=h=>h<=.5?null:.06+Math.min(top,Math.pow(rel(h)/scale,.75)*top);
  { const hAbs=Math.max(...H);
    E.elevToY=(m,ref)=>{ if(ref>hAbs && hAbs>base) m=base+Math.max(0,m-base)*(hAbs-base)/(ref-base);      // 格子被平均過，山頂比真的低：地點本身的海拔（ref）高過畫面最高點時，把雪線依比例換算進畫面的高度範圍
      return m>hAbs?999:m<=base?-5:.06+Math.min(top,Math.pow(rel(m)/scale,.75)*top); }; }     // 雪線用：真實海拔（公尺）→ 場景高度；高過最高點就不積雪
  const cellOf=(x,z)=>[Math.max(0,Math.min(N-1,Math.floor((x+6)/cell))),Math.max(0,Math.min(N-1,Math.floor((z+6)/cell)))];
  const heightAt=(x,z)=>{ const [i,j]=cellOf(x,z); return ground(H[id(i,j)]); };

  /* 地標：只用有座標的；過近的互相推開，超出範圍的略過 */
  const marks=[];
  for(const it of spec.items){
    if(!Number.isFinite(it.lat)||!Number.isFinite(it.lon)) continue;
    let x=wx(it.lon), z=wz(it.lat); if(Math.abs(x)>5.7||Math.abs(z)>5.7) continue;
    for(let n=0;n<6;n++){ const near=marks.find(m=>Math.hypot(m.x-x,m.z-z)<1.5); if(!near) break;
      const dx=x-near.x||.3, dz=z-near.z||.3, d=Math.hypot(dx,dz); x=near.x+dx/d*1.6; z=near.z+dz/d*1.6; }
    marks.push({it,x:Math.max(-5.5,Math.min(5.5,x)),z:Math.max(-5.5,Math.min(5.5,z))});
  }
  const pk=n=>PARTS[n]||{};
  for(const m of marks){ const p=pk(m.it.type); const w=(p.size||[2,2])[0];
    m.k=p.tall>=2?.68:w>=3?.55:.7; m.r=m.it.type==='park'?1.15:Math.max(.7,w*.35*m.k+.35); m.y=(p.y||2)*m.k+.2; }
  const parks=marks.filter(m=>m.it.type==='park');
  const solid=marks.filter(m=>m.it.type!=='park'&&!pk(m.it.type).span);
  const spans=marks.filter(m=>pk(m.it.type).span);

  /* 市區密度：離地標重心近的格子蓋高樓 */
  const cx=marks.reduce((a,m)=>a+m.x,0)/Math.max(1,marks.length), cz=marks.reduce((a,m)=>a+m.z,0)/Math.max(1,marks.length), dense=spec.density==='high';

  /* OpenStreetMap（可能沒有）：每格 0~3 的市區密度、農地／森林、主要道路。沒有就沿用舊畫法 */
  const O=spec.osm && typeof spec.osm.u==='string' && spec.osm.u.length===N*N ? spec.osm : null;
  const oU=(i,j)=>+O.u[j*N+i], oF=(i,j)=>+(O.f||'')[j*N+i]||0, oR=(i,j)=>+(O.r||'')[j*N+i]||0;
  const grass=M(0x8cb86a), crop=[M(0xd9c46a),M(0xa9c862),M(0xc9a35a)];
  const yOf=(i,j)=>{ const h=H[id(i,j)]; return h<=.5?null:ground(h); };
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    const x=-6+(i+.5)*cell, z=-6+(j+.5)*cell;
    if(H[id(i,j)]<=.5) continue;
    const shore=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>isWater(i+a,j+b)) && H[id(i,j)]<4;
    const y=shore?.06:ground(H[id(i,j)]);
    const park=parks.some(m=>Math.hypot(x-m.x,z-m.z)<m.r);
    const hh=rel(H[id(i,j)]), high=hh>=300;
    const u=O?oU(i,j):-1, fk=O?oF(i,j):0;
    const flat=!shore&&!park&&!high;
    const topMat=shore?sand:park?green:high?(hh>2200?stone:hh>1500?rock:green2)
      : !O ? pave : fk===2 ? green2 : (u<=1 ? (fk===1 ? crop[(i*7+j*3)%3] : grass) : pave);
    box(x,-.1,z,cell*.995,y+.1,cell*.995,topMat);
    box(x,-.1,z,cell,.08,cell,rock);
    if(solid.some(m=>Math.hypot(x-m.x,z-m.z)<m.r+cell*.55) || spans.some(m=>Math.hypot(x-m.x,z-m.z)<.5)) continue;
    if(high){ for(let k=0;k<3;k++) tree(x+(rnd()-.5)*cell*.8,z+(rnd()-.5)*cell*.8,hh>1800?.0:.8,y); continue; }
    if(shore&&!park){ if(rnd()<.35) tree(x+(rnd()-.5)*cell*.6,z+(rnd()-.5)*cell*.6,.6,y); continue; }
    if(park){ for(let k=0;k<2;k++) tree(x+(rnd()-.5)*cell*.8,z+(rnd()-.5)*cell*.8,.65,y); continue; }
    if(O && flat){                                           // 依 OSM 決定這一格怎麼長
      if(fk===2){ for(let k=0;k<5;k++) tree(x+(rnd()-.5)*cell*.85,z+(rnd()-.5)*cell*.85,.6+rnd()*.3,y); continue; }
      if(u===0){ if(fk===0) for(let k=0;k<2;k++) if(rnd()<.5) tree(x+(rnd()-.5)*cell*.8,z+(rnd()-.5)*cell*.8,.5,y); continue; }
      if(u===1){
        for(let k=0;k<(rnd()<.6?2:1);k++){ const w=.14, tall=.07+rnd()*.06, hx=x+(rnd()-.5)*cell*.6, hz=z+(rnd()-.5)*cell*.6;
          box(hx,y,hz,w,tall,w,M([0xf1eee6,0xd8b9a0,0xc98f72][rnd()*3|0])); box(hx,y+tall,hz,w*.85,.035,w*.85,M(0xb4634a)); }
        if(rnd()<.6) tree(x+(rnd()-.5)*cell*.7,z+(rnd()-.5)*cell*.7,.45,y);
        continue;
      }
    }
    const cbd=O ? u===3 : dense && Math.hypot(x-cx,z-cz)<2.6;
    [[-.11,-.11],[.11,.11],[.11,-.11],[-.11,.11]].forEach(([a,b],s)=>{
      if(s>1&&!cbd){ if(rnd()<.5) tree(x+a,z+b,.45,y); return; }
      if(rnd()<(cbd?.08:.45)){ tree(x+a,z+b,.5,y); return; }
      const w=.18, tall=cbd?.3+rnd()*.6:.08+rnd()*.1, tone=[0xf1eee6,0xd8b9a0,0xc98f72,0xb9c9c4,0xa9bccb,0xe4d3a1][rnd()*6|0];
      box(x+a,y,z+b,w,tall,w,M(tone));
      for(let yy=y+.07;yy<y+tall-.04;yy+=.11){ box(x+a,yy,z+b,w+.008,.04,w*.72,winMat); box(x+a,yy,z+b,w*.72,.04,w+.008,winMat); }
      box(x+a,y+tall,z+b,w*.8,.04,w*.8,cbd?white:M(0xb4634a));
    });
  }

  /* 主要道路：相鄰的道路格之間畫一條路（高速公路較寬） */
  if(O){
    const roadM=M(0x3a3f47), lineM=M(0xe8e4d4);
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){
      const a=oR(i,j); if(!a) continue; const ya=yOf(i,j); if(ya===null) continue;
      for(const [di,dj] of [[1,0],[0,1],[1,1],[1,-1]]){
        const i2=i+di, j2=j+dj; if(i2<0||j2<0||i2>=N||j2>=N) continue;
        const b=oR(i2,j2); if(!b) continue; const yb=yOf(i2,j2); if(yb===null) continue;
        const x1=-6+(i+.5)*cell, z1=-6+(j+.5)*cell, x2=-6+(i2+.5)*cell, z2=-6+(j2+.5)*cell;
        const len=Math.hypot(x2-x1,z2-z1)+.06, w=Math.max(a,b)===2?.17:.11, yy=Math.max(ya,yb,.06)+.012;
        box((x1+x2)/2,yy,(z1+z2)/2,w,.012,len,roadM,Math.atan2(x2-x1,z2-z1));
        if(Math.max(a,b)===2) box((x1+x2)/2,yy+.012,(z1+z2)/2,.016,.004,len*.9,lineM,Math.atan2(x2-x1,z2-z1));
      }
    }
  }

  /* 河流：相鄰的河流格之間畫一條藍色細帶（低於道路，橋樑讓路壓過去） */
  if(O && typeof O.w==='string' && O.w.length===N*N){
    const riverM=M(0x4a86b8), oW=(i,j)=>O.w[j*N+i]==='1';
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){
      if(!oW(i,j)) continue; const ya=yOf(i,j); if(ya===null) continue;
      for(const [di,dj] of [[1,0],[0,1],[1,1],[1,-1]]){
        const i2=i+di, j2=j+dj; if(i2<0||j2<0||i2>=N||j2>=N||!oW(i2,j2)) continue; const yb=yOf(i2,j2); if(yb===null) continue;
        const x1=-6+(i+.5)*cell, z1=-6+(j+.5)*cell, x2=-6+(i2+.5)*cell, z2=-6+(j2+.5)*cell, len=Math.hypot(x2-x1,z2-z1)+.08;
        if(solid.some(m=>Math.hypot((x1+x2)/2-m.x,(z1+z2)/2-m.z)<m.r)) continue;
        box((x1+x2)/2,Math.max(ya,yb,.06)+.004,(z1+z2)/2,.2,.01,len,riverM,Math.atan2(x2-x1,z2-z1));
      }
    }
  }

  /* 立起地標 */
  for(const m of solid){
    const p=pk(m.it.type); const wet=heightAt(m.x,m.z)===null, y=Math.max(.06,heightAt(m.x,m.z)||0);
    if(wet && !p.water) box(m.x,-.1,m.z,m.r*1.5,.16,m.r*1.5,sand);
    Object.assign(off,{x:m.x,y:y-.04*m.k,z:m.z,k:m.k,rot:0});
    try{ p.draw(m.x,m.z,m.it.color?PARTS.col(m.it.color):undefined); }catch(e){ console.error('draw',m.it.type,e); }
    off.k=1; off.y=0; off.rot=0;
    label(m.it.label,m.x,y+m.y,m.z);
  }
  /* 橋：沿著水面較長的方向橫跨 */
  for(const m of spans){
    const [ci,cj]=cellOf(m.x,m.z); let ax=0,az=0;
    for(let d=1;d<8;d++){ if(isWater(ci+d,cj)) ax++; else break; } for(let d=1;d<8;d++){ if(isWater(ci-d,cj)) ax++; else break; }
    for(let d=1;d<8;d++){ if(isWater(ci,cj+d)) az++; else break; } for(let d=1;d<8;d++){ if(isWater(ci,cj-d)) az++; else break; }
    const alongZ=az<=ax?true:false, len=Math.max(1.8,Math.min(5,((alongZ?az:ax)+2)*cell))*1.0;
    Object.assign(off,{x:m.x,y:-.04,z:m.z,k:.75,rot:alongZ?0:Math.PI/2});
    try{ pk(m.it.type).draw(m.x,m.z,m.it.color?PARTS.col(m.it.color):null,len/.75); }catch(e){ console.error('draw',m.it.type,e); }
    off.k=1; off.y=0; off.rot=0; label(m.it.label,m.x,1.7,m.z);
  }

  /* 渡輪：找水面較長的航道 */
  const lanes=[];
  for(let j=0;j<N;j++){ let s=0; for(let i=0;i<=N;i++){ if(i===N||H[id(i,j)]>.5){ if(i-s>=N/4) lanes.push({j,a:s,b:i}); s=i+1; } } }
  lanes.sort((p,q)=>(q.b-q.a)-(p.b-p.a));
  const picked=[]; for(const l of lanes) if(picked.length<3&&picked.every(p=>Math.abs(p.j-l.j)>N/12)) picked.push(l);
  picked.forEach((l,k)=>{ const g=new THREE.Group();
    for(const [w,h,d,mm,py] of [[.44,.09,.17,M(0x2f6b55),0],[.3,.09,.15,M(0xf3e6c0),.09],[.12,.05,.1,M(0x2f6b55),.16]]){ const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mm); mesh.position.y=py; g.add(mesh); }
    E.scene.add(g); const x0=-6+l.a*cell+.3, x1=-6+l.b*cell-.3, z=-6+(l.j+.5)*cell;
    movers.push(t=>{ const u=(t*.06*(1+k*.2)+k*.37)%2; g.position.set(x0+(x1-x0)*(u<1?u:2-u),0,z); }); });
  flyover();
}
