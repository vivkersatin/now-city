import kit from './kit.js';
export default { name:'屏東縣', lat:22.68, lon:120.49, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,9,12,3); road(5);
claim(0,0,6,2); for(const [i,r,h] of [[.6,1.2,2.1],[2.5,1,1.5],[4.4,1.1,1.7]]) mountain(X(i),X(.5),r,h,green);
{ const {x,z}=plot(8,6,4,3,green); cyl(x,.04,z,1.5,1.7,.16,green2,28); lighthouse(x,.2,z,1.9); house(x-1.0,z+.5,white,c.temple,.9,.2); for(let k=0;k<7;k++) rocks(X(7.8+k*.55),X(9),.2,.18,c.rock); label('鵝鑾鼻燈塔',x,2.9,z); }
{ const {x,z}=plot(6,0,3,3,green); mountain(x,z,1.3,1.0,green); cyl(x-.1,.55,z,.06,.55,2.1,c.rock,7); rocks(x-.1,z,.2,.3,c.rock,2.4); pines(x,z+1,2.4,.6,10); label('大尖山',x,3.2,z); }
{ const {x,z}=plot(2,7,5,2,c.sand);
  for(let k=0;k<8;k++){ const px=x-2.1+k*.6, pz=z+.3+(k%2)*.35; cyl(px,.04,pz,.012,.012,.4,white,6); cyl(px,.4,pz,0,.24,.13,M([0xd9483b,0xf0b53c,0x3c6ea8,0xe8788f][k%4]),10); }
  for(let k=0;k<9;k++){ const px=x-2.3+k*.57; cyl(px,.04,z-.55,.025,.045,.75,brown,6); for(let a=0;a<5;a++) put(new THREE.ConeGeometry(.06,.42,4),green,px+Math.cos(a*1.26)*.16,.78,z-.55+Math.sin(a*1.26)*.16,0,Math.sin(a*1.26)*1.35,-Math.cos(a*1.26)*1.35); }
  label('墾丁海灘',x,1.5,z); }
cyl(X(1),-.05,X(10.5),.16,.24,.5,c.rock,8); rocks(X(1),X(10.5),.42,.3,M(0xa9906c),.4); pines(X(1),X(10.5),.4,.4,5,.6,.75); label('小琉球花瓶岩',X(1),1.5,X(10.5));
for(let k=0;k<4;k++) ship(X(5+k*1.7),X(9.5),.6,[0x2d4a6b,0x9c3b34,0xc8964a,0x2f76c4][k]); boats(11,3);
{ const {x,z}=plot(1,2,4,3,stone); temple(x,.04,z-.4,1.4); box(x,.04,z+1.0,2.0,.7,.08,c.cream); roof(x,.74,z+1.0,2.2,.3,.4,c.tile); label('東港東隆宮',x,2.0,z-.4); }
{ const {x,z}=plot(6,3,2,2,c.field); rice(x,z,1.8,1.8); }
{ const {x,z}=plot(9,0,3,4,c.field); for(let a=0;a<5;a++) for(let b=0;b<7;b++){ const px=x-1.1+a*.55, pz=z-1.65+b*.55; cyl(px,.04,pz,.02,.03,.18,brown,5); ball(px,.3,pz,.15,green); ball(px+.1,.24,pz+.1,.05,c.yellow); } label('芒果園',x,.9,z); }
cars(5,8); flyover(); fill(()=>false,undefined,.4);

}};
