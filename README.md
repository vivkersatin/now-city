# 此刻：時間、地點、天氣＋3D 微縮城市

> **Now City** — a 3D miniature city that shows the current time, place and weather. Covers all 22 counties/cities in Taiwan plus ~130 world cities and 29 landmarks, rendered live with Three.js. Pure HTML/JS, no build step. Live demo: https://vivkersatin.github.io/now-city/
>
> **Features:** real-time sky color by sun altitude, weather with feels-like temperature / humidity / UV / AQI, sunrise & sunset city jumper, 3-day forecast, favorite places, disaster simulators, PWA offline support, iPhone Scriptable widget.
>
> **License:** MIT (see [LICENSE](LICENSE)).

手機網頁，顯示現在的時間、所在地、天氣，以及一座會動的 3D 等角微縮城市（Three.js）。
天氣、時間、白天黑夜、日出日落的天色都會反映在畫面上。網址：https://vivkersatin.github.io/now-city/

![此刻：日落與白天的臺北](img/screenshot.jpg)

**想給建議或回報問題？** 到 [Issues](https://github.com/vivkersatin/now-city/issues/new) 留言就好：哪個城市的地標不對、哪裡看不懂、想看到什麼，都歡迎。網頁裡「更多 ▾」面板和頁面最下方也有「給建議」連結。

## 一、功能

**主畫面**
- 目前位置（GPS）或搜尋的地點，顯示當地時間與天氣。
- 天氣行下方：體感溫度、溼度、紫外線、空氣品質（AQI，圓點依等級變色）。
- 未來兩小時有降雨時，多一行降雨時段；最下面一句建議，例如「帶傘，輕便衣物即可」。
- **天色依太陽高度變化**：白天藍、夜晚深藍；太陽貼近地平線時，日出是粉紫到淡金、日落是靛紫到橘紅，陰天也會有柔和的顏色（第二十二節）。
- 下方一排按鈕：**🌇 日落**、**🌅 日出**（帶你去「此刻正在日落／日出」的城市）、**📍 現在位置**（搜尋過其他地點後才出現）。

**「更多」面板**（點天氣下方的「更多 ▾」）
- 日出、日落時間（當地時區）。
- 未來三天預報。
- 最愛地點：搜尋後在面板按「☆ 收藏」，最多 8 個，存在這支手機的瀏覽器裡。GPS 目前位置不能收藏。

**搜尋**
- **台灣 22 縣市**：台北、台中、高雄、台南是「真實底圖＋手繪地標」（手工 12×12 核心，外圍接 OpenStreetMap 與高度資料，第十九節）；其餘 18 縣市用 24×24 真實地形，山、海、湖依實際高度生成。
- **國外城市**：約 130 個常用城市可直接用中文搜尋（如紐約、重慶、雪梨）。其他中文名稱若查不到，網頁會自動請**維基資料（Wikidata）**換成英文名稱與座標，再回地名資料庫找對應城市，不必自己去查英文。人口少於 3 萬的地方不做 3D。
- **熱門景點**：29 個，如富士山、阿里山、玉山、日月潭、太魯閣、墾丁、大峽谷、聖母峰、馬丘比丘等，用真實座標與地形。
- 紐約、巴黎、倫敦、東京為人工挑選的地標清單；其他國外城市由 AI 挑選地標後自動組裝，內容可能有誤，頁面會標示。
- 3D 載入失敗時，會退回靜態圖或手工模型，不會空白。

## 二、架構

| 部分 | 位置 | 說明 |
|---|---|---|
| 網頁 | GitHub Pages | 純 HTML／JS，沒有建置步驟。每次開啟時在手機上現場繪製 3D。 |
| Worker | Cloudflare Workers | `now-city-api`，提供地標與地形資料、靜態圖。 |
| 儲存 | Cloudflare KV | `CITY_IMAGES`，每個地點的清單只算一次，之後所有人共用。 |
| 外部服務 | Open-Meteo、BigDataCloud、Wikipedia | 天氣／高度／空氣品質、反查地名、地標座標與中文名。 |

重點：
- AI（Workers AI）只負責「國外城市挑哪些地標」，結果存進 KV；AI 不能上網，地標是否真的存在由 Worker 用維基百科驗證。
- 台灣縣市與熱門景點不用 AI，座標寫死在 Worker 裡，只抓地形。
- 地形來自 Open-Meteo Elevation API（Copernicus 90 公尺 DEM）。

## 三、檔案結構（GitHub 儲存庫）

    index.html          主頁
    city.html           3D 場景頁（以 iframe 嵌入主頁）
    engine.js           3D 引擎（相機、天氣、時間、動態物件）
    cities/             各城市模型：kit.js（共用建物）、auto.js（自動組裝）、terrain.js（地形）、ring.js（真實底圖外圍）、22 個台灣手工模型…
    img/                靜態備用圖（webp）
    status.html         城市資料進度頁（輸入 ADMIN_KEY 查看背景建置進度）
    widget.js           iPhone 小工具腳本（Scriptable，第二十三節）
    wear.js             天氣碼說明與穿衣建議的共用規則（網頁與小工具共用，第二十六節）
    compare.js          雙城對比卡（按下才載入，第二十五節）
    sw.js、manifest.json  離線快取與加入主畫面（manifest 含「體感穿衣」捷徑）
    README.md

Worker 資料夾（`C:\code\now-city-v2\worker`，另外管理）：`worker.js`、`wrangler.jsonc`、`check.mjs`、`regen.ps1`、`osm.ps1`、`relabel.ps1`、`ring.ps1`、`ring-pc.ps1`、`ring-pc.mjs`。

`sydney.html`、`taipei.html` 是樣品頁，可不上傳。

## 四、在 Windows 11 先看畫面（PowerShell）
解壓縮後，在資料夾裡開啟 PowerShell：

    py -m http.server 8000

瀏覽器開 http://localhost:8000 。沒有 `py` 指令的話，改用 `python`。
本機看畫面時，Worker 的功能仍會連到線上網址。

## 五、部署網頁到 GitHub Pages
1. 登入 github.com，新增 **Public** 儲存庫，例如 `now-city`。
2. 按「uploading an existing file」，把上面「檔案結構」列出的檔案與資料夾拖進去（資料夾要保留，`cities/` 與 `img/` 都要上傳），按 Commit changes。
3. Settings → Pages，Source 選「Deploy from a branch」，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
4. 等幾分鐘，網址是 `https://你的帳號.github.io/now-city/`。
5. **之後更新**：只覆蓋有改的檔案，手機或瀏覽器按 Ctrl+F5（iPhone 可關掉分頁重開）。

## 六、部署 Worker（Cloudflare）
需要 Node.js LTS（https://nodejs.org）。資料夾放 `worker.js`、`wrangler.jsonc`，在該資料夾開 PowerShell。指令用 `npx.cmd`，可避開 PowerShell 的指令碼限制。

**第一次**

    npx.cmd wrangler@latest login
    npx.cmd wrangler@latest kv namespace create CITY_IMAGES

- 若詢問是否自動寫入設定檔，選 No。
- 把畫面上的 id 貼到 `wrangler.jsonc` 的 `kv_namespaces` 裡。
- `vars.ALLOWED_ORIGIN` 要是你的 GitHub Pages 網域（例如 `https://vivkersatin.github.io`，結尾不加 `/`）。

然後部署並設定管理密碼：

    npx.cmd wrangler@latest deploy
    npx.cmd wrangler@latest secret put ADMIN_KEY

- 部署後會顯示網址，例如 `https://now-city-api.你的名稱.workers.dev`。
- `ADMIN_KEY` 請輸入自己的長密碼，不要寫進任何檔案。

最後在 `index.html` 找到 `const IMAGE_API = '...'`，填入 Worker 網址（結尾不加 `/`），上傳到 GitHub。

**之後更新 Worker**：覆蓋 `worker.js`，再執行 `npx.cmd wrangler@latest deploy`。

**可調整的變數**（`wrangler.jsonc` 的 `vars`）
- `DAILY_LIMIT`：每天最多生成幾張 AI 圖（預設 30）。
- `SPEC_LIMIT`：每天最多讓 AI 新生成幾個城市清單（預設 30）。台灣縣市與景點不受此限。
- 來源檢查可被偽造，這些上限才是主要保護。

**自動預先生成（定時觸發）**
Worker 可每隔一段時間自動生成一個熱門城市（約 148 個，名單在 `worker.js` 的 `AUTO_CITIES`），結果存進 KV，之後有人搜尋就能立刻出現。
- 在 `wrangler.jsonc` 加上（注意逗號）。目前有兩個排程：`*/30 * * * *` 做自動預先生成城市，`5,15,25,35,45,55 * * * *` 做背景建置真實底圖（第二十節）。兩個字串要和 `worker.js` 的 `scheduled()` 判斷完全一致：

      "triggers": { "crons": ["*/30 * * * *", "5,15,25,35,45,55 * * * *"] }

- `vars.AUTO_LIMIT`：每天最多自動嘗試幾個城市（預設 10），成功或失敗都算一次，與使用者搜尋的 `SPEC_LIMIT` 分開計算。
- 失敗的城市最多嘗試 2 次，之後跳過，不會反覆消耗額度。
- 查看進度（管理者）：

      Invoke-RestMethod -Uri "https://你的網址/auto-status" -Headers @{"X-Admin-Key"="你的密碼"}

- 自動生成的結果沒有人工檢查，地標可能有誤；不好的可用第七節強制重新生成。

## 七、重新生成某個地點（管理者）
資料存在 KV，同一地點只算一次。要讓某個地點重算，用管理密碼強制重新生成（網址與密碼換成自己的）：

    $h = @{"X-Admin-Key"="你的密碼"}
    $b = [Text.Encoding]::UTF8.GetBytes('{"tw":"花蓮縣","force":true}')
    Invoke-RestMethod -Method Post -Uri "https://你的網址/spec" -Headers $h -ContentType "application/json" -Body $b

- 台灣縣市：`{"tw":"花蓮縣","force":true}`
- 熱門景點：`{"poi":"fuji","force":true}`（代碼在 `worker.js` 的 `POIS`）
- 其他城市：`{"id":"<地名資料庫編號>","force":true}`

網頁最多可能一天後才換成新結果。

## 八、檢查與維運

**資料檢查 `check.mjs`**（放在 `worker.js` 同一個資料夾，用 Node 執行）

    node check.mjs                              檢查維基百科標題、景點座標、高度服務、自動生成城市清單
    node check.mjs ..\now-city\index.html       另外檢查網頁與 Worker 的景點清單是否一致（路徑換成你的網頁檔）
    node check.mjs --live                       另外檢查線上 Worker 已存好哪些縣市與景點
    node check.mjs --skip-cities                略過 148 個城市的檢查（較快）

- 最後會列出「總結」，每項前面 ✓ 或 ✗；有 ✗ 時結束碼為 1，完整輸出存在 `check-report.txt`。
- 建議：修改 `worker.js` 的地標、景點或城市清單之後，部署前跑一次；部署後加 `--live` 再跑一次。
- 維基百科偶爾限流，出現「查詢失敗」時等幾分鐘重跑。

**重新生成 `regen.ps1`**：一次重做 22 縣市和 29 個景點。

    .\regen.ps1              只重做 22 縣市
    .\regen.ps1 -PoiOnly     只重做 29 個景點
    .\regen.ps1 -Poi         縣市和景點都做
    .\regen.ps1 -Only 花蓮縣  只重做指定縣市

  執行時會詢問管理密碼；若被 PowerShell 擋，改用 `powershell -ExecutionPolicy Bypass -File .\regen.ps1`。單一地點的做法見第七節。

**健康檢查（管理者）**：看快取了多少、今天用了多少額度、自動生成失敗的城市與原因：

    Invoke-RestMethod -Uri "https://你的網址/health" -Headers @{"X-Admin-Key"="你的密碼"}

- `usedToday`：今天使用者搜尋、自動生成、AI 圖的次數，對照 `limits`。
- `cached`：已存好的縣市、景點、AI 城市數量。
- `failures`：自動生成失敗的城市與原因（例如 `not found`、`no landmarks`）。
- `aiCityList`：已存好的 AI 城市清單，方便抽查品質。
- 另有 `/auto-status`：列出每個自動生成城市的詳細狀態。

## 九、資料來源與已知陷阱
這個專案的準確度主要取決於資料來源，不是繪圖程式。開發過程中遇過的狀況：

| 資料來源 | 陷阱 | 目前的處理 |
|---|---|---|
| 地名資料庫（Open-Meteo Geocoding） | 中文多為簡體；同名的山、區、小村很多；國家也會被當成地點；大城市可能沒填人口 | 常用城市用英文名＋國碼；挑選順序為名稱吻合、行政等級、人口、距離；國家改為代表城市；人口未填不當成小地方 |
| 維基百科 | 英文標題要完全正確；有些頁面沒有座標；同名頁面可能在別的國家 | `check.mjs` 驗證；找不到的改寫死座標；座標離中心太遠會被捨棄 |
| 高度資料（Open-Meteo Elevation） | 會被限流（429）；90 公尺解析度，小河、運河看不出來；湖面是平的高度而不是水；高原整區都很高 | 重試加備援（OpenTopoData）；用「相連且高度一致」偵測湖面；用相對高度判斷山 |
| AI（Workers AI） | 不能上網，可能編造地標；可能回傳空清單 | 清單必須經維基百科查證且在 60 公里內；失敗記錄起來，最多重試 2 次 |
| 天氣、空氣品質（Open-Meteo） | 空氣品質為模型推估；每日天氣代碼取全天最嚴重的情況，看起來偏悲觀 | 空氣品質失敗時只是少一個欄位 |

**一般原則**
- 結果存進 KV，同一地點只算一次；失敗也要記錄，避免重複消耗額度。
- 每個環節都留退路：Worker 失敗退回手工模型或通用圖，新功能失敗不影響主畫面。
- 憑記憶寫的標題和座標一定要用 `check.mjs` 驗證，不要直接相信。
- 出問題時先看真實的回應（`debug`、`/health`），不要憑猜測修改。

## 十、新增內容

**新增熱門景點**：在 `worker.js` 的 `POIS` 加一筆（代碼、時區、3 到 5 個「類型、名稱、緯度、經度」），再在 `index.html` 的 `POIS` 清單加上中文名、別名與座標，兩邊的代碼要一致。可用的類型有 spire、glass、crown、statue、bridge、park、dome、museum、clocktower、lattice、arch、church、stadium、castle、temple、pagoda、pyramid、mountain、needle、opera、colosseum、fountain、ruins、archbridge、twin、obelisk、balldome、lighthouse 等。

**新增常用城市中文名**：在 `index.html` 的 `ALIAS` 加「中文:English:國碼」，空格用 `+`，例如 `重慶:Chongqing:CN`。

**調整台灣縣市地標**：在 `worker.js` 的 `TW_SPECS` 修改，每項是「類型、中文名、維基百科英文標題」。改完部署，再用第七節強制重新生成該縣市。

## 十一、放到 iPhone 主畫面
1. 用 Safari 開網址，允許取得位置。
2. 按「分享」→「加入主畫面」。
3. 之後點主畫面圖示開啟。第一次可能再詢問一次定位權限。

定位被拒絕時：設定 → 隱私權與安全性 → 定位服務，確認已開啟，Safari 網站設為「使用 App 期間」。

## 十二、已知限制
- 地形資料每格約 90 公尺：小河、運河看不出來；內陸湖（如日月潭）在資料中有海拔，是否呈現為水面要看實際效果。
- 縣市尺度一格約 2 到 4 公里，房子只是意象，不是真實街道。
- AI 挑選的國外城市地標可能不準；沒有對應造型的地標會用相近的形狀代替。
- 台灣縣市的維基百科英文標題與景點座標為人工整理，個別點位可能有誤差，發現請回報。
- 最愛地點存在瀏覽器本機，清除網站資料或換手機就會消失。
- 空氣品質為 Open-Meteo 模型推估，與環境部測站可能有落差。
- 免費額度用完時，新地點的生成會失敗並退回通用圖。

## 十三、授權與資料來源
- 天氣、高度、空氣品質：[Open-Meteo](https://open-meteo.com/)（CC BY 4.0，免費版限非商業用途，需標示來源，頁面下方已標示）。
- 地名反查：BigDataCloud 免費服務，只能由使用者的裝置用「目前位置」直接呼叫。
- 地標座標與名稱：維基百科。
- 3D：[Three.js](https://threejs.org/)（MIT）。
- 網頁不儲存位置；經緯度會傳給上述外部服務。

## 十四、離線快取、分享連結與其他頁面

**離線快取（`sw.js`、`manifest.json`）**
- 網頁會用 Service Worker 預先快取核心檔案，並可加入主畫面當成 App 開啟。
- 頁面與程式「先連網路、失敗才用快取」，所以更新後重新整理一次就會拿到新版；圖片則先用快取、背景更新，讓載入更快。
- 若更新後畫面仍是舊的：在 Safari 關掉該分頁重開，或到「設定 → Safari → 進階 → 網站資料」清除；改了 `sw.js` 的快取清單時，請把檔案裡的 `CACHE_NAME` 版本號加一。
- 外部服務（Open-Meteo、Worker）一律不快取，直接走網路。

**分享連結（網址參數）**
- 選了地點後，網址會變成 `?lat=…&lon=…&name=…`，另外記錄地點種類：`k`（台灣縣市代碼）、`p`（景點代碼）、`g`（國外城市編號）。
- 重新整理或把網址傳給朋友，會直接回到同一個地點，並使用對應的 3D 模型。
- 按「回到目前位置」會清除這些參數。

**3D 災難模擬器（`chaos.html`）**
- 獨立頁面（主頁「⋯」面板底部有入口）：開啟 `chaos.html`，上方可選城市（台灣 22 縣市手工模型、紐約、巴黎、雪梨），下方選殭屍、隕石、哥吉拉、大賢者等 30 秒特效。
- 只使用手工模型，不使用 24×24 地形版；不影響主頁。

**🎮 操控哥吉拉（玩家模式）**
- 按「🎮 操控哥吉拉」進入，30 秒內盡量破壞城市，結束顯示「毀壞率」與評價（路過的觀光客、小小哥吉拉、城市殺手、怪獸之王、末日君主），最佳紀錄存在瀏覽器（每個城市分開記）。
- 手機：左下搖桿移動（方向相對於目前鏡頭）；右下「🔥 按住噴火」發射原子吐息（有能量條，用完要等回復）；「🌀 掃尾」原地轉一圈，用尾巴掃倒身後的建築（有冷卻）。單指拖曳可旋轉視角、雙指縮放，鏡頭會跟著哥吉拉走。
- 電腦：方向鍵或 WASD 移動、空白鍵噴火、E 或 Shift 掃尾。
- 腳步會踩垮建築；結算畫面可「分享成績」（手機開分享選單，其他環境複製文字）。
- 程式在 `chaos.html` 的 `startPlay()`、`playUpdate()`；平衡參數（活動範圍 `PLAY_R`、踩踏與光束半徑、能量消耗與回復、移動速度）都在這兩個函式裡，想調難度改那裡。

> 補充：主頁「⋯」展開面板最底的「🎮 3D 災難模擬器」會連到 `chaos.html`，並帶上目前選到的縣市 key（預設台北）。


## 十五、自適應畫質與新版本提示

**自適應畫質（engine.js）**
- 3D 畫面會量測實際幀率：連續 90 幀平均超過 40 毫秒（低於約 25 fps）就自動降一級，共四級：
  1. 像素比 ≤2、陰影 2048（預設）
  2. 像素比 ≤1.5、陰影 1024
  3. 像素比 1、陰影 1024
  4. 像素比 1、關閉陰影
- 降級結果記在 `localStorage`（鍵 `now-city-q`），24 小時內重開直接沿用，之後會重新試高畫質。
- 測試時可用網址 `city.html?c=taipei&q=3` 強制指定等級（0～3），強制時不會自動降級、也不會記錄。
- iOS 低電量模式會把畫面限制在 30 fps，這不會觸發降級（門檻是 25 fps）。

**新版本提示（index.html、sw.js）**
- 回到前景（至少間隔 5 分鐘）或每 30 分鐘，主頁會用 HEAD 請求比對自己的 ETag／Last-Modified；有變動就在畫面上方顯示「✨ 有新版本，點此更新」，點下去重新整理。
- Service Worker 版本升到 `now-city-v3`，並讓網路請求使用 `cache: 'no-cache'`（每次向伺服器確認有無更新，沒變就是很小的 304），避免 GitHub Pages 的 10 分鐘 HTTP 快取讓使用者拿到舊檔。
- 之後只要推上 GitHub，不需要手動改版本號。

## 十六、天氣連動場景

3D 場景會依 Open-Meteo 的天氣碼、雲量、風速即時變化（`engine.js` 的 `codeState`）：

| 天氣 | 畫面 |
|---|---|
| 晴 | 太陽、少量白雲 |
| 多雲／陰 | 雲的數量依「雲量 %」增減；雲量高時太陽隱沒、天色變灰、光線變柔 |
| 霧 | 整體蒙上霧氣，遠處褪色 |
| 小雨／下雨／大雨 | 雨絲數量依雨勢（天氣碼 51~67、80~82）；風大時雨會斜 |
| 雪 | 飄雪；**所有朝上的面（屋頂、草地、樹頂、路面）逐漸變白**，雪停後慢慢融化 |
| 雷雨 | 大雨 + 深色雲 + 隨機閃電（閃光與閃電線） |

- 積雪是用 shader 實作：只讓「法線朝上」的面變白，牆面維持原色，所以不用另外做雪的模型。水面與玻璃（粗糙度低或金屬）不會積雪。
- **雪線（積雪山頭）**：不下雪時，也會依氣溫與海拔估出「0°C 附近」的高度（每升高 100 公尺約降 0.65°C），比雪線高的山頭、樹頂就會積雪。富士山這類高山在零下的冬天會戴上雪帽。山形地標（`mountain`）的陡坡也會算進去。這是估算，不是真實雪況；預覽「雪」時所有地面都積雪。
- 雪線高度由 `terrain.js`、`ring.js` 提供的 `elevToY`（公尺 → 場景高度）換算，並用目前位置的實際海拔校正。
- 風速會影響雲的移動速度與雨的斜度。
- 下方按鈕可預覽：晴、多雲、雨、雪、霧、雷；「即時天氣」回到真實資料。
- 新增的 `cloud_cover`、`wind_speed_10m` 來自同一個 Open-Meteo 請求，不增加請求次數。

## 十七、OpenStreetMap：房子不再鋪滿整片陸地

24×24 地形版的城市，原本每一塊陸地都蓋房子。現在 Worker 會向 OpenStreetMap（Overpass API）取得三種資料，每格轉成一個數字，存在 spec 的 `osm` 欄位（三個長度 576 的字串 `u`、`f`、`r`）：

| 欄位 | 內容 | 畫面 |
|---|---|---|
| `u` 市區密度 0~3 | 由 `place`（city/town/village…）與 `landuse`（住宅/商業/工業）換算 | 0 = 荒地（草地、零星樹）；1 = 鄉村（1~2 間矮房）；2 = 一般市區；3 = 市中心（高樓） |
| `f` 土地利用 | 農地 = 1、森林 = 2 | 農地畫成黃綠色塊；森林畫成深綠色並種滿樹 |
| `r` 主要道路 | 高速公路／快速道路 = 2、省道 = 1 | 相鄰道路格之間畫一條路（高速公路較寬、有中線） |

- 取資料失敗（Overpass 忙碌）時，只是不加 `osm` 欄位，畫面沿用舊畫法，不會壞。
- 新產生的城市（搜尋、cron 自動產生、`regen.ps1`）會自動帶 `osm`。
- **已存在的快取**沒有 `osm`，用 `.\osm.ps1` 一次補上（Worker 的 `POST /osm-backfill`，每次最多處理 4 個，腳本會重複呼叫；失敗的會記下，`-Retry` 可重試）。
- 這是「每格一個數字」的粗略資料（格子大小約為範圍的 1/24），所以呈現的是「哪裡是市區、哪裡是農田、主要幹道在哪」，不是逐棟建物。
- Overpass 是公用服務，請不要頻繁重跑 `-Retry`。資料 © OpenStreetMap contributors（ODbL），畫面底部的來源標示請一併保留。

## 十八、地標整理、河流湖泊、分享圖片
- **地標整理**：Worker 產生 AI 城市時，會去掉離市區超過 30 公里、彼此太近（同類型 300 公尺內、或同名）的地標，並把過長的名稱在字詞邊界縮短（中文 10 字、英文 18 字）。已存的城市用 `.\relabel.ps1` 整理（不呼叫 AI；地標有變動就重抓地形），先部署新 worker.js 再跑。
- **河流與湖泊**：`/osm-backfill` 多抓 OSM 的河流（waterway=river）與湖、水庫（natural=water），存成每格一個數字（`osm.w`：1 河流、2 湖）。`terrain.js` 把湖格改成水面（有地標的格子保留），河流畫成藍色細帶。舊的 OSM 資料會被視為過期，重新執行 `.\osm.ps1` 即可補上（`osm.v` 不是 2 的都會重抓）。
- **分享圖片**：主頁標題下方的「📷 分享」按鈕，把目前的 3D 城市（`engine.js` 的 `window.__shot()`）、日期、時間、地點、天氣合成一張 1080×1440 的圖。iPhone 會開分享選單，不支援的瀏覽器改為下載。地名標籤與天氣粒子不會出現在圖裡。

## 十九、真實底圖外圍（「真實底圖＋手繪地標」）
手工的 12×12 核心外面，再接一圈真實周邊；也用在國外 AI 城市的升級。資料由 Worker 的 `/ring` 提供，兩層格子：

| 層 | KV 鍵 | 格數 | 1 格約 | 內容 |
|---|---|---|---|---|
| 粗格 | `ring1-<id>` | 42×42 | 1 公里 | 海拔、市區密度、森林、河流與湖、主要道路 |
| 細格 | `ring2-<id>` | 80×80 | 250 公尺 | 同上，另有街道密度（`d`）與綠地（`g`） |

- 網頁（`cities/ring.js`）只有在 `ring2` 存在時才切換成真實底圖；沒有時沿用平面或地形版，不會壞。
- 台北、台中、高雄、台南已是這個樣式。`city.html?c=taipei&ring=3`（3、6、9、12、15）仍可預覽不同外圍大小；外圍越大三角面越多，鏡頭、陰影、雲雨範圍會跟著放大。
- 資料來自 Open-Meteo／OpenTopoData（海拔）與 OpenStreetMap Overpass（其他）。Overpass 常被限流或有鏡像失效，Worker 會輪流嘗試多個鏡像，失敗的鏡像會依次數冷卻（最長 30 分鐘），並優先使用健康的。

## 二十、背景自動升級：把平面 AI 城市補成真實底圖

**哪些城市會進佇列**
- 新搜尋的國外城市，通常一次就建成「24×24 地形版」（`spec5-<城市>`），**不需要**再補真實底圖。
- 只有「沒有地形」的平面版（地形服務失敗、舊資料）會被排進佇列（`meta-ringq`）。status.html 會列出「已是地形版，不需要真實底圖」的數量。
- 佇列空了時，排程每次最多把 6 座舊城市補進來（backfill）。

**排程與額度（Cloudflare 免費版）**
- `5,15,25,35,45,55 * * * *`：每 10 分鐘做一小段（`ringTick`）。免費版每次呼叫約 50 個子請求、KV 一天 1000 次寫入，所以每次只做幾步。
- `RING_STEPS_PER_DAY`（預設 350）：每天最多做幾步，日界線為 UTC 00:00（臺灣 08:00）。
- `RING_LIMIT_HITS`（預設 3）：碰到免費額度上限幾次就停。
- `RING_STOP_MODE`：`pause`（預設，停到明天自動繼續）或 `stop`（一直停，直到執行 `.\ring.ps1 -Resume`）。
- `RING_AUTO`：設 `0` 可關閉自動補進佇列。
- 單靠排程很慢（一座要粗格 4 個高度批次＋8 個 OSM 查詢，細格 13＋96，一次只做幾步），實際速度看 status.html 的預估。

**查看進度**：開 `status.html`，輸入 ADMIN_KEY（只存在本次分頁，不寫入檔案）。會顯示今日步數、佇列、已完成的城市、預估完成時間（取自最近幾座的實際速度）、電腦是否正在協助建置。

## 二十一、讓自己的電腦幫忙建置（`ring-pc.ps1`）
排程受免費額度限制，很慢。電腦端可以跑同樣的建置程式，結果只用 2 次 KV 寫入就上傳（排程要約 120 次），速度比排程快很多。

在 Worker 資料夾（`C:\code\now-city-v2\worker`）用 PowerShell：

    .\ring-pc.ps1                 把佇列裡剩下的全部做完（沒有要做的會直接結束）
    .\ring-pc.ps1 -Max 1          只做 1 座，先試試看
    .\ring-pc.ps1 -City geo-1860243   指定一座
    .\ring-pc.ps1 -Head           連佇列最前面（排程正在做的）也一起做
    .\ring-pc.ps1 -Pace 1500 -Gap 4000   調整步驟間隔與每個鏡像的最短間隔（毫秒）

- 會詢問 ADMIN_KEY（輸入時不顯示），只放在本次執行的環境變數，結束後清除。
- 若出現「不受信任／未經數位簽署」：`powershell -ExecutionPolicy Bypass -File .\ring-pc.ps1`，或 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` 加上 `Unblock-File .\ring-pc.ps1`。
- 優先處理佇列尾端，避免和排程搶同一座；有 30 分鐘的租約（`meta-ringpc`），排程會自動避開。
- 進度存在本機 `.ring-pc-cache.json`，可隨時按 Ctrl+C，下次接著做。
- Worker 端對應的管理者路由：`GET /ring-todo`、`POST /ring-claim`、`POST /ring-put`（上傳前會驗證格數與範圍）。
- 這支程式直接讀本機的 `worker.js`，所以修改 `worker.js` 後，即使沒部署，電腦端也已經用新版。

## 二十二、天色、日出日落與版面

**天色依太陽高度（`index.html` 的 `paint()`、`engine.js` 的 `sky()`）**
- 以當地實際的太陽高度計算（NOAA 公式），不是固定的「日出前後半小時」。冬天高緯度太陽爬升很慢，也能正確呈現日出日落的顏色。
- 太陽貼近地平線的程度 0 到 1：高度 −7° 到 12° 之間才有暖色，0° 最濃。
- 日出：粉紫→桃粉→淡金，光暈在左側；日落：靛紫→洋紅粉→橘紅，光暈在右側；陰天色調較柔。
- 頁面底層背景與瀏覽器 `theme-color` 會跟著天色變，避免 iPhone 頂端出現色帶。

**🌇 日落／🌅 日出按鈕**
- 從約 130 個城市、29 個景點與臺北中挑出「此刻太陽高度在 −2° 到 5°」且正在上升（日出）或下降（日落）的地方；沒有合適的會放寬範圍，並在說明列顯示當地的太陽高度。
- 城市列表（`SUN_CITIES`）由 `ALIAS` 與 `worker.js` 的 `AUTO_CITIES` 產生，不需要額外的網路請求來挑選。

**版面**：下半部只留三個小按鈕＋搜尋，次要資訊（說明文字、「更多」「分享」、版權）降低字級與亮度，讓城市畫面更大。

## 二十三、iPhone 小工具（Scriptable）
桌面與鎖定畫面的小工具，不需要開網頁。腳本是專案裡的 `widget.js`，由 Scriptable 在手機上執行。

**安裝**
1. 把 `widget.js` 放在網站資料夾（`C:\code\now-city`）並部署。
2. iPhone 安裝 App Store 的 **Scriptable**。
3. 在 Scriptable 新增腳本（命名「此刻」），貼上這段（只需貼一次，之後腳本更新會自動抓新版）：

       const code = await new Request('https://vivkersatin.github.io/now-city/widget.js?t=' + Date.now()).loadString();
       const AsyncFn = Object.getPrototypeOf(async function(){}).constructor;
       await new AsyncFn(code)();

4. 按播放鍵先試跑，允許定位。
5. 主畫面長按 → 加入小工具 → Scriptable → 選尺寸；長按小工具 →「編輯小工具」→ Script 選「此刻」。鎖定畫面：自訂 → 加入小工具。

**顯示內容**
- 小／中／大：日期（與更新時間）、下一個日出或日落時間（大字）、地名、天氣、體感與濕度、台灣縣市插圖；背景用和網頁相同的天色。
- 鎖定畫面：矩形、圓形、單行。
- 大字不是時鐘：Scriptable 的小工具無法即時走時間，所以改顯示不會過期的日出日落時間，日期那行附「更新 HH:MM」。
- 定位到台灣縣市時用該縣市插圖，其他地方用通用圖；定位失敗或沒網路時使用上一次的資料。
- 重新整理時機由 iOS 決定，通常每 15 分鐘以上。要立刻更新：長按小工具 →「編輯小工具」→ 點空白處離開。

## 二十四、首屏加速（2026-12）
目標：更快看到城市，而且不增加 Worker／KV 用量。沒有引入任何建置工具。
- **離線快取改成「先用快取、同時背景更新」**（`sw.js`，快取名稱 `now-city-v4`）：開啟時不必等網路確認檔案有沒有更新。背景抓到新版時，頁面跳出「有新版本，點此更新」。
- **`city.html` 一開頭就預載**：城市模組（連它 import 的 `kit.js`、`terrain.js`）、three.js 本體，並先發出天氣與真實底圖（`/ring`）請求，結果交給 `engine.js` 取用。只在確定用得到時才預抓（`?ring=0`、剛自動降過畫質時不抓），所以不會多打 Worker。
- **記住上次定位的縣市**（`localStorage` 的 `now-last`）：下次開啟馬上放該縣市的圖並預先載入 3D，不再先下載通用圖；定位結果不同時自動換掉。
- 3D 顯示中時，主頁後面看不到的天氣特效不再繪製；頁面在背景、或蓋著全螢幕卡片時，3D 動畫暫停。
- 閒置時預先把 three.js 放進瀏覽器快取（省流量模式不預載）。
- `taipei-2d.webp` 重新壓縮（288 KB → 207 KB，肉眼看不出差異）。
- **量測**：網址加 `?perf=1`，說明列會顯示「3D 首屏 xxx ms」（從開啟頁面算到 3D 畫出第一幀）。改版前後在同一支手機、同樣網路下各開幾次比較。

## 二十五、雙城此刻對比卡
「更多 ▾」→「⚖️ 雙城此刻對比卡」→ 搜尋或點最愛地點，就會做出「我這裡 vs 你那裡」同一分鐘的對比卡（天色、3D 城市、天氣、體感、穿衣建議、時差），可存圖或分享。
- 連結：`?compare=城市A,城市B`。縣市與景點直接寫名稱（`?compare=臺北市,富士山`）；其他地方寫成 `名稱@緯度_經度`（`東京@35.69_139.69`），按「複製連結」會自動產生。連結打開就直接顯示對比卡，關掉後回到一般畫面。
- 程式在 `compare.js`，按下才載入。天氣直接問 Open-Meteo；3D 畫面借用 `city.html` 截圖，只 GET `/spec`（沒有現成清單就用靜態圖，**不會觸發生成**），不寫 KV、不新增 Worker 路由。兩座城市的 3D 逐一截圖，一次只開一個 WebGL 畫面。
- 目前位置若不是縣市／景點／地名庫裡的城市，連結裡的那一側會用通用圖。
- 尚未做：災難模式的哥吉拉圖層（`chaos.html` 是另一套引擎，另外排）。

## 二十六、體感穿衣小工具與捷徑
- **共用規則 `wear.js`**：天氣碼說明、一句穿衣建議、體感／溼度／UV 文字都在這一個檔案。網頁與 Scriptable 小工具都用它，之後調整規則只改這裡（Scriptable 每次執行先抓最新的，抓不到用上次存的）。
- **小工具穿衣模式**：沿用第二十三節的 Scriptable 腳本，長按小工具 →「編輯小工具」→ 在「參數」填 `wear`（或 `穿衣`），就改顯示體感溫度、溼度、UV 和穿衣建議（小／中／大、鎖定畫面矩形／圓形／單行都有）。參數留空維持原本的日出日落版面。點一下小工具：台灣縣市直達該縣市的 3D（`?go=縣市名`），其他地方開網頁後自己定位。
- **PWA 捷徑**：`manifest.json` 加了「體感穿衣」（`?wear=1`），Android 長按主畫面圖示可用；開啟後天氣一到就跳出大字穿衣卡，點一下收起看 3D。（iOS 的主畫面網頁不支援捷徑，iPhone 請用上面的小工具。）
- `?go=名稱` 可直接前往某個地點（縣市、景點、已知城市名）。
