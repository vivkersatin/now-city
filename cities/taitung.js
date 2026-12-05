import kit from './kit.js';
export default { name:'臺東縣', lat:22.76, lon:121.14, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(9,0,3,12); road(3);
claim(0,0,9,2); for(const [i,r,h] of [[.6,1.2,1.9],[2.6,1.1,1.5],[4.8,1.3,2.2],[7,1.1,1.6]]) mountain(X(i),X(.5),r,h,i<4?green:green2);
{ const {x,z}=plot(0,5,6,5,c.field); rice(x-1.65,z,2.6,4.8); rice(x+1.65,z,2.6,4.8); box(x,.04,z,.5,.04,4.9,road_); for(let k=0;k<12;k++) box(x,.085,z-2.2+k*.4,.03,.003,.18,c.yellow);
  cyl(x-.9,.04,z+.8,.05,.07,.4,brown,6); ball(x-.9,.6,z+.8,.3,green); for(let k=0;k<5;k++){ const bz=z-2+k*.9; box(x+.16,.1,bz,.07,.1,.14,M([0xd9483b,0x3c6ea8][k%2])); } label('伯朗大道',x,.9,z+1.9);
  for(const [a,y,b,col,s] of [[-2,2.4,-1.5,0xe0483c,1.15],[.2,3.4,-.6,0xf0b53c,1.3],[2.1,2.1,-1.2,0x3fa0c8,1],[-.9,1.9,1.4,0x8f5fc8,.85],[1.7,3.0,1.1,0x5fb85a,.95]]) balloon(x+a,y,z+b,col,s);
  label('熱氣球',x+.2,4.3,z-.6); }
{ const x=X(10.4); rocks(x+.2,X(8.7),.75,.75,c.rock); rocks(x,X(9.6),.45,.55,c.rock); pines(x+.2,X(8.8),.6,.6,6,.7,.65); lighthouse(x+.35,.5,X(8.4),.6);
  box(X(8.9),.04,X(5.2),.5,.08,.6,stone);
  for(let k=0;k<8;k++){ const t=(k+.5)/8, px=X(8.9)+(x-X(8.9))*t+.25*Math.sin(t*6), pz=X(5.2)+(X(8.4)-X(5.2))*t, ry=-Math.atan2(X(8.4)-X(5.2),x-X(8.9));
    const g=new THREE.TorusGeometry(.2,.055,6,12,Math.PI).rotateY(ry); put(g,c.temple,px,.1,pz); }
  label('三仙台',x,1.7,X(8.7)); }
rail(2,0x2f76c4,false);
{ const {x,z}=plot(7,5,2,3,stone); box(x,.04,z,1.6,.3,2.4,c.rock); house(x-.3,z-.5,c.cream,c.temple,1.1,.34); for(let k=0;k<5;k++) cyl(x+.65,.34,z-1+k*.45,.012,.012,.22,c.temple,5); box(x+.65,.55,z-.1,.025,.025,2.0,c.temple); label('多良車站',x,1.4,z); }
{ const {x,z}=plot(1,10,4,2,c.field); for(let a=0;a<10;a++) for(let b=0;b<4;b++){ const px=x-1.8+a*.4, pz=z-.7+b*.45; cyl(px,.04,pz,.012,.012,.16,green,4); ball(px,.23,pz,.08,c.yellow); } label('金針花田',x,.8,z); }
ship(X(11),X(2),.8,0x2d4a6b); ship(X(10),X(11),.6);
crossRoad(6,4,11); cars(3,6); flyover(); fill(()=>false,undefined,.5);

}};
