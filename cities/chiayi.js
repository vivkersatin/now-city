import kit from './kit.js';
export default { name:'嘉義縣', lat:23.45, lon:120.29, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

road(9);
claim(0,0,9,3); for(const [i,r,h] of [[.8,1.4,3.0],[2.9,1.3,2.4],[5,1.5,3.4],[7.2,1.3,2.5]]) mountain(X(i),X(.8),r,h,i<4?green:green2);
pines(X(4),X(2.4),9,1.2,60,1.1); label('阿里山',X(5),4.0,X(.8));
{ const cm=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.72,roughness:1,depthWrite:false});
  for(let k=0;k<14;k++){ const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.45+rnd()*.3,2),cm); m.scale.y=.38; scene.add(m); const bx=X(rnd()*8), bz=X(1.4+rnd()*1.6);
    movers.push(t=>{ m.position.set(bx+.5*Math.sin(t*.15+k),.9+.08*Math.sin(t*.4+k),bz); }); } label('雲海',X(1),1.6,X(2.8)); }
{ const {x,z}=plot(1,4,6,4,green); loopTrain([[x-2.6,.15,z-.9],[x-.8,.15,z-1.5],[x+2.4,.15,z-1.1],[x+2.6,.15,z+.7],[x+.6,.15,z+1.5],[x-2.3,.15,z+1.1]],0xc8372d,5,.04);
  for(const [a,b,h] of [[-1.3,0,2.2],[0,.35,2.7],[1.2,-.15,1.9]]){ cyl(x+a,.04,z+b,.13,.24,h,brown,9); for(let k=0;k<4;k++) cyl(x+a,.04+h*.55+k*.28,z+b,0,.55-k*.1,.45,c.pine,9); }
  pines(x,z,3.4,1.6,18,.9); label('神木與小火車',x,3.6,z+.35); }
{ const {x,z}=plot(8,3,4,4,green2); box(x,.04,z+1.2,3.6,.03,1.1,water);
  const dk=M(0x59636b,{metalness:.55,roughness:.35}); flood(dk,0x7fa8ff,.35);
  for(const [h,zz,ph] of [[.85,-.55,0],[.6,.15,1.7]]){ const g=new THREE.BoxGeometry(3.2,h,.62,30,1,2), p=g.attributes.position;
    for(let k=0;k<p.count;k++){ const a=p.getX(k); p.setZ(k,p.getZ(k)+.38*Math.sin(a*1.7+ph)); if(p.getY(k)>0) p.setY(k,p.getY(k)-h*.4*Math.pow(a/1.6,2)); }
    g.computeVertexNormals(); put(g,dk,x,h/2+.04,z+zz); }
  bridge(x+.8,z+1.2,1.3,'z',c.cream,1,.06); label('故宮南院',x,1.6,z-.3); }
{ const {x,z}=plot(1,10,3,2,stone); cyl(x,.04,z,.7,.75,.1,c.cream,24); cyl(x,.14,z,.06,.2,1.3,white,12); put(new THREE.TorusGeometry(.3,.035,8,32),gold,x,1.75,z,Math.PI/4,.4); ball(x,1.75,z,.14,gold); label('北回歸線標塔',x,2.5,z); }
for(const [i,j] of [[7,10]]){ const {x,z}=plot(i,j,4,2,c.field); rice(x,z,3.6,1.8); }
sea(10,7,2,2); lighthouse(X(9),0,X(7.5),.9); claim(9,7,1,2); label('布袋港',X(10.5),.8,X(7.5)); ship(X(10.5),X(7),.6); ship(X(10.5),X(8),.5,0x2d4a6b);
crossRoad(5,10,11); cars(9,6); flyover(); fill(()=>false,undefined,.55);

}};
