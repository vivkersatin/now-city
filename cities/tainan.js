export default { name:'臺南市', lat:22.99, lon:120.20,
  ring:{id:'tainan', def:6, hs:.6, basin:{h:25,r:7}, labels:[['永康',23.0262,120.2573,.9],['歸仁',22.9667,120.2947,.9],['安南',23.0450,120.1850,.9],['仁德',22.9720,120.2530,.9]]},
  build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,flyover,fill,
  winMat,lampMat,white,stone,red,orange,green,green2,brown,road_,steel,gold} = E;
const R=!!E.real;      // 真實底圖模式：街區、道路、河海由真實資料畫，只留手繪地標，搬到真實座標（超出範圍的地標不畫）
const P=(lx,lz,rx,rz,r,fn)=>{ if(!R){ fn(); return; } if(Math.abs(rx)>E.lim-1||Math.abs(rz)>E.lim-1) return; E.at(rx-lx,rz-lz,fn); E.keepout(rx,rz,r); };
const brick=M(0xb05a40), tile=M(0xd9822f), cream=M(0xf1ead8), dome=M(0xb9c4c0,{metalness:.5,roughness:.35}), salt=M(0xfbfdff), brine=M(0x9fd0d8,{roughness:.1,metalness:.4}), temple=M(0xb4352a);
flood(brick,0xd8603c,.45); flood(tile,0xff9a30,.55); flood(cream,0xffedc8,.3); flood(dome,0xffe2a8,.3); flood(temple,0xe0452c,.45);

/* 飛簷屋頂：四角翹起的兩層小閣樓 */
function hall(x,y,z,w,d){
  box(x,y,z,w*.78,.4,d*.7,temple);
  for(let k=0;k<5;k++) cyl(x-w*.38+k*w*.19,y,z+d*.4,.022,.022,.4,cream,6);
  box(x,y+.08,z+d*.352,w*.55,.24,.01,winMat);
  const eave=(yy,a,b)=>{ roof(x,yy,z,a,.2,b,tile); for(const s of [-1,1]) for(const t of [-1,1]) put(new THREE.ConeGeometry(.035,.2,5),tile,x+s*a*.48,yy+.09,z+t*b*.48,0,t*.6,-s*.6); };
  eave(y+.4,w*1.15,d*1.15); box(x,y+.56,z,w*.52,.24,d*.45,temple); eave(y+.8,w*.85,d*.8);
  box(x,y+.98,z,w*.42,.05,.05,green); for(const s of [-1,1]) ball(x+s*w*.22,y+1.05,z,.045,gold);
}

/* 赤崁樓 */
P(X(6),X(6.5),-1.0,-1.9,1.3,()=>{ { claim(5,6,3,2); const x=X(6), z=X(6.5);
  box(x,0,z,2.9,.06,1.9,green2); box(x,.06,z,2.6,.34,1.35,brick);
  for(let k=0;k<5;k++) box(x,.06+k*.068,z+.92-k*.06,.45,.068,.12,stone);
  hall(x-.65,.4,z,1.0,.85); hall(x+.65,.4,z,1.0,.85);
  label('赤崁樓',x,1.9,z); } });

/* 安平古堡 */
P(X(2),X(9),-4.0,-1.2,1.6,()=>{ { claim(1,8,3,3); const x=X(2), z=X(9);
  box(x,0,z,2.9,.04,2.9,green); box(x,.04,z,2.2,.28,2.0,brick); box(x,.32,z,1.7,.25,1.5,brick);
  for(let k=0;k<7;k++){ box(x-.9+k*.3,.16,z+1.005,.12,.16,.02,winMat); }
  for(let k=0;k<5;k++) box(x,.04+k*.105,z+1.3-k*.07,.4,.105,.14,stone);
  box(x-.4,.57,z+.15,.7,.35,.55,cream); roof(x-.4,.92,z+.15,.85,.24,.68,brick);
  box(x+.35,.57,z-.25,.42,1.15,.42,cream); for(let y=.8;y<1.6;y+=.28) box(x+.35,y,z-.25,.435,.13,.2,winMat);
  box(x+.35,1.72,z-.25,.54,.06,.54,cream); box(x+.35,1.78,z-.25,.3,.2,.3,winMat); roof(x+.35,1.98,z-.25,.52,.28,.52,brick);
  for(let k=0;k<6;k++) tree(x-1.3+k*.5,z-1.3,.9,.04);
  label('安平古堡',x,2.5,z); } });

/* 奇美博物館 */
P(X(9),X(2),2.7,6.2,1.7,()=>{ { claim(8,1,3,3); const x=X(9), z=X(2);
  box(x,0,z,2.9,.04,2.9,green); cyl(x,.04,z+.9,.5,.5,.03,brine,32); cyl(x,.07,z+.9,.05,.07,.4,cream,8); ball(x,.52,z+.9,.07,gold);
  box(x,.04,z-.35,2.5,.14,1.0,stone); box(x,.18,z-.45,2.3,.55,.7,cream);
  for(let k=0;k<12;k++) cyl(x-1.05+k*.19,.18,z-.06,.03,.03,.55,cream,8);
  for(let k=0;k<11;k++) box(x-.95+k*.19,.28,z-.098,.07,.3,.01,winMat);
  box(x,.73,z-.45,2.45,.09,.9,cream); put(new THREE.ConeGeometry(.45,.24,3).rotateY(0).scale(1.2,1,.25),cream,x,.94,z-.04);
  cyl(x,.82,z-.45,.35,.38,.34,cream,16);
  put(new THREE.SphereGeometry(.36,24,10,0,Math.PI*2,0,Math.PI/2),dome,x,1.16,z-.45); cyl(x,1.5,z-.45,.04,.07,.16,cream,8); ball(x,1.72,z-.45,.05,gold);
  label('奇美博物館',x,2.2,z-.45); } });

/* 大東門城 */
P(X(9.5),X(7.5),2.8,0.6,1.1,()=>{ { claim(9,7,2,2); const x=X(9.5), z=X(7.5);
  cyl(x,0,z,.9,.9,.03,road_,32); box(x,.03,z,1.2,.55,.6,brick); box(x,.03,z,.32,.34,.62,M(0x3a2c28));
  box(x,.58,z,1.28,.07,.66,stone); box(x,.65,z,.85,.3,.4,temple); for(let k=0;k<5;k++) cyl(x-.46+k*.23,.65,z+.24,.022,.022,.3,temple,6);
  roof(x,.95,z,1.2,.22,.75,tile); box(x,1.1,z,.6,.18,.28,temple); roof(x,1.28,z,.95,.28,.55,tile); box(x,1.54,z,.45,.05,.05,green);
  label('大東門城',x,1.95,z); } });

/* 孔廟 */
P(X(2.5),X(3.5),0.5,0.5,1.1,()=>{ { claim(2,3,2,2); const x=X(2.5), z=X(3.5);
  box(x,0,z,1.95,.04,1.95,stone);
  for(const s of [-1,1]) box(x+s*.9,.04,z,.07,.34,1.8,temple); box(x,.04,z-.9,1.87,.34,.07,temple);
  hall(x,.04,z-.2,1.15,.75);
  for(const s of [-.35,.35]) cyl(x+s,.04,z+.75,.04,.04,.5,temple,8); box(x,.5,z+.75,.95,.08,.1,temple); roof(x,.58,z+.75,1.05,.16,.28,tile);
  label('孔廟',x,1.65,z-.2); } });

/* 井仔腳鹽田（左側）與鹽堆 */
P(-4.75,-3.0,-10.6,-20.2,0,()=>{ claim(0,0,2,6);
for(let a=0;a<4;a++) for(let b=0;b<12;b++){ const x=X(-.25+a*.5), z=X(-.25+b*.5);
  box(x,0,z,.46,.025,.46,brine); if((a+b)%2===0) put(new THREE.ConeGeometry(.12,.18,8),salt,x,.11,z); }
label('井仔腳鹽田',X(.5),.9,X(2.5)); });

/* 運河與遊船 */
if(!R){ sea(0,11,12,1); boats(11,4,1);
for(const i of [4,8]) { box(X(i),.06,X(11),.5,.07,1.2,road_); for(const s of [-.24,.24]) box(X(i)+s,.13,X(11),.03,.1,1.2,red); }
label('安平運河',X(10),.8,X(11)); }

/* 四草綠色隧道 */
P(0,-5,-5.5,-3.6,2.2,()=>{ claim(4,0,4,2); box(X(5.5),0,X(.5),4,.03,1.9,green2);
box(X(5.5),.03,X(.5),4,.015,.32,brine);
for(let k=0;k<110;k++){ const z=X(.5)+(rnd()<.5?-1:1)*(.24+rnd()*.55); tree(X(3.7+rnd()*3.6),z,1.1,.03); }
{ const raft=new THREE.Group(); part(raft,.36,.06,.2,M(0xc8964a)); for(const a of [-.1,0,.1]) part(raft,.06,.1,.06,M(0xf0a030),a,.08,0); scene.add(raft);
  { const [ox,oz]=E.off(); movers.push(t=>{ raft.position.set(X(5.5)+ox+Math.sin(t*.25)*1.7,.07,X(.5)+oz); }); } }
label('四草綠色隧道',X(5.5),1.0,X(.5)); });

if(!R){ road(5); road(10); crossRoad(4,2,9); crossRoad(8,0,9); cars(5); cars(10,7); }
flyover();
if(!R) fill(()=>false,[0xf1eee6,0xd8b9a0,0xc98f72,0xd9a58a,0xe8dcc0,0xc7b299]);
}};
