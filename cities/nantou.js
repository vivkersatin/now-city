import kit from './kit.js';
export default { name:'南投縣', lat:23.9, lon:120.69, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

road(9);
claim(0,0,12,2); for(const [i,r,h] of [[.5,1.2,2.2],[2.4,1.1,1.7],[4.2,1,2.0],[6.2,1.2,1.5],[8.2,1.1,2.1],[10.4,1.2,2.4]]) mountain(X(i),X(.6),r,h,i%4<2?green:green2);
sea(2,3,7,5); label('日月潭',X(5.5),.5,X(6.8));
rocks(X(5),X(5),.42,.4,green); pines(X(5),X(5),.35,.35,4,.7,.3); label('拉魯島',X(5),1.2,X(5)); boats(6,2,.8); boats(7,1,.8);
{ const {x,z}=plot(9,3,3,4,green); mountain(x+.2,z-.2,1.45,1.7,green2); pagoda(x+.2,1.5,z-.2,7,.3); pines(x,z+1.5,2.6,.8,14); label('慈恩塔',x+.2,4.0,z-.2); }
{ const {x,z}=plot(0,2,2,3,green); temple(x,.04,z,1.0); trees(x,z+1.1,1.8,.4,6); label('文武廟',x,1.6,z); }
{ const a=new THREE.Vector3(X(.8),1.3,X(6)), b=new THREE.Vector3(X(8.8),2.2,X(2.2));
  for(const p of [a,b]) cyl(p.x,0,p.z,.05,.09,p.y+.1,steel,8);
  const dir=b.clone().sub(a); put(new THREE.BoxGeometry(dir.length(),.015,.015).rotateZ(Math.atan2(dir.y,Math.hypot(dir.x,dir.z))).rotateY(Math.atan2(-dir.z,dir.x)),c.black,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  for(let k=0;k<4;k++){ const g=new THREE.Group(); part(g,.2,.18,.2,M([0xd9483b,0xf0b53c,0x3c6ea8,0x4fa97a][k]),0,-.18,0); part(g,.205,.06,.205,winMat,0,-.15,0); part(g,.02,.12,.02,c.black,0,-.03,0); scene.add(g);
    movers.push(t=>{ const u=(t*.04+k/4)%1; g.position.lerpVectors(a,b,u<.5?u*2:2-u*2); }); }
  label('日月潭纜車',X(2.6),2.0,X(5.2)); }
{ const {x,z}=plot(1,10,4,2,c.field); house(x-1.3,z-.3,white,c.temple,1.2); turbine(x+1.5,z-.3,1.2);
  for(let k=0;k<16;k++){ const px=x+(rnd()-.5)*3, pz=z+(rnd()-.3)*1.2; box(px,.07,pz,.15,.1,.1,white); box(px+.09,.12,pz,.07,.07,.07,c.black); } label('清境農場',x,1.5,z); }
{ const {x,z}=plot(7,10,4,2,green); for(let a=0;a<8;a++) for(let b=0;b<4;b++) ball(x-1.7+a*.48,.12,z-.6+b*.4,.11,(a+b)%2?c.pine:green); label('茶園',x,.8,z); }
crossRoad(6,10,11); cars(9,6); flyover(); fill(()=>false,undefined,.6);

}};
