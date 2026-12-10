export default { name:'臺中市', lat:24.15, lon:120.66,
  ring:{id:'taichung', def:6, tall:[-0.3,-2.4], basin:{h:110,r:11}, labels:[['豐原',24.2525,120.7222,.9],['大里',24.0995,120.6777,.9],['沙鹿',24.2336,120.5649,.9],['烏日',24.1042,120.6234,.9],['大肚山',24.19,120.575,2.0]]},
  build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,rail,flyover,fill,
  winMat,white,stone,red,green,green2,brown,road_,steel} = E;
const R=!!E.real;      // 真實底圖模式：街區、道路、河海由真實資料畫，只留手繪地標，搬到真實座標（超出範圍的地標不畫）
const P=(lx,lz,rx,rz,r,fn)=>{ if(!R){ fn(); return; } if(Math.abs(rx)>E.lim-1||Math.abs(rz)>E.lim-1) return; E.at(rx-lx,rz-lz,fn); E.keepout(rx,rz,r); };
const sand=M(0xcdb98a), cream=M(0xf4f0e6), glass=M(0xe9b877,{emissive:0xffb455,emissiveIntensity:0}), tile=M(0xc89a52), brick=M(0xa8503c), slate=M(0x4b5157);
flood(cream,0xfff0d8,.28); flood(glass,0xffb455,1.1); flood(tile,0xffa640,.55); flood(brick,0xc8553a,.4);

/* 高美濕地與風車（左側海岸，葉片會轉） */
if(!R){ sea(0,0,1,12);
claim(1,0,1,12);
for(let j=0;j<12;j++) box(X(1),0,X(j),1,.03,1,j%3?green2:sand); }
P(X(1),X(5.35),-11.0,-17.9,0,()=>{ for(let k=0;k<4;k++){ const x=X(1), z=X(1+k*2.9);
  cyl(x,0,z,.04,.09,2.1,white,8); box(x,2.08,z,.24,.13,.13,white);
  const rotor=new THREE.Group(); rotor.position.set(x+.16+E.off()[0],2.15,z+E.off()[1]); rotor.rotation.y=Math.PI/2;
  const spin=new THREE.Group(); rotor.add(spin);
  for(let b=0;b<3;b++){ const arm=new THREE.Group(); arm.rotation.z=b*Math.PI*2/3; part(arm,.07,.85,.02,white,0,.42,0); spin.add(arm); }
  scene.add(rotor); movers.push(t=>{ spin.rotation.z=t*1.4+k; }); }
label('高美濕地風車',X(1),3.1,X(9.7)); });

/* 臺中國家歌劇院（曲牆開口） */
P(X(7),X(6.5),-2.0,-1.4,1.6,()=>{ { claim(6,6,3,2); const x=X(7), z=X(6.5);
  box(x,0,z,2.8,.08,1.9,green2); box(x,.08,z,2.5,1.15,1.4,cream);
  const opening=(cx,w,type)=>{ const s=new THREE.Shape(), n=18, half=t=> type ? w/2*Math.max(.08,Math.pow(Math.sin(Math.PI*(.08+.84*t)),.6)) : w/2*(.4+.6*(2*t-1)**2);
    for(let i=0;i<=n;i++){ const t=i/n, p=[-half(t)+.08*w*Math.sin(6.28*t), t*.98]; i?s.lineTo(...p):s.moveTo(...p); }
    for(let i=n;i>=0;i--){ const t=i/n; s.lineTo(half(t)+.08*w*Math.sin(6.28*t), t*.98); }
    put(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false}),glass,cx,.16,z+.7); };
  [[-.9,.42,0],[-.3,.55,1],[.3,.46,0],[.9,.5,1]].forEach(([d,w,k])=>opening(x+d,w,k));
  for(let k=0;k<5;k++) box(x+1.252,.25,z-.52+k*.26,.02,.85,.14,glass);
  for(const [a,b] of [[-.7,0],[.05,.15],[.75,-.1]]){ cyl(x+a,1.23,z+b,.24,.24,.09,cream,20); cyl(x+a,1.32,z+b,.18,.18,.02,green,20); }
  label('國家歌劇院',x,1.75,z); } });

/* 路思義教堂（雙曲面屋頂） */
P(X(3.5),X(2.5),-5.9,-3.3,1.1,()=>{ { claim(3,2,2,2); const x=X(3.5), z=X(2.5);
  box(x,0,z,1.95,.04,1.95,green);
  for(const side of [-1,1]){
    const g=new THREE.PlaneGeometry(1,1,6,10), p=g.attributes.position;
    for(let k=0;k<p.count;k++){ const u=p.getX(k)+.5, v=p.getY(k)+.5;
      const bottom=side*(.72-.18*Math.sin(Math.PI*u)), top=side*.05;
      p.setXYZ(k, bottom+(top-bottom)*Math.pow(v,.7), v*(1.45+.35*Math.abs(2*u-1)), (u-.5)*1.35*(1-.45*v)); }
    g.computeVertexNormals();
    const m=tile.clone(); m.side=THREE.DoubleSide; flood(m,0xffa640,.55);
    const mesh=new THREE.Mesh(g,m); mesh.position.set(x+E.off()[0],.04,z+E.off()[1]); mesh.castShadow=mesh.receiveShadow=true; scene.add(mesh); }
  box(x,.04,z,.2,1.1,.5,glass); cyl(x,1.8,z,.012,.012,.3,steel,6); box(x,1.97,z,.14,.025,.025,steel);
  for(let k=0;k<10;k++) tree(x+(k%2?.85:-.85),z-.8+Math.floor(k/2)*.4,.8,.04);
  label('路思義教堂',x,2.35,z); } });

/* 臺中舊火車站 */
P(X(9),X(9.5),2.4,1.3,1.5,()=>{ { claim(8,9,3,2); const x=X(9), z=X(9.5);
  box(x,0,z,2.7,.08,1.5,stone); box(x,.08,z,2.3,.62,.75,brick);
  for(let k=0;k<11;k++){ box(x-1+k*.2,.2,z+.38,.09,.3,.02,winMat); box(x-1+k*.2,.52,z+.385,.13,.05,.02,cream); }
  roof(x-.75,.7,z,.95,.3,.9,slate); roof(x+.75,.7,z,.95,.3,.9,slate);
  box(x,.08,z+.08,.6,1.0,.82,brick); roof(x,1.08,z+.08,.75,.4,.95,slate);
  box(x,1.25,z+.36,.26,.5,.26,cream); cyl(x,1.4,z+.5,.08,.08,.02,white,16); roof(x,1.75,z+.36,.34,.28,.34,slate);
  label('臺中舊火車站',x,2.3,z); } });

/* 彩虹眷村 */
P(X(3.5),X(9.5),-4.4,1.9,1.1,()=>{ { claim(3,9,2,2); const cols=[0xe85d75,0xf2b134,0x4bb3a7,0x5b8bd9,0x9b6fd0,0xf07f3c,0x7cc15a,0xef6f9b];
  box(X(3.5),0,X(9.5),1.95,.03,1.95,M(0xe7d9b0));
  for(let a=0;a<3;a++) for(let b=0;b<3;b++){ const x=X(2.95+a*.55), z=X(8.95+b*.55), c=(a*3+b)%8;
    box(x,.03,z,.4,.28,.32,M(cols[c])); roof(x,.31,z,.5,.18,.42,M(cols[(c+3)%8]));
    box(x-.08,.03,z+.162,.08,.16,.01,winMat); box(x+.1,.13,z+.162,.09,.09,.01,M(cols[(c+5)%8])); }
  label('彩虹眷村',X(3.5),1.0,X(9.5)); } });

/* 草悟道綠帶 */
if(!R) for(let i=2;i<12;i++){ claim(i,5); box(X(i),0,X(5),1,.035,.9,green); for(let k=0;k<4;k++) tree(X(i)-.4+k*.27,X(5)+(k%2?.3:-.3),.8,.035); box(X(i),.036,X(5),1,.004,.14,stone); }
if(R) label('草悟道',.3,.9,-.3); else label('草悟道',X(10),.9,X(5));

/* 七期高樓 */
P(X(7.8),X(2),-0.3,-2.4,1.6,()=>{ for(const [i,j,h,c] of [[6,2,2.5,0x9fbccc],[7,1,3.1,0xd5d9dc],[8,2,2.2,0x7fa0b3],[9,1,2.7,0xc9a58a],[10,3,1.9,0xa9bccb],[7,3,1.8,0xe4e0d6]]){
  claim(i,j); building(X(i),X(j),.55,h,c); } });
/* 遠山 */
if(!R){ claim(9,0,3,1); claim(11,1,1,2);
for(const [i,j,r,h] of [[9.3,0,.8,.9],[10.6,0,.95,1.4],[11,1.3,.75,1.0]]) mountain(X(i),X(j),r,h,i>10?green:green2);

rail(8,0xd8543c,false);
road(4); road(11); crossRoad(5,0,10); cars(4); cars(11,7); }
flyover();
if(!R) fill((i,j)=>j<5&&i>4);
}};
