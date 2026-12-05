import kit from './kit.js';
export default { name:'花蓮縣', lat:23.98, lon:121.6, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(10,0,2,12); road(7);
{ const {x,z}=plot(0,0,8,5,green);
  const cliff=(px,pz,w,h,d)=>{ const g=new THREE.BoxGeometry(w,h,d,6,8,8), p=g.attributes.position;
    for(let k=0;k<p.count;k++){ const f=Math.sin(p.getY(k)*7+p.getZ(k)*5)*.1+Math.sin(p.getZ(k)*11)*.07; p.setX(k,p.getX(k)+f*w*.5); if(p.getY(k)>h*.45) p.setY(k,p.getY(k)+.22*Math.sin(p.getZ(k)*4+p.getX(k)*3)); }
    g.computeVertexNormals(); put(g,c.marble,px,h/2+.04,pz);
    box(px,h-.12,pz,w*.9,.36,d*.94,green); for(let k=0;k<10;k++) rocks(px+(rnd()-.5)*w*.8,pz+(rnd()-.5)*d*.85,.28,.22,k%2?green:c.pine,h+.14); };
  cliff(x-2.6,z,1.9,2.7,4.6); cliff(x+.9,z-.3,2.2,2.2,3.9);
  box(x-.85,.04,z,1.05,.05,4.9,M(0x4fb0b4,{roughness:.1,metalness:.3}));
  pines(x-2.7,z,1.4,4,22,.8,2.75); pines(x+1,z-.3,1.6,3.2,18,.8,2.28);
  for(let k=0;k<6;k++) rocks(x-.85+(rnd()-.5)*.6,z-2+k*.8,.14,.12,c.marble);
  box(x+.1,1.0,z+1.55,.8,.1,.55,c.rock); box(x+.15,1.1,z+1.55,.5,.25,.34,c.temple); roof(x+.15,1.35,z+1.55,.72,.24,.52,c.tile);
  put(new THREE.BoxGeometry(.07,1.0,.18),M(0xeaf8ff,{emissive:0x335577}),x-.24,.52,z+1.55); label('太魯閣',x-2.6,3.4,z); label('長春祠',x+.2,2.0,z+1.55); }
for(let j=0;j<5;j++){ const x=X(9), z=X(j); claim(9,j); rocks(x,z,.55,1.15+(j%2)*.4,c.rock); pines(x-.15,z,.4,.6,5,.8,1.1+(j%2)*.35); } label('清水斷崖',X(9),2.5,X(2));
for(let j=7;j<12;j++){ box(X(9.35),0,X(j),.3,.05,1,c.rock); for(let k=0;k<10;k++) ball(X(9.2+rnd()*.4),.07,X(j-.5+rnd()),.055,k%2?white:stone); } label('七星潭',X(9.6),.7,X(10));
rail(6,0x2f76c4,false);
{ const {x,z}=plot(1,9,3,3,stone); temple(x,.04,z,1.3); label('勝安宮',x,1.8,z); }
{ const {x,z}=plot(5,9,3,3,c.field); rice(x,z,2.6,2.6); balloon(x,1.7,z,0xf0b53c,.7); label('縱谷',x,.8,z+.8); }
ship(X(10.6),X(4),1.0,0x2d4a6b); ship(X(11),X(8),.6);
{ const wm=M(0x55565c); const whale=new THREE.Group(), body=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),wm); body.scale.set(.7,.6,1.9); whale.add(body); part(whale,.34,.03,.12,wm,0,.02,-.45); scene.add(whale);
  movers.push(t=>{ const u=t*.3; whale.position.set(X(10.7),-.12+.35*Math.max(0,Math.sin(u*2.4)),X(5.5)+3*Math.sin(u*.35)); whale.rotation.x=-.4*Math.cos(u*2.4); }); label('賞鯨',X(11),.8,X(6)); }
crossRoad(4,8,11); cars(7,7); flyover(); fill(()=>false,undefined,.45);

}};
