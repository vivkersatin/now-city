import kit from './kit.js';
export default { name:'新北市', lat:25.01, lon:121.47, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,0,2,12); rail(4,0xf0b53c); road(8); label('捷運',X(11),1.0,X(4));
{ const {x,z}=plot(2,9,3,3,green); box(x,.04,z,1.9,.2,1.5,stone); box(x,.24,z,1.5,.8,1.05,c.temple); box(x,1.04,z,1.6,.08,1.15,c.cream);
  for(let k=0;k<5;k++){ box(x-.56+k*.28,.34,z+.53,.12,.24,.02,winMat); box(x-.56+k*.28,.68,z+.53,.12,.24,.02,winMat); }
  for(let k=0;k<9;k++){ box(x-.72+k*.18,1.12,z+.53,.08,.09,.08,c.temple); box(x-.72+k*.18,1.12,z-.53,.08,.09,.08,c.temple); }
  cyl(x+.5,1.12,z,.012,.012,.7,steel,6); box(x+.65,1.62,z,.28,.18,.01,red); trees(x-1.2,z,.4,2.4,8); label('淡水紅毛城',x,2.1,z); }
{ const {x,z}=plot(5,0,4,4,green);
  for(let k=0;k<4;k++){ const y=.04+k*.3, w=3.4-k*.7, d=2.6-k*.62, zz=z-k*.28; box(x,y,zz,w,.3,d,k%2?green2:green);
    for(let h=0;h<5-k;h++){ const px=x-w/2+.35+h*(w-.7)/Math.max(1,4-k); house(px,zz+d/2-.2,M([0xc9785a,0xd8b9a0,0x8d6e63][(h+k)%3]),c.temple,.75,y+.3); ball(px+.22,y+.56,zz+d/2,.05,lantern); } }
  mountain(x-1.1,z-1.4,.8,2.0,green); label('九份老街',x,2.5,z); }
{ const {x,z}=plot(2,0,3,3,c.sand);
  for(const [a,b,s] of [[-.6,.3,1],[.35,-.4,.8],[.7,.55,.65],[-.3,-.75,.55]]){ cyl(x+a,.04,z+b,.09*s,.17*s,.55*s,c.sand,9); rocks(x+a,z+b,.27*s,.2*s,M(0xb99365),.5*s); }
  label('野柳女王頭',x,1.3,z); }
{ const {x,z}=plot(6,9,3,3,green2); for(const s of [-.18,.18]) box(x,.04,z+s,2.8,.03,.04,c.slate);
  for(let k=0;k<5;k++){ house(x-1.1+k*.55,z-.65,M(0xd8b9a0),c.slate,.9); house(x-1.1+k*.55,z+.75,M(0xc98f72),c.temple,.9); }
  skyLanterns(x,z); label('十分天燈',x,1.6,z); }
{ const {x,z}=plot(9,5,3,3,stone); building(x-.6,z,.65,2.9,0x9fbccc); building(x+.4,z-.5,.6,2.2,0xd5d9dc); building(x+.55,z+.65,.55,1.7,0xc9a58a); label('板橋',x-.6,3.5,z); }
ship(X(.4),X(3),.9); ship(X(.6),X(9),1.1,0x2d4a6b); lighthouse(X(1),0,X(11),1.0);
crossRoad(5,5,11); cars(8); fill((i,j)=>j>4&&j<8);

}};
