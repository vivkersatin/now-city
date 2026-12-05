import kit from './kit.js';
export default { name:'新竹縣', lat:24.83, lon:121.01, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

rail(8,0xf0802a); road(4); label('高鐵',X(11),1.0,X(8));
claim(0,0,12,1); for(const [i,r,h] of [[.5,1,1.8],[2.4,.9,1.3],[10,1.1,2.0],[11.2,.8,1.2]]) mountain(X(i),X(.3),r,h,green);
sea(3,1,6,2); suspension(X(5.5),X(1.5),2.6,'z',c.temple); pines(X(2),X(2),1.6,1.6,22); pines(X(10),X(2),2.4,1.6,28); label('內灣吊橋',X(5.5),1.4,X(1.5)); boats(2,0);
claim(0,1,3,3); claim(9,1,3,3);
{ const {x,z}=plot(1,5,4,3,stone); temple(x,.04,z-.75,1.0);
  for(let k=0;k<6;k++) for(const q of [.2,1.0]) house(x-1.6+k*.64,z+q,M(k%2?0xb05a40:0xd8b9a0),c.slate,1.05); label('北埔老街',x,1.7,z-.75); }
{ const {x,z}=plot(7,5,4,3,c.sand);
  for(let a=0;a<5;a++) for(let b=0;b<3;b++){ const px=x-1.5+a*.7, pz=z-.8+b*.8; cyl(px,.04,pz,.03,.03,.14,c.wood,5); cyl(px,.18,pz,.3,.3,.04,c.wood,16); for(let k=0;k<9;k++) ball(px+(rnd()-.5)*.4,.25,pz+(rnd()-.5)*.4,.06,c.tile); }
  label('新埔柿餅',x,1.0,z); }
{ const {x,z}=plot(2,9,4,3,green); cyl(x,.04,z+.9,.55,.55,.03,water,24); temple(x,.04,z-.35,1.5); trees(x-1.7,z,.4,2.4,10); trees(x+1.7,z,.4,2.4,10); label('義民廟',x,2.0,z-.35); }
{ const {x,z}=plot(8,9,3,3,c.field); rice(x,z,2.5,2.5); label('客家田園',x,.8,z); }
crossRoad(6,5,11); cars(4,7); flyover(); fill(()=>false,undefined,.45);

}};
