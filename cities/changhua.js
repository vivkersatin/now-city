import kit from './kit.js';
export default { name:'彰化縣', lat:24.08, lon:120.54, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,0,1,12); road(4); road(8);
{ const {x,z}=plot(7,0,5,4,green); mountain(x+1.6,z-.8,1.0,1.1,green2); mountain(x-1.7,z-.9,.9,.9,green);
  cyl(x,.04,z,1.05,1.6,.8,green,24); cyl(x,.84,z,.85,.95,.14,stone,24); cyl(x,.98,z,.6,.7,.16,c.cream,16);
  const bud=M(0x3f464d,{metalness:.4,roughness:.5}); flood(bud,0xffd27a,.3);
  put(new THREE.SphereGeometry(.5,16,8).scale(1.1,.34,.85),bud,x,1.28,z+.05); put(new THREE.CylinderGeometry(.22,.34,.62,12),bud,x,1.64,z-.05);
  for(const s of [-.25,.25]) put(new THREE.CylinderGeometry(.07,.1,.5,8),bud,x+s,1.57,z+.08,0,-.45,s*1.3);
  ball(x,2.14,z-.03,.19,bud); ball(x,2.33,z-.04,.09,bud); trees(x,z+1.45,4,.6,14); label('八卦山大佛',x,2.8,z); }
{ const {x,z}=plot(2,0,4,4,stone); cyl(x,.04,z+.5,.62,.62,.04,c.black,32);
  for(let k=0;k<7;k++){ const a=Math.PI*(1.05+k*.15), ry=-a;
    box(x+Math.cos(a)*1.55,.04,z+.5+Math.sin(a)*1.55,.7,.5,.62,c.brick,ry); box(x+Math.cos(a)*1.55,.54,z+.5+Math.sin(a)*1.55,.76,.08,.68,c.slate,ry);
    box(x+Math.cos(a)*.98,.04,z+.5+Math.sin(a)*.98,.7,.025,.1,c.rock,ry); }
  const turn=new THREE.Group(); turn.position.set(x,.12,z+.5); part(turn,1.15,.05,.2,c.rock); part(turn,.62,.24,.18,c.black,0,.14,0); part(turn,.2,.16,.185,c.temple,-.24,.22,0); scene.add(turn);
  movers.push(t=>{ turn.rotation.y=t*.3; }); label('扇形車庫',x,1.2,z-.7); }
{ const {x,z}=plot(2,5,4,3,stone); temple(x-.8,.04,z-.4,1.15); for(let k=0;k<5;k++){ house(x+.45+(k%2)*.6,z-1+Math.floor(k/2)*.7,M(0xb05a40),c.slate,.95); }
  for(let k=0;k<6;k++) house(x-1.6+k*.6,z+1.0,M(0xc9785a),c.temple,.8); label('鹿港天后宮',x-.8,1.7,z-.4); }
lighthouse(X(1),0,X(10),1.7,c.black); claim(1,9,1,3); label('王功燈塔',X(1),2.5,X(10));
for(const [i,j] of [[3,9],[7,9],[7,5]]){ const {x,z}=plot(i,j,3,3,c.field); rice(x,z,2.5,2.5); }
for(let j=0;j<6;j++) ship(X(0),X(j*2+.6),.35,0x2d4a6b);
crossRoad(6,5,11); cars(4); cars(8,7); fill(()=>false,undefined,.3);

}};
