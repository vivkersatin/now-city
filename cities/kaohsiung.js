export default { name:'高雄市', lat:22.63, lon:120.30,
  ring:{id:'kaohsiung', def:6, tall:[1.0,2.4], basin:{h:30,r:10}, labels:[['岡山',22.7915,120.2955,.9],['小港',22.5655,120.3578,.9],['鳳山',22.6270,120.3597,.9],['左營',22.6866,120.2931,.9],['旗津',22.6064,120.2667,.9]]},
  build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,flyover,fill,
  winMat,lampMat,white,stone,red,orange,green,green2,brown,road_,steel,gold} = E;
const R=!!E.real;      // 真實底圖模式：街區、道路、河海由真實資料畫，只留手繪地標，搬到真實座標（超出範圍的地標不畫）
const P=(lx,lz,rx,rz,r,fn)=>{ if(!R){ fn(); return; } if(Math.abs(rx)>E.lim-1||Math.abs(rz)>E.lim-1) return; E.at(rx-lx,rz-lz,fn); E.keepout(rx,rz,r); };
const body=M(0x9fb4c2,{roughness:.2,metalness:.6}), dark=M(0x5f788a,{metalness:.6,roughness:.25}), yellow=M(0xe8c260), shell=M(0xdfe6ea,{roughness:.4,metalness:.3}),
      aqua=M(0x4fb3c4), rust=M(0xa8553c), crane=M(0xd9483b);
flood(body,0x3fc8ff,.35); flood(dark,0x2f6fd0,.45); flood(yellow,0xffc83c,.55); flood(aqua,0x35e0e8,.75); flood(shell,0xb98cff,.3); flood(crane,0xff4a3a,.4);

/* 高雄港（前方兩列） */
if(!R){ sea(0,10,12,2);
for(let i=0;i<12;i++) box(X(i),0,X(9.46),1,.06,.1,stone);
boats(10,3,1.5); boats(11,3,1.1);
label('高雄港',X(11),.9,X(11)); } else label('高雄港',-3.6,.9,3.0);
P(X(10),X(9),-1.0,6.7,1.0,()=>{ for(const i of [9.3,10.7]){ const x=X(i), z=X(9);
  claim(Math.round(i),9);
  for(const a of [-.25,.25]) for(const b of [-.2,.2]) cyl(x+a,0,z+b,.025,.025,1.0,crane,6);
  box(x,1.0,z,.62,.12,.5,crane); box(x,1.12,z+.45,.09,.07,1.3,crane); box(x,1.12,z-.1,.2,.18,.2,white); } });

/* 85 大樓 */
P(X(7.5),X(4.5),1.0,2.4,1.0,()=>{ { claim(7,4,2,2); const x=X(7.5), z=X(4.5);
  box(x,0,z,1.9,.2,1.5,stone);
  for(const s of [-1,1]){ box(x+s*.55,.2,z,.46,2.4,.65,body); windows(x+s*.55,.2,z,.46,.65,2.4); box(x+s*.55,2.6,z,.36,.18,.5,dark);
    put(new THREE.BoxGeometry(.34,1.05,.55),body,x+s*.32,2.9,z,0,0,s*.58); }
  box(x,3.15,z,.8,2.1,.66,body); windows(x,3.15,z,.8,.66,2.1); box(x,5.25,z,.92,.12,.78,dark);
  box(x,5.37,z,.6,.45,.5,body); box(x,5.82,z,.42,.28,.36,dark); roof(x,6.1,z,.42,.4,.36,body); cyl(x,6.4,z,.01,.025,.55,steel,6);
  label('85大樓',x,7.2,z); } });

/* 蓮池潭龍虎塔 */
P(X(2),X(6),0,-5.9,1.5,()=>{ { claim(1,5,3,3); const cx=X(2), cz=X(6);
  box(cx,0,cz,2.95,.03,2.95,M(0x3d86a6,{roughness:.15,metalness:.3}));
  for(const s of [-.65,.65]){ let r=.45, y=.1; const x=cx+s;
    cyl(x,0,cz,.58,.58,.1,stone,8);
    for(let k=0;k<7;k++){ cyl(x,y,cz,r*.62,r*.62,.2,yellow,8); cyl(x,y+.2,cz,r*.55,r,.1,orange,8); cyl(x,y+.19,cz,r*.95,r*.95,.025,red,8); y+=.3; r*=.93; }
    cyl(x,y,cz,.02,r*.6,.24,orange,8); ball(x,y+.3,cz,.05,gold); }
  const path=[[cx-.65,cz],[cx-.3,cz+.55],[cx,cz+.15],[cx+.3,cz+.55],[cx+.65,cz]];
  path.push([cx,cz+.15],[cx,cz+1.45]);
  for(let k=0;k<path.length-1;k++){ const [ax,az]=path[k], [bx,bz]=path[k+1], len=Math.hypot(bx-ax,bz-az), a=Math.atan2(-(bz-az),bx-ax);
    box((ax+bx)/2,.07,(az+bz)/2,len,.05,.14,stone,a); box((ax+bx)/2,.16,(az+bz)/2,len,.025,.02,red,a); }
  label('龍虎塔',cx,2.9,cz); } });

/* 海洋流行音樂中心（六角高低塔與海豚形屋頂） */
P(X(6),X(8.6),-0.7,1.0,1.4,()=>{ { claim(5,8,3,2); const x=X(6), z=X(8.6);
  box(x,0,z,2.9,.07,1.8,stone);
  for(const [a,b,h] of [[-.9,-.35,1.5],[-.5,-.15,1.15],[-.95,.2,.85],[.75,-.4,1.3]]){ cyl(x+a,.07,z+b,.24,.24,h,shell,6); for(let y=.25;y<h;y+=.22) cyl(x+a,y,z+b,.246,.246,.05,aqua,6); }
  for(const [a,b,s] of [[-.1,.2,1],[.55,.3,.75],[1.05,.1,.55]]) put(new THREE.SphereGeometry(.45*s,20,8,0,Math.PI*2,0,Math.PI/2).scale(1.25,.7,.8),shell,x+a,.07,z+b,.5);
  label('流行音樂中心',x,2.0,z); } });

/* 夢時代摩天輪 */
P(X(10.4),X(6.6),0.9,4.2,0.9,()=>{ { claim(10,6,2,2); const x=X(10.4), z=X(6.6);
  box(x,0,z,1.5,.85,1.1,M(0xe6d7c3)); windows(x,0,z,1.5,1.1,.85); ferris(x,z,1.9,.7); label('夢時代摩天輪',x,2.95,z); } });

/* 衛武營（流線屋頂） */
P(X(6),X(1.5),4.2,0.6,1.4,()=>{ { claim(5,1,3,2); const x=X(6), z=X(1.5);
  box(x,0,z,2.9,.05,1.9,green2);
  const g=new THREE.BoxGeometry(2.6,.2,1.5,24,1,10), p=g.attributes.position;
  for(let k=0;k<p.count;k++){ const a=p.getX(k), b=p.getZ(k); p.setY(k,p.getY(k)+.16*Math.sin(a*2.6)*Math.cos(b*2)); p.setZ(k,b*(1-.22*Math.cos(a*2.4)**2)); }
  g.computeVertexNormals(); put(g,shell,x,.65,z);
  for(const a of [-.9,0,.9]) box(x+a,.05,z,.55,.5,1.0,M(0xc9d1d6));
  label('衛武營',x,1.35,z); } });

/* 駁二藝術特區倉庫 */
P(X(2),X(8.5),-2.4,0.4,1.3,()=>{ { claim(1,8,3,2); const cols=[0xa8553c,0xc9784a,0x8e6a58];
  for(let k=0;k<3;k++){ const z=X(7.95+k*.6); box(X(2),0,z,2.4,.34,.44,M(cols[k])); roof(X(2),.34,z,2.55,.2,.54,M(0x6d747a));
    for(let w=0;w<6;w++) box(X(2)-1+w*.4,.08,z+.222,.16,.18,.01,winMat); }
  for(let k=0;k<5;k++) box(X(.6+k*.35),0,X(9.3),.3,.16,.18,M([0x3c6ea8,0xd9483b,0xf0b53c,0x4fa97a][k%4]));
  label('駁二',X(2),.95,X(8.5)); } });

/* 壽山 */
if(!R){ claim(0,0,4,3);
mountain(X(.5),X(.6),1.1,1.7,green); mountain(X(1.8),X(.4),.9,1.2,green2); mountain(X(.5),X(2),.8,.95,green2); mountain(X(2.8),X(.3),.7,.8,green);
for(let k=0;k<22;k++) tree(X(rnd()*3.4),X(2+rnd()*.7),.8);
label('壽山',X(.5),2.1,X(.6)); }

if(!R){ rail(3,0x3fa35a,false);
road(4); crossRoad(4,5,9); crossRoad(9,0,8); cars(4); }
flyover();
if(!R) fill((i,j)=>j<8&&i>3);
}};
