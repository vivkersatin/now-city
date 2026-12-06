import auto from './auto.js';
/* 對照用：現行自動組裝（清單不含地形） */
export default auto({name:'雪梨・現在的做法', lat:-33.8688, lon:151.2093, tz:'Australia/Sydney', water:3, density:'high',
  items:[['opera','雪梨歌劇院'],['archbridge','雪梨港灣大橋'],['needle','雪梨塔'],['wheel','月亮公園'],['museum','海事博物館'],['park','皇家植物園']].map(([type,label])=>({type,label}))});
