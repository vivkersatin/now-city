# 此刻：時間、地點、天氣＋城市微縮模型

## 一、在 Windows 11 先看畫面（PowerShell）
解壓縮後，在資料夾裡開啟 PowerShell：

    py -m http.server 8000

瀏覽器開 http://localhost:8000 。沒有 `py` 指令的話，改用 `python`。

## 二、部署到 GitHub Pages
1. 登入 github.com，按右上角「+ → New repository」。
2. 名稱例如 `now-city`，選 **Public**，按 Create repository。
3. 按「uploading an existing file」，把 `index.html`、`README.md` 和整個 `img` 資料夾拖進去，按 Commit changes。
4. 進 Settings → Pages，Source 選「Deploy from a branch」，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
5. 等幾分鐘，網址會是 `https://你的帳號.github.io/now-city/`

## 三、放到 iPhone 主畫面
1. 用 Safari 開上面的網址，允許取得位置。
2. 按「分享」→「加入主畫面」。
3. 之後點主畫面圖示開啟。第一次開啟可能會再詢問一次定位權限。

定位被拒絕時：設定 → 隱私權與安全性 → 定位服務，確認已開啟，Safari 網站設為「使用 App 期間」。

## 四、新增縣市
1. 把圖片放到 `img/`，例如 `tainan.webp`（透明背景）。
2. 在 `index.html` 的 `CITIES` 加一行，代碼用 ISO 3166-2（台南是 `TW-TNN`）。
3. 在 `NAMES` 加上「臺南市」「台南市」。
4. 想要手動預覽按鈕，就在 `<nav>` 加一個 `<button data-city="tainan">台南</button>`。

## 使用限制
- Open-Meteo 免費版限非商業用途，需標示來源（頁面下方已標示）。
- BigDataCloud 免費定位轉地名服務，只能由使用者的裝置用「目前位置」直接呼叫。
- 網頁不儲存位置，但經緯度會傳給上述兩個服務。
