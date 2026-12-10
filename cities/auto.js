/* 清單式城市：只要列出「有哪些地標」，座標由程式自動安排。
   spec = { name, lat, lon, tz, water:水域佔幾列(0–5), density:'high'|'low',
            items:[{type, label, color?}] }                                  */
import kit from './kit.js';
import {validTerrain, buildTerrain} from './terrain.js';

export function makeParts(E){
    const {THREE,M,put,box,cyl,ball,roof,X,claim,used,label,rnd,tree,building,mountain,sea,movers,flood,road,crossRoad,cars,boats,ferris,flyover,fill,winMat,white,stone,green,green2,road_,steel,gold}=E;
    const K=kit(E), {c,glow,plot,trees,temple,pagoda,lighthouse,columns}=K;
    const col=(v,fallback)=>{ if(!/^#[0-9a-f]{6}$/i.test(v||'')) return fallback; const m=M(parseInt(v.slice(1),16)); flood(m,v,.25); return m; };
    const cone=(x,y,z,r,h,mat,n=8)=>cyl(x,y,z,0,r,h,mat,n);
    const dome=(x,y,z,r,mat)=>put(new THREE.SphereGeometry(r,18,9,0,Math.PI*2,0,Math.PI/2),mat,x,y,z);
    const slab=(x,y,z,w,h,d,mat)=>{ box(x,y,z,w,h,d,mat); for(let k=y+.14;k<y+h-.08;k+=.17){ box(x,k,z,w+.012,.07,d*.78,winMat); box(x,k,z,w*.78,.07,d+.012,winMat); } };

    /* ---- 零件庫：size 佔地、tall 高的放後面、water 放水面 ---- */
    const PARTS={
      /* 階梯收分＋尖頂的摩天樓 */
      spire:{size:[2,2],tall:3,y:5,draw(x,z,m=stone){ let y=.04; for(const [w,h] of [[1.3,.7],[1.0,1.0],[.72,1.2],[.46,.5]]){ slab(x,y,z,w,h,w,m); y+=h; } cyl(x,y,z,.1,.18,.25,steel,8); cyl(x,y+.25,z,.012,.04,.8,steel,6); }},
      /* 收邊的玻璃高塔 */
      glass:{size:[2,2],tall:3,y:5,draw(x,z,m=c.glass){ cyl(x,.04,z,.78,.85,.4,stone,4,Math.PI/4); cyl(x,.44,z,.55,.74,3.3,m,4,Math.PI/4); for(let y=.6;y<3.6;y+=.2) cyl(x,y,z,.74-(y-.44)*.058+.006,.74-(y-.44)*.058+.006,.025,white,4,Math.PI/4); cyl(x,3.74,z,.015,.04,.9,steel,6); }},
      /* 弧形冠頂高樓 */
      crown:{size:[1,1],tall:3,y:4,draw(x,z,m=steel){ slab(x,.04,z,.62,2.4,.62,c.cream); let y=2.44; for(let k=0;k<4;k++){ const r=.34-k*.07; dome(x,y,z,r,m); y+=r*.62; } cyl(x,y,z,.008,.04,.6,m,6); }},
      /* 舉手雕像（底座在小島上） */
      statue:{size:[2,2],water:true,y:3,draw(x,z,m){ const g=m||col('#6fb3a0',green); cyl(x,-.06,z,.95,1.05,.18,stone,10); cyl(x,.12,z,.7,.75,.2,green2,10);
        box(x,.32,z,.72,.25,.72,c.rock); box(x,.57,z,.46,.75,.46,c.cream); box(x,1.32,z,.56,.08,.56,c.rock);
        cyl(x,1.4,z,.12,.25,.8,g,10); ball(x,2.32,z,.13,g); for(let k=0;k<7;k++){ const a=-1.2+k*.4; put(new THREE.ConeGeometry(.025,.2,5),g,x+Math.sin(a)*.19,2.34+Math.cos(a)*.19,z,0,0,-a); }
        put(new THREE.CylinderGeometry(.045,.06,.65,8),g,x+.23,2.35,z,0,0,-.3); ball(x+.33,2.76,z,.085,glow(0xffd060,2.4)); box(x-.19,1.85,z+.1,.12,.28,.07,g); }},
      /* 跨水的吊橋 */
      bridge:{span:true,y:2,draw(x,z,m=c.brick,len=4){ box(x,.22,z,.55,.07,len,road_);
        for(const o of [-len*.24,len*.24]){ for(const s of [-.3,.3]) box(x+s,-.1,z+o,.14,1.55,.22,m); box(x,1.3,z+o,.74,.18,.22,m); box(x,.95,z+o,.74,.1,.16,m); }
        for(const s of [-.28,.28]) for(let k=0;k<24;k++){ const f=t=>{ const u=Math.abs(t)/.24; return u<=1 ? .45+.95*u*u : 1.4-1.15*(Math.abs(t)-.24)/.26; };
          const t0=k/24-.5,t1=(k+1)/24-.5,y0=f(t0),y1=f(t1),dz=(t1-t0)*len;
          put(new THREE.BoxGeometry(.022,.022,Math.hypot(dz,y1-y0)).rotateX(-Math.atan2(y1-y0,dz)),c.slate,x+s,(y0+y1)/2,z+(t0+t1)/2*len);
          if(k%2===0) box(x+s,.27,z+t0*len,.008,Math.max(0,y0-.27),.008,c.slate); } }},
      park:{size:[4,3],y:1,draw(x,z,m,w=3.9,d=2.9){ box(x,.04,z,w,.02,d,green2); cyl(x-w*.18,.06,z+d*.05,.6,.6,.015,E.water,24); box(x+w*.16,.062,z,.12,.005,d*.9,c.sand);
        for(let k=0;k<70;k++){ const a=x+(rnd()-.5)*(w-.2), b=z+(rnd()-.5)*(d-.2); if(Math.hypot(a-(x-w*.18),b-(z+d*.05))>.75) tree(a,b,.8+rnd()*.3,.05); } }},
      /* 發光看板街區（不含品牌） */
      screens:{size:[2,2],tall:2,y:2,draw(x,z){ const cs=[0xff4f8b,0x35c8ff,0xffc233,0x7dff8a,0xb86bff].map(v=>{ const m=glow(v,1.5); m.color.set(v); return m; });
        [[-.45,-.45,1.9],[.45,-.4,1.4],[-.4,.45,1.2],[.45,.45,.9]].forEach(([a,b,h],i)=>{ slab(x+a,.04,z+b,.62,h,.62,c.slate);
          for(let k=0;k<3;k++){ const y=.25+k*h*.28; box(x+a,y,z+b+.318,.46,h*.2,.012,cs[(i+k)%5]); box(x+a+.318,y,z+b,.012,h*.2,.46,cs[(i+k+2)%5]); } }); }},
      wheel:{size:[2,2],tall:1,y:2.8,draw(x,z){ ferris(x,z,1.5,.85); }},
      dome:{size:[3,2],y:2.2,draw(x,z,m=gold){ box(x,.04,z,2.5,.6,1.3,c.cream); for(let k=0;k<9;k++) cyl(x-1.05+k*.26,.04,z+.7,.04,.04,.56,white,8); box(x,.6,z+.68,2.4,.1,.14,white);
        cyl(x,.64,z,.5,.5,.5,c.cream,20); dome(x,1.14,z,.5,m); cyl(x,1.6,z,.08,.08,.2,c.cream,8); cone(x,1.8,z,.1,.25,m); }},
      museum:{size:[3,2],y:1.4,draw(x,z,m=c.cream){ for(let k=0;k<3;k++) box(x,.04+k*.05,z+.15,2.7-k*.12,.05,1.5-k*.12,stone); box(x,.19,z-.2,2.4,.7,.8,m);
        for(let k=0;k<8;k++) cyl(x-1.0+k*.286,.19,z+.38,.06,.06,.65,white,10); box(x,.84,z+.1,2.45,.12,.95,m); K.gable(x,.96,z+.1,2.45,.35,.95,m); }},
      clocktower:{size:[1,1],tall:2,y:3.2,draw(x,z,m=c.sand){ slab(x,.04,z,.46,1.9,.46,m); box(x,1.94,z,.58,.5,.58,m); for(const [a,b,ry] of [[0,.295,0],[.295,0,Math.PI/2]]) put(new THREE.CylinderGeometry(.19,.19,.02,20).rotateX(Math.PI/2),glow(0xfff2c8,1.4),x+a,2.19,z+b,ry); cone(x,2.44,z,.42,.65,c.slate,4); cyl(x,3.05,z,.008,.008,.25,gold,5); }},
      /* 鏤空鐵塔 */
      lattice:{size:[2,2],tall:3,y:4.6,draw(x,z,m){ const iron=m||col('#8a6a4a',c.wood); const w=y=>.08+.82*Math.pow(1-y/3.8,2.2);
        const beam=(a,b)=>{ const d=new THREE.Vector3().subVectors(b,a), g=new THREE.BoxGeometry(.035,d.length(),.035); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())); put(g,iron,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2); };
        const P=(i,y)=>{ const s=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4]; return new THREE.Vector3(x+s[0]*w(y),y,z+s[1]*w(y)); };
        for(let k=0;k<12;k++){ const y0=k*.3+.04,y1=y0+.3; for(let i=0;i<4;i++){ beam(P(i,y0),P(i,y1)); beam(P(i,y1),P(i+1,y1)); if(k>1) beam(P(i,y0),P(i+1,y1)); } }
        for(const y of [.64,1.54]) box(x,y,z,w(y)*2.2,.07,w(y)*2.2,iron); cyl(x,3.64,z,.1,.12,.25,iron,8); cyl(x,3.89,z,.01,.01,.6,iron,5); }},
      arch:{size:[2,1],y:1.8,draw(x,z,m=c.sand){ for(const s of [-.55,.55]) box(x+s,.04,z,.5,1.0,.6,m); box(x,1.04,z,1.6,.42,.62,m); box(x,1.46,z,1.7,.09,.68,c.cream); put(new THREE.TorusGeometry(.31,.07,6,16,Math.PI),m,x,.73,z+.25); }},
      church:{size:[2,2],tall:1,y:2.6,draw(x,z,m=c.cream){ box(x,.04,z,.8,.8,1.5,m); K.gable(x,.84,z,.86,.45,1.55,c.slate); for(const s of [-.55,.55]){ slab(x+s,.04,z+.6,.34,1.4,.34,m); cone(x+s,1.44,z+.6,.28,.8,c.slate,4); } put(new THREE.CircleGeometry(.18,16),winMat,x,.65,z+.756); }},
      stadium:{size:[3,3],y:1.1,draw(x,z,m=white){ cyl(x,.04,z,1.35,1.15,.55,m,32); cyl(x,.59,z,1.12,1.12,.02,c.slate,32); cyl(x,.62,z,.75,.75,.02,c.field,32); put(new THREE.TorusGeometry(1.3,.07,6,40).rotateX(Math.PI/2),c.temple,x,.6,z); }},
      castle:{size:[3,3],tall:1,y:2.4,draw(x,z,m=c.cream){ box(x,.04,z,2.3,.35,2.3,c.rock); box(x,.39,z,1.2,.9,1.0,m); roof(x,1.29,z,1.4,.45,1.2,c.slate); for(const a of [-.95,.95]) for(const b of [-.95,.95]){ cyl(x+a,.39,z+b,.24,.24,.95,m,10); cone(x+a,1.34,z+b,.32,.55,c.slate,10); } }},
      temple:{size:[3,2],y:1.8,draw(x,z){ temple(x,.04,z,1.4); }},
      pagoda:{size:[1,1],tall:2,y:2.6,draw(x,z){ pagoda(x,.04,z,6,.34); }},
      pyramid:{size:[3,3],y:2,draw(x,z,m=c.sand){ cone(x,.04,z,1.8,1.9,m,4); }},
      mountain:{size:[3,3],tall:4,y:3,draw(x,z,m=green){ mountain(x,z,1.5,2.6,m); K.pines(x,z+1.2,2.6,.4,10); }},
      /* 電視塔／觀景塔 */
      needle:{size:[2,2],tall:3,y:5,draw(x,z,m=c.cream){ for(let k=0;k<3;k++){ const a=k*2.094; put(new THREE.CylinderGeometry(.05,.1,1.3,6),m,x+Math.sin(a)*.24,.65,z+Math.cos(a)*.24,0,-Math.cos(a)*.18,Math.sin(a)*.18); }
        cyl(x,.04,z,.09,.2,3.0,m,10); cyl(x,2.55,z,.46,.24,.2,c.slate,20); cyl(x,2.75,z,.3,.46,.14,winMat,20); cyl(x,3.04,z,.2,.2,.1,m,14); cyl(x,3.14,z,.012,.06,1.2,steel,6); ball(x,4.34,z,.05,glow(0xff4030,2.5)); }},
      /* 風帆形屋頂的歌劇院 */
      opera:{size:[3,3],y:2.1,draw(x,z){ const w=M(0xf6f3ea,{side:THREE.DoubleSide,flatShading:false,roughness:.35}); flood(w,0xfff0d0,.35);
        box(x,.04,z,2.7,.22,2.5,c.sand);
        const shell=(a,b,s)=>put(new THREE.SphereGeometry(1,14,10,0,Math.PI,0,Math.PI/2).scale(.42*s,1.5*s,.75*s),w,x+a,.26,z+b,0,-.28);
        for(const [a,off] of [[-.6,0],[.55,.12]]){ shell(a,-.55+off,1); shell(a,.0+off,.78); shell(a,.5+off,.56); } }},
      /* 橢圓形古競技場 */
      colosseum:{size:[3,3],y:1.5,draw(x,z){ const m=M(0xcdb68f), hole=M(0x5a4a38); flood(m,0xffc060,.4); cyl(x,.04,z,1.1,1.1,.04,c.sand,40);
        for(let k=0;k<30;k++){ const a=k/30*6.283, px=x+Math.cos(a)*1.25, pz=z+Math.sin(a)*1.05, ry=-Math.atan2(Math.cos(a)*1.05,-Math.sin(a)*1.25);
          const tiers=(a>3.4&&a<5.6)?3:2;   // 後側較高、前側崩落
          for(let t=0;t<tiers;t++){ box(px,.04+t*.27,pz,.28,.27,.16,m,ry); box(px,.1+t*.27,pz,.12,.15,.175,hole,ry); } }
        put(new THREE.TorusGeometry(.7,.1,5,36).rotateX(Math.PI/2).scale(1.1,1,.9),c.rock,x,.12,z); }},
      fountain:{size:[2,2],y:1.5,draw(x,z){ cyl(x,.04,z,.88,.92,.12,stone,28); cyl(x,.16,z,.76,.76,.02,E.water,28); cyl(x,.16,z,.1,.16,.45,c.cream,10); cyl(x,.6,z,.36,.2,.08,stone,16); cyl(x,.68,z,.05,.07,.25,c.cream,8); ball(x,1.0,z,.09,c.cream);
        const N=90, pos=new Float32Array(N*3), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xe6f7ff,size:2.5,sizeAttenuation:false})); pts.frustumCulled=false; E.scene.add(pts);
        movers.push(t=>{ for(let k=0;k<N;k++){ const u=(t*.8+k*.137)%1, a=k*.7; pos.set([x+Math.cos(a)*u*.65,.95+u*.9-u*u*1.7,z+Math.sin(a)*u*.65],k*3); } g.attributes.position.needsUpdate=true; }); }},
      /* 石柱遺跡 */
      ruins:{size:[3,2],y:1.5,draw(x,z){ const m=M(0xe3d6b8); flood(m,0xffd090,.35); box(x,.04,z,2.7,.1,1.6,c.rock);
        const col_=(a,b,h)=>{ cyl(x+a,.14,z+b,.07,.085,h,m,8); box(x+a,.14+h,z+b,.2,.05,.2,m); };
        for(let k=0;k<6;k++) col_(-1.1+k*.44,-.55,.95); box(x-.22,1.14,z-.55,1.95,.12,.22,m); for(let k=0;k<5;k++) col_(-1.1+k*.52,.5,.25+((k*37)%7)*.1);
        for(let k=0;k<7;k++) box(x-1+k*.33,.14,z+((k%3)-1)*.18,.18,.09,.14,m,k); }},
      /* 大型鋼拱橋 */
      archbridge:{span:true,y:2,draw(x,z,m,len=4){ const steelDark=M(0x6d7782,{metalness:.5}); flood(steelDark,0xbfd8ff,.25); box(x,.34,z,.6,.07,len,road_);
        const H=t=>.34+1.25*(1-Math.pow(t/.4,2));
        for(const s of [-.3,.3]){ for(let k=0;k<20;k++){ const t0=-.4+k*.04, t1=t0+.04, y0=H(t0), y1=H(t1), dz=(t1-t0)*len;
              put(new THREE.BoxGeometry(.07,.08,Math.hypot(dz,y1-y0)+.02).rotateX(-Math.atan2(y1-y0,dz)),steelDark,x+s,(y0+y1)/2,z+(t0+t1)/2*len);
              box(x+s,.4,z+t0*len,.02,Math.max(0,y0-.4),.02,steelDark); }
          for(const e of [-.42,.42]) box(x+s,-.1,z+e*len,.18,.85,.28,c.sand); } }},
      /* 頂部相連的雙塔 */
      twin:{size:[2,2],tall:3,y:3.9,draw(x,z){ box(x,.04,z,1.7,.2,1.1,stone); for(const s of [-.48,.48]) slab(x+s,.24,z,.55,2.9,.55,c.glass);
        box(x,3.14,z,1.55,.2,.72,steel); cyl(x,3.34,z,.28,.28,.06,c.slate,20); box(x,1.9,z,.45,.07,.2,steel); }},
      obelisk:{size:[1,1],tall:2,y:3.2,draw(x,z){ const m=M(0xe8e2d2); flood(m,0xffecc0,.45); box(x,.04,z,.6,.18,.6,stone); cyl(x,.22,z,.12,.2,2.4,m,4,Math.PI/4); cyl(x,2.62,z,0,.17,.24,gold,4,Math.PI/4); }},
      /* 巨蛋球場 */
      balldome:{size:[3,3],y:1.4,draw(x,z){ const m=M(0xe9eef2,{roughness:.4}); flood(m,0xbfd8ff,.3); cyl(x,.04,z,1.32,1.2,.36,c.rock,36); put(new THREE.SphereGeometry(1.32,32,10,0,Math.PI*2,0,Math.PI/2).scale(1,.5,1),m,x,.4,z);
        for(let k=0;k<20;k++){ const a=k/20*6.283; box(x+Math.cos(a)*1.29,.14,z+Math.sin(a)*1.29,.1,.14,.1,winMat); } }},
      lighthouse:{size:[1,1],y:2,draw(x,z){ lighthouse(x,0,z,1.3,c.temple); }}
    };
    PARTS.col=col;
    return PARTS;
}

/* 真實底圖模式：街區、道路、河海由真實資料畫，只把地標放上去。
   沒有座標的地標會避開水面、彼此拉開，圍在市中心附近（位置是示意，不是真實位置）。 */
function realLayout(E, spec, PARTS){
  const {label}=E, col=PARTS.col, F=E.real.fine, N=F.n, half=N/2, S=.25, k0=111;
  const land=(x,z)=>{ const i=half-1-Math.floor(x/S), j=half-1-Math.floor(z/S); return i>=0&&j>=0&&i<N&&j<N&&F.h[j*N+i]>.5; };
  const rOf=it=>{ const [w,d]=PARTS[it.type].size||[2,2]; return Math.max(w,d)/2*.95+.15; };
  const items=(spec.items||[]).filter(i=>PARTS[i.type]&&!PARTS[i.type].span).slice(0,10).sort((a,b)=>rOf(b)-rOf(a));
  const placed=[], cl=Math.cos((spec.lat||0)*Math.PI/180);
  const ok=(x,z,r)=>{ if(Math.abs(x)>5.3||Math.abs(z)>5.3) return false;
    for(const [dx,dz] of [[0,0],[r*.7,0],[-r*.7,0],[0,r*.7],[0,-r*.7]]) if(!land(x+dx,z+dz)) return false;
    return placed.every(p=>Math.hypot(x-p.x,z-p.z)>=(r+p.r)*.92); };
  for(const it of items){
    const r=rOf(it), hasXY=Number.isFinite(+it.lat)&&Number.isFinite(+it.lon)&&it.lat!==undefined;
    const want=hasXY ? [(it.lon-spec.lon)*k0*cl, -(it.lat-spec.lat)*k0] : null;
    let best=null;
    for(let x=-5;x<=5;x+=.5) for(let z=-5;z<=5;z+=.5){ if(!ok(x,z,r)) continue;
      const near=placed.length?Math.min(...placed.map(p=>Math.hypot(x-p.x,z-p.z))):6;
      const score = want ? -Math.hypot(x-want[0],z-want[1]) : Math.min(near,4.5) - Math.hypot(x,z)*.35;
      if(!best||score>best.score) best={x,z,score}; }
    if(!best) continue;
    placed.push({x:best.x,z:best.z,r});
    PARTS[it.type].draw(best.x,best.z,col(it.color)); E.keepout(best.x,best.z,r);
    if(it.label) label(String(it.label).slice(0,24),best.x,PARTS[it.type].y||1.5,best.z);
  }
}

export default function auto(spec){
  const terr = validTerrain(spec);
  return { name:spec.name, lat:spec.lat, lon:spec.lon, tz:spec.tz,
    ...(!terr && spec.ring ? {ring:{id:spec.ring, def:6, needFine:true}} : {}),     // 平面版的城市：背景建好真實資料後自動換成真實底圖
    build(E){
    if(terr) return buildTerrain(E, spec, makeParts);   // 有實測高度就走 24×24 地形版；沒有則用平面版
    if(E.real){ realLayout(E, spec, makeParts(E)); return; }
    const {X,claim,used,label,rnd,building,sea,road,crossRoad,cars,boats,flyover,fill,green,stone}=E;
    const {plot}=kit(E), PARTS=makeParts(E), col=PARTS.col;

    /* ---- 自動配置 ---- */
    const W=Math.max(0,Math.min(5,spec.water|0)), land=12-W;
    const items=(spec.items||[]).filter(i=>PARTS[i.type]).slice(0,10);
    if(W) sea(0,land,12,W);
    const tag=(it,x,z,y)=>{ if(it.label) label(String(it.label).slice(0,24),x,y,z); };

    /* 水上：橋靠兩側、雕像在中間 */
    const bridgeCols=[8,2], isleCols=[3,9];
    const dry=[];
    for(const it of items){ const p=PARTS[it.type];
      if(p.span && W>1 && bridgeCols.length){ const i=bridgeCols.shift(), x=X(i), z=X(land+(W-1)/2); p.draw(x,z,col(it.color),W); tag(it,x,z,p.y); }
      else if(p.water && W>1 && isleCols.length){ const i=isleCols.shift(), x=X(i+.5), z=X(land+(W-1)/2+.2); p.draw(x,z,col(it.color)); tag(it,x,z,p.y); }
      else if(!p.span) dry.push(it); }

    /* 道路：陸地中段一橫一縱 */
    const roadRow=Math.floor(land/2), roadCol=5;
    road(roadRow); if(W) road(land-1); crossRoad(roadCol,0,land-1);

    /* 陸上：大的先放；高的偏後方，彼此盡量分開 */
    const spots=[];
    const free=(i,j,w,d)=>{ if(i<0||j<0||i+w>12||j+d>land) return false; for(let a=i;a<i+w;a++) for(let b=j;b<j+d;b++) if(used.has(a+','+b)) return false; return true; };
    const size=it=>PARTS[it.type].size||[2,2];
    for(const it of [...dry].sort((a,b)=>size(b)[0]*size(b)[1]-size(a)[0]*size(a)[1])){
      const p=PARTS[it.type], [w,d]=size(it); let best=null;
      for(let i=0;i<=12-w;i++) for(let j=0;j<=land-d;j++){ if(!free(i,j,w,d)) continue;
        const cx=i+w/2, cz=j+d/2, apart=spots.length?Math.min(...spots.map(s=>Math.hypot(cx-s[0],cz-s[1]))):6;
        const depth=(cx+cz)/(12+land), want=p.tall>=2?.34:p.tall?.45:.62;
        const score=Math.min(apart,5) - Math.abs(depth-want)*7 - Math.abs(cx-cz-(spots.length%2?3:-3))*.08;
        if(!best||score>best.score) best={i,j,score,cx,cz}; }
      if(!best) continue;
      spots.push([best.cx,best.cz]);
      const {x,z}=plot(best.i,best.j,w,d,it.type==='park'?green:stone); p.draw(x,z,col(it.color)); tag(it,x,z,p.y);
    }

    /* 其餘：密集城市先插一些高樓，再填房子 */
    if(spec.density==='high'){
      const tones=[0x9fbccc,0xd5d9dc,0xc9a58a,0x8fa6b8,0xe6ddcb];
      for(let i=0;i<12;i++) for(let j=0;j<land;j++) if(!used.has(i+','+j) && rnd()<.45){
        claim(i,j); building(X(i)+(rnd()-.5)*.2,X(j)+(rnd()-.5)*.2,.5+rnd()*.15,(.6+rnd()*1.1)*(i+j<11?1.25:.7),tones[rnd()*tones.length|0]); }
    }
    cars(roadRow,8); if(W){ cars(land-1,6); boats(11,2); }
    flyover(); fill(()=>spec.density==='high');
  }};
}
