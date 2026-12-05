import kit from './kit.js';
export default { name:'桃園市', lat:24.99, lon:121.3, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

road(4); road(8); airport(); label('桃園機場',X(9.4),.75,X(2));
{ const {x,z}=plot(0,0,6,4,green);
  for(const [a,r,h] of [[-2.4,1.1,1.9],[-1.1,.8,1.3],[2.3,1.1,1.7],[1.2,.75,1.1]]) mountain(x+a,z-.8,r,h,a<0?green:green2);
  box(x,.04,z-.75,2.2,.5,2.0,water); box(x,.04,z+.4,2.6,.8,.3,stone);
  for(let k=0;k<6;k++){ box(x-1.05+k*.42,.04,z+.56,.1,.82,.08,c.cream); if(k<5) put(new THREE.BoxGeometry(.3,.72,.05),white,x-.84+k*.42,.42,z+.66,0,-.38); }
  box(x,.84,z+.4,2.7,.06,.38,road_); box(x,.04,z+1.3,2.0,.03,.9,water); label('石門水庫',x,1.6,z+.4); }
{ const {x,z}=plot(0,5,5,3,stone);
  for(let k=0;k<7;k++){ const px=x-2.1+k*.7, col=M([0xc9785a,0xe4d3a1,0xb86b52][k%3]);
    box(px,.04,z-.55,.64,.7,.5,col); box(px,.74,z-.55,.68,.07,.54,c.cream); cyl(px,.78,z-.32,.16,.16,.06,c.cream,3);
    for(const a of [-.16,.16]){ box(px+a,.44,z-.295,.14,.2,.02,winMat); } box(px,.04,z-.295,.3,.28,.02,c.black); ball(px+.3,.4,z-.2,.045,lantern); }
  box(x,.04,z+.5,4.9,.02,1.0,c.sand); trees(x,z+1.1,4.5,.3,12); label('大溪老街',x,1.35,z-.55); }
sea(0,10,6,2); suspension(X(2.5),X(10.5),3.2,'z',c.temple); label('大溪橋',X(2.5),1.2,X(10.5)); boats(11,1);
{ const {x,z}=plot(7,9,4,3,green); cyl(x,.04,z,.9,.9,.08,stone,32); put(new THREE.SphereGeometry(.7,24,10,0,Math.PI*2,0,Math.PI/2).scale(1.3,.55,1),c.glass,x,.12,z); trees(x-1.6,z,.5,2.4,10); label('青埔',x,.9,z); }
crossRoad(6,5,11); cars(4); cars(8,8); fill((i,j)=>j>4&&j<8);

}};
