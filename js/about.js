/* ------------------------------------------------------------------
   about.js：2.0 關於我。往下滑 = 影片往前走。

   ROUTE 決定「滑到哪裡」對應「影片第幾格」：[滑了幾個畫面高, 影格]
   想讓某一段停久一點，就把那一段的兩個數字拉開。
   文字現在收在 index.html 的註解裡。CAPS 決定每個關鍵字在哪幾格出現：代號: [開始, 結束]
   ------------------------------------------------------------------ */
(function () {
  var ROUTE = [
    [0, 0], [.5, 0], [.8, 23], [1.3, 44], [2.1, 65],                                // 普通 → 拉開：Adaptable 黏在右邊
    [2.25, 73], [2.75, 85], [2.95, 113], [3.25, 113],                              // 彈到左邊 → 恢復
    [3.4, 131], [3.75, 131], [6.9, 165], [7.6, 180], [7.75, 190],                  // 迴圈：Persistent 跟著線頭跑
    [8.2, 214], [8.7, 236], [9.2, 260], [9.7, 280], [10.2, 304], [10.5, 316],      // 細節 → 拉遠
    [11.3, 352], [12.4, 418], [13.5, 430], [13.7, 438.5], [13.9, 450], [14, 455],               // 翻面 → 紙張 → Reliable 掉進 B 裡，被夾住
    [14.6, 466], [15, 480], [15.3, 490], [15.5, 530], [16.4, 552], [16.5, 580], [17.6, 636]      // 450 的時候停下來讀自我介紹（要滑多長會自己算）→ B 回來，紙放開 → 白 → 回到 B
  ];
  var CAPS = { ordinary: [0, 22], contrast: [23, 114], persistent: [131, 186], malleable: [186, 304], distinct: [306, 353], reliable: [353, 440], bai: [505, 561] };
  var PAPER = [449, 456], END = 582;
  var START = .92, GONE = .06;          // 自我介紹從紙上第幾個畫面高開始（越大離迴紋針越遠）；最後一行走到畫面哪裡才結束
  var JUMP = { ordinary: .1, contrast: 1.3, persistent: 3.2, malleable: 4.9, distinct: 7, reliable: 8.3, bai: 10.5 };   // 右側目錄點了要跳到哪裡

  var S = window.SITE, F = window.Film, body = document.body, film = document.getElementById('film'), main = film.parentNode, cv = document.getElementById('film-canvas'), g = cv.getContext('2d');
  var caps = document.querySelectorAll('.cap'), paper = document.getElementById('paper'), end = document.getElementById('film-end'), rail = document.getElementById('rail'), words = !!caps.length;       // 文字收起來的時候 words 是 false，主角就放在正中間
  rail = rail ? rail.children : [];
  var rest = document.querySelector('.menu-rest');
  var pane = film.querySelector('.film-view'), LAST = ROUTE[ROUTE.length - 1][0], route = ROUTE, READ = [0, 0], dist = 0, read = 0, logo = document.querySelector('.menu-logo'), inn = paper.firstElementChild, z, bar = 0, v, cur = null, drawn = null, last = 0, mouse = null;

  function place() { return F.clamp(-film.getBoundingClientRect().top / (film.offsetHeight - pane.offsetHeight) * LAST, 0, LAST); }      // 滑了幾個畫面高
  function target(x) {
    var i = 0; while (i < route.length - 2 && route[i + 1][0] <= x) i++;
    var a = route[i], b = route[i + 1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
  }
  // 鏡頭沿著紙往下走了多少 px；讀完以後 B 從上面回來
  function lift() { return cur < 449 || cur > 466 ? 0 : Math.min(read, z.h * .42) * (1 - F.ease((cur - 455) / 10, .45, .55)); }
  function within(r) { return cur >= r[0] && cur < r[1]; }
  function ui() {
    var name = null, on = within(PAPER), k; for (k in CAPS) if (within(CAPS[k])) name = k;
    caps.forEach(function (c) { c.classList.toggle('on', c.dataset.step === name); });
    [].forEach.call(rail, function (b) { var is = b.dataset.to === name; b.classList.toggle('on', is); if (is) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    body.classList.toggle('dark', F.isDark(cur)); var a = cur < END ? 1 - F.clamp((cur - .3) / 8, 0, 1) : F.clamp((cur - END) / 16, 0, 1); rest.style.opacity = a; rest.style.visibility = a ? '' : 'hidden';      // 迴紋針一動，名字和選單一起淡掉；滑到最後再一起出現 body.classList.toggle('paper-on', cur > 415 && cur < 480);
    if (end) end.classList.toggle('on', cur >= END);
    if (paper) paper.classList.toggle('on', on);
    if (on) inn.style.transform = 'translate3d(0,' + (z.h * START - read) + 'px,0)';
    var l = F.clamp(1 - v.lift / (z.h * .22), 0, 1); logo.style.opacity = l; logo.style.visibility = l ? '' : 'hidden';      // 讀文字的時候左上角的 B 也先收起來
  }
  function step(t) {
    if (main.hidden) { cur = drawn = null; return requestAnimationFrame(step); }        // 不在這一頁就休息
    var dt = Math.min(.05, (t - last) / 1000 || .016), x = place(), goal = target(x), far = F.clamp((x - READ[0]) / (READ[1] - READ[0]), 0, 1) * dist, was = read; last = t;
    if (cur === null || S.reduce) cur = goal;
    else {                                                       // 慢慢滑就跟著手，滑很快就用影片的速度播過去
      var d = goal - cur, max = Math.max(48, Math.abs(d) * 3.2) * dt;
      cur += Math.abs(d) < .02 ? d : F.clamp(d * Math.min(1, dt * 14), -max, max);
    }
    if (cur >= 449.9 || far < read) read += S.reduce || Math.abs(far - read) < .3 ? far - read : (far - read) * Math.min(1, dt * 16);
    v.lift = lift();
    if (cur !== drawn || read !== was) { v.mouse = mouse; F.draw(g, cur, v, z.d); ui(); drawn = cur; }
    requestAnimationFrame(step);
  }
  function layout() {
    if (main.hidden) return;
    z = S.fit(cv); var tall = z.w < z.h, low = !tall && z.h < 520, probe = getComputedStyle(pane);
    bar = parseFloat(probe.paddingBottom) || 0;                                        // 手機瀏覽器網址列佔掉的高度
    v = F.view(z.w, z.h, low && words ? z.w * .17 : 0, tall ? (words ? -z.h * .055 : 0) - bar / 2 : low ? z.h * .035 : 0);       // 手機橫放：主角靠右；直放：主角往上
    var k = S.touch && tall ? .8 : 1; dist = z.h * (START - GONE) + inn.offsetHeight; var more = dist / (pane.offsetHeight * k);      // 文字有多長，就多滑多長
    route = []; ROUTE.forEach(function (r) { route.push([r[0] + (r[1] > 450 ? more : 0), r[1]]); if (r[1] === 450) { READ = [r[0], r[0] + more]; route.push([READ[1], 450.01]); } });
    LAST = route[route.length - 1][0];
    film.style.height = pane.offsetHeight * (LAST * k + 1) + 'px'; drawn = null;
  }
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mouse = v.toFilm(e.clientX, e.clientY); if (cur > 304 && cur < 384) drawn = null; });
  // 手機：手指滑過的迴紋針會跟著翻
  addEventListener('touchmove', function (e) { if (main.hidden || !v) return; var p = e.touches[0]; mouse = v.toFilm(p.clientX, p.clientY - 60); if (cur > 304 && cur < 384) drawn = null; }, { passive: true });
  addEventListener('touchend', function () { mouse = null; drawn = null; });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; mouse = null; drawn = null; });
  [].forEach.call(rail, function (b) { b.onclick = function () { scrollTo({ top: film.offsetTop + JUMP[b.dataset.to] / LAST * (film.offsetHeight - pane.offsetHeight), behavior: S.reduce ? 'auto' : 'smooth' }); }; });
  S.views.about = { show: function () { layout(); cur = null; read = 0; mouse = null; }, hide: function () { body.classList.remove('dark', 'paper-on'); rest.style.opacity = rest.style.visibility = logo.style.opacity = logo.style.visibility = ''; } };
  addEventListener('resize', layout); requestAnimationFrame(step);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); });      // 字型載好再畫一次
})();
