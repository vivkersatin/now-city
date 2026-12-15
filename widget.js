// 此刻 now-city 小工具（Scriptable）
// 桌面小工具：小／中尺寸；鎖定畫面：矩形、圓形、單行。點一下會開啟「此刻」網頁。
// 天色用太陽高度計算，和網頁同一套：日出偏粉金、日落偏紫橘。
// 體感穿衣模式：小工具「參數」填 wear（或 穿衣），改顯示體感溫度、濕度、UV 和一句穿衣建議（規則與網頁共用 wear.js）；點一下直達該城市的 3D。
const SITE = 'https://vivkersatin.github.io/now-city/';

// ---------- 純計算（可在電腦上測試） ----------
const TW = [['臺北市',25.04,121.56,'taipei'],['新北市',25.01,121.47,'newtaipei'],['桃園市',24.99,121.30,'taoyuan'],['臺中市',24.16,120.65,'taichung'],['臺南市',22.99,120.19,'tainan'],['高雄市',22.62,120.31,'kaohsiung'],['基隆市',25.13,121.74,'keelung'],['新竹市',24.81,120.97,'hsinchucity'],['新竹縣',24.83,121.01,'hsinchu'],['苗栗縣',24.56,120.82,'miaoli'],['彰化縣',24.08,120.54,'changhua'],['南投縣',23.90,120.69,'nantou'],['雲林縣',23.71,120.54,'yunlin'],['嘉義市',23.48,120.45,'chiayicity'],['嘉義縣',23.46,120.29,'chiayi'],['屏東縣',22.68,120.49,'pingtung'],['宜蘭縣',24.73,121.76,'yilan'],['花蓮縣',23.98,121.60,'hualien'],['臺東縣',22.76,121.14,'taitung'],['澎湖縣',23.57,119.58,'penghu'],['金門縣',24.45,118.38,'kinmen'],['連江縣',26.16,119.95,'lienchiang']];
const toTai = t => String(t||'').replace(/台/g,'臺');
const km = (la1,lo1,la2,lo2) => Math.hypot(la1-la2,(lo1-lo2)*Math.cos(la1*Math.PI/180))*111;

function sunAlt(lat,lon,ms){
  const R=Math.PI/180, n=(ms-Date.UTC(2000,0,1,12))/864e5;
  const L=(280.460+.9856474*n)%360, g=((357.528+.9856003*n)%360)*R;
  const lam=(L+1.915*Math.sin(g)+.020*Math.sin(2*g))*R, eps=(23.439-4e-7*n)*R;
  const dec=Math.asin(Math.sin(eps)*Math.sin(lam)), ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam));
  const gmst=(18.697374558+24.06570982441908*n)%24, H=(gmst*15+lon)*R-ra, p=lat*R;
  return Math.asin(Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(H))/R;
}
function glowOf(alt){
  if(alt<-7 || alt>12) return 0;
  const x = alt<0 ? (alt+7)/7 : 1-alt/12;
  return x*x*(3-2*x);
}
function hexMix(a,b,k){
  const f=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), x=f(a), y=f(b);
  return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('');
}
const GREY_CODES = c => c===3 || c===45 || c===48 || (c>=51&&c<=67) || (c>=71&&c<=77) || (c>=80&&c<=86) || c>=95;
function describe(c){
  if(c===0) return ['☀️','晴'];
  if(c===1||c===2) return ['🌤️','多雲時晴'];
  if(c===3) return ['☁️','陰天'];
  if(c===45||c===48) return ['🌫️','霧'];
  if(c>=51&&c<=57) return ['🌦️','毛毛雨'];
  if((c>=61&&c<=67)||(c>=80&&c<=82)) return ['🌧️','下雨'];
  if((c>=71&&c<=77)||c===85||c===86) return ['❄️','下雪'];
  if(c>=95) return ['⛈️','雷雨'];
  return ['⛅','多雲'];
}
// 回傳 {top,mid,bot,ink,night,phase}
function skyColors(lat,lon,code,ms){
  const grey = GREY_CODES(code);
  const a = sunAlt(lat,lon,ms), g = glowOf(a), rising = sunAlt(lat,lon,ms+6e5) > a;
  const base = { day: grey?['#a9b7c4','#d3dbe2']:['#9fc6e8','#e2eef6'], night: grey?['#1d2430','#3a4554']:['#0f1b36','#33476b'] };
  const warm = { dawn: grey?['#a9aecb','#e0b8bd','#f6d6b0']:['#8fa0d8','#f4aab8','#ffd9a0'],
                 dusk: grey?['#968fb4','#d49aaa','#f0a77c']:['#8c84c6','#e690a8','#ff9a5c'] };
  let top, mid, bot, phase;
  if(g>.02){
    const w = warm[rising?'dawn':'dusk'], k = Math.min(1,g*1.05), bb = base[a>0?'day':'night'];
    top = hexMix(bb[0],w[0],k); bot = hexMix(bb[1],w[2],k); mid = hexMix(hexMix(bb[0],bb[1],.5),w[1],k);
    phase = g>.12 ? (rising?'dawn':'dusk') : (a>0?'day':'night');
  }else{
    phase = a>0 ? 'day' : 'night';
    const c = base[phase]; top=c[0]; bot=c[1]; mid=hexMix(c[0],c[1],.5);
  }
  const night = phase==='night';
  return {top, mid, bot, night, phase, alt:a, ink: night ? '#eef3fb' : '#1f324a'};
}
const hhmm = (ms,off)=>{ const d=new Date(ms+off*1000); return String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0'); };
// 下一個日出／日落：{icon,label,time,sub}；極區沒有日出日落時回傳 null
function sunInfo(rise,set,off,now){
  if(!rise || !set) return null;
  if(now<rise) return {icon:'🌅', label:'日出', time:hhmm(rise,off), sub:`日落 ${hhmm(set,off)}`};
  if(now<set)  return {icon:'🌇', label:'日落', time:hhmm(set,off),  sub:`明天日出 ≈ ${hhmm(rise,off)}`};
  return {icon:'🌅', label:'明天日出', time:hhmm(rise,off), sub:`今天日落 ${hhmm(set,off)}`};
}
function nearestTW(lat,lon,within){
  let best=null, d=1e9;
  for(const c of TW){ const x=km(lat,lon,c[1],c[2]); if(x<d){ d=x; best=c; } }
  return d<=within ? best : null;
}

// ---------- 以下是 Scriptable 介面 ----------
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), 'now-city-cache.json');
const readCache = ()=>{ try{ return JSON.parse(fm.readString(cachePath)) || {}; }catch(e){ return {}; } };   // 第一次沒有檔案時 readString 會回傳 null
const writeCache = o=>{ try{ fm.writeString(cachePath, JSON.stringify(o)); }catch(e){} };

async function getPlace(cache){
  let lat, lon;
  try{ Location.setAccuracyToKilometer(); const l = await Location.current(); lat=l.latitude; lon=l.longitude; }
  catch(e){ lat = cache.lat ?? 25.04; lon = cache.lon ?? 121.56; }
  let name = cache.lat!=null && km(lat,lon,cache.lat,cache.lon)<3 ? cache.name : null;
  let key = null;
  try{
    const r = (await Location.reverseGeocode(lat,lon,'zh_TW'))[0] || {};
    const names = [r.administrativeArea, r.subAdministrativeArea, r.locality].filter(Boolean).map(toTai);
    const hit = TW.find(c=>names.includes(c[0]));
    if(hit){ name = hit[0]; key = hit[3]; }
    else name = r.locality || r.subAdministrativeArea || r.administrativeArea || r.country || name;
  }catch(e){}
  if(!key){ const n = nearestTW(lat,lon,60); key = n ? n[3] : 'generic'; }
  return {lat, lon, name: name || '目前位置', key};
}
async function getWeather(lat,lon,cache){
  try{
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code,apparent_temperature,relative_humidity_2m&hourly=precipitation_probability,precipitation,uv_index&daily=sunrise,sunset&timeformat=unixtime&forecast_days=1&timezone=auto`;
    const d = await new Request(u).loadJSON();
    const H = (d.hourly && d.hourly.time) || [], nowS = Date.now()/1000; let i0 = 0; for(let k=0;k<H.length;k++) if(H[k]<=nowS) i0 = k;
    const hrs = [0,1,2,3].filter(k=>i0+k<H.length).map(k=>({p:(d.hourly.precipitation_probability||[])[i0+k]||0, mm:(d.hourly.precipitation||[])[i0+k]||0}));
    return {feelRaw:d.current.apparent_temperature, uv:(d.hourly&&d.hourly.uv_index||[])[i0], hrs,
            temp:Math.round(d.current.temperature_2m), feel:Math.round(d.current.apparent_temperature), hum:d.current.relative_humidity_2m, code:d.current.weather_code,
            rise:d.daily&&d.daily.sunrise?d.daily.sunrise[0]*1000:null, set:d.daily&&d.daily.sunset?d.daily.sunset[0]*1000:null, off:d.utc_offset_seconds||0};
  }catch(e){ return cache.wx || null; }
}
/* 穿衣建議與網頁共用同一份規則（wear.js）：每次先抓最新的，抓不到就用上次存的；都沒有就回 null（穿衣模式改顯示提示） */
async function loadWear(){
  const p = fm.joinPath(fm.cacheDirectory(), 'now-city-wear.js');
  let src = null;
  try{ src = await new Request(SITE + 'wear.js').loadString(); if(src && src.includes('NowWear')) fm.writeString(p, src); else src = null; }catch(e){ src = null; }
  if(!src){ try{ src = fm.readString(p); }catch(e){ src = null; } }
  if(!src) return null;
  try{ const m = {exports:{}}; new Function('module','exports',src)(m, m.exports); return m.exports; }catch(e){ return null; }
}
async function getImage(key){
  const p = fm.joinPath(fm.documentsDirectory(), `now-city-${key}.png`);
  try{ const img = await new Request(`${SITE}img/${key}.webp`).loadImage(); fm.writeImage(p, img); return img; }
  catch(e){ try{ return fm.readImage(p); }catch(e2){ return null; } }
}

const cache = readCache() || {};
const place = await getPlace(cache);
const wx = await getWeather(place.lat, place.lon, cache);
const img = await getImage(place.key);
writeCache({lat:place.lat, lon:place.lon, name:place.name, wx});

const now = new Date();
const sky = skyColors(place.lat, place.lon, wx ? wx.code : 3, now.getTime());
const [icon, text] = wx ? describe(wx.code) : ['', '天氣暫時無法取得'];
const ink = new Color(sky.ink);
const dateStr = now.toLocaleDateString('zh-TW', {month:'long', day:'numeric', weekday:'short'});
const wxLine = wx ? `${icon} ${text} ${wx.temp}°C` : text;
const updated = now.toLocaleTimeString('zh-TW', {hour:'2-digit', minute:'2-digit', hour12:false});
const sun = wx ? sunInfo(wx.rise, wx.set, wx.off, now.getTime()) : null;
const bigText = sun ? `${sun.icon} ${sun.time}` : updated;                  // 大字：下一個日出／日落時間（不會過期）
const subText = sun ? `${sun.label} · ${sun.sub}` : '更新時間';

const WEAR_MODE = /wear|穿衣/i.test(String(args.widgetParameter||''));
const NW = WEAR_MODE ? await loadWear() : null;
const wearTip = wx && NW ? NW.advice({feel:wx.feelRaw, umbrella:NW.wet(wx.hrs||[]), uv:wx.uv}) : '';
const wearBits = wx && NW ? NW.bits({feel:wx.feelRaw, hum:wx.hum, uv:wx.uv}).slice(1).join(' · ') : '';
// 點小工具：台灣縣市直達該縣市 3D（?go=），其他地方就開網頁自己定位
const openUrl = WEAR_MODE && place.key!=='generic' && TW.some(c=>c[0]===place.name) ? `${SITE}?go=${encodeURIComponent(place.name)}` : SITE;
function buildWear(family){
  const w = new ListWidget();
  w.url = openUrl;
  w.refreshAfterDate = new Date(Date.now() + 15*60000);
  if(!wx || !NW){ const t = w.addText(!wx ? '天氣暫時無法取得' : '穿衣規則載入失敗，請連網後再試'); t.font = Font.systemFont(12); return w; }
  if(family==='accessoryInline'){ w.addText(`${icon} 體感${wx.feel}° ${wearTip.replace(/，.*/,'')}`); return w; }
  if(family==='accessoryCircular'){
    const t = w.addText(`${wx.feel}°`); t.font = Font.semiboldSystemFont(20); t.centerAlignText();
    const x = w.addText('體感'); x.font = Font.systemFont(10); x.centerAlignText();
    return w;
  }
  if(family==='accessoryRectangular'){
    const t = w.addText(`${place.name} ${icon}${wx.temp}° · 體感 ${wx.feel}°`); t.font = Font.boldSystemFont(12); t.lineLimit = 1; t.minimumScaleFactor = .7;
    const e = w.addText(wearBits); e.font = Font.systemFont(11); e.lineLimit = 1;
    const x = w.addText(wearTip); x.font = Font.systemFont(11);
    return w;
  }
  const g = new LinearGradient();
  g.colors = [new Color(sky.top), new Color(sky.mid), new Color(sky.bot)]; g.locations = [0, .52, 1];
  w.backgroundGradient = g; w.setPadding(14, 16, 14, 16);
  const small = family==='small', big = family==='large' || family==='extraLarge';
  const add = (t, size, weight, op)=>{ const e = w.addText(t); e.font = weight==='b' ? Font.boldSystemFont(size) : weight==='u' ? Font.ultraLightSystemFont(size) : Font.systemFont(size); e.textColor = ink; if(op) e.textOpacity = op; return e; };
  add(`${place.name} · ${icon} ${text} ${wx.temp}°C`, small?11:big?16:13, 'b').lineLimit = 1;
  add(`體感 ${wx.feel}°`, small?38:big?84:52, 'u').minimumScaleFactor = .6;
  add(wearBits, small?11:big?16:13, null, .8).lineLimit = 1;
  w.addSpacer(small?4:8);
  const tip = add(wearTip, small?13:big?24:17, 'b'); tip.minimumScaleFactor = .7;
  return w;
}
function build(family){
  const w = new ListWidget();
  w.url = SITE;
  w.refreshAfterDate = new Date(Date.now() + 15*60000);
  if(family==='accessoryInline'){ w.addText(wx ? `${place.name} ${icon}${wx.temp}°` : place.name); return w; }
  if(family==='accessoryCircular'){
    const t = w.addText(sun ? `${sun.icon}${sun.time}` : updated); t.font = Font.semiboldSystemFont(12); t.centerAlignText(); t.minimumScaleFactor = .6;
    if(wx){ const x = w.addText(`${wx.temp}°`); x.font = Font.systemFont(12); x.centerAlignText(); }
    return w;
  }
  if(family==='accessoryRectangular'){
    const t = w.addText(bigText); t.font = Font.semiboldSystemFont(20);
    const p = w.addText(place.name); p.font = Font.boldSystemFont(13);
    const x = w.addText(wxLine); x.font = Font.systemFont(12); x.lineLimit = 1;
    return w;
  }
  const g = new LinearGradient();
  g.colors = [new Color(sky.top), new Color(sky.mid), new Color(sky.bot)];
  g.locations = [0, .52, 1];
  w.backgroundGradient = g;
  w.setPadding(12, 14, 12, 14);
  if(family==='large' || family==='extraLarge'){
    w.setPadding(20, 20, 18, 20);
    const d = w.addText(`${dateStr} · 更新 ${updated}`); d.font = Font.mediumSystemFont(14); d.textColor = ink; d.textOpacity = .8;
    const t = w.addText(bigText); t.font = Font.ultraLightSystemFont(70); t.textColor = ink; t.minimumScaleFactor = .6;
    const sb = w.addText(subText); sb.font = Font.mediumSystemFont(14); sb.textColor = ink; sb.textOpacity = .8;
    const p = w.addText(place.name); p.font = Font.boldSystemFont(26); p.textColor = ink; p.lineLimit = 1; p.minimumScaleFactor = .7;
    const x = w.addText(wxLine); x.font = Font.systemFont(18); x.textColor = ink; x.lineLimit = 1;
    if(wx){ const e = w.addText(`體感 ${wx.feel}° · 濕度 ${wx.hum}%`); e.font = Font.systemFont(13); e.textColor = ink; e.textOpacity = .75; }
    w.addSpacer();
    if(img){
      const r = w.addStack(); r.layoutHorizontally(); r.addSpacer();
      const im = r.addImage(img); im.imageSize = new Size(300,300); im.resizable = true; im.aspectRatio = 1; im.cornerRadius = 14;
      r.addSpacer();
    }
    w.addSpacer();
    return w;
  }
  const small = family==='small';
  const row = w.addStack(); row.layoutHorizontally(); row.centerAlignContent();
  const left = row.addStack(); left.layoutVertically();
  const d = left.addText(small ? dateStr : `${dateStr} · 更新 ${updated}`); d.font = Font.mediumSystemFont(11); d.textColor = ink; d.textOpacity = .8;
  const t = left.addText(bigText); t.font = Font.ultraLightSystemFont(small?30:40); t.textColor = ink; t.minimumScaleFactor = .6; t.lineLimit = 1;
  if(!small){ const sb = left.addText(subText); sb.font = Font.systemFont(11); sb.textColor = ink; sb.textOpacity = .8; sb.lineLimit = 1; sb.minimumScaleFactor = .7; }
  const p = left.addText(place.name); p.font = Font.boldSystemFont(small?14:16); p.textColor = ink; p.lineLimit = 1; p.minimumScaleFactor = .7;
  const x = left.addText(wxLine); x.font = Font.systemFont(small?11:12); x.textColor = ink; x.lineLimit = 1; x.minimumScaleFactor = .7;
  if(!small && wx){
    const e = left.addText(`體感 ${wx.feel}° · 濕度 ${wx.hum}%`); e.font = Font.systemFont(10); e.textColor = ink; e.textOpacity = .75;
  }
  if(!small){
    row.addSpacer();
    if(img){ const im = row.addImage(img); im.imageSize = new Size(118,118); im.resizable = true; im.aspectRatio = 1; im.cornerRadius = 12; }
  }else if(img){
    left.addSpacer(2);
    const im = left.addImage(img); im.imageSize = new Size(60,40); im.resizable = true; im.aspectRatio = 1.5; im.centerAlignImage();
  }
  return w;
}

const family = config.widgetFamily || 'medium';
const widget = WEAR_MODE ? buildWear(family) : build(family);
if(config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
