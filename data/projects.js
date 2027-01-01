/* ------------------------------------------------------------------
   作品資料：新增、刪除、排順序都只要改這個檔案。
   首頁封面、1.0 作品總覽、作品詳細頁會自動更新。

   id        網址用的代號（英文，不能重複）
   title     標題（會用 Arial Black）
   zh        中文名稱（可以留空 ""）
   category  分類（沒有年份的作品，1.0 會先顯示這個）
   year      年份（可以留空 ""）
   client    客戶或單位（可以留空 ""）
   text      英文說明      textZh  中文說明（都可以留空 ""）
   cover     封面圖        images  詳細頁的圖，依序往下排
   thumb     1.0 作品總覽的直式圖：["圖片", "裁切時留哪裡"]，比例 710 : 931
             "0%" 最左、"50%" 中間、"100%" 最右
   ------------------------------------------------------------------ */

/* 首頁夾在一起的作品：照順序寫代號，每個作品放 home 裡的 3 到 4 張圖
   第一張固定是最大的，三個作品一樣大：["圖片", "裁切時留哪裡"]，比例約 16:10（1800 x 1136）最剛好
   其他張可以每張不一樣大：["圖片", "裁切時留哪裡", 寬度, 高 / 寬, 左右偏移]
     寬度      1 = 跟第一張一樣寬，.6 = 六成寬
     高 / 寬   .63 橫的、1 正方形、大於 1 直的（最高不會超過第一張）
     左右偏移  0 在正中間，.03 往右一點，-.03 往左一點 */
window.HOME = ["fifth-sense", "shoebox", "sculptor"];

window.PROJECTS = [
  {
    id: "shoebox", title: "Shoebox Sculpture Exhibition", zh: "第15屆國際袖珍雕塑展", category: "Key visual", year: "2024", client: "NTUA Department of Sculpture",
    text: "Stone, wood and clay are gathered into one small cube, so a single object can stand for everything the department makes.",
    textZh: "將石雕、木雕、泥塑等不同媒材匯聚於同一個立方體之中，呼應「小而精、小而強」的精神。",
    thumb: ["images/shoebox-home-1.jpg", "7%"],
    cover: "images/shoebox-1.jpg", focus: "12%", images: ["images/shoebox-1.jpg", "images/shoebox-2.jpg"],
    home: [
      ["images/shoebox-home-1.jpg", "16%"],
      ["images/shoebox-home-2.jpg", "50%", 0.7, 0.82, -0.03],
      ["images/shoebox-home-3.jpg", "4%", 0.94, 0.46, 0.01],
      ["images/shoebox-home-4.jpg", "50%", 0.56, 1.08, 0.02]
    ]
  },
  {
    id: "fifth-sense", title: "The Fifth Sense", zh: "", category: "Web", year: "2025", client: "",
    text: "Music treated as something you see, touch and feel. Visitors decorate a record of their own, and the site answers with a song that fits it.",
    textZh: "每一位使用者透過裝飾行為打造一張獨一無二的唱片，我們再依據這份視覺化的心境，回應一首屬於你的歌。",
    thumb: ["images/fifth-sense-home-1.jpg", "50%"],
    cover: "images/fifth-sense-1.jpg", focus: "12%", images: ["images/fifth-sense-1.jpg", "images/fifth-sense-2.jpg"],
    home: [
      ["images/fifth-sense-home-1.jpg", "50%"],
      ["images/fifth-sense-home-2.jpg", "55%", 0.82, 0.62, 0.02],
      ["images/fifth-sense-home-3.jpg", "50%", 0.75, 0.674, 0],
      ["images/fifth-sense-home-4.jpg", "50%", 0.88, 0.56, -0.03]
    ]
  },
  {
    id: "douli", title: "兜哩", zh: "品牌電商網站", category: "Web", year: "", client: "",
    text: "", textZh: "",
    thumb: ["images/douli-1.jpg", "0%"],
    cover: "images/douli-1.jpg", focus: "0%", images: ["images/douli-1.jpg", "images/douli-2.jpg"]
  },
  {
    id: "flute-recital", title: "Pei Shin Chen Flute Recital", zh: "長笛獨奏會", category: "Print", year: "", client: "",
    text: "Poster, invitation and programme.", textZh: "",
    thumb: ["images/flute-recital-1.jpg", "14%"],
    cover: "images/flute-recital-1.jpg", focus: "17%", images: ["images/flute-recital-1.jpg", "images/flute-recital-2.jpg"]
  },
  {
    id: "cello-recital", title: "Chian Lan Hung Cello Recital", zh: "大提琴獨奏會", category: "Print", year: "2025", client: "",
    text: "Poster, invitation and programme.", textZh: "",
    thumb: ["images/cello-recital-thumb.jpg", "50%"],
    cover: "images/cello-recital-1.jpg", focus: "5%", images: ["images/cello-recital-1.jpg", "images/cello-recital-2.jpg"]
  },
  {
    id: "posters", title: "Posters", zh: "海報設計", category: "Print", year: "", client: "",
    text: "", textZh: "",
    thumb: ["images/posters-1.jpg", "50%"],
    cover: "images/posters-1.jpg", focus: "50%", images: ["images/posters-1.jpg"]
  },
  {
    id: "postcards", title: "New Year Postcards", zh: "節日明信片設計", category: "Print", year: "", client: "",
    text: "", textZh: "",
    thumb: ["images/postcards-thumb.jpg", "50%"],
    cover: "images/postcards-1.jpg", focus: "13%", images: ["images/postcards-1.jpg"]
  },
  {
    id: "sculptor", title: "Sculptor of Humanity", zh: "藝術家（羅丹）小冊設計", category: "Book", year: "", client: "",
    text: "A booklet on Auguste Rodin.", textZh: "",
    thumb: ["images/sculptor-home-1.jpg", "5%"],
    cover: "images/sculptor-1.jpg", focus: "8%", images: ["images/sculptor-1.jpg", "images/sculptor-2.jpg"],
    home: [
      ["images/sculptor-home-1.jpg", "30%"],
      ["images/sculptor-home-2.jpg", "12%", 0.9, 0.54, 0.02],
      ["images/sculptor-home-3.jpg", "14%", 0.68, 0.8, -0.03],
      ["images/sculptor-home-4.jpg", "40%", 0.6, 1.02, 0.02]
    ]
  },
  {
    id: "ntua", title: "NTUA Brochure", zh: "臺灣藝術大學介紹折頁", category: "Print", year: "", client: "",
    text: "", textZh: "",
    thumb: ["images/ntua-thumb.jpg", "50%"],
    cover: "images/ntua-1.jpg", focus: "52%", images: ["images/ntua-1.jpg", "images/ntua-2.jpg"]
  },
  {
    id: "undecided", title: "Undecided", zh: "書封、內頁設計", category: "Book", year: "", client: "",
    text: "", textZh: "",
    thumb: ["images/undecided-thumb.jpg", "50%"],
    cover: "images/undecided-1.jpg", focus: "2%", images: ["images/undecided-1.jpg"]
  },
  {
    id: "social", title: "Social Posts", zh: "社群貼文", category: "Social", year: "", client: "",
    text: "", textZh: "",
    thumb: ["images/social-2.jpg", "50%"],
    cover: "images/social-2.jpg", focus: "50%", images: ["images/social-2.jpg", "images/social-1.jpg"]
  }
];
