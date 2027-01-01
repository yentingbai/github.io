# Yen Ting Bai 作品集網站

純 HTML、CSS、JavaScript，不用安裝任何東西。

## 打開

1. 點兩下 `bai-portfolio-v2.code-workspace`，會用 VS Code 打開整個專案。
2. 在 VS Code 裝 Live Server（右下角會自動推薦），再按右下角的 **Go Live**。改了檔案，瀏覽器會自動更新。

也可以直接點兩下 `index.html`。

## 頁面

四頁都在 `index.html` 裡，換頁不會重新整理。網址 `#` 後面的字決定顯示哪一頁：

| 編號 | 網址 | 內容 | 程式 |
|---|---|---|---|
| 0.0 | `index.html` | 一條線往下滑凹成 B，夾住三個作品 | `js/home.js` |
| 0.0 | `index.html#/` | 首頁，直接到夾著的作品（按左上角 B） | `js/home.js` |
| 1.0 | `index.html#/projects` | 作品整體閱覽，三個一排，滑鼠移過去出現名稱和年份 | `js/projects.js` |
| 1.1 起 | `index.html#/project/代號` | 作品詳細頁 | `js/project.js` |
| 2.0 | `index.html#/about` | 關於我，往下滑就是影片往前走 | `js/about.js` |

換頁的規則在 `js/router.js`，紙滑落的動畫在 `js/menu.js`。

## 想改什麼，改哪裡

| 想改 | 檔案 |
|---|---|
| 首頁夾哪幾個作品、順序 | `data/projects.js` 的 `window.HOME` |
| 首頁每個作品的 3 到 4 張圖 | `data/projects.js` 每個作品的 `home`（第一張固定最大，其他張可以自己設寬度、比例、左右偏移） |
| 首頁貼在線上的字、凹的時間 | `js/home.js` 的 `WORDS`、`BENDS` |
| 首頁每張圖隔多遠 | `js/home.js` 的 `STEP` |
| 紙的大小、夾子大小 | `css/style.css` 的「首頁夾在迴紋針上的紙：尺寸」 |
| 首頁換下一張時下面的圖多模糊 | `js/home.js` 的 `BLUR` |
| 首頁最下面的迴紋針：大小、數量、吸多快、鏈子多長 | `js/pile.js` 最上面的 `SIZE`、`AMOUNT`、`EVERY`、`LONG` |
| 選單的字、換頁時紙掉多快 | `js/menu.js` 的 `ITEMS`、`SWING`、`GRAVITY` |
| 迴紋針滑起來的角度和距離 | `css/style.css` 的 `.lift` |
| 新增、刪除、排序作品，改作品文字 | `data/projects.js` |
| 換圖片 | 放進 `images/`，再到 `data/projects.js` 改檔名（建議寬 1600 到 2000 px 的 jpg） |
| 顏色、字體、間距 | `css/style.css` 最上面的 `:root` |
| 關於我的三個字（Adaptable、Persistent、Reliable） | `js/film.js` 的 `WORDS`；停留多久在 `js/about.js` 的 `ROUTE` |
| 最下面的 contact、follow | `index.html` 最下面的 `<footer>`；大小和兩欄距離在 `css/style.css` 的 `.foot` |
| 關於我紙上的自我介紹（先英後中） | `index.html` 的「自我介紹」那一段；字的大小（`--t`、`--h`）和淡入淡出（`--fade`）在 `css/style.css` 的 `.paper`；離迴紋針多遠在 `js/about.js` 的 `START` |
| 關於我每一段停多久 | `js/about.js` 的 `ROUTE` |
| 影片的形狀和動作 | `js/film.js`（形狀數據在 `js/shapes.js`） |

## 不同裝置

都在 `css/style.css` 最下面「不同裝置」那一段；首頁的紙在同一個檔案的「首頁夾在迴紋針上的紙：尺寸」。

| 裝置 | 首頁的紙 | 總覽 | 關於我 |
|---|---|---|---|
| 大螢幕（1800 以上） | 16:10，名稱年份在左右 | 3 欄 | 跟影片同構圖，字放大 |
| 筆電、桌機 | 16:10，名稱年份在左右 | 3 欄 | 右側章節目錄 |
| 平板直放 | 1:1，名稱年份在紙下面 | 2 欄 | 直式鏡頭，章節變成上方七小段 |
| 手機直放 | 4:5，名稱年份在紙下面 | 1 欄 | 直式鏡頭，主角往上，文字在下 |
| 手機橫放 | 16:10，名稱年份在左右 | 3 欄 | 主角在右，文字在左 |

直式的圖會裁切，要留哪一邊用 `data/projects.js` 裡 `home` 每張圖後面的百分比調（`"0%"` 最左，`"100%"` 最右）。

用電腦看手機版：瀏覽器按 F12（Mac 是 Cmd+Option+I），再點左上角的手機圖示。

## 注意

- 手機沒有滑鼠，選單的字會一直顯示，按下去迴紋針先滑起來，紙再滑落。
- 標題是 Arial Black。手機（尤其是 Android）通常沒有這個字體，會自動換成相近的 Archivo Black。
- 中文是思源黑體細體，從 Google Fonts 載入，需要網路。
- 使用者的裝置如果開了「減少動態效果」，畫面直接跟著捲動，換頁也不會有紙滑落。
