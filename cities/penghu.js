import kit from './kit.js';
export default { name:'澎湖縣', lat:23.57, lon:119.58, build(E){
const {THREE,scene,M,put,box,cyl,ball,roof,X,claim,label,rnd,tree,windows,building,mountain,sea,part,movers,flood,road,crossRoad,cars,boats,rail,ferris,plane,airport,flyover,fill,winMat,lampMat,white,stone,red,orange,blue,green,green2,brown,road_,pave,water,steel,gold} = E;
const K=kit(E), {c,glow,lantern,plot,trees,pines,gable,house,minnan,temple,pagoda,lighthouse,turbine,rocks,columns,bridge,suspension,cranes,containers,ship,rice,balloon,loopTrain,skyLanterns,fireworks}=K;

sea(0,5,12,7); road(2);
{ const x=X(4.5), z=X(8.2), shallow=M(0x79d2cc,{roughness:.1,metalness:.3,flatShading:false}); cyl(x,-.06,z,2.9,3.0,.06,shallow,40);
  const heart=(cx,cz,s)=>{ for(let k=0;k<70;k++){ const t=k/70*6.283, hx=16*Math.pow(Math.sin(t),3)/16, hz=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16;
      const a=Math.PI/4, px=cx+s*(hx*Math.cos(a)+hz*Math.sin(a)), pz=cz+s*(-hx*Math.sin(a)+hz*Math.cos(a)); ball(px,.06,pz,.11,c.basalt); } };
  heart(x-.45,z+.35,1.15); heart(x+.75,z-.65,.85); label('雙心石滬',x,.9,z+.3); }
{ box(X(9.5),0,X(8.2),2.8,.2,3.0,c.sand); columns(X(9.3),X(7.4),2.0,1.0,1.5,c.basalt,.2); columns(X(10.4),X(8.6),.7,1.0,1.0,c.basalt,.2); claim(8,7,4,3); label('大菓葉玄武岩',X(9.3),2.2,X(7.4)); }
{ box(X(1),.16,X(5.2),.45,.07,2.4,road_); for(let k=0;k<7;k++) box(X(1),-.1,X(4.2+k*.35),.5,.28,.09,stone); for(const s of [-.22,.22]) box(X(1)+s,.23,X(5.2),.025,.1,2.4,white); label('跨海大橋',X(1),.9,X(5.5)); }
{ const {x,z}=plot(2,0,3,2,stone); temple(x,.04,z,1.2); label('天后宮',x,1.7,z); }
{ const {x,z}=plot(9,3,3,2,green); lighthouse(x+.4,.04,z,1.5); house(x-.8,z,white,c.temple,1.0); label('漁翁島燈塔',x+.4,2.4,z); }
for(const [i,j] of [[0,0],[6,0],[9,0],[6,3]]){ const {x,z}=plot(i,j,i===0?2:3,2,green2);
  for(let k=0;k<4;k++) house(x-(i===0?.55:.9)+(k%2)*(i===0?.8:1.1)+rnd()*.3,z-.45+Math.floor(k/2)*.85,k%2?c.cream:M(0xb9b2a4),c.temple,1.0);
  for(let k=0;k<3;k++) box(x,.04,z-.9+k*.9,i===0?1.8:2.6,.12,.08,c.rock); }
turbine(X(5),X(0),1.9,0); turbine(X(5.3),X(1),1.6,1); claim(5,0,1,2);
for(const [i,j,col] of [[2.5,5.6,0x2d4a6b],[7,6,0x9c3b34],[7.6,11,0xc8964a],[11,11,0x2f76c4],[0,10,0x9c3b34]]) ship(X(i),X(j),.55,col);
boats(11,2,.8); fireworks(X(5),3.6,X(4)); cars(2,5); flyover(); fill(()=>false,[0xf1eee6,0xd8b9a0,0xe4d3a1,0xb9b2a4],.35);

}};
