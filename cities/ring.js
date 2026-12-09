/* 外圍環（真實資料）：在 12×12 精緻核心外面加一圈 R 格（約 R 公里）的真實周邊。
   資料 D 來自 Worker 的 /ring：{box, n, h, osm:{u,f,r,w}}，1 公里一格、i 由東往西、j 由南往北（與 rasterOsm 相同）。
   格子 (mx,mz) 的中心在 (mx+.5, mz+.5)；核心是 mx,mz = -6 … 5，對應資料格 i=20-mx、j=20-mz。 */
export default function buildRing(E, R, D){
  const {M,box,tree,rnd,white,green2,road_,pave,water,winMat}=E;
  const N=D.n, half=N/2, lo=-6-R, hi=5+R, O=D.osm, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const at=(mx,mz)=>{ const i=half-1-mx, j=half-1-mz; return i<0||j<0||i>=N||j>=N ? -1 : j*N+i; };
  const inCore=(mx,mz)=>mx>=-6&&mx<=5&&mz>=-6&&mz<=5, inRing=(mx,mz)=>mx>=lo&&mx<=hi&&mz>=lo&&mz<=hi&&!inCore(mx,mz);
  const H=D.h.slice();
  for(let pass=0;pass<2;pass++){ const src=H.slice();      // 只平滑陸地，讓山坡漸升
    for(let k=0;k<N*N;k++){ if(src[k]<=.5) continue; const i=k%N, j=(k/N)|0; let s=0,w=0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const a=i+di,b=j+dj; if(a<0||b<0||a>=N||b>=N) continue; const v=src[b*N+a]; if(v<=.5) continue; const q=di||dj?1:2; s+=v*q; w+=q; }
      H[k]=s/w; } }
  const win=[]; for(let mz=lo;mz<=hi;mz++) for(let mx=lo;mx<=hi;mx++) if(inRing(mx,mz)){ const k=at(mx,mz); if(k>=0&&H[k]>.5) win.push(H[k]); }
  win.sort((a,b)=>a-b); const base=win.length?win[Math.floor(win.length*.05)]:0, rel=h=>Math.max(0,h-base), hmax=win.length?rel(win[win.length-1]):0;
  const top=hmax>600?2.5:hmax>250?1.6:.6, sc=Math.max(hmax,300), ground=h=>h<=.5?null:Math.min(top,Math.pow(rel(h)/sc,.8)*top);
  const grass=M(0x8cb86a), crop=[M(0xd9c46a),M(0xa9c862),M(0xc9a35a)], sand=M(0xe3cf9a), riverM=M(0x4a86b8), roadM=M(0x3a3f47), lineM=M(0xe8e4d4);
  const code=(s,k)=>s&&s[k]?+s[k]:0;
  /* OSM 在臺灣很少標市區範圍：用海拔補一個合理的預設。盆地低地（海拔低、離核心近）當市區，山坡當森林 */
  const B=D.basin||null, kmC=k=>{ const i=k%N, j=(k/N)|0; return Math.hypot(half-1-i+.5,half-1-j+.5); };
  const U=new Uint8Array(N*N), F=new Uint8Array(N*N);
  for(let k=0;k<N*N;k++){ let u=code(O.u,k), f=code(O.f,k);
    if(B&&H[k]>.5){ const dist=kmC(k);
      if(H[k]<B.h*1.4) f=0;                      // OSM 森林的外框常比實際大很多：低地不接受森林判定
      if(H[k]<B.h&&dist<B.r) u=Math.max(u,dist<B.r*.7?3:2);
      else if(H[k]<B.h*2.2&&dist<B.r*1.15&&f!==2) u=Math.max(u,1);
      if(rel(H[k])>=B.h*2.6&&u<3) { f=2; u=0; } }
    U[k]=u; F[k]=f; }
  { const U0=U.slice(); for(let k=0;k<N*N;k++){ if(U0[k]>=2||H[k]<=.5) continue; const i=k%N,j=(k/N)|0;
      let near=false; for(let a=-1;a<=1&&!near;a++) for(let b=-1;b<=1;b++){ const ii=i+a,jj=j+b; if(ii<0||jj<0||ii>=N||jj>=N) continue; if(U0[jj*N+ii]>=2){near=true;break;} }
      if(near&&(!B||rel(H[k])<B.h*2.2)){ U[k]=Math.max(U[k],1); if(F[k]===2) F[k]=0; } } }
  const isWat=k=>H[k]<=.5||code(O.w,k)===2, yOf=(mx,mz)=>{ const k=at(mx,mz); return k<0||isWat(k)?null:ground(H[k]); };
  const small=(x,z,w,h,c,far)=>{ box(x,0,z,w,h,w,M(c)); if(far>4) return;      // 遠處不做窗戶、屋頂，省面數
    box(x,.06,z,w+.012,h-.1,w*.7,winMat); box(x,.06,z,w*.7,h-.1,w+.012,winMat); if(far<8) box(x,h,z,w*.55,.05,w*.55,white); };
  const B2=(B&&B.h)||45, darkG=M(0x4b7440), lightG=M(0x86a866), rockM=M(0x9c9a8a);
  const tones=[0xf1eee6,0xd8b9a0,0xc98f72,0xb9c9c4,0xd9cfbb,0xa9bccb,0xe4d3a1];
  for(let mz=lo;mz<=hi;mz++) for(let mx=lo;mx<=hi;mx++){
    if(!inRing(mx,mz)) continue; const k=at(mx,mz), x=mx+.5, z=mz+.5; if(k<0) continue;
    const d=Math.max(0,Math.abs(x)-6,Math.abs(z)-6);
    if(isWat(k)){ box(x,-.1,z,1,.05,1,water); continue; }
    const y=ground(H[k]), u=U[k], f=F[k], high=rel(H[k])>=300;
    const shore=y<.15&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{ const q=at(mx+a,mz+b); return q>=0&&isWat(q); });
    const rr=rel(H[k]), forestMat=rr>=B2*3?rockM:rr>=B2*1.8?lightG:rr>=B2*1.2?green2:darkG;
    const topMat=shore?sand:high?rockM:f===2?forestMat:(u<=1||(u===2&&d>1.5))?(f===1?crop[(mx*7+mz*3&3)%3]:grass):pave;
    box(x,-.1,z,.995,y+.1,.995,topMat);
    if(high||f===2){ for(let q=0;q<(high?3:5);q++) tree(x+(rnd()-.5)*.85,z+(rnd()-.5)*.85,.6+rnd()*.3,y); continue; }
    if(shore){ if(rnd()<.4) tree(x+(rnd()-.5)*.6,z+(rnd()-.5)*.6,.6,y); continue; }
    if(u===0){ if(f===0) for(let q=0;q<2;q++) if(rnd()<.5) tree(x+(rnd()-.5)*.8,z+(rnd()-.5)*.8,.5,y); continue; }
    if(u===1){ for(let q=0;q<(rnd()<.6?2:1);q++){ const w=.14,t=.07+rnd()*.06,hx=x+(rnd()-.5)*.6,hz=z+(rnd()-.5)*.6;
        box(hx,y,hz,w,t,w,M([0xf1eee6,0xd8b9a0,0xc98f72][rnd()*3|0])); box(hx,y+t,hz,w*.85,.035,w*.85,M(0xb4634a)); }
      if(rnd()<.6) tree(x+(rnd()-.5)*.7,z+(rnd()-.5)*.7,.45,y); continue; }
    const dens=u===3?.92:.72, tallK=u===3?.25+rnd()*.5:.12+rnd()*.28;
    for(const [a,b] of [[-.23,-.23],[.23,-.23],[-.23,.23],[.23,.23]]){
      if(rnd()>dens){ if(rnd()<.5) tree(x+a,z+b,.6,y); continue; }
      small(x+a,z+b,.34,(u===3?.18+rnd()*.5:.12+rnd()*.26)*(1-clamp(d/(R+8),0,.4)),tones[rnd()*tones.length|0],d);
    }
  }
  /* 主要道路、河流：每格各畫自己那一半（貼著自己的高度，不會懸空）；去掉多餘的斜線與過短的碎段 */
  const strip=(mat,wd,dy,lvl,minComp)=>{
    const on=new Map();
    for(let mz=lo;mz<=hi;mz++) for(let mx=lo;mx<=hi;mx++){ if(!inRing(mx,mz)) continue; const k=at(mx,mz); if(k>=0&&lvl(k)&&yOf(mx,mz)!==null) on.set(mx+','+mz,k); }
    const seen=new Set(), keep=new Set();
    for(const key of on.keys()){ if(seen.has(key)) continue; const comp=[], st=[key]; seen.add(key);
      while(st.length){ const c=st.pop(); comp.push(c); const [cx,cz]=c.split(',').map(Number);
        for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const n=(cx+dx)+','+(cz+dz); if((dx||dz)&&on.has(n)&&!seen.has(n)){ seen.add(n); st.push(n); } } }
      if(comp.length>=minComp) comp.forEach(c=>keep.add(c)); }
    const has=(mx,mz)=>keep.has(mx+','+mz);
    for(const key of keep){ const [mx,mz]=key.split(',').map(Number), k=on.get(key), ya=yOf(mx,mz), x1=mx+.5, z1=mz+.5;
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        if(!has(mx+di,mz+dj)) continue; if(di&&dj&&(has(mx+di,mz)||has(mx,mz+dj))) continue;      // 斜線只在沒有直角相連時才畫
        const x2=x1+di*.5, z2=z1+dj*.5, len=Math.hypot(x2-x1,z2-z1)+.05, w=typeof wd==='function'?wd(k,on.get((mx+di)+','+(mz+dj))):wd;
        box((x1+x2)/2,ya+dy,(z1+z2)/2,w,.012,len,mat,Math.atan2(x2-x1,z2-z1)); } } };
  strip(roadM,(a,b)=>Math.max(code(O.r,a),code(O.r,b))===2?.17:.11,.012,k=>F[k]!==2&&!(B&&H[k]>=B.h*2)&&(code(O.r,k)===2||(code(O.r,k)===1&&U[k]<3)),4);
  strip(riverM,.24,.004,k=>code(O.w,k)===1&&(!B||H[k]<B.h*1.8),5);     // 只畫低地的大河，山區小溪不畫
  for(const [text,lat,lon,y] of D.labels||[]){ const x=(lon-D.at.lon)*111*Math.cos(D.at.lat*Math.PI/180), z=-(lat-D.at.lat)*111;
    if(Math.abs(x)<=6+R&&Math.abs(z)<=6+R&&!(Math.abs(x)<6&&Math.abs(z)<6)) E.label(text,x,y??.9,z); }
}
