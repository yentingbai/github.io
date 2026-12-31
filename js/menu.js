/* ------------------------------------------------------------------
   menu.js：每一頁共用的選單，改這裡四頁會一起變。
   整個畫面就是一張紙，P 和 B 是夾著它的迴紋針，看不到的那一段在紙的後面。
   1. 滑鼠移到 P 或 B：迴紋針往上抽，後面那段從紙邊露出來；移開就插回紙後面
   2. 按下去：夾子鬆開，目前的畫面像一張紙，從按的那個迴紋針滑落，下面就是下一頁
   ------------------------------------------------------------------ */
(function () {
  // 形狀來自 bai網站檔.ai。b、p 是完整的迴紋針；-front 是夾住紙時露在前面的那一段，
  // b-hold 是夾在作品上用的：線在紙的上緣就繞到後面，照片上不會多出一小角
  var SHAPE = {
    b: 'M119.3 -58.5C125.1 -95.9 107 -132 73.2 -150.3C61 -156.9 46.7 -160.4 31.7 -160.4C31.7 -160.4 -61.8 -160.4 -61.8 -160.4C-68.6 -160.4 -74 -154.9 -74 -148.2C-74 -148.2 -74 95.4 -74 95.4C-74 102.2 -68.6 107.6 -61.8 107.6C-61.8 107.6 46.4 107.6 46.4 107.6C53.2 107.6 58.6 102.2 58.6 95.4C58.6 95.4 58.6 -101.5 58.6 -101.5C58.6 -105.1 55.7 -108.1 52.1 -108.1C52.1 -108.1 34.6 -108.1 34.6 -108.1C31 -108.1 28 -105.1 28 -101.5C28 -101.5 28 69.9 28 69.9C28 73.8 24.8 77 20.9 77C20.9 77 -36.3 77 -36.3 77C-40.2 77 -43.4 73.8 -43.4 69.9C-43.4 69.9 -43.4 -122.7 -43.4 -122.7C-43.4 -126.6 -40.2 -129.8 -36.3 -129.8C-36.3 -129.8 32 -129.8 32 -129.8C41.1 -129.8 49.8 -127.8 57.2 -124.1C80.1 -112.5 92.9 -88 89 -63.1C89 -63.1 79.4 -0.9 79.4 -0.9C79.3 -0.3 79.3 0.3 79.4 0.9C79.4 0.9 89 63.1 89 63.1C92.9 88 80.1 112.5 57.3 124.1C49.9 127.8 41.1 129.8 32 129.8C32 129.8 -87.3 129.8 -87.3 129.8C-91.3 129.8 -94.5 126.6 -94.5 122.7C-94.5 122.7 -94.5 -127.9 -94.5 -127.9C-94.5 -131.5 -97.4 -134.5 -101 -134.5C-101 -134.5 -118.5 -134.5 -118.5 -134.5C-122.1 -134.5 -125.1 -131.5 -125.1 -127.9C-125.1 -127.9 -125.1 148.2 -125.1 148.2C-125.1 154.9 -119.6 160.4 -112.8 160.4C-112.8 160.4 31.8 160.4 31.8 160.4C46.8 160.4 61.1 156.9 73.3 150.3C107 131.9 125.1 95.9 119.3 58.4C119.3 58.4 110.2 -0.1 110.2 -0.1C110.2 -0.1 119.3 -58.5 119.3 -58.5Z',
    'b-front': 'M119.3 -58.5C125.1 -95.9 107 -132 73.2 -150.3C61 -156.9 46.7 -160.4 31.7 -160.4C31.7 -160.4 -61.8 -160.4 -61.8 -160.4C-68.6 -160.4 -74 -154.9 -74 -148.2C-74 -148.2 -74 -107.3 -74 -107.3C-74 -107.3 -43.4 -107.3 -43.4 -107.3C-43.4 -107.3 -43.4 -122.7 -43.4 -122.7C-43.4 -126.6 -40.2 -129.8 -36.3 -129.8C-36.3 -129.8 32 -129.8 32 -129.8C41.1 -129.8 49.8 -127.8 57.2 -124.1C80.1 -112.5 92.9 -88 89 -63.1C89 -63.1 79.4 -0.9 79.4 -0.9C79.3 -0.3 79.3 0.3 79.4 0.9C79.4 0.9 89 63.1 89 63.1C92.9 88 80.1 112.5 57.3 124.1C49.9 127.8 41.1 129.8 32 129.8C32 129.8 -87.3 129.8 -87.3 129.8C-91.3 129.8 -94.5 126.6 -94.5 122.7C-94.5 122.7 -94.5 -127.9 -94.5 -127.9C-94.5 -131.5 -97.4 -134.5 -101 -134.5C-101 -134.5 -118.5 -134.5 -118.5 -134.5C-122.1 -134.5 -125.1 -131.5 -125.1 -127.9C-125.1 -127.9 -125.1 148.2 -125.1 148.2C-125.1 154.9 -119.6 160.4 -112.8 160.4C-112.8 160.4 31.8 160.4 31.8 160.4C46.8 160.4 61.1 156.9 73.3 150.3C107 131.9 125.1 95.9 119.3 58.4C119.3 58.4 110.2 -0.1 110.2 -0.1C110.2 -0.1 119.3 -58.5 119.3 -58.5Z',
    p: 'M23.7 160.4L-112.7 160.4C-119.5 160.4 -125.1 154.8 -125.1 148.0L-125.1 -124.5C-125.1 -128.2 -122.1 -131.2 -118.4 -131.2L-100.5 -131.2C-96.8 -131.2 -93.8 -128.2 -93.8 -124.5L-93.8 121.9C-93.8 125.9 -90.6 129.1 -86.6 129.1L-2.3 129.1C1.7 129.1 4.9 125.9 4.9 121.9L4.9 4.5C4.9 -2.3 10.5 -7.9 17.3 -7.9L72.9 -8.2C106.1 -8.3 133.1 -35.4 133.1 -68.6C133.1 -102.0 106.0 -129.1 72.6 -129.1L-44.5 -129.1C-48.5 -129.1 -51.8 -125.9 -51.8 -121.9L-51.8 58.9C-51.8 62.9 -48.5 66.2 -44.4 66.1L-44.2 66.1C-40.3 66.1 -37.1 62.9 -37.1 58.9L-37.1 -73.8C-37.1 -80.6 -31.5 -86.2 -24.6 -86.2L78.2 -86.2C81.9 -86.2 84.9 -83.2 84.9 -79.5L84.9 -61.6C84.9 -57.9 81.9 -54.9 78.2 -54.9L1.5 -54.9C-2.5 -54.9 -5.8 -51.7 -5.8 -47.7L-5.8 84.6C-5.8 91.4 -11.3 97.0 -18.1 97.1L-70.5 97.8C-77.4 97.9 -83.1 92.3 -83.1 85.3L-83.1 -148.0C-83.1 -154.8 -77.5 -160.4 -70.6 -160.4L72.6 -160.4C123.2 -160.4 164.4 -119.2 164.4 -68.6C164.4 -18.3 123.4 22.9 73.0 23.1L43.4 23.2C39.4 23.3 36.2 26.5 36.2 30.5L36.2 148.0C36.2 154.8 30.6 160.4 23.7 160.4Z',
    'p-front': 'M23.7 160.4L-112.7 160.4C-119.5 160.4 -125.1 154.8 -125.1 148.0L-125.1 -124.5C-125.1 -128.2 -122.1 -131.2 -118.4 -131.2L-100.5 -131.2C-96.8 -131.2 -93.8 -128.2 -93.8 -124.5L-93.8 121.9C-93.8 125.9 -90.6 129.1 -86.6 129.1L-2.3 129.1C1.7 129.1 4.9 125.9 4.9 121.9L4.9 4.5C4.9 -2.3 10.5 -7.9 17.3 -7.9L72.9 -8.2C106.1 -8.3 133.1 -35.4 133.1 -68.6C133.1 -102.0 106.0 -129.1 72.6 -129.1L-44.5 -129.1C-48.5 -129.1 -51.8 -125.9 -51.8 -121.9L-51.8 -111.7L-83.1 -111.7L-83.1 -148.0C-83.1 -154.8 -77.5 -160.4 -70.6 -160.4L72.6 -160.4C123.2 -160.4 164.4 -119.2 164.4 -68.6C164.4 -18.3 123.4 22.9 73.0 23.1L43.4 23.2C39.4 23.3 36.2 26.5 36.2 30.5L36.2 148.0C36.2 154.8 30.6 160.4 23.7 160.4Z',
    'b-hold': 'M119.3 -58.5C125.1 -95.9 107 -132 73.2 -150.3C61 -156.9 46.7 -160.4 31.7 -160.4C31.7 -160.4 -61.8 -160.4 -61.8 -160.4C-68.6 -160.4 -74 -154.9 -74 -148.2L-74 -122.7L-43.4 -122.7C-43.4 -126.6 -40.2 -129.8 -36.3 -129.8C-36.3 -129.8 32 -129.8 32 -129.8C41.1 -129.8 49.8 -127.8 57.2 -124.1C80.1 -112.5 92.9 -88 89 -63.1C89 -63.1 79.4 -0.9 79.4 -0.9C79.3 -0.3 79.3 0.3 79.4 0.9C79.4 0.9 89 63.1 89 63.1C92.9 88 80.1 112.5 57.3 124.1C49.9 127.8 41.1 129.8 32 129.8C32 129.8 -87.3 129.8 -87.3 129.8C-91.3 129.8 -94.5 126.6 -94.5 122.7C-94.5 122.7 -94.5 -127.9 -94.5 -127.9C-94.5 -131.5 -97.4 -134.5 -101 -134.5C-101 -134.5 -118.5 -134.5 -118.5 -134.5C-122.1 -134.5 -125.1 -131.5 -125.1 -127.9C-125.1 -127.9 -125.1 148.2 -125.1 148.2C-125.1 154.9 -119.6 160.4 -112.8 160.4C-112.8 160.4 31.8 160.4 31.8 160.4C46.8 160.4 61.1 156.9 73.3 150.3C107 131.9 125.1 95.9 119.3 58.4C119.3 58.4 110.2 -0.1 110.2 -0.1C110.2 -0.1 119.3 -58.5 119.3 -58.5Z'
  };
  var HOME = '#/';                     // 按 logo 回首頁：直接到作品，不從線開始
  var ITEMS = [['#/projects', 'p', 'Projects'], ['#/about', 'b', 'aBout']];
  var SWING = .3, GRAVITY = 3.1;       // 紙掛在夾子上晃多久（秒）、掉多快

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function glyph(id, cls) { return '<svg class="' + cls + '" viewBox="-126 -161 ' + (id[0] === 'p' ? 290 : 246) + ' 322" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  var defs = '<svg class="defs" aria-hidden="true">' + Object.keys(SHAPE).map(function (k) { return '<symbol id="' + k + '" overflow="visible"><path d="' + SHAPE[k] + '"/></symbol>'; }).join('') + '</svg>';
  var menu = document.getElementById('menu');
  document.body.insertAdjacentHTML('afterbegin', defs);
  menu.innerHTML = '<a class="menu-logo" href="' + HOME + '" aria-label="Yen Ting Bai, home">' + glyph('b', 'g') + '</a><div class="menu-rest"><p>Yen Ting Bai</p><nav aria-label="Main">' + ITEMS.map(function (m) {
    return '<a class="lift ' + m[1] + '" href="' + m[0] + '"><i class="slot">' + glyph(m[1], 'g move') + '</i>' + glyph(m[1] + '-front', 'g move front') + '<span>' + m[2] + '</span></a>';
  }).join('') + '</nav></div>';

  /* ---------- 整個畫面像一張紙，從迴紋針滑落 ---------- */
  var busy = false;
  function add(tag, cls, into) { var e = document.createElement(tag); e.className = cls; (into || document.body).append(e); return e; }
  function page(W, H) {                                  // 把目前的畫面複製成一張紙（選單是夾子，不在紙上）
    var paper = document.createElement('div'), roll = add('div', 'fall-roll', paper), bar = getComputedStyle(menu);
    paper.className = 'fall-page ' + document.body.className; paper.setAttribute('aria-hidden', 'true'); paper.inert = true; paper.style.width = W + 'px'; paper.style.height = H + 'px';
    [].forEach.call(document.body.children, function (e) { if (/^(MAIN|FOOTER)$/.test(e.tagName) && e.offsetHeight) roll.append(e.cloneNode(true)); });
    var real = document.querySelectorAll('main:not([hidden]) canvas');
    roll.querySelectorAll('canvas').forEach(function (c, i) { c.width = real[i].width; c.height = real[i].height; if (c.width && c.height) c.getContext('2d').drawImage(real[i], 0, 0); });
    roll.querySelectorAll('img').forEach(function (m) { m.loading = 'eager'; m.decoding = 'sync'; });
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(bar.backgroundColor)) { var top = add('div', 'fall-bar', paper); top.style.height = menu.offsetHeight + 'px'; }
    return paper;
  }
  // 紙怎麼掉：先掛在夾子（px, py）上，重的那一邊往下歪，再滑出夾子、邊轉邊掉
  function drop(W, H, px, py) {
    var step = 1 / 60, cx = W / 2 - px, cy = H / 2 - py, dir = cx < 0 ? -1 : 1, lean = dir * (W > H ? .11 : .15), t = 0, x = 0, y = 0, a = 0, vx = 0, vy = 0, va = 0, f = [], far = Math.hypot(W, H) / 2;
    function save() { f.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + a.toFixed(5) + 'rad)' }); }
    save();
    while (f.length < 240) {
      t += step; var ox = x, oy = y, oa = a;
      if (t < SWING) {
        var e = t / SWING; e *= e; a = lean * e; var c = Math.cos(a), s = Math.sin(a), slip = H * .05 * e * e;
        x = cx * c - cy * s - cx - s * slip; y = cx * s + cy * c - cy + c * slip;
        vx = (x - ox) / step; vy = (y - oy) / step; va = (a - oa) / step;
      } else {
        vy += GRAVITY * H * step; vx *= 1 - step * 2.2; va += (dir * .5 - va) * step * 3; x += vx * step; y += vy * step; a += va * step;
      }
      save();
      if (y + H / 2 - (Math.abs(Math.sin(a)) * W + Math.abs(Math.cos(a)) * H) / 2 > H + 4 || y > H + far) break;
    }
    return { frames: f, time: t * 1000 };
  }
  function fall(a) {
    var W = document.documentElement.clientWidth, H = innerHeight, r = a.getBoundingClientRect(), paper = page(W, H), body = document.body, dark = body.classList.contains('dark');
    body.append(paper); paper.firstChild.scrollTop = scrollY; body.classList.add('falling'); body.classList.toggle('was-dark', dark);
    window.SITE.go(a.getAttribute('href'));              // 紙的下面已經換成下一頁，沒有重新整理
    var d = drop(W, H, r.left + r.width * .5, r.top + r.height * .17);
    // 手機瀏覽器先把下一頁畫好再開始掉，才不會卡一下
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      paper.animate(d.frames, { duration: d.time, fill: 'forwards' });
      setTimeout(function () { paper.remove(); body.classList.remove('falling', 'was-dark'); a.classList.remove('go'); busy = false; }, d.time + 20);
    }); });
  }
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (busy) return e.preventDefault();
    if (reduce || !Element.prototype.animate) return;
    e.preventDefault(); a.classList.add('go'); busy = true;
    setTimeout(function () { fall(a); }, matchMedia('(hover: none)').matches && a.classList.contains('lift') ? 320 : 60);   // 手機沒有 hover，先讓迴紋針抽起來
  });
  ['wheel', 'touchmove'].forEach(function (n) { addEventListener(n, function (e) { if (busy && e.cancelable) e.preventDefault(); }, { passive: false }); });
})();
