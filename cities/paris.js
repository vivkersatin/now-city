import auto from './auto.js';
export default auto({
  name:'巴黎', lat:48.85, lon:2.35, tz:'Europe/Paris', water:2, density:'low',
  items:[
    {type:'lattice', label:'艾菲爾鐵塔'},
    {type:'arch',    label:'凱旋門'},
    {type:'church',  label:'聖母院'},
    {type:'museum',  label:'羅浮宮'},
    {type:'dome',    label:'傷兵院'},
    {type:'park',    label:'盧森堡公園'},
    {type:'bridge',  label:'塞納河橋', color:'#d9cfbb'}
  ]
});
