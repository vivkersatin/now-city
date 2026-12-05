import kit from './kit.js';
export default { name:'宜蘭縣', lat:24.73, lon:121.76, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(9,0,3,12); road(8);
claim(0,0,2,8); for(const [j,r,h] of [[.5,1.2,2.1],[2.4,1.1,1.6],[4.3,1.2,1.9],[6.3,1,1.3]]) mountain(X(.5),X(j),r,h,j%4<2?green:green2);
{ const {x,z}=plot(5,1,4,4,green2); box(x,.04,z+.9,3.6,.03,1.4,water);
  const m=M(0x9d9285,{metalness:.2}); flood(m,0xffd9a0,.35);
  const wedge=(w,h,d,px,pz,mat)=>{ const s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(-w/2+.18,h); s.closePath(); put(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),mat,px,.04,pz-d/2); };
  wedge(2.6,2.1,.8,x-.2,z-.5,m); wedge(1.7,1.0,.6,x+.55,z+.35,c.glass);
  for(let k=1;k<6;k++) put(new THREE.BoxGeometry(.04,.02,.83),c.slate,x-1.4+k*.24,2.1-k*.36,z-.5);
  for(let k=0;k<30;k++){ const a=x+(rnd()-.5)*3.4, b=z+.5+rnd()*1.2; cyl(a,.07,b,.004,.012,.2,c.field2,4); } label('蘭陽博物館',x-1,2.7,z-.5); }
{ const x=X(10.5), z=X(3); rocks(x,z+.25,.85,.65,green); rocks(x,z-.7,.4,.38,c.pine); rocks(x,z+1.05,.5,.3,green2); rocks(x,z-1.05,.22,.2,c.rock); label('龜山島',x,1.5,z); }
for(let k=0;k<4;k++) ship(X(10+(k%2)*.8),X(6+k*1.5),.6,[0x2d4a6b,0x9c3b34][k%2]);
for(let j=0;j<12;j++) box(X(8.5),0,X(j),.1,.05,1,c.sand);
sea(2,5,7,1); boats(5,3,.7); bridge(X(4),X(5),1.4,'z',c.cream,1,.12); label('冬山河',X(6.5),.7,X(5));
{ const {x,z}=plot(2,1,3,4,green); for(const [a,b] of [[-.6,-1.0],[.55,-.3],[-.45,.6]]){ cyl(x+a,.04,z+b,.5,.54,.1,stone,20); cyl(x+a,.14,z+b,.4,.4,.02,M(0x8fd0d4),20);
    const sm=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.4,depthWrite:false});
    for(let k=0;k<3;k++){ const s=new THREE.Mesh(new THREE.IcosahedronGeometry(.1,1),sm); scene.add(s); movers.push(t=>{ const u=(t*.25+k/3+a)%1; const v=(u+1)%1; s.position.set(x+a+.15*Math.sin(v*5+k),.2+v*.8,z+b); s.scale.setScalar(.4+v*1.2); }); } }
  house(x+.6,z+1.2,c.cream,c.slate,1.4); label('礁溪溫泉',x,1.4,z-1.0); }
for(const [i,j] of [[2,9],[6,6]]){ const {x,z}=plot(i,j,3,j>8?3:2,c.field); rice(x,z,2.6,j>8?2.6:1.8); }
{ const {x,z}=plot(5,9,3,3,stone); temple(x,.04,z,1.2); label('頭城老街',x,1.7,z); }
rail(0,0x2f76c4,false); crossRoad(5,9,11); cars(8,7); flyover(); fill(()=>false,undefined,.4);

}};
