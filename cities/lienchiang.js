import kit from './kit.js';
export default { name:'連江縣', lat:26.16, lon:119.95, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,7,12,5); road(5);
{ const {x,z}=plot(0,0,7,5,green); const gr=M(0xaaa79c), gr2=M(0x918d83); flood(gr,0xffd6a0,.2);
  mountain(x-2.6,z-1.7,1.2,2.5,green); mountain(x+2.4,z-1.8,1.1,1.9,green2);
  for(let k=0;k<4;k++){ const y=.04+k*.42, w=5.6-k*.9, zz=z+1.7-k*1.05; if(k) box(x,.04,zz,w,y-.04,1.05,k%2?c.rock:gr2);
    for(let h=0;h<7-k;h++){ const px=x-w/2+.45+h*(w-.9)/(6-k||1), hh=.32+rnd()*.14; box(px,y,zz,.55,hh,.5,(h+k)%2?gr:gr2); gable(px,y+hh,zz,.62,.2,.6,h%3?c.temple:c.slate);
      box(px-.12,y+.1,zz+.252,.09,.11,.01,winMat); box(px+.13,y+.1,zz+.252,.09,.11,.01,winMat); } }
  label('芹壁聚落',x,2.7,z); }
{ const {x,z}=plot(8,0,4,3,green); rocks(x,z,1.2,.9,c.rock); lighthouse(x,.8,z,1.4); label('東引燈塔',x,3.0,z); }
{ const {x,z}=plot(8,3,3,2,green); cyl(x,.04,z,.75,.9,.25,stone,16); const jade=M(0xf4f6f2); flood(jade,0xffedc0,.5);
  cyl(x,.29,z,.14,.4,1.15,jade,14); ball(x,1.6,z,.17,jade); put(new THREE.ConeGeometry(.2,.2,10),gold,x,1.82,z); put(new THREE.TorusGeometry(.26,.02,6,24),gold,x,1.65,z-.08,Math.PI/4);
  for(const s of [-.2,.2]) put(new THREE.ConeGeometry(.15,.6,8),jade,x+s,.98,z+.05,0,0,s*1.6); label('媽祖神像',x,2.4,z); }
{ const {x,z}=plot(8,6,3,1,null); box(x,0,z,2.8,.55,1.2,c.rock); for(const s of [-.65,.65]){ put(new THREE.CircleGeometry(.36,20,0,Math.PI),M(0x16222c),x+s,.08,z+.61); } label('北海坑道',x,1.2,z); }
for(let k=0;k<26;k++) rocks(X(rnd()*11),X(6.5+rnd()*.35),.18+rnd()*.12,.16,c.rock);
{ const blue1=glow(0x35d8ff,2.6); blue1.color.set(0x6fc4d8); for(let k=0;k<150;k++){ const px=X(rnd()*7), pz=X(6.9+rnd()*rnd()*1.6); ball(px,-.04,pz,.025+rnd()*.035,blue1); } label('藍眼淚',X(2),.6,X(7.8)); }
rocks(X(10),X(10),.7,.8,c.rock); pines(X(10),X(10),.5,.5,5,.8,.65); rocks(X(2),X(10.6),.45,.45,c.rock);
for(const [i,j,col] of [[4,8.6,0x2d4a6b],[8,9,0x9c3b34],[5.5,11,0xc8964a]]) ship(X(i),X(j),.7,col); boats(10,2);
cars(5,4); flyover(); fill(()=>false,[0xaaa79c,0xd8d3c4,0xc98f72,0xf1eee6],.45);

}};
