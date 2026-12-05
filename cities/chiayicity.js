import kit from './kit.js';
export default { name:'嘉義市', lat:23.48, lon:120.45, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

road(4); road(8); crossRoad(5,0,11);
{ const {x,z}=plot(1,0,4,4,green); const bark=M(0x9a7650); flood(bark,0xffc070,.45);
  for(let k=0;k<14;k++) cyl(x,.04+k*.24,z,.3+.22*Math.pow(1-k/13,2)+(k>11?.08*(k-11):0),.3+.22*Math.pow(1-(k-1)/13,2)+(k>11?.08*(k-12):0),.24,bark,10);
  for(let k=0;k<10;k++){ const a=k*.628; box(x+Math.cos(a)*.33,.5,z+Math.sin(a)*.33,.05,2.8,.05,M(0x7c5c3c)); }
  box(x+.02,1.2,z+.31,.09,2.0,.04,winMat); for(const s of [-.24,.24]) put(new THREE.ConeGeometry(.17,.62,6),bark,x+s,3.7,z,0,0,-s*1.3);
  cyl(x,3.4,z,.04,.12,.35,gold,6); trees(x-1.4,z,.9,3.4,18); trees(x+1.4,z,.9,3.4,18); trees(x,z+1.4,2,.7,8); label('射日塔',x,4.5,z); }
{ const {x,z}=plot(6,5,5,3,c.sand);
  for(let a=0;a<4;a++) for(let b=0;b<2;b++){ const px=x-1.8+a*1.2, pz=z-.65+b*1.25; box(px,.04,pz,.85,.34,.58,c.wood); gable(px,.38,pz,1.0,.28,.8,c.black); box(px,.04,pz+.292,.2,.24,.01,winMat); for(const s of [-.27,.27]) box(px+s,.14,pz+.292,.18,.14,.01,winMat); }
  trees(x,z,4.6,.2,10); label('檜意森活村',x,1.2,z); }
{ const {x,z}=plot(0,5,4,3,stone); cyl(x,.04,z,1.35,1.35,.03,road_,32); cyl(x,.07,z,.8,.8,.08,c.cream,32); cyl(x,.15,z,.68,.68,.02,water,32); cyl(x,.07,z,.09,.13,.65,c.cream,10); ball(x,.8,z,.13,gold);
  const N=60, pos=new Float32Array(N*3), g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xdff4ff,size:2.5,sizeAttenuation:false})); pts.frustumCulled=false; scene.add(pts);
  movers.push(t=>{ for(let k=0;k<N;k++){ const u=(t*.8+k/N*7)%1, a=k*.628; pos.set([x+Math.cos(a)*u*.6,.72+u*.8-u*u*1.4,z+Math.sin(a)*u*.6],k*3); } g.attributes.position.needsUpdate=true; }); label('中央噴水池',x,1.4,z); }
rail(11,0xc8372d,false); label('阿里山鐵路起點',X(10),.9,X(11));
{ const {x,z}=plot(7,0,4,4,stone); box(x,.04,z-.5,2.8,.6,1.0,c.cream); gable(x,.64,z-.5,3.0,.35,1.2,c.slate); for(let k=0;k<9;k++) box(x-1.2+k*.3,.14,z+.005,.14,.32,.02,winMat); temple(x,.04,z+1.1,1.0); label('嘉義車站',x,1.5,z-.5); }
cars(4); cars(8); flyover(); fill((i,j)=>j>8&&j<11);

}};
