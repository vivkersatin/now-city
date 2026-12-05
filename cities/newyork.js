import auto from './auto.js';
/* 只有清單，沒有任何座標 */
export default auto({
  name:'紐約', lat:40.71, lon:-74.01, tz:'America/New_York', water:4, density:'high',
  items:[
    {type:'statue',  label:'自由女神像'},
    {type:'bridge',  label:'布魯克林大橋', color:'#b98d6c'},
    {type:'spire',   label:'帝國大廈'},
    {type:'glass',   label:'世貿一號大樓'},
    {type:'crown',   label:'克萊斯勒大廈'},
    {type:'park',    label:'中央公園'},
    {type:'screens', label:'時代廣場'},
    {type:'museum',  label:'大都會博物館'}
  ]
});
