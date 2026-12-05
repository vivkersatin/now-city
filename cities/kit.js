/* 各縣市共用的建築元件 */
export default function kit(E){
  const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,used,label,rnd,tree,windows,part,movers,flood,winMat,lampMat,white,stone,red,orange,green,green2,brown,road_,water,steel,gold}=E;
  const c={ brick:M(0xb05a40), tile:M(0xd9822f), slate:M(0x4b5157), wood:M(0x6e5240), cream:M(0xf1ead8), sand:M(0xe3cf9a), rock:M(0x8f918c), marble:M(0xb3b6ad),
    basalt:M(0x4c5258), pine:M(0x3f6b4c), field:M(0xa7bf52), field2:M(0xd7c458), glass:M(0x7fa8bd,{metalness:.5,roughness:.2}), temple:M(0xb4352a), black:M(0x2c2f33), yellow:M(0xf0b53c), pink:M(0xe8788f), blossom:M(0xfdfdf8) };
  flood(c.brick,0xd8603c,.4); flood(c.tile,0xff9a30,.55); flood(c.cream,0xffedc8,.3); flood(c.temple,0xe0452c,.45); flood(c.marble,0xbfd8ff,.12);
  const glow=(color,k=1.6)=>{ const m=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0}); flood(m,color,k); return m; };
  const lantern=glow(0xff5a36);

  /* 劃出地塊；重疊時在主控台提醒 */
  function plot(i,j,w,d,mat=green2,h=.04){
    for(let a=i;a<i+w;a++) for(let b=j;b<j+d;b++) if(used.has(a+','+b)) console.error('overlap '+a+','+b);
    claim(i,j,w,d); const x=X(i+(w-1)/2), z=X(j+(d-1)/2);
    if(mat) box(x,0,z,w-.05,h,d-.05,mat);
    return {x,z};
  }
  const trees=(x,z,w,d,n,s=.9,y=.04)=>{ for(let k=0;k<n;k++) tree(x+(rnd()-.5)*w,z+(rnd()-.5)*d,s,y); };
  function pines(x,z,w,d,n,s=1,y=.04){ for(let k=0;k<n;k++){ const a=x+(rnd()-.5)*w, b=z+(rnd()-.5)*d, h=(.3+rnd()*.25)*s;
    cyl(a,y,b,.025,.035,.12,brown,5); cyl(a,y+.1,b,0,.14*s,h,c.pine,7); cyl(a,y+.1+h*.45,b,0,.1*s,h*.8,c.pine,7); } }
  function gable(x,y,z,w,h,d,mat){ put(new THREE.CylinderGeometry(1,1,1,3,1).rotateZ(Math.PI/2).rotateX(-Math.PI/2).scale(w,h/1.5,d/1.732),mat,x,y+h/3,z); }
  function house(x,z,wall,top=c.slate,s=1,y=.04){ box(x,y,z,.46*s,.28*s,.34*s,wall); gable(x,y+.28*s,z,.52*s,.2*s,.42*s,top);
    box(x,y,z+.172*s,.08*s,.15*s,.01,winMat); for(const a of [-.14,.14]) box(x+a*s,y+.12*s,z+.172*s,.08*s,.08*s,.01,winMat); }
  /* 閩南燕尾屋 */
  function minnan(x,z,s=1,y=.04){ box(x,y,z,.6*s,.3*s,.42*s,c.brick); gable(x,y+.3*s,z,.66*s,.17*s,.5*s,c.tile);
    box(x,y+.44*s,z,.5*s,.035,.05,c.temple); for(const a of [-1,1]) put(new THREE.ConeGeometry(.03*s,.22*s,5),c.temple,x+a*.31*s,y+.52*s,z,0,0,-a*.75);
    box(x,y,z+.212*s,.1*s,.17*s,.01,c.black); box(x,y+.19*s,z+.214*s,.2*s,.04*s,.01,c.cream); }
  /* 廟宇／樓閣：兩層翹簷 */
  function temple(x,y,z,s=1){ const w=1.15*s,d=.8*s;
    box(x,y,z,w*.78,.4*s,d*.7,c.temple); for(let k=0;k<5;k++) cyl(x-w*.38+k*w*.19,y,z+d*.4,.022*s,.022*s,.4*s,c.cream,6);
    box(x,y+.06*s,z+d*.352,w*.5,.22*s,.01,winMat);
    const eave=(yy,a,b)=>{ roof(x,yy,z,a,.2*s,b,c.tile); for(const p of [-1,1]) for(const q of [-1,1]) put(new THREE.ConeGeometry(.035*s,.2*s,5),c.tile,x+p*a*.48,yy+.09*s,z+q*b*.48,0,q*.6,-p*.6); };
    eave(y+.4*s,w*1.15,d*1.15); box(x,y+.56*s,z,w*.52,.24*s,d*.45,c.temple); eave(y+.8*s,w*.85,d*.8);
    box(x,y+.98*s,z,w*.42,.05,.05,green); for(const p of [-1,1]) ball(x+p*w*.22,y+1.05*s,z,.045*s,gold);
    for(const p of [-.3,0,.3]) ball(x+p*w,y+.3*s,z+d*.5,.045*s,lantern); }
  function pagoda(x,y,z,n=6,r=.34,wall=c.temple,top=c.tile){ for(let k=0;k<n;k++){ cyl(x,y,z,r*.65,r*.65,.2,wall,8); cyl(x,y+.2,z,r*.5,r,.1,top,8); box(x,y+.06,z+r*.62,.07,.09,.02,winMat); y+=.28; r*=.92; }
    cyl(x,y,z,.01,r*.6,.22,top,8); cyl(x,y+.2,z,.012,.012,.2,gold,6); }
  function lighthouse(x,y,z,h=1.5,band=null){ cyl(x,y,z,.13,.22,h,white,16);
    if(band) for(let k=1;k<4;k++){ const t=k/4; cyl(x,y+h*t,z,.215-.09*(t+.1),.22-.09*t,h*.11,band,16); }
    cyl(x,y+h,z,.2,.2,.06,c.slate,16); cyl(x,y+h+.06,z,.11,.11,.18,glow(0xfff0a0,2.6),12); cyl(x,y+h+.24,z,0,.16,.16,c.temple,12);
    const beam=new THREE.Mesh(new THREE.ConeGeometry(.3,2.2,12,1,true).rotateZ(Math.PI/2).translate(1.1,0,0),new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}));
    beam.position.set(x,y+h+.15,z); scene.add(beam); movers.push(t=>{ beam.rotation.y=t*.9; beam.visible=document.body.classList.contains('night'); }); }
  function turbine(x,z,h=2,phase=0){ cyl(x,0,z,.035,.08,h,white,8); box(x,h-.02,z,.22,.12,.12,white);
    const g=new THREE.Group(), spin=new THREE.Group(); g.position.set(x+.15,h+.04,z); g.rotation.y=Math.PI/2; g.add(spin);
    for(let b=0;b<3;b++){ const arm=new THREE.Group(); arm.rotation.z=b*Math.PI*2/3; part(arm,.065,.78,.02,white,0,.39,0); spin.add(arm); }
    scene.add(g); movers.push(t=>{ spin.rotation.z=t*1.4+phase; }); }
  function rocks(x,z,r,h,mat=c.rock,y=0){ const g=new THREE.IcosahedronGeometry(r,1), p=g.attributes.position;
    for(let k=0;k<p.count;k++){ const f=1+.22*Math.sin(p.getX(k)*17+p.getY(k)*11+p.getZ(k)*13); p.setXYZ(k,p.getX(k)*f,p.getY(k)*f*h/r,p.getZ(k)*f); }
    put(g,mat,x,y+h*.35,z); }
  function columns(x,z,w,d,hmax,mat=c.basalt,y=0){ for(let a=-w/2;a<w/2;a+=.17) for(let b=-d/2;b<d/2;b+=.17){ const h=hmax*(.55+.45*rnd())*(1-.4*Math.abs(a)/w); cyl(x+a,y,z+b,.095,.095,h,mat,6); } }
  /* 沿 x 或 z 方向的桁架拱橋 */
  function bridge(x,z,len,axis='z',mat=c.temple,spans=3,y=.1){ const ry=axis==='x'?0:Math.PI/2, step=len/spans;
    box(x,y,z,len,.07,.42,road_,ry);
    for(let k=0;k<spans;k++){ const o=-len/2+step*(k+.5);
      for(const s of [-.21,.21]){ const g=new THREE.TorusGeometry(step/2,.025,5,18,Math.PI).scale(1,Math.min(1,.45/(step/2)),1).translate(o,0,s); g.rotateY(ry); put(g,mat,x,y+.07,z); }
    } for(let k=0;k<=spans;k++){ const o=-len/2+step*k; box(x+(axis==='x'?o:0),-.1,z+(axis==='x'?0:o),.12,y+.12,.12,stone); } }
  function suspension(x,z,len,axis='x',mat=c.temple){ const ry=axis==='x'?0:Math.PI/2;
    box(x,.16,z,len,.05,.26,c.wood,ry);
    for(const e of [-.5,.5]) for(const s of [-.14,.14]) box(x+(axis==='x'?e*len:s),0,z+(axis==='x'?s:e*len),.07,.72,.07,mat);
    for(const s of [-.14,.14]) for(let k=0;k<12;k++){ const t0=k/12-.5,t1=(k+1)/12-.5, y0=.25+1.7*t0*t0, y1=.25+1.7*t1*t1;
      const g=new THREE.BoxGeometry(Math.hypot((t1-t0)*len,y1-y0),.022,.022).rotateZ(Math.atan2(y1-y0,(t1-t0)*len)).translate((t0+t1)/2*len,(y0+y1)/2,s); g.rotateY(ry); put(g,mat,x,0,z); } }
  function cranes(x,z,n=2){ for(let i=0;i<n;i++){ const a=x+i*1.3; for(const p of [-.25,.25]) for(const q of [-.2,.2]) cyl(a+p,0,z+q,.025,.025,1,c.temple,6);
    box(a,1,z,.6,.12,.48,c.temple); box(a,1.12,z+.45,.09,.07,1.3,c.temple); box(a,1.12,z-.1,.2,.18,.2,white); } }
  function containers(x,z,n=8){ const cols=[0x3c6ea8,0xd9483b,0xf0b53c,0x4fa97a]; for(let k=0;k<n;k++) box(x+(k%4)*.36,Math.floor(k/4)*.17,z+(k%3)*.05,.32,.16,.18,M(cols[(k*3)%4])); }
  function ship(x,z,len=.9,color=0x9c3b34,y=0){ const hull=M(color); box(x,y-.04,z,len,.16,.3,hull); put(new THREE.CylinderGeometry(.15,.15,.16,3).rotateY(Math.PI/2).scale(1.3,1,1),hull,x+len/2+.08,y+.04,z);
    box(x-len*.12,y+.12,z,len*.45,.14,.22,white); box(x-len*.12,y+.16,z,len*.46,.05,.225,winMat); box(x-len*.25,y+.26,z,.08,.16,.08,c.temple); }
  function rice(x,z,w,d,y=.04){ for(let a=0;a<Math.floor(w/.5);a++) for(let b=0;b<Math.floor(d/.5);b++){ const px=x-w/2+.25+a*.5, pz=z-d/2+.25+b*.5;
    box(px,y,pz,.46,.03,.46,(a+b)%3?c.field:c.field2); for(let k=-1;k<2;k++) box(px,y+.03,pz+k*.13,.4,.025,.035,green); } }
  function balloon(x,y,z,color,s=1){ const g=new THREE.Group(), mk=(geo,m,py)=>{ const mesh=new THREE.Mesh(geo,m); mesh.position.y=py; mesh.castShadow=true; g.add(mesh); };
    mk(new THREE.SphereGeometry(.36,14,12),M(color,{emissive:0x221100}),0); mk(new THREE.CylinderGeometry(.34,.34,.12,14),M(0xfff2c8),0);
    mk(new THREE.ConeGeometry(.29,.34,14).rotateX(Math.PI),M(color),-.31); mk(new THREE.BoxGeometry(.14,.1,.14),c.wood,-.62);
    g.scale.setScalar(s); scene.add(g); movers.push(t=>{ g.position.set(x+.25*Math.sin(t*.21+x),y+.28*Math.sin(t*.37+z),z+.2*Math.cos(t*.17+x)); }); }
  /* 沿封閉路線行駛的小火車 */
  function loopTrain(points,color=0xc8372d,cars=4,speed=.035){ const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),true,'catmullrom',.5), len=curve.getLength();
    for(let k=0;k<90;k++){ const p=curve.getPointAt(k/90), q=curve.getTangentAt(k/90); box(p.x,p.y-.07,p.z,.05,.03,.3,c.wood,Math.atan2(-q.z,q.x)); }
    for(let i=0;i<cars;i++){ const g=new THREE.Group(); part(g,.18,.17,.34,M(color),0,.07,0); part(g,.184,.06,.26,winMat,0,.1,0); part(g,.2,.03,.36,c.slate,0,.17,0); scene.add(g);
      movers.push(t=>{ const u=(((t*speed-i*.42/len)%1)+1)%1; curve.getPointAt(u,g.position); g.lookAt(curve.getPointAt((u+.005)%1)); }); } }
  /* 緩緩上升的天燈 */
  function skyLanterns(x,z,n=7){ const m=glow(0xff9440,1.4); m.color.set(0xff8a3c);
    for(let k=0;k<n;k++){ const g=new THREE.Mesh(new THREE.CylinderGeometry(.11,.07,.2,10),m); scene.add(g); const ox=(rnd()-.5)*1.6, oz=(rnd()-.5)*1.2;
      movers.push(t=>{ const u=(t*.07+k/n)%1; g.position.set(x+ox+.2*Math.sin(t*.5+k),.5+u*3.6,z+oz); g.scale.setScalar(u>.9?(1-u)*10:1); }); } }
  /* 夜間煙火 */
  function fireworks(x,y,z){ const N=90, colors=[0xff5a7a,0xffd24a,0x6ad8ff,0x9dff7a];
    for(let f=0;f<3;f++){ const pos=new Float32Array(N*3), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      const m=new THREE.PointsMaterial({color:colors[f],size:3,sizeAttenuation:false,transparent:true}), p=new THREE.Points(g,m); p.frustumCulled=false; scene.add(p);
      const dirs=Array.from({length:N},()=>new THREE.Vector3().randomDirection());
      movers.push(t=>{ p.visible=document.body.classList.contains('night'); const u=(t*.4+f/3)%1, r=1.2*Math.sqrt(u);
        for(let k=0;k<N;k++) pos.set([x+(f-1)*1.5+dirs[k].x*r, y+f*.3+dirs[k].y*r-u*u*.5, z+dirs[k].z*r],k*3);
        g.attributes.position.needsUpdate=true; m.opacity=1-u; }); } }
  return {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks};
}
