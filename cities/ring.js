/* 外圍環（真實資料）。
   D     ：Worker /ring 的粗資料，1 公里一格、42×42：{box, n, h, osm:{u,f,r,w}}（i 由東往西、j 由南往北）
   D.fine：Worker 的細資料，250 公尺一格、80×80（±10 公里）：{n, h, osm:{f,r,w}, d(街道密度 0-9), g(公園)}
   有細資料且 E.real 時：核心與近處（±10 公里內）全部用細資料畫，手繪地標疊在真實座標上；±10 公里之外才用粗資料。
   沒有細資料時：維持原本「手繪核心＋粗資料外圍環」。 */
export default function buildRing(E, R, D){
  const {M,box,rnd,white,green,green2,road_,pave,water,winMat,THREE,put,brown}=E;
  const trunkG=new THREE.CylinderGeometry(.025,.035,.14,5);
  const tree=(x,z,s=1,y=0)=>{ put(trunkG.clone(),brown,x,y+.07*s,z); put(new THREE.IcosahedronGeometry(.13*s,0),rnd()<.5?green:green2,x,y+.23*s,z); };   // 省面數的樹（約 30 面，原本 90 面）
  const flatTop=(x,z,w,y,mat)=>{ if(y<.08) put(new THREE.PlaneGeometry(w,w),mat,x,y,z,0,-Math.PI/2); else box(x,-.1,z,w,y+.1,w,mat); };   // 低地只畫頂面（2 面）
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), F=D.fine||null, REAL=!!(E.real&&F), keep=E.keep||[];
  const lim=6+R;
  /* ---- 粗資料（1 公里一格） ---- */
  const N=D.n, half=N/2, lo=-6-R, hi=5+R, O=D.osm;
  const at=(mx,mz)=>{ const i=half-1-mx, j=half-1-mz; return i<0||j<0||i>=N||j>=N ? -1 : j*N+i; };
  const inCore=(mx,mz)=>mx>=-6&&mx<=5&&mz>=-6&&mz<=5;
  const inRing=(mx,mz)=>mx>=lo&&mx<=hi&&mz>=lo&&mz<=hi&&(REAL ? Math.abs(mx+.5)>=10||Math.abs(mz+.5)>=10 : !inCore(mx,mz));
  const smooth=(src0,n,passes)=>{ const H=src0.slice();
    for(let pass=0;pass<passes;pass++){ const src=H.slice();      // 只平滑陸地，讓山坡漸升
      for(let k=0;k<n*n;k++){ if(src[k]<=.5) continue; const i=k%n, j=(k/n)|0; let s=0,w=0;
        for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const a=i+di,b=j+dj; if(a<0||b<0||a>=n||b>=n) continue; const v=src[b*n+a]; if(v<=.5) continue; const q=di||dj?1:2; s+=v*q; w+=q; }
        H[k]=s/w; } }
    return H; };
  const H=smooth(D.h,N,2);
  const win=[]; for(let mz=-lim;mz<lim;mz++) for(let mx=-lim;mx<lim;mx++){ if(!REAL&&inCore(mx,mz)) continue; const k=at(mx,mz); if(k>=0&&H[k]>.5) win.push(H[k]); }
  win.sort((a,b)=>a-b); const base=win.length?win[Math.floor(win.length*.05)]:0, rel=h=>Math.max(0,h-base), hmax=win.length?rel(win[win.length-1]):0;
  const top=hmax>600?2.5:hmax>250?1.6:.6, sc=Math.max(hmax,300), ground=h=>h<=.5?null:Math.min(top,Math.pow(rel(h)/sc,.8)*top);
  { const hAbs=base+hmax;
    E.elevToY=(m,ref)=>{ if(ref>hAbs && hAbs>base) m=base+Math.max(0,m-base)*(hAbs-base)/(ref-base);
      return m>hAbs?999:m<=base?-5:Math.min(top,Math.pow(rel(m)/sc,.8)*top); }; }     // 雪線用：真實海拔（公尺）→ 場景高度（ref＝地點本身海拔，山頂被格子平均過時用來校正）
  const grass=M(0x8cb86a), crop=[M(0xd9c46a),M(0xa9c862),M(0xc9a35a)], sand=M(0xe3cf9a), riverM=M(0x4a86b8), roadM=M(0x596069), HS=D.hs||1;      // 道路用較淺的灰；HS 是建築高度倍率（城市可在 ring.hs 設定）
  const code=(s,k)=>s&&s[k]?+s[k]:0;
  const B=D.basin||null, B2=(B&&B.h)||45, darkG=M(0x4b7440), lightG=M(0x86a866), rockM=M(0x9c9a8a);
  const tones=[0xf1eee6,0xd8b9a0,0xc98f72,0xb9c9c4,0xd9cfbb,0xa9bccb,0xe4d3a1];
  const forestTop=rr=>rr>=B2*3?rockM:rr>=B2*1.8?lightG:rr>=B2*1.2?green2:darkG;
  /* 手繪地標的保留區：保留區內不放房子樹木，地面慢慢壓回 0 讓地標站穩 */
  const flat=(x,z)=>{ let f=1; for(const [kx,kz,kr] of keep){ const d=Math.hypot(x-kx,z-kz); if(d<kr+.6) f=Math.min(f,Math.max(0,(d-kr)/.6)); } return f; };
  const inKeep=(x,z)=>{ for(const [kx,kz,kr] of keep) if(Math.hypot(x-kx,z-kz)<kr) return true; return false; };
  /* 道路、河流：每格各畫自己那一半（貼著自己的高度，不會懸空）；去掉多餘斜線與過短碎段。G 描述格網：{s 格寬, zone, idx, y} */
  const strip=(G,mat,wd,dy,lvl,minComp)=>{
    const on=new Map(), s=G.s;
    for(const [a,b] of G.cells()){ const k=G.idx(a,b); if(k>=0&&lvl(k,a,b)&&G.y(a,b)!==null) on.set(a+','+b,k); }
    const seen=new Set(), keepSet=new Set();
    for(const key of on.keys()){ if(seen.has(key)) continue; const comp=[], st=[key]; seen.add(key);
      while(st.length){ const c=st.pop(); comp.push(c); const [cx,cz]=c.split(',').map(Number);
        for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const n=(cx+dx)+','+(cz+dz); if((dx||dz)&&on.has(n)&&!seen.has(n)){ seen.add(n); st.push(n); } } }
      if(comp.length>=minComp) comp.forEach(c=>keepSet.add(c)); }
    const has=(a,b)=>keepSet.has(a+','+b);
    for(const key of keepSet){ const [a,b]=key.split(',').map(Number), k=on.get(key), ya=G.y(a,b), x1=(a+.5)*s, z1=(b+.5)*s;
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
        if(!has(a+di,b+dj)) continue; if(di&&dj&&(has(a+di,b)||has(a,b+dj))) continue;      // 斜線只在沒有直角相連時才畫
        const x2=x1+di*s*.5, z2=z1+dj*s*.5, len=Math.hypot(x2-x1,z2-z1)+.05*s, w=typeof wd==='function'?wd(k,on.get((a+di)+','+(b+dj))):wd;
        box((x1+x2)/2,ya+dy,(z1+z2)/2,w,.012,len,mat,Math.atan2(x2-x1,z2-z1)); } } };

  /* ================= 粗資料：1 公里一格 ================= */
  { /* OSM 在臺灣很少標市區範圍：用海拔補一個合理的預設 */
    const kmC=k=>{ const i=k%N, j=(k/N)|0; return Math.hypot(half-1-i+.5,half-1-j+.5); };
    const U=new Uint8Array(N*N), Fo=new Uint8Array(N*N);
    for(let k=0;k<N*N;k++){ let u=code(O.u,k), f=code(O.f,k);
      if(B&&H[k]>.5){ const dist=kmC(k);
        if(H[k]<B.h*1.4) f=0;
        if(H[k]<B.h&&dist<B.r) u=Math.max(u,dist<B.r*.7?3:2);
        else if(H[k]<B.h*2.2&&dist<B.r*1.15&&f!==2) u=Math.max(u,1);
        if(rel(H[k])>=B.h*2.6&&u<3) { f=2; u=0; } }
      Fo[k]=f; U[k]=u; }
    { const U0=U.slice(); for(let k=0;k<N*N;k++){ if(U0[k]>=2||H[k]<=.5) continue; const i=k%N,j=(k/N)|0;
        let near=false; for(let a=-1;a<=1&&!near;a++) for(let b=-1;b<=1;b++){ const ii=i+a,jj=j+b; if(ii<0||jj<0||ii>=N||jj>=N) continue; if(U0[jj*N+ii]>=2){near=true;break;} }
        if(near&&(!B||rel(H[k])<B.h*2.2)){ U[k]=Math.max(U[k],1); if(Fo[k]===2) Fo[k]=0; } } }
    const isWat=k=>H[k]<=.5||code(O.w,k)===2, yOf=(a,b)=>{ const k=at(a,b); return k<0||isWat(k)?null:ground(H[k]); };
    const small=(x,z,w,h,c,far)=>{ box(x,0,z,w,h,w,M(c)); if(far>4) return;
      box(x,.06,z,w+.012,h-.1,w*.7,winMat); box(x,.06,z,w*.7,h-.1,w+.012,winMat); if(far<8) box(x,h,z,w*.55,.05,w*.55,white); };
    for(let mz=lo;mz<=hi;mz++) for(let mx=lo;mx<=hi;mx++){
      if(!inRing(mx,mz)) continue; const k=at(mx,mz), x=mx+.5, z=mz+.5; if(k<0) continue;
      const d=Math.max(0,Math.abs(x)-6,Math.abs(z)-6);
      if(isWat(k)){ box(x,-.1,z,1,.05,1,water); continue; }
      const y=ground(H[k]), u=U[k], f=Fo[k], high=rel(H[k])>=300;
      const shore=y<.15&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{ const q=at(mx+a,mz+b); return q>=0&&isWat(q); });
      const topMat=shore?sand:high?rockM:f===2?forestTop(rel(H[k])):(u<=1||(u===2&&d>1.5))?(f===1?crop[(mx*7+mz*3&3)%3]:grass):pave;
      flatTop(x,z,.995,y,topMat);
      if(high||f===2){ for(let q=0;q<(high?3:5);q++) tree(x+(rnd()-.5)*.85,z+(rnd()-.5)*.85,.6+rnd()*.3,y); continue; }
      if(shore){ if(rnd()<.4) tree(x+(rnd()-.5)*.6,z+(rnd()-.5)*.6,.6,y); continue; }
      if(u===0){ if(f===0) for(let q=0;q<2;q++) if(rnd()<.5) tree(x+(rnd()-.5)*.8,z+(rnd()-.5)*.8,.5,y); continue; }
      if(u===1){ for(let q=0;q<(rnd()<.6?2:1);q++){ const w=.14,t=.07+rnd()*.06,hx=x+(rnd()-.5)*.6,hz=z+(rnd()-.5)*.6;
          box(hx,y,hz,w,t,w,M([0xf1eee6,0xd8b9a0,0xc98f72][rnd()*3|0])); box(hx,y+t,hz,w*.85,.035,w*.85,M(0xb4634a)); }
        if(rnd()<.6) tree(x+(rnd()-.5)*.7,z+(rnd()-.5)*.7,.45,y); continue; }
      const dens=u===3?.92:.72;
      for(const [a,b] of [[-.23,-.23],[.23,-.23],[-.23,.23],[.23,.23]]){
        if(rnd()>dens){ if(rnd()<.5) tree(x+a,z+b,.6,y); continue; }
        small(x+a,z+b,.34,(u===3?.18+rnd()*.5:.12+rnd()*.26)*HS*(1-clamp(d/(R+8),0,.4)),tones[rnd()*tones.length|0],d);
      }
    }
    const cells=()=>{ const out=[]; for(let mz=lo;mz<=hi;mz++) for(let mx=lo;mx<=hi;mx++) if(inRing(mx,mz)) out.push([mx,mz]); return out; };
    const G={s:1, cells, idx:at, y:yOf};
    strip(G,roadM,(a,b)=>Math.max(code(O.r,a),code(O.r,b))===2?.14:.08,.012,k=>Fo[k]!==2&&!(B&&H[k]>=B.h*2)&&(code(O.r,k)===2||(code(O.r,k)===1&&U[k]>=1&&U[k]<3)),4);
    strip(G,riverM,.24,.004,k=>code(O.w,k)===1&&(!B||H[k]<B.h*1.8),5);
  }

  /* ================= 細資料：250 公尺一格（±10 公里，含核心） ================= */
  if(REAL){
    const FN=F.n, fh=FN/2, s=.25, K=4, FO=F.osm, lm=Math.min(lim,10);
    const fat=(a,b)=>{ const i=fh-1-a, j=fh-1-b; return i<0||j<0||i>=FN||j>=FN ? -1 : j*FN+i; };
    const hRaw=F.h.slice();      // 只有「和地圖邊緣相連的低地」才算海；內陸高度 ≤0 的格子多半是 DEM 的空洞或河床，當成陸地（補成附近的高度）
    { const sea=new Uint8Array(FN*FN), st=[]; for(let k=0;k<FN*FN;k++){ const i=k%FN, j=(k/FN)|0; if((i===0||j===0||i===FN-1||j===FN-1)&&hRaw[k]<=.5){ sea[k]=1; st.push(k); } }
      while(st.length){ const k=st.pop(), i=k%FN, j=(k/FN)|0; for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=i+di,b=j+dj; if(a<0||b<0||a>=FN||b>=FN) continue; const q=b*FN+a; if(!sea[q]&&hRaw[q]<=.5){ sea[q]=1; st.push(q); } } }
      for(let it=0;it<3;it++) for(let k=0;k<FN*FN;k++){ if(hRaw[k]>.5||sea[k]) continue; const i=k%FN, j=(k/FN)|0; let sum=0,w=0; for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=i+di,b=j+dj; if(a<0||b<0||a>=FN||b>=FN) continue; const v=hRaw[b*FN+a]; if(v>.5){ sum+=v; w++; } } hRaw[k]=w?sum/w:2; }
      for(let k=0;k<FN*FN;k++) if(hRaw[k]<=.5&&!sea[k]) hRaw[k]=2; }
    const FH=smooth(hRaw,FN,1), a0=-lm*K, a1=lm*K-1;
    const dm=new Float32Array(FN*FN);                       // 街道密度：3×3 平均，讓市區範圍連成一片
    for(let k=0;k<FN*FN;k++){ const i=k%FN, j=(k/FN)|0; let sum=0,w=0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const a=i+di,b=j+dj; if(a<0||b<0||a>=FN||b>=FN) continue; const q=di||dj?1:2; sum+=(+F.d[b*FN+a]||0)*q; w+=q; }
      dm[k]=sum/w; }
    const isWatF=k=>FH[k]<=.5||code(FO.w,k)===2;      // 海與湖整格填水；河流改畫成細線（OSM 的 river 在臺灣含很多小溪與圳，整格填水會變成水網迷宮）
    const yF=(a,b)=>{ const k=fat(a,b); if(k<0||isWatF(k)) return null; const x=(a+.5)*s, z=(b+.5)*s; return ground(FH[k])*flat(x,z); };
    const fb=(x,y,z,w,h,c)=>{ box(x,y,z,w,h,w,M(c)); if(h>.2){ box(x,y+.05,z,w+.008,h-.08,w*.7,winMat); box(x,y+.05,z,w*.7,h-.08,w+.008,winMat); } if(h>.3) box(x,y+h,z,w*.55,.04,w*.55,white); };
    const cellsF=[];
    for(let b=a0;b<=a1;b++) for(let a=a0;a<=a1;a++) cellsF.push([a,b]);
    for(const [a,b] of cellsF){
      const k=fat(a,b); if(k<0) continue; const x=(a+.5)*s, z=(b+.5)*s;
      if(Math.abs(x)>=10&&Math.abs(z)>=10) continue;
      if(isWatF(k)){ box(x,-.1,z,s,.05,s,water); continue; }
      const kp=inKeep(x,z), y=ground(FH[k])*flat(x,z), rr=rel(FH[k]);
      const m=dm[k], park=F.g&&F.g[k]==='1', f=code(FO.f,k);
      let u=m>=7?3:m>=3.5?2:m>=1?1:0;
      if(B&&FH[k]<B.h*.8&&Math.hypot(x,z)<B.r){ u=Math.max(u,FH[k]<B.h*.5&&Math.hypot(x,z)<7?3:2); }      // 盆地底部：街道資料不足的地方也當市區（OSM 在臺灣漏很多）
      let forest=f===2&&u<2&&(!B||FH[k]>=B.h*.8);      // 低地的 OSM 森林外框常常蓋過市區，不採用
      if(park){ u=0; forest=false; }
      if(rr>=B2*2.6&&u<3){ forest=true; u=0; }
      const shore=y<.15&&[[1,0],[-1,0],[0,1],[0,-1]].some(([da,db])=>{ const q=fat(a+da,b+db); return q>=0&&isWatF(q); });
      const topMat=shore?sand:rr>=300?rockM:forest?forestTop(rr):u>=2?pave:(f===1?crop[(a*7+b*3&3)%3]:grass);
      flatTop(x,z,s*.995,y,topMat);
      if(kp) continue;
      if(rr>=300||forest){ for(let q=0;q<2;q++) tree(x+(rnd()-.5)*.2,z+(rnd()-.5)*.2,.5+rnd()*.2,y); continue; }
      if(shore){ if(rnd()<.4) tree(x+(rnd()-.5)*.18,z+(rnd()-.5)*.18,.45,y); continue; }
      if(park){ if(rnd()<.7) tree(x+(rnd()-.5)*.2,z+(rnd()-.5)*.2,.55,y); continue; }
      const dOut=Math.max(0,Math.abs(x)-6,Math.abs(z)-6), fade=1-clamp(dOut/8,0,.4), sky=D.tall?1+.9*Math.exp(-Math.hypot(x-D.tall[0],z-D.tall[1])/1.5):1;   // 信義區高樓多、離核心越遠樓越矮
      const jx=(rnd()-.5)*.05, jz=(rnd()-.5)*.05;
      if(u===0){ if(f===0&&rnd()<.35) tree(x+(rnd()-.5)*.18,z+(rnd()-.5)*.18,.5,y); continue; }
      if(u===1){ const w=.1, t=.05+rnd()*.05; box(x+jx,y,z+jz,w,t,w,M([0xf1eee6,0xd8b9a0,0xc98f72][rnd()*3|0])); box(x+jx,y+t,z+jz,w*.85,.03,w*.85,M(0xb4634a));
        if(rnd()<.45) tree(x+(rnd()-.5)*.2,z+(rnd()-.5)*.2,.45,y); continue; }
      if(u===2){ fb(x+jx,y,z+jz,.19,(.1+rnd()*.24)*HS*fade,tones[rnd()*tones.length|0]); if(rnd()<.2) tree(x+.08,z-.08,.45,y); continue; }
      fb(x+jx,y,z+jz,.2,(.16+Math.pow(rnd(),1.6)*.55)*HS*fade*sky,tones[rnd()*tones.length|0]);
    }
    const inZone=(a,b)=>a>=a0&&a<=a1&&b>=a0&&b<=a1;
    const GF={s, cells:()=>cellsF.filter(([a,b])=>inZone(a,b)&&!(Math.abs((a+.5)*s)>=10&&Math.abs((b+.5)*s)>=10)), idx:fat, y:yF};
    strip(GF,riverM,.15,.004,k=>code(FO.w,k)===1&&rel(FH[k])<B2*1.8,10);
    strip(GF,roadM,(a,b)=>Math.max(code(FO.r,a),code(FO.r,b))===2?.085:.045,.012,(k,a,b)=>{ const x=(a+.5)*s,z=(b+.5)*s; return (code(FO.r,k)===2||(code(FO.r,k)===1&&dm[k]>=1))&&!inKeep(x,z)&&code(FO.f,k)!==2&&rel(FH[k])<B2*2; },6);
  }

  for(const [text,lat,lon,y] of D.labels||[]){ const x=(lon-D.at.lon)*111*Math.cos(D.at.lat*Math.PI/180), z=-(lat-D.at.lat)*111;
    if(Math.abs(x)<=lim&&Math.abs(z)<=lim&&!(Math.abs(x)<6&&Math.abs(z)<6)) E.label(text,x,y??.9,z); }
}
