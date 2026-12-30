/* ------------------------------------------------------------------
   film.js：把 AE 影片用程式重畫一次。
   Film.draw(ctx, 影格, 選項) 會畫出影片的某一格（30 fps，0 到 636）。
   about.js 用捲動控制影格，home.js 借用裡面的緩動。
   ------------------------------------------------------------------ */
(function () {
  var D = window.SHAPES, PI = Math.PI;
  var BLACK = '#000', WHITE = '#fff';

  /* ---------- 小工具 ---------- */
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mixN(a, b, e) { return a + (b - a) * e; }
  // AE 的緩動：a = 離開影格的影響力，b = 進入影格的影響力（0 到 1）
  function ease(x, a, b) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var lo = 0, hi = 1, t = x, X;
    for (var i = 0; i < 22; i++) {
      t = (lo + hi) / 2;
      X = 3 * a * t * (1 - t) * (1 - t) + 3 * (1 - b) * t * t * (1 - t) + t * t * t;
      if (X < x) lo = t; else hi = t;
    }
    return t * t * (3 - 2 * t);
  }
  // keys：[影格, 數值, 進入影響力, 離開影響力]
  function seg(keys, f) {
    var n = keys.length;
    if (f <= keys[0][0]) return [0, 0, 0];
    if (f >= keys[n - 1][0]) return [n - 1, n - 1, 0];
    var i = 0; while (keys[i + 1][0] <= f) i++;
    var a = keys[i], b = keys[i + 1];
    return [i, i + 1, ease((f - a[0]) / (b[0] - a[0]), a[3] / 100, b[2] / 100)];
  }
  function val(keys, f) {
    var s = seg(keys, f), a = keys[s[0]][1], b = keys[s[1]][1];
    if (typeof a === 'number') return mixN(a, b, s[2]);
    return a.map(function (v, k) { return mixN(v, b[k], s[2]); });
  }
  function mixShape(A, B, e) {
    if (e === 0) return A;
    return A.map(function (p, i) { var q = B[i], o = []; for (var k = 0; k < p.length; k++) o.push(p[k] + (q[k] - p[k]) * e); return o; });
  }
  function trace(c, A, open) {
    var n = A.length, m = open ? n - 1 : n;
    c.beginPath(); c.moveTo(A[0][0], A[0][1]);
    for (var i = 0; i < m; i++) {
      var a = A[i], b = A[(i + 1) % n];
      c.bezierCurveTo(a[0] + a[4], a[1] + a[5], b[0] + b[2], b[1] + b[3], b[0], b[1]);
    }
    if (!open) c.closePath();
  }

  /* ---------- 1. 普通的迴紋針，被拉開再彈回去（0 到 113） ---------- */
  var SL = D.sling, LINE = 43.1, CLIP = [958, 539];
  function slingAt(f) {
    if (f <= 0) return SL[0][4];
    var n = SL.length; if (f >= SL[n - 1][0]) return SL[n - 1][4];
    var i = 0; while (SL[i + 1][0] <= f) i++;
    var a = SL[i], b = SL[i + 1], u = (f - a[0]) / (b[0] - a[0]);
    var e = (a[1] === 'l' || b[1] === 'l') ? u : ease(u, a[3] / 100, b[2] / 100);
    return mixShape(a[4], b[4], e);
  }
  function drawWire(c, shape, col) {
    c.save(); c.translate(CLIP[0], CLIP[1]); trace(c, shape, true);
    c.strokeStyle = col; c.lineWidth = LINE; c.lineJoin = 'miter'; c.miterLimit = 10; c.stroke(); c.restore();
  }

  /* ---------- 2. 迴圈（113 到 186） ---------- */
  var PITCH = 74, L0 = [[1024, 425], [1024, 694], [894, 694], [894, 362], [1096, 362], [1096, 753], [820, 753]];
  // 迴紋針先縮短成迴圈的起點
  function toLoop(f) {
    var A = SL[SL.length - 1][4], T = [[1024, 425], [1024, 560], [1024, 694], [894, 694], [894, 528], [894, 362], [1096, 362], [1096, 558], [1096, 753], [820, 753], [820, 588], [820, 424]];
    var B = T.map(function (p) { return [p[0] - CLIP[0], p[1] - CLIP[1], 0, 0, 0, 0]; });
    var e = val([[113, 0, 50, 50], [121, -.13, 55, 45], [127, 1, 60, 50], [131, 1, 60, 33]], f);
    return mixShape(A, B, e);
  }
  function spiral(len, reach) {
    var pts = L0.slice(), n, last = [820, 753], out = [], left = len;
    for (n = 1; n < 60; n++) {
      var l0 = 820 - (n - 1) * PITCH, t = 362 - n * PITCH, r = 1096 + n * PITCH, b = 753 + n * PITCH, l = 820 - n * PITCH;
      pts.push([l0, t], [r, t], [r, b], [l, b]);
      if (n * PITCH > reach) break;
    }
    out.push(pts[0]);
    for (n = 1; n < pts.length; n++) {
      var a = pts[n - 1], q = pts[n], d = Math.abs(q[0] - a[0]) + Math.abs(q[1] - a[1]);
      if (d >= left) { out.push([a[0] + (q[0] - a[0]) * left / d, a[1] + (q[1] - a[1]) * left / d]); break; }
      out.push(q); left -= d;
    }
    return out;
  }
  function drawLoops(c, f, v) {
    // 開始長度 = 迴紋針本身；之後等速變長，剛好在 180 鋪滿畫面
    var reach = Math.max(v.w / 2 - 140, v.h / 2 - 190) + PITCH * 2, n = Math.ceil(reach / PITCH);
    var start = 269 + 130 + 332 + 202 + 391 + 276 + 329, full = start;
    for (var k = 1; k <= n; k++) full += (276 + (2 * k - 1) * PITCH) + 2 * (391 + 2 * k * PITCH) + (276 + 2 * k * PITCH);
    var u = clamp((f - 131) / 49, 0, 1), pts = spiral(start + (full - start) * u, reach);
    var z = Math.pow(3, ease(clamp((f - 178) / 9, 0, 1), .5, .1));
    c.save(); c.translate(958, 557); c.scale(z, z); c.translate(-958, -557);
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (k = 1; k < pts.length; k++) c.lineTo(pts[k][0], pts[k][1]);
    c.strokeStyle = BLACK; c.lineWidth = LINE; c.lineJoin = 'miter'; c.miterLimit = 10; c.stroke(); c.restore();
  }

  /* ---------- 3. 細節：迴紋針一點一點變成 B（186 到 323） ---------- */
  var m = function (a, b, e) { return mixShape(a, b, e); };
  var MORPH = [
    [195, D.C, 60, 45], [203, m(D.C, D.W, 1.16), 74, 45], [208, m(D.C, D.W, .95), 60, 50], [213, D.W, 60, 60], [215, D.W, 60, 60],
    [233, D.Q, 74, 60], [238, D.Q, 60, 58], [250, m(D.Q, D.S, 1.16), 76, 45], [255, m(D.Q, D.S, .95), 60, 50], [260, D.S, 60, 60],
    [278, D.S, 60, 58], [292, m(D.S, D.B, 1.05), 76, 45], [297, m(D.S, D.B, .985), 60, 50], [302, D.B, 60, 60]
  ];
  var END = [971.585, 540.085, .6561];           // 拉遠之後 B 的位置和大小
  var CAM = [[215, D.cam.v0, 60, 60], [233, D.cam.vc, 74, 60], [262, D.cam.vc, 60, 55], [279, D.cam.v1, 74, 60], [304, D.cam.v1, 60, 66], [323, END, 84, 33]];
  // 直式螢幕（手機、平板直放）用自己的鏡頭，不然特寫會拍到畫面外
  var CAM_TALL = CAM.map(function (k) { return k.slice(); });
  [[960, 540, 4.4], [1538, -534, 12.4], [1538, -534, 12.4], [970, 540, 3.1], [970, 540, 3.1]].forEach(function (p, i) { CAM_TALL[i][1] = p; });
  function camera(f, v) { return val(v.tall ? CAM_TALL : CAM, f); }
  function drawB1(c, f, outline, v) {
    var s = seg(MORPH, f), A = mixShape(MORPH[s[0]][1], MORPH[s[1]][1], s[2]), k = camera(f, v);
    c.save(); c.translate(k[0], k[1]); c.scale(k[2], k[2]); trace(c, A);
    if (outline) { c.strokeStyle = WHITE; c.lineWidth = 3 / k[2]; c.stroke(); } else { c.fillStyle = BLACK; c.fill(); }
    c.restore(); return k;
  }

  /* ---------- 4. 一群迴紋針，翻一次面，只有 B 不動（290 到 383） ---------- */
  var CW = 162.854, CH = 217.478;
  function drawCrowd(c, f, k, v) {
    var z = k[2] / END[2], nx = Math.ceil((v.w / 2) / z / CW) + 1, ny = Math.ceil((v.h / 2 + Math.abs(k[1] - 540)) / z / CH) + 1;
    var p = clamp((f - 317) / 35, 0, 1), far = Math.max(6.56, Math.hypot(nx, ny * 1.33));
    c.save(); c.translate(k[0], k[1]); c.scale(z, z); c.translate(970 - END[0], 540 - END[1]); c.fillStyle = BLACK;
    for (var j = -ny; j <= ny; j++) for (var i = -nx; i <= nx; i++) {
      if (!i && !j) continue;
      var d = Math.hypot(i, j * 1.33), u = clamp((p * 27 - (d - 1) / (far - 1) * 7) / 20, 0, 1), w = Math.abs(Math.cos(PI * u * u * (3 - 2 * u)));
      if (v.mouse) {                               // 滑鼠經過的迴紋針會跟著翻
        var h = Math.hypot(v.mouse[0] - k[0] - i * CW * z, v.mouse[1] - k[1] - j * CH * z) / 330;
        if (h < 1) w *= Math.abs(Math.cos(PI * (1 - h)));
      }
      w = Math.max(w, .022);
      c.save(); c.translate(i * CW, j * CH); c.scale(w, 1);
      if (w < .05) c.fillRect(-77, -105, 154, 210);
      else { c.beginPath(); for (var q = 0; q < D.clip.length; q++) c[q ? 'lineTo' : 'moveTo'](D.clip[q][0] - 77, D.clip[q][1] - 105); c.closePath(); c.fill(); }
      c.restore();
    }
    c.restore();
  }

  /* ---------- 5. 紙張飛進來，被 B 夾齊（352 到 477） ---------- */
  var PW = 1807.35, PH = 1035.24, PC = [957.685, 624.17], S0 = 447, S1 = 453, S2 = 459;
  function sheet(bd, k, w, v) {
    var a = PW * v.ax * w / 2, h = PH * v.ay / 2, t = h * 2 / 3, q = 2 * k / 3, g = 4 / 3 * bd;
    return [[-a + k, -h, g - q, t, 0, 0], [a + k, -h, 0, 0, g - q, t], [a - k, h, g + q, -t, 0, 0], [-a - k, h, 0, 0, g + q, -t]];
  }
  function bez(a, b, c, d, t) { var s = 1 - t; return a * s * s * s + 3 * b * t * s * s + 3 * c * t * t * s + d * t * t * t; }
  D.papers.forEach(function (p) {                  // 先把飛行路徑算好，之後每格只要查表
    var P = p.p, pts = [], len = [0], i;
    for (i = 0; i <= 60; i++) pts.push([0, 1].map(function (k) { return bez(P[0][k], P[0][k] + p.o0[k], P[1][k] + p.mi[k], P[1][k], i / 60); }));
    for (i = 1; i <= 60; i++) pts.push([0, 1].map(function (k) { return bez(P[1][k], P[1][k] + p.mo[k], P[2][k] + p.i2[k], P[2][k], i / 60); }));
    for (i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    p.pts = pts; p.len = len;
  });
  function along(p, e) {
    var L = e * p.len[p.len.length - 1], i = 1; while (i < p.len.length - 1 && p.len[i] < L) i++;
    var u = clamp((L - p.len[i - 1]) / (p.len[i] - p.len[i - 1]), 0, 1);
    return [mixN(p.pts[i - 1][0], p.pts[i][0], u), mixN(p.pts[i - 1][1], p.pts[i][1], u)];
  }
  function drawPaper(c, p, s, v) {
    if (s < p.f || (p.k === 'T' && s >= p.z)) return;
    var land = p.k === 'L', u = clamp((s - p.f) / (p.z - p.f), 0, 1), e = land ? ease(u, .1, .8) : ease(u, .2, .2), xy = along(p, e);
    var sc = mixN(p.s[0], p.s[1], e), r = s <= p.rm ? mixN(p.r[0], p.r[1], ease((s - p.f) / (p.rm - p.f), .15, .45)) : mixN(p.r[1], p.r[2], ease((s - p.rm) / (p.z - p.rm), .45, .6));
    var i = 0; while (i < 2 && s >= p.bt[i + 1]) i++;
    var t = ease((s - p.bt[i]) / (p.bt[i + 1] - p.bt[i]), .4, .4);
    var A = mixShape(sheet(p.b[i], p.c[i], p.w[i], v), sheet(p.b[i + 1], p.c[i + 1], p.w[i + 1], v), t), lw = 5;
    xy = [957.685 + (xy[0] - 957.685) * v.ax, 540 + (xy[1] - 540) * v.ay];
    if (land && s > S0) {                          // B 夾下來之後，紙自己對齊
      var g = s <= S1 ? ease((s - S0) / (S1 - S0), .35, .6) * 1.09 : 1.09 - .09 * ease((s - S1) / (S2 - S1), .4, .6);
      var y1 = 540 + (PC[1] - 540) * v.ay;
      A = mixShape(A, sheet(0, 0, 1, v), g); xy = [xy[0] + (PC[0] - xy[0]) * g, xy[1] + (y1 - xy[1]) * g]; r *= 1 - g; sc += (1 - sc) * g;
      lw = mixN(5, 1.6, clamp((s - S0) / (S2 - S0), 0, 1));
    }
    c.save(); c.translate(xy[0], xy[1]); c.rotate(r * PI / 180); c.scale(sc, sc); trace(c, A);
    c.fillStyle = WHITE; c.fill(); c.strokeStyle = BLACK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.restore();
  }
  // 紙放開之後往下掉
  var DROP = [[456, 0, 33, 40], [460, 10, 50, 60], [476, 1220, 10, 33]], TILT = [[460, 0, 33, 60], [476, -5, 10, 33]];
  function paperMove(f, v) { return { y: val(DROP, f) * v.ay, r: val(TILT, f) }; }
  function paperRect(v) { var y = 540 + (PC[1] - 540) * v.ay; return { x: PC[0] - PW * v.ax / 2, y: y - PH * v.ay / 2, w: PW * v.ax, h: PH * v.ay }; }

  /* ---------- 6. B 轉成「白」，再喀一聲回到 B（418 到 636） ---------- */
  var ROT = [[478, 0, 33, 33], [491, 0, 33, 40], [496, -4, 55, 55], [503, 96, 45, 45], [507, 88, 50, 50], [511, 90.7, 50, 50], [515, 90, 60, 33], [562, 90, 33, 20], [566, 103.8, 60, 55], [570, -18, 22, 40], [573, .8, 50, 50], [576, 0, 60, 33]];
  var ARM = [[509, 0, 33, 40], [512, -.15, 55, 55], [517, 1.5, 45, 45], [521, .8, 50, 50], [525, 1.07, 50, 50], [529, 1, 60, 33], [553, 1, 33, 40], [557, 1.25, 55, 70], [562, 0, 1, 20], [564, .1, 50, 40], [566, 0, 60, 33]];
  var SIZE = [[466, .656, 33, 33], [478, 1.935, 75, 33], [561, 1.935, 33, 33], [562, 1.86, 20, 20], [564, 1.86, 33, 33], [568, 1.935, 60, 33], [574, 1.935, 33, 33], [575, 1.87, 20, 20], [579, 1.935, 60, 33]];
  function dropY(f, v) {                           // B 從上面掉下來夾住紙；高度跟著紙的上緣走
    var off = paperRect(v).y - 106.55, top = 540 - v.h / 2;
    var P = [[418, top - 140, 33, 25], [428, 197.1 + off, 75, 40], [432, 172.1 + off, 50, 40], [437, 177.1 + off, 60, 33], [456, 177.1 + off, 33, 40], [460, 187.1 + off, 50, 50], [466, 147.1 + off, 50, 50], [478, 540, 75, 33]];
    return val(P, f);
  }
  function drawEndB(c, f, v, shape, col) {
    c.save(); c.translate(mixN(968, 962.8, clamp((f - 466) / 12, 0, 1)), dropY(f, v)); var s = val(SIZE, f); c.scale(s, s); c.rotate(val(ROT, f) * PI / 180);
    trace(c, shape || mixShape(D.B, D.BAI, val(ARM, f))); c.fillStyle = col; c.fill(); c.restore();
  }

  /* ---------- 這一格是黑底還是白底 ---------- */
  function isDark(f) { return (f >= 67 && f < 94) || (f >= 186 && f < 290) || (f >= 500 && f < 561); }

  /* ---------- 畫面大小 ----------
     橫式：跟影片一樣的 16:9 構圖。直式：以寬 860 為準，主角放大。
     dx、dy：只有單一主角（迴紋針、B、白）的時候，往旁邊讓出文字的位置（像素） */
  function view(W, H, dx, dy) {
    var tall = W < H, s = tall ? Math.min(W / 860, H / 1080) : Math.min(W / 1920, H / 1080);
    var w = W / s, h = H / s;
    return { W: W, H: H, tall: tall, dx: dx || 0, dy: dy || 0, s: s, w: w, h: h, ax: w / 1920, ay: h / 1080, mouse: null, toFilm: function (x, y) { return [960 + (x - W / 2) / s, 540 + (y - H / 2) / s]; }, toPage: function (x, y) { return [(x - 960) * s + W / 2, (y - 540) * s + H / 2]; } };
  }

  function aside(f) { return f < 113 ? 1 : f < 131 ? 1 - ease((f - 113) / 18, .5, .5) : f < 462 ? 0 : f < 480 ? ease((f - 462) / 18, .5, .6) : 1; }
  function draw(c, f, v, dpr) {
    var dark = isDark(f), s = v.s * dpr, off = aside(f) * dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = dark ? BLACK : WHITE; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(s, 0, 0, s, c.canvas.width / 2 - 960 * s + v.dx * off, c.canvas.height / 2 - 540 * s + v.dy * off);
    if (f < 113) drawWire(c, slingAt(f), dark ? WHITE : BLACK);
    else if (f < 131) drawWire(c, toLoop(f), BLACK);
    else if (f < 186) drawLoops(c, f, v);
    else if (f < 383) {
      if (f < 290) drawB1(c, f, true, v);
      else { var k = camera(f, v); drawCrowd(c, f, k, v); drawB1(c, f, false, v); }
    }
    if (f >= 352) {
      var t = f <= 426 ? 352 + (f - 352) * 95 / 74 : 447 + (f - 426), mv = paperMove(f, v);
      if (f >= 418) drawEndB(c, f, v, f < 478 ? D.B : null, dark ? WHITE : BLACK);
      if (f < 477) {
        c.save(); c.translate(960, 540 + mv.y); c.rotate(mv.r * PI / 180); c.translate(-960, -540);
        D.papers.forEach(function (p) { drawPaper(c, p, t, v); }); c.restore();
        if (f >= 418) drawEndB(c, f, v, D.FRONT, BLACK);
      }
    }
  }

  window.Film = {
    length: 636, draw: draw, view: view, isDark: isDark, paperRect: paperRect, paperMove: paperMove,
    slingAt: slingAt, drawWire: drawWire, trace: trace, mixShape: mixShape, ease: ease, clamp: clamp, val: val, rot: ROT, arm: ARM, CLIP: CLIP
  };
})();
