import kit from './kit.js';
export default { name:'雲林縣', lat:23.71, lon:120.54, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,2,12,2); rail(8,0xf0802a); road(5); label('高鐵',X(11),1.0,X(8));
{ box(X(3.5),.1,X(2.5),.5,.07,2.8,road_); for(let k=0;k<7;k++){ const z=X(1.3+k*.4); for(const s of [-.27,.27]){ box(X(3.5)+s,.17,z,.04,.5,.04,red); put(new THREE.BoxGeometry(.035,.62,.035),red,X(3.5)+s,.42,z+.2,0,k%2?.7:-.7); } }
  for(const s of [-.27,.27]) box(X(3.5)+s,.67,X(2.5),.045,.05,2.9,red); label('西螺大橋',X(3.5),1.4,X(2.5)); }
boats(3,2,.7);
{ const {x,z}=plot(1,9,4,3,stone); temple(x,.04,z-.35,1.65); for(const s of [-1.55,1.55]) pagoda(x+s,.04,z-.35,3,.28); for(let k=0;k<8;k++) ball(x-1.4+k*.4,.5,z+.8,.07,lantern); box(x,.57,z+.8,3.0,.015,.015,c.black); label('北港朝天宮',x,2.2,z-.35); }
{ const {x,z}=plot(8,6,4,2,green); ferris(x-.9,z,1.6,.85); box(x+.9,.04,z,1.2,.5,1.0,M(0xe7a7a0)); roof(x+.9,.54,z,1.4,.4,1.2,c.temple);
  const ride=new THREE.Group(); ride.position.set(x+.9,1.5,z+.5); for(let k=0;k<6;k++){ const a=k*1.047; part(ride,.14,.12,.14,M([0xd9483b,0xf0b53c,0x3c6ea8][k%3]),Math.cos(a)*.45,0,Math.sin(a)*.45); } part(ride,.95,.02,.02,steel); scene.add(ride); movers.push(t=>{ ride.rotation.y=t*1.2; });
  cyl(x+.9,.04,z+.5,.035,.05,1.5,steel,8); label('劍湖山',x,2.8,z); }
{ const {x,z}=plot(6,9,3,3,stone); box(x,.04,z-.4,2.2,.65,.9,c.brick); gable(x,.69,z-.4,2.4,.4,1.1,c.slate); for(const s of [-.6,.6]) cyl(x+s,.5,z-.9,.09,.13,1.4,c.rock,10);
  loopTrain([[x-1.15,.1,z+.45],[x+1.15,.1,z+.45],[x+1.15,.1,z+1.15],[x-1.15,.1,z+1.15]],0xf0b53c,3,.07); label('虎尾糖廠',x,2.2,z-.4); }
for(const [i,j,w] of [[0,0,3],[5,0,3],[9,0,3],[9,9,3]]){ const {x,z}=plot(i,j,w,j===0?2:3,c.field); rice(x,z,w-.4,j===0?1.8:2.6); }
crossRoad(5,6,11); cars(5,8); flyover(); fill(()=>false,undefined,.35);

}};
