import kit from './kit.js';
export default { name:'金門縣', lat:24.45, lon:118.38, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,10,12,2); road(4); road(7);
{ const {x,z}=plot(1,0,5,4,green); box(x,.04,z,3.2,.3,2.4,c.rock); for(let k=0;k<5;k++) box(x,.04+k*.06,z+1.55-k*.09,.7,.06,.14,stone);
  box(x,.34,z,2.2,.6,1.4,c.cream); for(let k=0;k<7;k++){ box(x-.85+k*.28,.4,z+.705,.13,.36,.02,winMat); } roof(x,.94,z,2.8,.3,2.0,c.tile);
  box(x,1.14,z,1.5,.5,.9,c.temple); for(let k=0;k<6;k++) cyl(x-.8+k*.32,1.14,z+.52,.03,.03,.5,c.temple,6); box(x,1.2,z+.455,1.2,.3,.01,winMat);
  roof(x,1.64,z,2.1,.55,1.4,c.tile); box(x,2.16,z,.75,.07,.07,c.temple); trees(x-2.0,z,.6,3.2,14); trees(x+2.0,z,.6,3.2,14); label('莒光樓',x,2.8,z); }
for(const [i,j] of [[1,5],[6,0],[9,0],[8,5]]){ const w=j===0?3:4, {x,z}=plot(i,j,w,j===0?4:2,c.sand);
  for(let a=0;a<(w===3?3:4);a++) for(let b=0;b<(j===0?4:2);b++) minnan(x-(w-1)*.45+a*.9,z-(j===0?1.4:.45)+b*.95,1.05);
  if(i===1) label('閩南聚落',x,1.2,z); }
{ const {x,z}=plot(5,5,3,2,stone); box(x,.04,z,.9,.22,.9,c.rock); const lion=M(0xbdb8ac); flood(lion,0xffe0b0,.35);
  box(x,.26,z,.4,.62,.34,lion); ball(x,1.12,z+.03,.3,lion); box(x,1.0,z+.28,.2,.1,.1,lion); for(const s of [-.12,.12]){ ball(x+s,1.2,z+.3,.05,c.black); put(new THREE.ConeGeometry(.07,.16,6),lion,x+s*1.6,1.42,z,0,0,-s*2); box(x+s,.26,z+.2,.12,.32,.12,lion); }
  box(x,.45,z+.17,.52,.42,.05,red); box(x,.4,z-.19,.52,.5,.05,red); label('風獅爺',x,1.9,z); }
{ for(let i=0;i<12;i++){ claim(i,9); box(X(i),0,X(9),1,.04,1,c.sand); for(let k=0;k<4;k++) put(new THREE.ConeGeometry(.025,.36,5),c.black,X(i)-.36+k*.24,.14,X(9.3),0,.55); } label('海岸軌條砦',X(2),.9,X(9.3)); }
{ const {x,z}=plot(2,8,3,1,stone); const jar=M(0x8a5a3c); for(let k=0;k<9;k++){ const px=x-1.15+(k%5)*.55+(k>4?.27:0), pz=z-.2+(k>4?.4:0); cyl(px,.04,pz,.12,.17,.22,jar,10); cyl(px,.26,pz,.07,.12,.12,jar,10); cyl(px,.38,pz,.08,.08,.05,red,10); } label('金門高粱',x,.9,z); }
ship(X(3),X(10.8),1.0,0x2d4a6b); boats(11,2); boats(10,1,.8);
{ const {x,z}=plot(9,8,3,1,green); pagoda(x,.04,z,5,.34,c.cream,c.slate); label('文台寶塔',x,1.9,z); }
crossRoad(7,0,3); cars(4,6); cars(7,6); flyover(); fill(()=>false,[0xf1eee6,0xc98f72,0xd8b9a0],.4);

}};
