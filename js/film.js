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
  // 直線也補上控制點（三分之一長），直線變圓弧的時候整段一起彎，轉角才不會折到
  function fair(A) {
    var B = A.map(function (p) { return p.slice(); });
    for (var i = 0; i < B.length - 1; i++) { var a = B[i], b = B[i + 1]; if (!a[4] && !a[5] && !b[2] && !b[3]) { var x = (b[0] - a[0]) / 3, y = (b[1] - a[1]) / 3; a[4] = x; a[5] = y; b[2] = -x; b[3] = -y; } }
    return B;
  }
  var SL = D.sling.map(function (k) { return k.slice(0, 4).concat([fair(k[4])]); }), LINE = 43.1, CLIP = [958, 539];
  function slingAt(f) {
    if (f <= 0) return SL[0][4];
    var n = SL.length; if (f >= SL[n - 1][0]) return SL[n - 1][4];
    var i = 0; while (SL[i + 1][0] <= f) i++;
    var a = SL[i], b = SL[i + 1], u = (f - a[0]) / (b[0] - a[0]);
    var e = (a[1] === 'l' || b[1] === 'l') ? u : ease(u, a[3] / 100, b[2] / 100);
    return mixShape(a[4], b[4], e);
  }
  // 自己算出線的兩側再填滿，不用瀏覽器的描邊（Safari 描圓弧接轉角會破）
  function drawWire(c, shape, col) {
    var h = LINE / 2, N = 24, i, k, S = [];
    function dir(x, y) { var d = Math.hypot(x, y) || 1; return [-y / d, x / d]; }                       // 垂直於線的方向
    for (i = 0; i < shape.length - 1; i++) {
      var a = shape[i], b = shape[i + 1], x1 = a[0] + a[4], y1 = a[1] + a[5], x2 = b[0] + b[2], y2 = b[1] + b[3], P = [];
      for (k = 0; k <= N; k++) {
        var t = k / N, s = 1 - t, n = dir(s * s * (x1 - a[0]) + 2 * s * t * (x2 - x1) + t * t * (b[0] - x2), s * s * (y1 - a[1]) + 2 * s * t * (y2 - y1) + t * t * (b[1] - y2));
        P.push([s * s * s * a[0] + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t * t * t * b[0], s * s * s * a[1] + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t * t * t * b[1], n[0], n[1]]);
      }
      S.push(P);
    }
    function cross(A, B) {                                                                             // 兩段邊線在轉角內側相交的地方
      for (var i = A.length - 1; i > 0; i--) for (var j = 1; j < B.length; j++) {
        var p = A[i - 1], q = B[j - 1], rx = A[i][0] - p[0], ry = A[i][1] - p[1], sx = B[j][0] - q[0], sy = B[j][1] - q[1], d = rx * sy - ry * sx; if (Math.abs(d) < 1e-9) continue;
        var u = ((q[0] - p[0]) * sy - (q[1] - p[1]) * sx) / d, w = ((q[0] - p[0]) * ry - (q[1] - p[1]) * rx) / d;
        if (u >= 0 && u <= 1 && w >= 0 && w <= 1) return [i, j, [p[0] + rx * u, p[1] + ry * u]];
      }
    }
    function side(o) {
      var out = S.map(function (P) { return P.map(function (p) { return [p[0] + p[2] * o, p[1] + p[3] * o]; }); });
      for (var i = 0; i < S.length - 1; i++) {
        var a = S[i][N], b = S[i + 1][0], co = a[2] * b[2] + a[3] * b[3], A = out[i], B = out[i + 1]; if (co > .9999) continue;
        var x = (a[2] * b[3] - a[3] * b[2]) * o > 0 && cross(A, B), d = o / Math.max(.05, 1 + co);
        if (x) { A.length = x[0]; A.push(x[2]); B.splice(0, x[1]); } else A.push([a[0] + (a[2] + b[2]) * d, a[1] + (a[3] + b[3]) * d]);      // 內側：接在交點；外側：延伸成尖角
      }
      return [].concat.apply([], out);
    }
    c.save(); c.translate(CLIP[0], CLIP[1]); c.beginPath();
    side(h).concat(side(-h).reverse()).forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  }

  /* ---------- 2. 迴圈（113 到 186） ---------- */
  var PITCH = 74, L0 = [[1024, 425], [1024, 694], [894, 694], [894, 362], [1096, 362], [1096, 753], [820, 753]];
  // 迴紋針先縮短成迴圈的起點
  function toLoop(f) {
    var A = SL[SL.length - 1][4], T = [[1024, 425], [1024, 560], [1024, 694], [894, 694], [894, 528], [894, 362], [1096, 362], [1096, 558], [1096, 753], [820, 753], [820, 588], [820, 424]];
    var B = fair(T.map(function (p) { return [p[0] - CLIP[0], p[1] - CLIP[1], 0, 0, 0, 0]; }));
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
  function loopReach(v) { return Math.max(v.w / 2 - 140, v.h / 2 - 190) + PITCH * 2; }
  // 線有多長：131 到 165 格等速繞前 5 圈（字跟著線頭跑），165 到 180 再加速鋪滿畫面
  function loopLen(f, v) {
    var start = 269 + 130 + 332 + 202 + 391 + 276 + 329, n = Math.ceil(loopReach(v) / PITCH), full = start, five = start;
    for (var k = 1; k <= n; k++) { full += (276 + (2 * k - 1) * PITCH) + 2 * (391 + 2 * k * PITCH) + (276 + 2 * k * PITCH); if (k === Math.min(5, n)) five = full; }
    var a = clamp((f - 131) / 34, 0, 1), b = clamp((f - 165) / 15, 0, 1); return start + (five - start) * a + (full - five) * (b * .2 + b * b * .8);
  }
  function drawLoops(c, f, v) {
    var reach = loopReach(v), k;
    var len = loopLen(f, v), pts = spiral(len, reach);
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
  var PW = 1807.35, PH = 1035.24, PC = [957.685, 624.17], S0 = 439, S1 = 448.5, S2 = 455;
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
  var EDGE = 1.2;                                  // 紙的邊框粗細，每張紙都一樣
  function drawPaper(c, p, s, v) {
    if (s < p.f || (p.k === 'T' && s >= p.z)) return;
    var land = p.k === 'L', u = clamp((s - p.f) / (p.z - p.f), 0, 1), e = land ? ease(u, .1, .8) : ease(u, .2, .2), xy = along(p, e);
    var sc = mixN(p.s[0], p.s[1], e), r = s <= p.rm ? mixN(p.r[0], p.r[1], ease((s - p.f) / (p.rm - p.f), .15, .45)) : mixN(p.r[1], p.r[2], ease((s - p.rm) / (p.z - p.rm), .45, .6));
    var i = 0; while (i < 2 && s >= p.bt[i + 1]) i++;
    var t = ease((s - p.bt[i]) / (p.bt[i + 1] - p.bt[i]), .4, .4);
    var A = mixShape(sheet(p.b[i], p.c[i], p.w[i], v), sheet(p.b[i + 1], p.c[i + 1], p.w[i + 1], v), t);
    xy = [957.685 + (xy[0] - 957.685) * v.ax, 540 + (xy[1] - 540) * v.ay];
    if (land && s > S0) {                          // B 下來的時候，整疊紙對齊
      var g = s <= S1 ? ease((s - S0) / (S1 - S0), .35, .6) * 1.09 : 1.09 - .09 * ease((s - S1) / (S2 - S1), .4, .6);      // 1.09：對齊時彈過頭一點再回來
      var y1 = 540 + (PC[1] - 540) * v.ay;
      A = mixShape(A, sheet(0, 0, 1, v), g); xy = [xy[0] + (PC[0] - xy[0]) * g, xy[1] + (y1 - xy[1]) * g]; r *= 1 - g; sc += (1 - sc) * g;
      if (s >= S2) A = A.map(function (q) { return q[1] > 0 ? [q[0], q[1] + v.h * 1.5].concat(q.slice(2)) : q; });      // 鏡頭沿著紙往下走時，紙要夠長
    }
    c.save(); c.translate(xy[0], xy[1]); c.rotate(r * PI / 180); c.scale(sc, sc); trace(c, A);
    c.fillStyle = WHITE; c.fill(); c.strokeStyle = BLACK; c.lineWidth = EDGE / sc; c.lineJoin = 'round'; c.stroke(); c.restore();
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
    var P = [[418, top - 140, 33, 25], [427, 176 + off, 75, 40], [430, 180 + off, 50, 40], [434, 179.1 + off, 60, 33], [456, 179.1 + off, 33, 40], [460, 187.1 + off, 50, 50], [466, 147.1 + off, 50, 50], [478, 540, 75, 33]];
    return val(P, f);
  }
  // 夾住的那一下：B 和整疊紙一起被壓下去、彈起來、停住
  var HOP = [[425.5, 0, 33, 45], [428, 20, 60, 50], [431.5, -8, 50, 50], [435, 2, 50, 50], [438, 0, 60, 33]];
  // 夾住紙的時候，左邊那一支先打開，讓 Reliable 掉進來，再夾起來
  var OPEN = [[421, 0, 33, 40], [423.4, 1.14, 60, 50], [424.4, 1, 60, 50], [426.8, 1, 33, 45], [428.6, -.1, 65, 50], [429.4, 0, 60, 33]];
  // B 在紙前面的部分：小勾只留到轉角，往下那一截在紙後面，由紙的邊緣自然遮住
  var FRONT = D.FRONT.map(function (p) { return Math.abs(p[1] + 107.3) < .2 ? [p[0], -122.7, 0, 0, 0, 0] : p; });
  function opened(shape, f) {
    var a = -val(OPEN, f) * 18 * PI / 180; if (!a) return shape; var s = Math.sin(a), k = Math.cos(a), X = -110, Y = 144;
    function turn(x, y) { return [x * k - y * s, x * s + y * k]; }
    return shape.map(function (p) { if (p[0] > -88 || p[1] > 118) return p; var q = turn(p[0] - X, p[1] - Y), i = turn(p[2], p[3]), o = turn(p[4], p[5]); return [X + q[0], Y + q[1], i[0], i[1], o[0], o[1]]; });
  }
  function drawEndB(c, f, v, shape, col) {
    c.save(); c.translate(mixN(968, 962.8, clamp((f - 466) / 12, 0, 1)), dropY(f, v)); var s = val(SIZE, f); c.scale(s, s); c.rotate(val(ROT, f) * PI / 180);
    trace(c, shape || mixShape(D.B, D.BAI, val(ARM, f))); c.fillStyle = col; c.fill(); c.restore();
  }

  /* ---------- 7. 字：跟著迴紋針走（Arial Black，字高 = 線的粗細） ----------
     Adaptable 黏在箭頭的尖端；Persistent 排在線頭前面，跟著迴圈跑；Reliable 掉進 B 裡，被夾住 */
  var FONT = '"Arial Black", "Archivo Black", Arial, sans-serif', WORDS = ['Adaptable', 'Persistent', 'Reliable'];
  function type(c, px) { c.font = '900 ' + px + 'px ' + FONT; c.textBaseline = 'alphabetic'; }
  // 迴紋針最右邊（side = 1）或最左邊（side = -1）的尖端
  function tip(f, side) {
    var A = slingAt(f), b = 1, i, p, L = LINE / 2; for (i = 1; i < A.length - 1; i++) if (A[i][0] * side > A[b][0] * side + .5) b = i;
    p = A[b]; var x1 = p[2], y1 = p[3], x2 = p[4], y2 = p[5], co = (x1 * x2 + y1 * y2) / (Math.hypot(x1, y1) * Math.hypot(x2, y2) || 1);
    var sharp = Math.max(.3, Math.sqrt(Math.max(0, (1 - co) / 2)));
    return p[0] + side * L / sharp;
  }
  // 字的左緣要放哪裡：從右邊滑進來 → 黏住右邊的尖端 → 被彈到左邊 → 從左邊滑出去
  function adaptX(f, v, w) {
    var gap = 18, R = CLIP[0] + tip(f, 1) + gap, Lx = CLIP[0] + tip(f, -1) - gap - w, out = v.w / 2 + 60;
    if (f < 45) return mixN(960 + out + (v.tall ? 260 : 0), R, ease((f - 38) / 7, .2, .7));
    if (f < 66) return R;
    if (f < 72) return mixN(CLIP[0] + tip(66, 1) + gap, Lx, ease((f - 66) / 6, .4, .6));
    if (f < 86) return Lx;
    return mixN(Lx, 960 - out - w - (v.tall ? 260 : 0), ease((f - 86) / 8, .6, .3));
  }
  // 直式螢幕比較窄：字在右邊時整個往左讓，字在左邊時往右讓
  function pan(f, v) { return v.tall ? val([[36, 0, 33, 50], [46, -215, 60, 50], [66, -215, 33, 40], [72, 150, 60, 50], [86, 150, 33, 50], [96, 0, 60, 33]], f) : 0; }
  function adaptable(c, f, v) {
    if (f < 38 || f > 94) return; var px = v.tall ? 41 : LINE / .716; type(c, px); var w = c.measureText(WORDS[0]).width;
    c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = WHITE; c.fillText(WORDS[0], adaptX(f, v, w), CLIP[1] + px * .358); c.restore();      // 壓到線的時候黑白反過來
  }
  function persistent(c, f, v) {
    if (f < 125 || f > 179) return; var px = LINE / .716, word = WORDS[1], pts = spiral(1e7, loopReach(v) + PITCH * 4), at = loopLen(f, v) + 12, i, n = 1; type(c, px);
    if (f < 131) { var A = toLoop(f), e = A[A.length - 1]; }
    c.fillStyle = BLACK;
    for (i = 0; i < word.length; i++) {
      if (f < 131 && f < 126 + i * .5) break;
      var adv = c.measureText(word.slice(0, i + 1)).width - c.measureText(word.slice(0, i)).width, pos = at + adv / 2, run = 0, k; at += adv;
      for (k = 1; k < pts.length; k++) { var d = Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]); if (run + d >= pos) break; run += d; }
      if (k >= pts.length) break;
      var a = pts[k - 1], b = pts[k], u = (pos - run) / d;
      c.save(); c.translate(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + (e ? e[1] + CLIP[1] - 424 : 0)); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.fillText(word[i], -adv / 2, px * .358); c.restore();
    }
  }
  function reliable(c, f, v) {                             // 座標跟 B 一樣，紙掉下去時一起掉
    if (f < 422.6 || f > 452) return;      // 紙對齊的同時掉進來、夾好；讀完自我介紹回來就不再出現
    var s = .656, y = dropY(Math.min(f, 456), v); type(c, 100); var px = 222 / c.measureText(WORDS[2]).width * 100;
    var fall = val([[422.6, -620, 33, 60], [425.6, 0, 20, 30], [426.3, -26, 60, 60], [427, 0, 40, 33]], f), in_ = val([[426.8, 0, 33, 35], [428.7, 1.1, 70, 50], [429.7, 1, 60, 33]], f);
    c.save(); c.translate(968, y); c.scale(s, s); c.translate(mixN(-104, -6, in_), mixN(4, 10, in_) + fall); c.rotate(mixN(72, -47, in_) * PI / 180);
    type(c, px); c.fillStyle = BLACK; c.textAlign = 'center'; c.fillText(WORDS[2], 0, px * .358); c.restore();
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
    c.setTransform(s, 0, 0, s, c.canvas.width / 2 - 960 * s + v.dx * off + pan(f, v) * s, c.canvas.height / 2 - 540 * s + v.dy * off - (v.lift || 0) * dpr);      // lift：鏡頭沿著紙往下走了多少（js/about.js）
    if (f < 113) { drawWire(c, slingAt(f), dark ? WHITE : BLACK); adaptable(c, f, v); }
    else if (f < 131) { drawWire(c, toLoop(f), BLACK); persistent(c, f, v); }
    else if (f < 186) { drawLoops(c, f, v); persistent(c, f, v); }
    else if (f < 383) {
      if (f < 290) drawB1(c, f, true, v);
      else { var k = camera(f, v); drawCrowd(c, f, k, v); drawB1(c, f, false, v); }
    }
    if (f >= 352) {
      var t = f <= 426 ? 352 + (f - 352) * 95 / 74 : 447 + (f - 426), mv = paperMove(f, v);
      c.save(); c.translate(0, val(HOP, f));
      function falling(go) { c.save(); c.translate(960, 540 + mv.y); c.rotate(mv.r * PI / 180); c.translate(-960, -540); go(); c.restore(); }
      // 整疊紙都夾在中間：B 的內圈（在最後面）→ 全部的紙 → 字 → B 的外圈（在最前面）
      if (f >= 418) drawEndB(c, f, v, f < 478 ? opened(D.B, f) : null, dark ? WHITE : BLACK);
      if (f < 477) {
        falling(function () { D.papers.forEach(function (p) { drawPaper(c, p, t, v); }); reliable(c, f, v); });
        if (f >= 418) drawEndB(c, f, v, opened(FRONT, f), BLACK);
      }
      c.restore();
    }
  }

  window.Film = {
    length: 636, draw: draw, view: view, isDark: isDark, paperRect: paperRect, paperMove: paperMove,
    slingAt: slingAt, drawWire: drawWire, trace: trace, mixShape: mixShape, ease: ease, clamp: clamp, val: val, rot: ROT, arm: ARM, CLIP: CLIP
  };
})();
