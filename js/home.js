/* ------------------------------------------------------------------
   home.js：一條從上到下的直線，往下滑，從最裡面的線頭開始，
   一圈一圈往外凹成 B，再夾住作品。字貼著線走，線彎字也跟著彎。
   線的長度和粗細從頭到尾不變，只有角度在變，跟凹鐵絲一樣。

   單位都是「滑了幾個畫面高」：
   FEED   線頭從畫面上面滑進來
   BENDS  每一折 [開始, 結束]，順序是從裡到外
   WORDS  貼在線上的字：
          t 文字　　at 從線頭算起第幾個位置開始（整條線長約 1395）
          back 往左走的線要倒著排，字才不會上下顛倒
          inner 字放在線的另一邊
          show 一個字一個字出現 [開始, 結束]　　hide 淡出 [開始, 結束]
   ------------------------------------------------------------------ */
(function () {
  var S = window.SITE, F = window.Film, C = F.clamp, PI = Math.PI;
  var FEED = [.15, .7];
  var BENDS = [[.5, .98], [1.02, 1.46], [1.5, 1.94], [1.98, 2.46], [2.5, 3], [3.04, 3.5]];
  var WORDS = [                                         // 線上現在不放字。想加回來，照下面的格式寫（時間要對到 BENDS）
    // { t: 'Key visuals, print and websites.', at: 330, room: 'up', show: [1.3, 1.5], hide: [1.6, 1.8] },
    // { t: 'Yen Ting Bai', at: 'name', name: true, show: [3.3, 3.55], hide: [3.95, 4.15] }
  ];
  var WHOLE = 3.95, CLIPPED = 4.8;                      // B 完整停留到這裡，之後往上移、夾住第一張紙
  var STEP = S.touch && innerWidth < innerHeight ? .55 : .62;    // 每張圖隔多遠（幾個畫面高）

  /* ---------- B 的中心線（從裡面的線頭開始），切成 900 小段，記下每一段的方向 ---------- */
  var raw = (function () {
    function q(a, b, c, d) { var o = []; for (var i = 1; i <= 40; i++) { var t = i / 40, s = 1 - t; o.push([0, 1].map(function (k) { return a[k] * s * s * s + 3 * b[k] * t * s * s + 3 * c[k] * t * t * s + d[k] * t * t * t; })); } return o; }
    var B = window.SHAPES.B, near = function (x, y) { return B.reduce(function (m, p, i) { return Math.hypot(p[0] - x, p[1] - y) < Math.hypot(B[m][0] - x, B[m][1] - y) ? i : m; }, 0); };
    function side(i, dir) { var a = B[i], b = B[i + dir]; return dir > 0 ? q(a, [a[0] + a[4], a[1] + a[5]], [b[0] + b[2], b[1] + b[3]], b) : q(a, [a[0] + a[2], a[1] + a[3]], [b[0] + b[4], b[1] + b[5]], b); }
    var o1 = near(31.8, 160.4), i1 = near(32, 129.8), low = [];
    [0, 1].forEach(function (k) { var a = side(o1 + k, 1), b = side(i1 - k, -1); a.forEach(function (p, n) { low.push([(p[0] + b[n][0]) / 2, (p[1] + b[n][1]) / 2]); }); });
    var up = low.slice().reverse().map(function (p) { return [p[0], -p[1]]; });
    return [[-109.8, -134.5], [-109.8, 145.1], [31.9, 145.1]].concat(low, [[95, 0]], up, [[31.9, -145.1], [-58.7, -145.1], [-58.7, 92.3], [43.3, 92.3], [43.3, -108.1]]).reverse();
  })();
  var N = 900, LEN = 0, cum = [0], i, k;
  for (i = 1; i < raw.length; i++) cum.push(LEN += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  function at(s) { var k = 1; while (k < cum.length - 1 && cum[k] < s) k++; var u = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1); return [raw[k - 1][0] + (raw[k][0] - raw[k - 1][0]) * u, raw[k - 1][1] + (raw[k][1] - raw[k - 1][1]) * u]; }
  var D = LEN / N, turn = new Float64Array(N), part = [], last = null, pts = [];
  for (i = 0; i <= N; i++) pts.push(at(i * D));
  for (i = 0; i < N; i++) {
    var h = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]), t = last === null ? 0 : h - last, s = i * D;
    while (t > PI) t -= 2 * PI; while (t < -PI) t += 2 * PI; turn[i] = t; last = h;
    part.push(s < 257 ? 0 : s < 430 ? 1 : s < 600 ? 2 : pts[i][1] < 14 ? 3 : s < LEN - 340 ? 4 : 5);
  }
  // 凹的過程轉角比較圓，凹好之後才是真正的角度
  var soft = new Float64Array(N), R = 13;
  for (i = 0; i < N; i++) if (turn[i]) for (k = -R; k <= R; k++) soft[C(i + k, 1, N - 1)] += turn[i] * (1 + Math.cos(PI * k / (R + 1))) / (2 * (R + 1));

  function bend(u, b) {                                 // 0 = 直的，1 = 凹好；最後會多凹一點點再彈回來
    var x = C((u - b[0]) / (b[1] - b[0]), 0, 1), e = function (v) { return v * v * (3 - 2 * v); };
    return x < .8 ? e(x / .8) * 1.05 : 1.05 - .05 * e((x - .8) / .2);
  }
  var way = new Float64Array(N + 1);                    // 每一小段現在朝哪個方向（排字用）
  function wire(u) {                                    // 線頭固定，往外一段一段算出整條線
    var a = BENDS.map(function (b) { return bend(u, b); }), o = [pts[0].slice()], x = pts[0][0], y = pts[0][1], th = PI / 2;
    for (var i = 0; i < N; i++) {
      var v = a[part[i]], m = C((v - .9) / .1, 0, 1); if (i) th += v * (soft[i] * (1 - m) + turn[i] * m);
      way[i] = th; x += Math.cos(th) * D; y += Math.sin(th) * D; o.push([x, y]);
    }
    way[N] = th; return o;
  }

  /* ---------- 畫面 ---------- */
  var sec = document.getElementById('bend'), main = sec.parentNode, view = sec.firstElementChild, cv = view.querySelector('canvas'), g = cv.getContext('2d');
  var clips = view.querySelectorAll('.big-clip'), list = document.getElementById('sheets'), menu = document.getElementById('menu');
  var z, sc, cx, cy, size, clipH, clipTop, W, H, cur = null, drawn = null, prev = 0, born = null, clipY = 0, clipV = 0;
  var BLUR = innerWidth < innerHeight ? .013 : .0055;                          // 下一張進來時，下面的圖最模糊的程度（佔畫面寬的比例，0 = 不模糊）
  var REST = [-3, 2.4, -1.7, 3.3, 2.1, -3.4, 1.6, -2.6, 3, -2.1];             // 壓在下面的紙歪幾度；最上面那張永遠是正的
  var works = window.HOME.map(function (id) { return window.PROJECTS.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean), sheets = [], shown = -1;
  var names = document.getElementById('tag-title'), years = document.getElementById('tag-year');
  works.forEach(function (p, w) {                       // 作品名稱在左邊、年份在右邊；每張圖是一張紙
    names.append(S.el('span', { lang: S.zh(p.title) ? 'zh-Hant' : null }, p.title)); years.append(S.el('span', {}, p.year || p.category));
    (p.home || [[p.cover, p.focus]]).forEach(function (m, n) {
      var i = sheets.length, a = S.el('a', { href: '#/project/' + p.id }, S.el('img', { src: m[0], alt: p.title + ', picture ' + (n + 1), style: 'object-position:' + (m[1] || '50%') + ' 50%' }));
      var li = S.el('li', { class: n ? 'sheet more-pic' : 'sheet', style: n ? '--k0:' + (m[2] || .8) + ';--k:' + (m[2] || .8) + ';--r:' + (m[3] || .63) + ';--x:' + (m[4] || 0) : '--k:1;--r:var(--shape);--x:0' }, a), dir = i % 2 ? 1 : -1; li.style.zIndex = 2; list.append(li);
      sheets.push({ el: li, a: a, img: a.firstChild, blur: 0, work: w, dir: dir, tilt: dir * (7 + (i * 37 % 6)), rest: REST[i % REST.length], rot: dir * 9, vel: 0 });
    });
  });

  function layout() {
    if (main.hidden) return;
    z = S.fit(cv); W = z.w; H = z.h; var css = getComputedStyle(view), bar = Math.max(0, H - innerHeight), h = H - bar, tall = W < H;
    sc = tall ? Math.min(W * .56 / 246, h * .5 / 322) : h * .58 / 322; cx = W / 2 + (tall ? 12 : 0); cy = h * .5;
    size = C(H * .025, 15, 34) / sc; if (tall) size = C(W * .037, 13.5, 26) / sc;
    var probe = S.el('i', { style: 'position:absolute;visibility:hidden;height:var(--clip);width:var(--top)' }); view.append(probe); clipH = probe.offsetHeight; clipTop = probe.offsetWidth - clipH * .143; probe.remove();
    if (document.fonts && !layout.f) { layout.f = 1; document.fonts.load('900 20px "Archivo Black"').then(function () { drawn = null; }, function () {}); }
    sec.style.height = H * (CLIPPED + (sheets.length - 1) * STEP + 1.45) + 'px'; drawn = null;
  }
  function word(w, o, u) {                       // 一個字母一個字母貼在線上
    var f = w.name ? 26 : size, gap = w.name ? 13 : 9, font = '900 ' + f + 'px "Arial Black", "Archivo Black", Arial, sans-serif';
    var alpha = 1 - C((u - w.hide[0]) / (w.hide[1] - w.hide[0]), 0, 1), seen = C((u - w.show[0]) / (w.show[1] - w.show[0]), 0, 1) * w.t.length; if (!alpha || !seen) return;
    g.font = font;
    var room = w.room === 'up' ? 62 + cy / sc : w.room === 'down' ? (H - cy) / sc - 26 : 1e4, wide = g.measureText(w.t).width;   // 直的句子不能超出畫面
    if (wide > room) { f *= room / wide; g.font = '900 ' + f + 'px "Arial Black", "Archivo Black", Arial, sans-serif'; }
    g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    var long = g.measureText(w.t).width, s0 = w.at === 'name' ? LEN - 4 - long : w.at, off = w.inner ? -15.3 - gap : 15.3 + gap + (w.back ? f * .72 : 0);
    for (var i = 0; i < w.t.length; i++) {
      var x = g.measureText(w.t.slice(0, i)).width + g.measureText(w.t[i]).width / 2, s = w.back ? s0 + long - x : s0 + x, n = C(s / D, 0, N - 1), j = n | 0, th = way[j], p = o[j];
      g.globalAlpha = alpha * C(seen - i, 0, 1); if (!g.globalAlpha) continue;
      g.save(); g.translate(p[0] + Math.cos(th) * (n - j) * D + Math.sin(th) * off, p[1] + Math.sin(th) * (n - j) * D - Math.cos(th) * off); g.rotate(w.back ? th + PI : th); g.fillText(w.t[i], 0, 0); g.restore();
    }
    g.globalAlpha = 1;
  }
  /* 線不是用固定的筆畫描的，是每一格重新算出外框：兩端和轉角都有跟標誌一樣的圓角，
     所以從直線、凹到一半、到變成 B，圓角一直都在 */
  var HALF = 15.3, TIP = 6.6, OUT = 12.2, IN = 7;        // 線寬的一半；線頭、轉角外側、轉角內側的圓角
  var V = raw.filter(function (p, i) { return !i || Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]) > .01; }).map(function (p, i, a) {
    var q = a[i + 1], b = a[i - 1]; return { x: p[0], y: p[1], len: q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0, th: q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : 0 };
  });
  (function () { for (var i = 0, s = 0; i < V.length; i++) { var t = i && i < V.length - 1 ? V[i].th - V[i - 1].th : 0; while (t > PI) t -= 2 * PI; while (t < -PI) t += 2 * PI; V[i].turn = t; V[i].part = s < 257 ? 0 : s < 430 ? 1 : s < 600 ? 2 : V[i].y < 14 ? 3 : s < LEN - 340 ? 4 : 5; s += V[i].len; } })();
  function fillWire(u) {
    var v = BENDS.map(function (b) { return bend(u, b); }), th = PI / 2, x = V[0].x, y = V[0].y, a = [], b = [], n = V.length;
    V.forEach(function (p, i) {
      var t = p.turn * v[p.part], mid = th + t / 2, k = i && i < n - 1 ? HALF / Math.cos(t / 2) : HALF, nx = -Math.sin(mid) * k, ny = Math.cos(mid) * k, hard = Math.abs(p.turn) > .5, r = !i || i === n - 1 ? [TIP, TIP] : hard ? (t > 0 ? [IN, OUT] : [OUT, IN]) : [0, 0];
      a.push([x + nx, y + ny, r[0]]); b.unshift([x - nx, y - ny, r[1]]); th += t; x += Math.cos(th) * p.len; y += Math.sin(th) * p.len;
    });
    var c = a.concat(b), m = c.length; g.beginPath(); g.moveTo((c[m - 1][0] + c[0][0]) / 2, (c[m - 1][1] + c[0][1]) / 2);
    c.forEach(function (p, i) { var q = c[(i + 1) % m]; if (p[2]) g.arcTo(p[0], p[1], q[0], q[1], p[2]); else g.lineTo(p[0], p[1]); });
    g.closePath(); g.fillStyle = '#000'; g.fill();
  }
  function paintWire(u, t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); if (u > WHOLE + .25) return;
    var o = wire(u), e = F.ease(C((u - .5) / 2, 0, 1), .4, .5), feed = 1 - F.ease(C((u - FEED[0]) / (FEED[1] - FEED[0]), 0, 1), .45, .6);
    var above = (cy / sc + pts[0][1] + 60) * feed, px = pts[0][0] * (1 - e) - 2.9 * e;                    // 線頭一開始在畫面上緣外面
    g.setTransform(sc * z.d, 0, 0, sc * z.d, (cx - px * sc) * z.d, (cy - above * sc) * z.d);
    var show = S.reduce ? 1 : F.ease(C(t / 1100, 0, 1), .6, .7), n = Math.round(N * C(show * (H / sc + 80) / LEN, 0, 1)); if (show >= 1) n = N;
    if (n > 1 && u < WHOLE - .4) {
      g.save(); if (show < 1) { g.beginPath(); g.rect(-1e4, -1e4, 2e4, 1e4 + o[n][1]); g.clip(); }     // 一打開時線從上往下長出來
      fillWire(u); g.restore();
    }
    if (show >= 1) WORDS.forEach(function (w) { word(w, o, u); });
  }
  function paintClip(u, dt, top, lift) {                // B 完成後：從畫面中間移到上面，變成夾子
    var on = u >= WHOLE - .4, e = F.ease(C((u - WHOLE) / .6, 0, 1), .5, .6);
    if (!S.reduce) for (var k = 0; k < 3; k++) { clipV += (((lift ? -16 : 0) - clipY) * 600 - clipV * 26) * dt / 3; clipY += clipV * dt / 3; }
    var s = sc + (clipH / 322 - sc) * e, x = cx + (W / 2 - cx) * e - 123 * s, y0 = cy - 161 * sc, y = y0 + (clipTop - y0) * e + clipY * e;
    clips.forEach(function (c, i) { c.style.visibility = on && (!i || u > WHOLE + .05) ? 'visible' : 'hidden'; c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; });
  }
  function frame(t) {
    if (main.hidden) return requestAnimationFrame(frame);                    // 不在這一頁就休息
    var dt = Math.min(.033, (t - prev) / 1000 || .016), goal = -sec.getBoundingClientRect().top / H; prev = t; if (born === null) born = t;
    goal = Math.max(0, goal); var jump = cur === null; if (jump || S.reduce) cur = goal;
    else { var d = goal - cur, max = Math.max(2.2, Math.abs(d) * 3.4) * dt; cur += Math.abs(d) < .0004 ? d : C(d * Math.min(1, dt * 13), -max, max); }
    var u = cur, age = t - born, top = -1, lift = 0;
    if (u !== drawn || age < 2200) {
      paintWire(u, age); drawn = u;
    }
    sheets.forEach(function (s, i) { s.p = i ? C((u - CLIPPED - (i - 1) * STEP - .14) / (STEP - .14), 0, 1) : C((u - WHOLE - .1) / (CLIPPED - WHOLE - .1), 0, 1); if (s.p > .9) top = i; if (s.p > .5 && s.p <= .9) lift = 1; if (s.p > .9 !== s.in) { if (s.in === false && s.p > .9) S.buzz(8); s.in = s.p > .9; } });
    sheets.forEach(function (s, i) {
      var far = 1 - s.p, want = s.p > .9 ? (i === top ? 0 : s.rest) : s.tilt, show = s.p > 0 && i > top - 5;
      if (S.reduce) s.rot = 0; else if (jump && s.p > .9) s.rot = want; else if (s.p <= 0) { s.rot = s.tilt; s.vel = 0; }
      else for (var k = 0; k < 3; k++) { s.vel += ((want - s.rot) * 420 - s.vel * 24) * dt / 3; s.rot += s.vel * dt / 3; }
      s.el.style.visibility = show ? 'visible' : 'hidden'; s.a.tabIndex = i === top ? 0 : -1;
      if (show) s.el.style.transform = 'translate(' + s.dir * far * far * W * .16 + 'px,' + far * H * 1.12 + 'px) rotate(' + s.rot.toFixed(3) + 'deg)';
    });
    // 下一張露出一半之後，下面的圖才開始失焦；夾好之後再對焦回來
    var next = -1, soft = 0; sheets.forEach(function (s, i) { if (s.p > 0 && s.p < 1) next = i; });
    if (next > 0 && !S.reduce) {
      var half = 1 - (innerHeight - sheets[next].el.offsetHeight / 2 - list.offsetTop) / (H * 1.12);       // 剛好露出一半的時候
      soft = Math.sin(PI * C((sheets[next].p - half) / (1 - half), 0, 1)) * W * BLUR;
    }
    sheets.forEach(function (s, i) {
      var b = i < next && i > next - 4 ? Math.round(soft * 2) / 2 : 0; if (b === s.blur) return; s.blur = b;
      s.img.style.filter = b ? 'blur(' + b + 'px)' : ''; s.img.style.transform = b ? 'scale(' + (1 + b / 260) + ')' : '';
    });
    var w = top < 0 ? -1 : sheets[top].work;
    if (w !== shown) { [names, years].forEach(function (t) { [].forEach.call(t.children, function (c, k) { c.classList.toggle('on', k === w); }); }); shown = w; }
    paintClip(u, dt, top, lift); menu.classList.toggle('on', u > CLIPPED - .12); menu.classList.toggle('solid', (function (b) { return b < H - 2 && b > 0; })(sec.getBoundingClientRect().bottom));
    requestAnimationFrame(frame);
  }
  function work() { return sec.offsetTop + (CLIPPED + .05) * H; }            // 第一張作品夾好的位置
  S.views.home = { show: function () { layout(); cur = null; }, start: work };        // 按 logo 回首頁：直接到作品，不從線開始
  addEventListener('resize', layout); requestAnimationFrame(frame);
})();
