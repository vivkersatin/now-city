import kit from './kit.js';
export default { name:'新竹市', lat:24.81, lon:120.97, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,0,1,12); road(3); road(8);
for(let j=0;j<6;j++) turbine(X(1),X(j*2+.5),1.7,j); claim(1,0,1,3); claim(1,4,1,4); claim(1,9,1,3); label('十七公里海岸',X(1),2.7,X(10.5));
{ const {x,z}=plot(5,4,4,4,stone); cyl(x,.04,z,1.85,1.85,.02,road_,40); cyl(x,.06,z,1.35,1.35,.06,c.cream,40); cyl(x,.12,z,1.15,1.15,.02,water,40); cyl(x,.04,z,.75,.8,.2,stone,32);
  for(const s of [-.35,.35]) box(x+s,.24,z,.3,.6,.5,c.rock); box(x,.84,z,1.05,.18,.56,c.rock); box(x,1.02,z,1.12,.07,.62,c.cream); temple(x,1.09,z,.75); label('東門城',x,2.3,z); }
{ const {x,z}=plot(2,9,3,3,stone); temple(x,.04,z-.3,1.25); for(let k=0;k<6;k++) house(x-1.1+k*.44,z+1.0,M(0xc98f72),c.temple,.75); label('城隍廟',x,1.7,z-.3); }
{ const {x,z}=plot(7,0,5,2,green); for(let k=0;k<4;k++){ const px=x-1.75+k*1.15, h=.8+(k%2)*.5; box(px,.04,z-.1,.9,h,1.3,c.glass); for(let y=.2;y<h;y+=.2) box(px,y,z-.1,.92,.03,1.32,white); box(px,h+.04,z-.1,.4,.08,.4,steel); }
  trees(x,z+.78,4.4,.14,14); label('科學園區',x,1.8,z); }
{ const {x,z}=plot(8,9,3,3,stone); box(x,.04,z,2.5,.55,.9,c.cream); roof(x,.59,z,2.7,.3,1.1,c.slate); box(x,.04,z+.2,.5,1.3,.65,c.cream); cyl(x,1.1,z+.54,.14,.14,.03,white,20); roof(x,1.34,z+.2,.66,.55,.8,c.slate);
  for(let k=0;k<8;k++) box(x-1.05+k*.3,.14,z+.455,.12,.3,.02,winMat); label('新竹車站',x,2.2,z); }
rail(2,0xf0802a); crossRoad(4,4,11); cars(3); cars(8); flyover(); fill((i,j)=>j<2);

}};
