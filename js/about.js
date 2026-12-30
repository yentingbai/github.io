/* ------------------------------------------------------------------
   about.js：2.0 關於我。往下滑 = 影片往前走。

   ROUTE 決定「滑到哪裡」對應「影片第幾格」：[滑了幾個畫面高, 影格]
   想讓某一段停久一點，就把那一段的兩個數字拉開。
   CAPS 決定每個關鍵字在哪幾格出現：代號: [開始, 結束]
   ------------------------------------------------------------------ */
(function () {
  var ROUTE = [
    [0, 0], [.5, 0], [.8, 23], [1.6, 60], [1.75, 65], [1.85, 113], [2.4, 113],      // 普通 → 拉開、彈回
    [2.55, 131], [3.7, 180], [3.85, 190],                                          // 迴圈
    [4.3, 214], [4.8, 236], [5.3, 260], [5.8, 280], [6.3, 304], [6.6, 316],        // 細節 → 拉遠
    [7.4, 352], [8.6, 420], [8.9, 442], [10.2, 455],                               // 翻面 → 紙張 → 自我介紹
    [10.6, 480], [10.9, 490], [11.1, 530], [12.2, 552], [12.3, 580], [13.4, 636]   // 放開 → 白 → 回到 B
  ];
  var CAPS = { ordinary: [0, 22], contrast: [23, 114], persistent: [131, 186], malleable: [186, 304], distinct: [306, 353], reliable: [353, 440], bai: [505, 561] };
  var PAPER = [441, 473], END = 582;
  var JUMP = { ordinary: .1, contrast: 1.3, persistent: 3.2, malleable: 4.9, distinct: 7, reliable: 8.3, bai: 11.6 };   // 右側目錄點了要跳到哪裡

  var S = window.SITE, F = window.Film, body = document.body, film = document.getElementById('film'), cv = document.getElementById('film-canvas'), g = cv.getContext('2d');
  var caps = document.querySelectorAll('.cap'), paper = document.getElementById('paper'), end = document.getElementById('film-end'), rail = document.getElementById('rail').children;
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
    body.classList.toggle('dark', F.isDark(cur)); body.classList.toggle('paper-on', cur > 436 && cur < 480);
    paper.classList.toggle('on', on); end.classList.toggle('on', cur >= END);
    if (on) {                                                    // 文字貼在紙上，紙掉下去時一起掉
      var r = F.paperRect(v), a = v.toPage(r.x, r.y), m = F.paperMove(cur, v), pad = Math.max(16, z.w * .022), top = 200 * v.s;
      paper.style.left = a[0] + 'px'; paper.style.top = a[1] + 'px'; paper.style.width = r.w * v.s + 'px'; paper.style.height = z.h - bar - a[1] + 'px';
      paper.style.padding = top + 'px ' + pad + 'px ' + pad + 'px';
      paper.style.transform = m.y || m.r ? 'translateY(' + m.y * v.s + 'px) rotate(' + m.r + 'deg)' : '';
    }
  }
  function step(t) {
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
    z = S.fit(cv); var tall = z.w < z.h, low = !tall && z.h < 520, probe = getComputedStyle(pane);
    bar = parseFloat(probe.paddingBottom) || 0;                                        // 手機瀏覽器網址列佔掉的高度
    v = F.view(z.w, z.h, low ? z.w * .17 : 0, tall ? -z.h * .055 - bar / 2 : low ? z.h * .035 : 0);       // 手機橫放：主角靠右；直放：主角往上
    film.style.height = pane.offsetHeight * (LAST * (S.touch && tall ? .8 : 1) + 1) + 'px'; drawn = null;
  }
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mouse = v.toFilm(e.clientX, e.clientY); if (cur > 304 && cur < 384) drawn = null; });
  // 手機：手指滑過的迴紋針會跟著翻
  addEventListener('touchmove', function (e) { var p = e.touches[0]; mouse = v.toFilm(p.clientX, p.clientY - 60); if (cur > 304 && cur < 384) drawn = null; }, { passive: true });
  addEventListener('touchend', function () { mouse = null; drawn = null; });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; mouse = null; drawn = null; });
  [].forEach.call(rail, function (b) { b.onclick = function () { scrollTo({ top: film.offsetTop + JUMP[b.dataset.to] / LAST * (film.offsetHeight - pane.offsetHeight), behavior: S.reduce ? 'auto' : 'smooth' }); }; });
  layout(); addEventListener('resize', layout); requestAnimationFrame(step);
})();
