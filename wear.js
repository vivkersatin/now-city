/* 共用的天氣說明與穿衣建議：主頁（index.html）與 iPhone Scriptable 小工具（scriptable/now-city-wear.js）用同一份，規則只改這裡。
   瀏覽器：<script src="wear.js"> 後用 NowWear；Scriptable：下載後以 new Function 載入（見小工具腳本） */
(function(root){
  /* WMO 天氣碼 → [圖示, 中文, 分類] */
  function describe(code){
    if(code===0) return ['☀️','晴','clear'];
    if(code<=2) return ['🌤️','多雲時晴','partly'];
    if(code===3) return ['☁️','陰天','cloudy'];
    if(code===45||code===48) return ['🌫️','有霧','fog'];
    if(code>=95) return ['⛈️','雷雨','rain'];
    if((code>=71&&code<=77)||code===85||code===86) return ['🌨️','下雪','snow'];
    if(code>=51) return ['🌧️','下雨','rain'];
    return ['☁️','多雲','cloudy'];
  }
  /* 一句穿衣建議。x：{feel 體感°C, umbrella 近幾小時有雨, uv, aqi} */
  function advice(x){
    if(!x || !Number.isFinite(x.feel)) return '';
    const f = x.feel, wear = f<14?'穿厚外套保暖':f<20?'帶件外套':f<28?'輕便衣物即可':'穿透氣衣物';
    let t = (x.umbrella?'帶傘，':'今天')+wear;
    if(x.uv>=6) t += '，記得防曬';
    if(x.aqi>100) t += '，空氣不佳可戴口罩';
    return t;
  }
  /* 「體感 24° · 溼度 70% · UV 6」各段（UV 低於 1 不顯示） */
  function bits(x){
    const b = [];
    if(!x) return b;
    if(Number.isFinite(x.feel)) b.push(`體感 ${Math.round(x.feel)}°`);
    if(Number.isFinite(x.hum)) b.push(`溼度 ${Math.round(x.hum)}%`);
    if(Number.isFinite(x.uv) && x.uv>=1) b.push(`UV ${Math.round(x.uv)}`);
    return b;
  }
  /* 近四小時有沒有雨（機率≥50% 或雨量≥0.3mm），hours：[{p, mm}] */
  const wet = hours => hours.some(h=>h.p>=50 || h.mm>=0.3);
  const api = {describe, advice, bits, wet};
  if(typeof module==='object' && module && module.exports) module.exports = api;
  root.NowWear = api;
})(typeof globalThis!=='undefined' ? globalThis : this);
