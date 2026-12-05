import kit from './kit.js';
export default { name:'苗栗縣', lat:24.56, lon:120.82, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

road(8);
claim(0,0,12,1); for(const [i,r,h] of [[.6,1.1,2.0],[2.6,1,1.5],[4.4,.9,1.2],[7.2,1,1.4],[9,1.2,2.2],[11,.9,1.6]]) mountain(X(i),X(.3),r,h,i%3<1.5?green:green2);
{ const {x,z}=plot(3,3,6,3,green);
  const pier=(a,h,w)=>{ box(x+a,.04,z,w,h,w*1.25,c.brick); for(let k=0;k<4;k++) box(x+a+(k%2-.5)*w*.55,h+.04,z+((k>>1)-.5)*w*.7,w*.35,.08+rnd()*.3,w*.4,c.brick);
    for(let y=.25;y<h;y+=.28) box(x+a,y,z,w+.03,.03,w*1.25+.03,M(0x8f4532)); };
  pier(-2.2,1.1,.42); pier(-1.25,1.8,.46); pier(-.2,1.45,.46); pier(.95,1.95,.46); pier(2.1,.9,.42);
  for(const [a,h] of [[-1.25,1.5],[.95,1.65]]) for(const s of [-1,1]) put(new THREE.TorusGeometry(.42,.11,6,10,1.15),c.brick,x+a+s*.42,h-.38,z,0,0,s>0?1.99:0);
  for(let k=0;k<40;k++){ const a=x+(rnd()-.5)*5.6, b=z+(k%2?1:-1)*(.55+rnd()*.8); cyl(a,.04,b,.025,.03,.16,brown,5); ball(a,.3,b,.14,c.blossom); }
  label('龍騰斷橋',x,2.7,z); }
for(const [i,j] of [[0,1],[2,1],[9,1],[11,1],[0,3],[10,3]]){ claim(i,j,1,2); for(let k=0;k<12;k++){ const a=X(i)+(rnd()-.5)*.8,b=X(j+.5)+(rnd()-.5)*1.8; cyl(a,0,b,.025,.03,.16,brown,5); ball(a,.27,b,.14,k%2?c.blossom:green); } }
rail(7,0x2f76c4,false); label('舊山線',X(11),.9,X(7));
{ const {x,z}=plot(1,9,3,3,stone); box(x,.04,z-.4,2.4,.12,.7,c.rock); box(x,.16,z-.4,1.5,.45,.55,c.wood); gable(x,.61,z-.4,1.8,.4,.9,c.black); box(x,.16,z-.12,.3,.3,.02,winMat);
  for(let k=-1;k<2;k+=2) box(x+k*.5,.28,z-.12,.28,.18,.02,winMat); trees(x,z+.9,2.6,.8,12); label('勝興車站',x,1.4,z-.4); }
{ const {x,z}=plot(5,9,3,3,green); cyl(x,.04,z,1.2,1.2,.3,c.brick,32); cyl(x,.34,z,1.3,1.1,.22,c.slate,32); cyl(x,.2,z,.65,.65,.38,c.sand,32);
  for(let k=0;k<18;k++){ const a=k/18*6.283; box(x+Math.cos(a)*1.19,.14,z+Math.sin(a)*1.19,.11,.1,.11,winMat); } label('客家圓樓',x,1.3,z); }
{ const {x,z}=plot(9,9,3,3,c.field); for(let a=0;a<6;a++) for(let b=0;b<6;b++) ball(x-1.1+a*.44,.13,z-1.1+b*.44,.1,(a+b)%2?green:green2); for(let k=0;k<14;k++) ball(x+(rnd()-.5)*2.2,.23,z+(rnd()-.5)*2.2,.045,red); label('大湖草莓園',x,.9,z); }
crossRoad(4,9,11); cars(8,6); fill(()=>false,undefined,.55);

}};
