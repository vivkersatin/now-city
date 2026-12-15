/* 雙城「此刻」對比卡：同一分鐘、兩個地方的天色／天氣／體感並排，可存圖，也可用 ?compare=城市A,城市B 連結分享。
   純前端：天氣直接問 Open-Meteo；3D 畫面借用現有的 city.html 截圖（只讀 /spec，沒有就用靜態圖，不會觸發生成）；不寫 KV、不新增 Worker 路由。
   由 index.html 在需要時才動態載入，不影響首屏。 */

const W = 1080, H = 1440, COL = W / 2;
const FONT = '-apple-system,"PingFang TC","Noto Sans TC",sans-serif';
const SHOT_W = 360, SHOT_H = 560;      // 截 3D 用的隱藏畫面大小（css px）；以 ?q=1 的 1.5 倍像素比，剛好約 540px 寬

/* ---------- 資料 ---------- */
async function loadWx(api, p){
  const d = await api.getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&current=temperature_2m,weather_code,apparent_temperature,relative_humidity_2m&hourly=precipitation_probability,precipitation,uv_index&daily=sunrise,sunset&forecast_days=1&timezone=auto&timeformat=unixtime`);
  const T = d.hourly.time.map(t=>t*1000), now = Date.now(), i0 = Math.max(0, T.findLastIndex(t=>t<=now));
  const hrs = [0,1,2,3].filter(k=>i0+k<T.length).map(k=>({p:d.hourly.precipitation_probability?.[i0+k]??0, mm:d.hourly.precipitation?.[i0+k]??0}));
  const x = {feel:d.current.apparent_temperature, hum:d.current.relative_humidity_2m, uv:d.hourly.uv_index?.[i0], umbrella:api.wear.wet(hrs)};
  return {tz:d.timezone, code:d.current.weather_code, temp:d.current.temperature_2m, x, tip:api.wear.advice(x)};
}
const tzOffset = (tz, t)=>{
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(t).map(x=>[x.type,x.value]));
  return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second) - Math.floor(t/1000)*1000) / 60000;
};
const loadImg = src => new Promise(res=>{ const im = new Image(); im.onload = ()=>res(im); im.onerror = ()=>res(null); im.src = src; });
const staticArt = p => `img/${p.key || 'generic'}.webp`;

/* 3D 截圖：先 GET 現成的 /spec（沒有就放棄，不觸發生成），再用隱藏的 city.html 畫一次、等場景與天氣都就緒才截。
   一次只開一個，截完立刻移除，避免同時佔用兩個 WebGL 畫面 */
async function shot3D(api, p, timeout=15000){
  if(!p.specParams) return null;
  let d; try{ d = await api.specFor(p.specParams); }catch(e){ return null; }
  if(!d || !d.spec) return null;
  const f = document.createElement('iframe');
  f.title = '3D'; f.setAttribute('aria-hidden','true'); f.tabIndex = -1;
  f.src = `city.html?c=auto&embed=1&q=1#${encodeURIComponent(JSON.stringify({...d.spec, name:p.name}))}`;
  Object.assign(f.style,{position:'fixed',left:'0',top:'0',width:SHOT_W+'px',height:SHOT_H+'px',border:'0',opacity:'.01',pointerEvents:'none',zIndex:'-1'});
  document.body.append(f);
  try{
    const t0 = Date.now();
    while(Date.now()-t0 < timeout){
      await new Promise(r=>setTimeout(r,150));
      let ok = false; try{ ok = f.contentWindow.__settled && f.contentWindow.__settled(); }catch(e){}
      if(ok) return copyCanvas(f.contentWindow.__shot());
    }
    return null;
  }catch(e){ return null; }
  finally{ f.remove(); }
}
function copyCanvas(cv){
  if(!cv || !cv.width) return null;
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv,0,0); return c;
}

/* ---------- 畫卡片 ---------- */
function fitText(g, text, max, px, wt){
  let s = px; g.font = `${wt} ${s}px ${FONT}`;
  while(g.measureText(text).width > max && s > 22){ s -= 2; g.font = `${wt} ${s}px ${FONT}`; }
  return s;
}
function wrap(g, text, max){
  const lines = []; let cur = '';
  for(const ch of [...text]){ if(g.measureText(cur+ch).width > max && cur){ lines.push(cur); cur = ch; } else cur += ch; }
  if(cur) lines.push(cur); return lines.slice(0,2);
}
const PHASE = {day:'☀️ 白天', night:'🌙 夜晚', dawn:'🌅 日出時分', dusk:'🌇 日落時分'};

function drawSide(api, g, i, side){
  const {p, wx, img, shot} = side, x0 = i*COL, cx = x0 + COL/2, now = Date.now();
  const kind = wx ? api.describe(wx.code)[2] : 'partly';
  const sk = api.skyColors({lat:p.lat, lon:p.lon}, kind, now, 'day');
  g.save(); g.beginPath(); g.rect(x0,0,COL,H); g.clip();
  const bg = g.createLinearGradient(0,0,0,H); bg.addColorStop(0,sk.top); bg.addColorStop(.52,sk.mid); bg.addColorStop(1,sk.bot); g.fillStyle = bg; g.fillRect(x0,0,COL,H);
  if(sk.g > .02){   // 日出日落的地平線光暈（與主頁相同的位置與顏色）
    const gx = x0 + COL*(sk.rising?.3:.7), gr = g.createRadialGradient(gx,H*.66,0,gx,H*.66,COL*.85);
    gr.addColorStop(0,`rgba(${sk.rising?'255,206,140':'255,150,84'},${(.75*sk.g).toFixed(2)})`); gr.addColorStop(1,'rgba(255,255,255,0)');
    g.save(); g.translate(0,H*.66); g.scale(1,.46); g.translate(0,-H*.66); g.fillStyle = gr; g.fillRect(x0,0,COL,H*1.6); g.restore();
  }
  // 城市圖：優先 3D 截圖，沒有就用靜態圖
  const src = shot || img;
  if(src){
    const sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight, w = 530, h = w*sh/sw;
    g.drawImage(src, cx - w/2, 745 - h/2, w, h);
  }
  const ink = sk.ph === 'night' ? '#eef3fb' : '#1f324a';
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const say = (t,y,px,wt=400,a=1,max=COL-50)=>{ g.globalAlpha = a; const s = fitText(g,t,max,px,wt); g.fillText(t,cx,y); g.globalAlpha = 1; return s; };
  const fmt = o=>new Intl.DateTimeFormat('zh-TW',{timeZone:wx?wx.tz:undefined,...o}).format(now);
  say(fmt({month:'long',day:'numeric',weekday:'short'}),138,28,500,.8);
  say(p.name,204,54,700);
  const tm = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:wx?wx.tz:undefined}).formatToParts(now).map(x=>[x.type,x.value]));
  say(`${tm.hour}:${tm.minute}`,338,132,200);
  say(PHASE[sk.ph]||PHASE.day,384,28,500,.85);
  if(wx){
    const [icon,text] = api.describe(wx.code);
    say(`${icon} ${text} ${Math.round(wx.temp)}°`,1222,48,600);
    say(api.wear.bits(wx.x).join(' · '),1272,28,400,.9);
    g.font = `500 26px ${FONT}`; g.globalAlpha = .85;
    wrap(g, wx.tip, COL-70).forEach((l,k)=>g.fillText(l,cx,1314+k*32)); g.globalAlpha = 1;
  }else say('天氣暫時無法取得',1222,36,500,.8);
  g.restore();
}

function render(api, canvas, sides){
  const g = canvas.getContext('2d'); g.clearRect(0,0,W,H);
  sides.forEach((s,i)=>drawSide(api,g,i,s));
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(COL-1,0,2,H);
  // 頂端標籤與時差
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(31,50,74,.78)'; const lab = '此刻 · 同一分鐘', lw = 250; g.beginPath(); g.roundRect ? g.roundRect(COL-lw/2,42,lw,52,26) : g.rect(COL-lw/2,42,lw,52); g.fill();
  g.fillStyle = '#fff'; g.font = `600 26px ${FONT}`; g.fillText(lab,COL,77);
  const [a,b] = sides;
  if(a.wx && b.wx){
    const d = (tzOffset(b.wx.tz,Date.now()) - tzOffset(a.wx.tz,Date.now()))/60;
    const txt = d===0 ? `${a.p.name}和${b.p.name}同一個時區` : `${b.p.name}比${a.p.name}${d>0?'快':'慢'} ${Math.abs(d)%1?Math.abs(d).toFixed(1):Math.abs(d)} 小時`;
    g.fillStyle = 'rgba(31,50,74,.78)'; g.font = `600 26px ${FONT}`; const tw = Math.min(W-60, g.measureText(txt).width+56);
    g.beginPath(); g.roundRect ? g.roundRect(COL-tw/2,1352,tw,46,23) : g.rect(COL-tw/2,1352,tw,46); g.fill();
    g.fillStyle = '#fff'; g.fillText(txt,COL,1384,W-100);
  }
  g.fillStyle = 'rgba(31,50,74,.55)'; g.font = `500 20px ${FONT}`; g.fillText('此刻 · vivkersatin.github.io/now-city',COL,1428);
}

/* ---------- 介面 ---------- */
let styled = false;
function css(){
  if(styled) return; styled = true;
  const s = document.createElement('style');
  s.textContent = `#cmp{position:fixed;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 12px calc(env(safe-area-inset-bottom) + 12px);background:rgba(12,22,36,.78);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff}
#cmp canvas{width:min(94vw,calc((100vh - 150px)*.75));max-height:calc(100vh - 150px);height:auto;aspect-ratio:3/4;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.4);background:#9fc6e8}
#cmp .st{font-size:13px;min-height:1.3em;opacity:.85}
#cmp .bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#cmp button{font:inherit;font-size:15px;color:#1f324a;background:rgba(255,255,255,.92);border:0;border-radius:99px;padding:9px 16px}
#cmp button.x{background:rgba(255,255,255,.22);color:#fff}`;
  document.head.append(s);
}

export async function open(api, A, B, opts={}){
  css();
  const root = document.createElement('div'); root.id = 'cmp'; root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-label','雙城此刻對比卡');
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const st = document.createElement('div'); st.className = 'st'; st.textContent = '載入天氣…';
  const bar = document.createElement('div'); bar.className = 'bar';
  const mk = (t,cls)=>{ const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if(cls) b.className = cls; bar.append(b); return b; };
  const bShare = mk('📷 分享／存圖'), bLink = mk('🔗 複製連結'), bX = mk('✕ 關閉','x');
  root.append(canvas, st, bar); document.body.append(root);
  api.hold(true);
  let closed = false;
  const close = ()=>{ if(closed) return; closed = true; root.remove(); removeEventListener('keydown',onKey); api.hold(false); if(opts.onClose) opts.onClose(); };
  const onKey = e=>{ if(e.key==='Escape') close(); };
  addEventListener('keydown',onKey); bX.onclick = close; root.addEventListener('click',e=>{ if(e.target===root) close(); });

  const link = api.link(A,B);
  bLink.onclick = async ()=>{
    try{ await navigator.clipboard.writeText(link); st.textContent = '已複製連結，貼給朋友就能看到同一張對比卡'; }
    catch(e){ prompt('複製這個連結：', link); }
  };
  bShare.onclick = async ()=>{
    bShare.disabled = true;
    try{
      const blob = await new Promise(r=>canvas.toBlob(r,'image/png'));
      const file = new File([blob], `now-city-compare-${Date.now()}.png`, {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[file]})){
        try{ await navigator.share({files:[file], title:'此刻', text:`此刻 · ${A.name} vs ${B.name}\n${link}`}); return; }catch(e){ if(e && e.name==='AbortError') return; }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    }catch(e){ console.error(e); st.textContent = '存圖失敗，請稍後再試'; }
    finally{ bShare.disabled = false; }
  };

  const sides = [A,B].map(p=>({p, wx:null, img:null, shot:null}));
  const redraw = ()=>{ if(!closed) render(api, canvas, sides); };
  redraw();
  // 1) 天氣＋靜態圖（很快）：先畫出第一版
  await Promise.all(sides.map(async s=>{
    const [img,wx] = await Promise.all([loadImg(staticArt(s.p)), loadWx(api, s.p).catch(e=>{ console.warn('compare wx', e); return null; })]);
    s.img = img; s.wx = wx;
  }));
  if(closed) return;
  const missing = sides.filter(s=>!s.wx);
  redraw(); st.textContent = missing.length ? `${missing.map(s=>s.p.name).join('、')} 的天氣暫時無法取得` : '';
  // 2) 3D 畫面（較慢）：左邊若是主頁正在顯示的 3D 就直接用，其餘逐一截圖，好了再重畫
  const live = api.liveShot();
  if(live && sides[0].p.isCurrent){ sides[0].shot = copyCanvas(live); redraw(); }
  for(const [k,s] of sides.entries()){
    if(closed) return;
    if(s.shot) continue;
    if(!st.textContent) st.textContent = `3D 畫面載入中 ${k+1}/2…`;
    s.shot = await shot3D(api, s.p); redraw();
  }
  if(!closed && st.textContent.startsWith('3D')) st.textContent = '';
}
