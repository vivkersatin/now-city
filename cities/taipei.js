export default { name:'臺北市', lat:25.04, lon:121.56,
  ring:{id:'taipei', def:6, tall:[2.47,.67], basin:{h:45,r:13}, labels:[['陽明山',25.16,121.55,2.4],['淡水河',25.08,121.46,.8],['板橋',25.014,121.463,.9],['新店',24.967,121.541,.9],['汐止',25.067,121.66,.9],['南港',25.05,121.61,.9]]},
  build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,movers,flood,road,crossRoad,cars,boats,rail,ferris,airport,fill,
  winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,water,steel,gold} = E;
const R=!!E.real;      // 真實底圖模式：河、路、街區由真實資料畫，只留手繪地標，並搬到真實座標
const P=(lx,lz,rx,rz,r,fn)=>{ if(!R){ fn(); return; } E.at(rx-lx,rz-lz,fn); E.keepout(rx,rz,r); };
const teal=M(0x4f9391,{roughness:.25,metalness:.5}), teal2=M(0x33696d,{metalness:.4});
/* 台北 101 依星期換色（日～六：紫紅橙黃綠藍靛） */
const week=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',weekday:'short'}).format(new Date()));
const color101=[0x9b4dff,0xff4040,0xff8a2a,0xffd633,0x35d46a,0x2f8cff,0x5a55ff][week];
flood(teal,color101,.5); flood(teal2,color101,.65); flood(steel,0xcfe0ff,.18);
/* 基隆河（第 3 列）與橋、遊艇 */
if(!R){ sea(0,3,12,1);
for(const j of [2.46,3.54]) box(0,-.08,X(j),12,.1,.09,stone);
for(const i of [2,6]){
  box(X(i),.06,X(3),.5,.07,1.25,road_);
  for(const s of [-.24,.24]){ put(new THREE.TorusGeometry(.5,.035,6,24,Math.PI),red,X(i)+s,.1,X(3),Math.PI/2); for(const k of [-.25,0,.25]) box(X(i)+s,.1,X(3)+k,.02,.4,.02,red); }
} }

/* 陽明山 */
if(!R){ claim(0,0,6,2);
mountain(X(.4),X(.4),1.05,1.7,green); mountain(X(1.7),X(.3),.95,1.3,green2); mountain(X(3),X(.4),.9,1.0,green);
mountain(X(.3),X(1.7),.85,1.1,green2); mountain(X(4.3),X(.2),.7,.7,green2);
for(let k=0;k<26;k++) tree(X(rnd()*5.5),X(1.4+rnd()*.8),.8);
label('陽明山',X(.4),2.0,X(.4)); }

/* 圓山大飯店 */
P(X(1.1),X(1.95),-1.41,-4.30,1.2,()=>{ claim(3,1,2,1); claim(0,2,2,1); const x=X(1.1), z=X(1.95);
  box(x,0,z,1.9,.22,.9,white); box(x,.22,z,1.6,.62,.66,red);
  for(let k=0;k<9;k++) cyl(x-.76+k*.19,.22,z+.37,.025,.025,.62,red,8);
  for(let y=.34;y<.8;y+=.13){ box(x,y,z,1.5,.06,.68,winMat); box(x,y+.065,z,1.72,.025,.8,white); }
  roof(x,.84,z,2.05,.26,1.1,orange); box(x,1.06,z,1.15,.24,.46,red); roof(x,1.3,z,1.6,.4,.85,orange); box(x,1.69,z,.5,.07,.06,gold);
  label('圓山大飯店',x,2.0,z); });

P(X(9),X(.8),1.23,-3.3,2.2,()=>{ airport(); label('松山機場',X(9.4),.75,X(2)); });

/* 美麗華摩天輪 */
P(X(10.4),X(4),1.74,-4.8,.9,()=>{ claim(10,4,2,1); const x=X(10.4), z=X(4);
  box(x-.35,0,z,1.2,.5,.8,M(0xe7a7a0)); windows(x-.35,0,z,1.2,.8,.5); ferris(x,z); label('美麗華摩天輪',x,2.75,z); });

if(!R){ rail(5,0x2f76c4); label('捷運',X(.6),1.0,X(5)); }

/* 台北 101 */
P(X(8.5),X(6.5),2.47,.67,1.1,()=>{ claim(8,6,2,2); const x=X(8.5), z=X(6.5);
  box(x,0,z,1.7,.16,1.7,stone); box(x,.16,z,1.25,.3,1.25,teal);
  cyl(x,.46,z,.48,.68,1.15,teal,4,Math.PI/4);
  for(let k=1;k<8;k++) box(x,.46+k*.14,z,.96-k*.035,.022,.96-k*.035,steel);
  let y=1.61;
  for(let k=0;k<8;k++){ cyl(x,y,z,.63,.47,.4,teal,4,Math.PI/4); box(x,y+.1,z,.72,.03,.72,winMat); box(x,y+.22,z,.79,.03,.79,winMat); box(x,y+.4,z,.9,.045,.9,steel);
    for(const [a,b] of [[.45,0],[-.45,0],[0,.45],[0,-.45]]) ball(x+a,y+.35,z+b,.04,gold);
    y+=.445; }
  box(x,y,z,.48,.22,.48,teal2); box(x,y+.22,z,.3,.24,.3,teal); box(x,y+.46,z,.18,.14,.18,steel);
  cyl(x,y+.6,z,.035,.05,.4,steel,8); cyl(x,y+1,z,.008,.025,.45,steel,8);
  label('台北101',x,y+1.65,z); });
const beacon = new THREE.Mesh(new THREE.SphereGeometry(.05,8,6), new THREE.MeshBasicMaterial({color:0xff3b30})); beacon.position.set(R?2.47:X(8.5),6.68,R?.67:X(6.5)); scene.add(beacon); movers.push(t=>{ beacon.visible=(t%2)<1; });

/* 中正紀念堂與自由廣場 */
P(X(2.5),X(6.5),-2.0,.44,1.7,()=>{ claim(2,6,3,2); const x=X(2.5), z=X(6.5);
  box(x,0,z,1.75,.18,1.65,white); box(x,.18,z,1.45,.18,1.35,white);
  for(let k=0;k<7;k++) box(x,0+k*.05,z+.98-k*.05,.42,.05,.1,stone);
  box(x,.36,z,1.0,.75,1.0,white); box(x,.38,z+.505,.26,.5,.01,red);
  cyl(x,1.11,z,.62,.82,.12,blue,8,Math.PI/8); cyl(x,1.23,z,.4,.6,.2,blue,8,Math.PI/8); cyl(x,1.43,z,.38,.38,.16,white,8,Math.PI/8);
  cyl(x,1.59,z,.04,.66,.52,blue,8,Math.PI/8); ball(x,2.18,z,.08,gold);
  const gx=X(4.15);
  for(const k of [-.6,-.3,0,.3,.6]) box(gx,0,z+k,.1,.62,.08,white);
  for(const [k,y] of [[-.45,.55],[-.15,.7],[.15,.7],[.45,.55]]){ box(gx,y,z+k,.14,.1,.34,white); box(gx,y+.1,z+k,.22,.08,.4,blue); }
  label('中正紀念堂',x,2.5,z); });

/* 龍山寺 */
P(X(1.5),X(9.5),-4.07,.32,1.1,()=>{ claim(1,9,2,2); const x=X(1.5), z=X(9.5);
  box(x,0,z,1.8,.1,1.8,stone);
  const hall=(cx,cz,w,d,h)=>{ box(cx,.1,cz,w*.82,h,d*.7,red); for(let k=0;k<5;k++) cyl(cx-w*.38+k*w*.19,.1,cz+d*.38,.025,.025,h,stone,8);
    roof(cx,.1+h,cz,w*1.12,.24,d*1.15,orange); box(cx,.32+h,cz,w*.5,.06,.05,green); for(const s of [-1,1]) ball(cx+s*w*.27,.4+h,cz,.05,gold); };
  hall(x,z-.45,1.35,.6,.5); hall(x,z+.55,1.1,.42,.34); hall(x-.68,z+.06,.36,.7,.3); hall(x+.68,z+.06,.36,.7,.3);
  for(const s of [-.3,0,.3]) ball(x+s,.44,z+.86,.055,lampMat);
  label('龍山寺',x,1.35,z-.45); });

/* 北門（承恩門） */
P(X(4.6),X(9.5),-2.8,-1.3,1.0,()=>{ claim(4,9,2,2); const x=X(4.6), z=X(9.5);
  cyl(x,0,z,.85,.85,.03,road_,32); box(x,.03,z,.95,.52,.55,M(0xa8503c)); box(x,.03,z,.28,.3,.57,M(0x3a2c28)); cyl(x,.33,z+0,.14,.14,.001,stone,12);
  box(x,.55,z,1.03,.07,.62,stone); box(x,.62,z,.8,.28,.42,M(0xa8503c)); box(x,.7,z+.215,.1,.1,.01,winMat);
  roof(x,.9,z,1.18,.34,.75,M(0x4b5157)); box(x,1.22,z,.55,.05,.05,red);
  label('北門',x,1.6,z); });

/* 臺北大巨蛋 */
P(X(9.5),X(9.5),3.0,-1.1,1.1,()=>{ claim(9,9,2,2); const x=X(9.5), z=X(9.5);
  cyl(x,0,z,.93,.93,.05,green2,40);
  cyl(x,.05,z,.8,.85,.36,M(0xb9c3cc,{metalness:.5,roughness:.4}),40); cyl(x,.17,z,.835,.84,.1,winMat,40);
  put(new THREE.SphereGeometry(.8,40,12,0,Math.PI*2,0,Math.PI/2).scale(1,.55,1),M(0xd8dde2,{metalness:.55,roughness:.3,flatShading:false}),x,.41,z);
  for(let k=0;k<6;k++) put(new THREE.TorusGeometry(.8,.012,4,40,Math.PI).scale(1,.56,1),steel,x,.41,z,k*Math.PI/6);
  label('大巨蛋',x,1.25,z); });

/* 大安森林公園 */
P(X(7.5),X(9.5),-.1,1.5,1.3,()=>{ claim(7,9,2,2);
box(X(7.5),0,X(9.5),1.95,.04,1.95,green);
cyl(X(7.7),.04,X(9.8),.34,.34,.012,water,24);
for(let k=0;k<45;k++){ const x=X(6.7+rnd()*1.6), z=X(8.7+rnd()*1.6); if(Math.hypot(x-X(7.7),z-X(9.8))>.42) tree(x,z,.85,.04); }
label('大安森林公園',X(7.5),.8,X(9.5)); });


if(!R){ road(8); crossRoad(6,4,11); cars(8); boats(3);
fill((i,j)=>j<8&&i>4); }
}};
