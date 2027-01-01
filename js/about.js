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
    [11.3, 352], [12.5, 420], [12.7, 438], [13.9, 450], [16.1, 455],               // 翻面 → 紙張 → Reliable 掉進 B 裡，被夾住
    [16.5, 480], [16.8, 490], [17, 530], [17.9, 552], [18, 580], [19.1, 636]       // 450 到 455 停著讀自我介紹 → 放開 → 白 → 回到 B
  ];
  var CAPS = { ordinary: [0, 22], contrast: [23, 114], persistent: [131, 186], malleable: [186, 304], distinct: [306, 353], reliable: [353, 440], bai: [505, 561] };
  var PAPER = [441, 473], END = 582;
  var JUMP = { ordinary: .1, contrast: 1.3, persistent: 3.2, malleable: 4.9, distinct: 7, reliable: 8.3, bai: 10.5 };   // 右側目錄點了要跳到哪裡

  var S = window.SITE, F = window.Film, body = document.body, film = document.getElementById('film'), main = film.parentNode, cv = document.getElementById('film-canvas'), g = cv.getContext('2d');
  var caps = document.querySelectorAll('.cap'), paper = document.getElementById('paper'), end = document.getElementById('film-end'), rail = document.getElementById('rail'), words = !!caps.length;       // 文字收起來的時候 words 是 false，主角就放在正中間
  rail = rail ? rail.children : [];
  var rest = document.querySelector('.menu-rest');
  var pane = film.querySelector('.film-view'), LAST = ROUTE[ROUTE.length - 1][0], z, bar = 0, v, cur = null, drawn = null, last = 0, mouse = null;

  function target() {
    var x = F.clamp(-film.getBoundingClientRect().top / (film.offsetHeight - pane.offsetHeight) * LAST, 0, LAST), i = 0;
    while (i < ROUTE.length - 2 && ROUTE[i + 1][0] <= x) i++;
    var a = ROUTE[i], b = ROUTE[i + 1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
  }
  function within(r) { return cur >= r[0] && cur < r[1]; }
  function ui() {
    var name = null, on = within(PAPER), k; for (k in CAPS) if (within(CAPS[k])) name = k;
    caps.forEach(function (c) { c.classList.toggle('on', c.dataset.step === name); });
    [].forEach.call(rail, function (b) { var is = b.dataset.to === name; b.classList.toggle('on', is); if (is) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    body.classList.toggle('dark', F.isDark(cur)); var a = cur < END ? 1 - F.clamp((cur - .3) / 8, 0, 1) : F.clamp((cur - END) / 16, 0, 1); rest.style.opacity = a; rest.style.visibility = a ? '' : 'hidden';      // 迴紋針一動，名字和選單一起淡掉；滑到最後再一起出現 body.classList.toggle('paper-on', cur > 415 && cur < 480);
    if (end) end.classList.toggle('on', cur >= END);
    if (paper) paper.classList.toggle('on', on);
    if (paper && on) {                                                    // 文字貼在紙上，紙掉下去時一起掉
      var r = F.paperRect(v), a = v.toPage(r.x, r.y), m = F.paperMove(cur, v), pad = Math.max(16, z.w * .022), top = 208 * v.s;
      paper.style.left = a[0] + 'px'; paper.style.top = a[1] + 'px'; paper.style.width = r.w * v.s + 'px'; paper.style.height = z.h - bar - a[1] + 'px';
      paper.style.padding = top + 'px ' + pad + 'px ' + pad + 'px';
      var inn = paper.firstElementChild, over = inn.offsetHeight - (paper.clientHeight - top - pad);      // 螢幕太矮放不下的時候，往下滑文字會跟著往上捲
      inn.style.transform = over > 0 ? 'translateY(' + -over * F.clamp((cur - 450.4) / 4, 0, 1) + 'px)' : ''; paper.style.clipPath = over > 0 ? 'inset(' + (top - 6) + 'px 0 0)' : '';
      paper.style.transform = m.y || m.r ? 'translateY(' + m.y * v.s + 'px) rotate(' + m.r + 'deg)' : '';
    }
  }
  function step(t) {
    if (main.hidden) { cur = drawn = null; return requestAnimationFrame(step); }        // 不在這一頁就休息
    var dt = Math.min(.05, (t - last) / 1000 || .016), goal = target(); last = t;
    if (cur === null || S.reduce) cur = goal;
    else {                                                       // 慢慢滑就跟著手，滑很快就用影片的速度播過去
      var d = goal - cur, max = Math.max(48, Math.abs(d) * 3.2) * dt;
      cur += Math.abs(d) < .02 ? d : F.clamp(d * Math.min(1, dt * 14), -max, max);
    }
    if (cur !== drawn) { v.mouse = mouse; F.draw(g, cur, v, z.d); ui(); drawn = cur; }
    requestAnimationFrame(step);
  }
  function layout() {
    if (main.hidden) return;
    z = S.fit(cv); var tall = z.w < z.h, low = !tall && z.h < 520, probe = getComputedStyle(pane);
    bar = parseFloat(probe.paddingBottom) || 0;                                        // 手機瀏覽器網址列佔掉的高度
    v = F.view(z.w, z.h, low && words ? z.w * .17 : 0, tall ? (words ? -z.h * .055 : 0) - bar / 2 : low ? z.h * .035 : 0);       // 手機橫放：主角靠右；直放：主角往上
    film.style.height = pane.offsetHeight * (LAST * (S.touch && tall ? .8 : 1) + 1) + 'px'; drawn = null;
  }
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mouse = v.toFilm(e.clientX, e.clientY); if (cur > 304 && cur < 384) drawn = null; });
  // 手機：手指滑過的迴紋針會跟著翻
  addEventListener('touchmove', function (e) { if (main.hidden || !v) return; var p = e.touches[0]; mouse = v.toFilm(p.clientX, p.clientY - 60); if (cur > 304 && cur < 384) drawn = null; }, { passive: true });
  addEventListener('touchend', function () { mouse = null; drawn = null; });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; mouse = null; drawn = null; });
  [].forEach.call(rail, function (b) { b.onclick = function () { scrollTo({ top: film.offsetTop + JUMP[b.dataset.to] / LAST * (film.offsetHeight - pane.offsetHeight), behavior: S.reduce ? 'auto' : 'smooth' }); }; });
  S.views.about = { show: function () { layout(); cur = null; mouse = null; }, hide: function () { body.classList.remove('dark', 'paper-on'); rest.style.opacity = rest.style.visibility = ''; } };
  addEventListener('resize', layout); requestAnimationFrame(step);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawn = null; });      // 字型載好再畫一次
})();
