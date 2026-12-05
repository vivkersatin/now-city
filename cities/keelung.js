import kit from './kit.js';
export default { name:'基隆市', lat:25.13, lon:121.74, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,8,12,4); road(7);
claim(0,0,12,2); for(const [i,r,h] of [[.4,1.1,1.9],[2,1,1.5],[3.8,1.2,2.1],[5.8,1,1.4],[7.6,1.2,1.8],[9.4,1,1.5],[10.9,.9,1.9]]) mountain(X(i),X(.5),r,h,i%2<1?green:green2);
{ const {x,z}=plot(0,5,5,2,stone); const cols=[0xe85d75,0xf2b134,0x4bb3a7,0x5b8bd9,0x7cc15a,0xf07f3c,0x9b6fd0,0xef6f9b];
  for(let k=0;k<9;k++){ const px=x-2.1+k*.525; box(px,.04,z+.45,.48,.45+(k%3)*.12,.5,M(cols[k%8])); box(px,.49+(k%3)*.12,z+.45,.5,.05,.54,white);
    for(const y of [.14,.34]) box(px,y,z+.705,.26,.1,.01,winMat); }
  for(let k=0;k<5;k++) ship(x-1.9+k*.95,X(8),.45,cols[(k+2)%8]); label('正濱漁港彩色屋',x,1.2,z+.45); }
{ const {x,z}=plot(7,4,3,3,stone); temple(x,.04,z-.6,.95);
  for(let k=0;k<5;k++) for(const q of [.35,1.0]){ const px=x-1.1+k*.55; box(px,.04,z+q,.34,.2,.3,c.wood); box(px,.34,z+q,.42,.05,.36,k%2?red:c.yellow); ball(px,.5,z+q,.07,lantern); }
  label('廟口夜市',x,1.6,z-.6); }
for(let k=0;k<4;k++) box(X(2+k*3),0,X(7.55),2.9,.08,.12,stone);
cranes(X(8),X(8.35),3); containers(X(8.2),X(7.9),12); ship(X(6),X(9.4),2.2,0x2d4a6b); ship(X(2.5),X(9.2),1.4,0x9c3b34); boats(10,3,1.2);
rocks(X(1),X(11),.7,.8,c.rock); pines(X(1),X(11),.5,.4,5,.8,.7); label('基隆嶼',X(1),1.5,X(11));
lighthouse(X(11),0,X(10.8),1.3); label('基隆港',X(7),1.6,X(9.4));
rail(3,0x2f76c4,false); crossRoad(6,4,6); cars(7,8); fill((i,j)=>j===2,[0xf1eee6,0xd8b9a0,0xc98f72,0xb9c9c4,0xa9bccb]);

}};
