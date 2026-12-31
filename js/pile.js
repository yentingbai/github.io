/* ------------------------------------------------------------------
   pile.js：首頁最下面的一堆迴紋針。
   1. 迴紋針本來就堆在最下面
   2. 滑鼠像磁鐵：移過去先吸到 B，再繼續移動，就一個接一個勾上去，變成一條鏈子
   3. 鏈子揮過去會把下面那一堆打散；鏈子會一直跟著滑鼠，往上滑到作品那邊也不會掉
   4. 點一下那堆迴紋針：全部掉落，然後到「關於我」
   手機沒有滑鼠，用手指滑過；手指放開就掉回去，輕點一下就掉落並換頁
   堆疊和碰撞用 js/lib/matter.min.js（Matter.js，MIT 授權）；鏈子是自己算的
   ------------------------------------------------------------------ */
(function () {
  var SIZE = .072;                     // 一個迴紋針多高（佔畫面高的比例）
  var AMOUNT = .17;                    // 迴紋針多不多：大約佔這一區面積的幾成
  var MOST = 110;                      // 最多幾個
  var EVERY = 70, WAIT = 110;          // 滑鼠移動多少 px 再勾下一個；兩個之間至少隔多久（毫秒）
  var LONG = 11;                       // 鏈子最多勾幾個
  var HIT = .42, FAST = 13;            // 鏈子揮到時打得多用力、被打飛的最快速度
  var LINK = .8;                       // 勾在一起時重疊多少（1 = 不重疊）

  var S = window.SITE, M = window.Matter, D = window.SHAPES, box = document.getElementById('pile'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), main = box.parentNode;
  var top = document.createElement('canvas'), c = top.getContext('2d'); top.className = 'chain'; top.setAttribute('aria-hidden', 'true'); document.body.append(top);
  var z, y0 = 0, Z = { w: 0, h: 0, d: 1 }, size, engine = null, clips = [], todo = 0, chain = [], node = [], loose = [], mouse = null, over = false, trail = 0, when = 0, last = 0, left = 0, leaving = false, dirty = false;
  var plain = new Path2D(), bee = new Path2D(document.querySelector('#b path').getAttribute('d'));
  D.clip.forEach(function (p, i) { plain[i ? 'lineTo' : 'moveTo'](p[0] - 77.05, p[1] - 105.05); }); plain.closePath();

  /* ---------- 那一堆 ---------- */
  function wall(x, y, w, h) { return M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .8 }); }
  function body(x, y, a, isB) { var b = M.Bodies.rectangle(x, y, size * .734, size, { angle: a, friction: .5, frictionAir: .012, restitution: .1, density: .001 }); b.bee = isB; clips.push(b); M.Composite.add(engine.world, b); return b; }
  function build() {
    z = S.fit(cv); y0 = cv.offsetHeight - box.offsetHeight; Z = S.fit(top); size = Math.max(42, Math.min(92, z.h * SIZE));
    var n = Math.max(16, Math.min(MOST, Math.round(z.w * z.h * AMOUNT / (size * size * .734)))), T = 400, i, one = Math.floor(n * (.75 + Math.random() * .2));
    engine = M.Engine.create({ positionIterations: 10, velocityIterations: 8 }); engine.gravity.y = 1.35; clips = []; chain = []; node = []; loose = []; mouse = null; over = false; trail = 0; leaving = false; left = 0; dirty = true;
    M.Composite.add(engine.world, [wall(z.w / 2, z.h + T / 2, z.w + T * 2, T), wall(-T / 2, 0, T, z.h * 14), wall(z.w + T / 2, 0, T, z.h * 14)]);
    for (i = 0; i < n; i++) body(size + Math.random() * (z.w - size * 2), z.h - size - i / n * z.h * .9, Math.random() * 6.3, i === one);
    todo = 420;                                          // 先在看不到的時候把它們堆好
  }
  function settle(n) { while (n-- > 0 && todo > 0) { todo--; M.Engine.update(engine, 1000 / 60); } }

  /* ---------- 鏈子：座標是整個視窗，所以可以跟著滑鼠到任何地方 ---------- */
  function shift() { return box.getBoundingClientRect().bottom - z.h; }                 // 那一堆的座標換成視窗座標要加多少
  function grab() {
    var dy = shift(), b = null, near;
    if (!clips.length || chain.length >= LONG) return;
    if (!chain.length) b = clips.filter(function (k) { return k.bee; })[0];               // 第一個一定是 B
    if (!b) { near = clips.slice().sort(function (p, q) { return Math.hypot(p.position.x - mouse.x, p.position.y + dy - mouse.y) - Math.hypot(q.position.x - mouse.x, q.position.y + dy - mouse.y); }); b = near[Math.floor(Math.random() * Math.min(5, near.length))]; }
    clips.splice(clips.indexOf(b), 1); M.Composite.remove(engine.world, b);
    if (!node.length) node.push({ x: mouse.x, y: mouse.y, ox: mouse.x, oy: mouse.y });
    var e = node[node.length - 1]; node.push({ x: e.x, y: e.y + size * LINK, ox: e.ox, oy: e.oy + size * LINK });
    chain.push({ bee: b.bee, x: b.position.x, y: b.position.y + dy, a: b.angle, t: 0 }); S.buzz(6);
  }
  function knock(dy) {                                     // 鏈子的每一節掃過去，碰到的迴紋針就被打飛
    var reach = size * .72;
    node.forEach(function (p, i) {
      var vx = p.x - p.ox, vy = p.y - p.oy, len = vx * vx + vy * vy; if (!i) { vx = mouse.x - p.x; vy = mouse.y - p.y; len = vx * vx + vy * vy; }
      clips.forEach(function (b) {
        var cx = b.position.x, cy = b.position.y + dy, u = len ? Math.max(0, Math.min(1, ((cx - p.x) * vx + (cy - p.y) * vy) / len + (i ? 1 : 0))) : 1;      // 這一格掃過的路上最靠近的地方
        var sx = p.x + vx * (i ? u - 1 : u), sy = p.y + vy * (i ? u - 1 : u), dx = cx - sx, dyy = cy - sy, d = Math.hypot(dx, dyy) || 1; if (d > reach) return;
        var deep = (reach - d) / d, speed = Math.sqrt(len);
        if (speed > 1.5) {
          var hx = b.velocity.x + (vx - b.velocity.x) * HIT * .6 + dx / d * speed * HIT * .5, hy = b.velocity.y + (vy - b.velocity.y) * HIT * .4 + dyy / d * speed * HIT * .5 - speed * .12, h = Math.hypot(hx, hy), m = h > FAST ? FAST / h : 1;
          M.Body.setVelocity(b, { x: hx * m, y: hy * m }); M.Body.setAngularVelocity(b, Math.max(-.35, Math.min(.35, b.angularVelocity + (dx * vy - dyy * vx) / (size * size) * .12)));
        } else M.Body.setVelocity(b, { x: b.velocity.x + dx * deep * .03, y: b.velocity.y + dyy * deep * .03 });
        if (i) { p.x -= dx * deep * .35; p.y -= dyy * deep * .35; }          // 鏈子也會被頂開，躺在那一堆上面
      });
    });
  }
  function hang() {                                        // 每一格：甩動、垂下、碰到地板就拖著走
    var L = size * LINK, r = box.getBoundingClientRect(), floor = r.bottom - size * .3, i, k;
    for (i = 1; i < node.length; i++) { var p = node[i], vx = (p.x - p.ox) * .965, vy = (p.y - p.oy) * .965; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy + 1.1; if (p.y > floor) { p.y = floor; p.ox = p.x - vx * .55; } }
    if (r.top < innerHeight && r.bottom > 0) knock(r.bottom - z.h);
    for (i = 0; i < node.length; i++) for (k = i + 2; k < node.length; k++) {          // 鏈子自己不要疊成一團
      var sx = node[k].x - node[i].x, sy = node[k].y - node[i].y, sd = Math.hypot(sx, sy) || 1, gap = size * .98; if (sd >= gap) continue;
      var sp = (gap - sd) / sd * .4; if (i) { node[i].x -= sx * sp; node[i].y -= sy * sp; } node[k].x += sx * sp; node[k].y += sy * sp;
    }
    node[0].x += (mouse.x - node[0].x) * .5; node[0].y += (mouse.y - node[0].y) * .5;
    for (k = 0; k < 14; k++) for (i = 1; i < node.length; i++) {
      var a = node[i - 1], b = node[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - L) / d, w = i === 1 ? 0 : .5;
      a.x += dx * f * w; a.y += dy * f * w; b.x -= dx * f * (1 - w); b.y -= dy * f * (1 - w);
    }
    for (i = 1; i < node.length; i++) { a = node[i - 1]; b = node[i]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || 1; if (d > L) { b.x = a.x + dx / d * L; b.y = a.y + dy / d * L; } }
    chain.forEach(function (h, i) {                        // 剛被吸到的：從原本的位置飛過來勾上
      var a = node[i], b = node[i + 1], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, q = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2, e;
      h.px = h.cx; h.py = h.cy; h.pa = h.ca;
      if (h.t < 1) { h.t = Math.min(1, h.t + 1 / 16); e = 1 - Math.pow(1 - h.t, 3); var turn = q - h.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); h.cx = h.x + (x - h.x) * e; h.cy = h.y + (y - h.y) * e; h.ca = h.a + turn * e; }
      else { h.cx = x; h.cy = y; h.ca = q; }
      if (h.px === undefined) { h.px = h.cx; h.py = h.cy; h.pa = h.ca; }
    });
  }
  function letGo(back) {                                   // back：掉回那一堆（手機放開手指）；不然就一路掉出畫面
    var dy = shift();
    chain.forEach(function (h) {
      if (h.cx === undefined) { h.cx = h.px = h.x; h.cy = h.py = h.y; h.ca = h.pa = h.a; }
      var vx = Math.max(-14, Math.min(14, h.cx - h.px)), vy = Math.max(-14, Math.min(14, h.cy - h.py));
      if (back) { var b = body(h.cx, Math.min(h.cy - dy, z.h - size / 2), h.ca, h.bee); M.Body.setVelocity(b, { x: vx, y: vy }); }
      else loose.push({ bee: h.bee, x: h.cx, y: h.cy, a: h.ca, vx: vx + (Math.random() - .5) * 5, vy: vy - 2 - Math.random() * 5, va: (Math.random() - .5) * .2 });
    });
    chain = []; node = []; mouse = null; trail = 0;
  }

  /* ---------- 畫 ---------- */
  function put(q, d, x, y, a, isB) { var s = isB ? size / 322 : size / 210.1, n = Math.cos(a) * s * d, m = Math.sin(a) * s * d; q.setTransform(n, m, -m, n, x * d, y * d); q.fill(isB ? bee : plain); }
  function draw() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = '#000'; clips.forEach(function (b) { put(g, z.d, b.position.x, b.position.y, b.angle, b.bee); }); }
  function drawTop() {
    if (!chain.length && !loose.length && !dirty) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, top.width, top.height); c.fillStyle = '#000'; dirty = chain.length + loose.length > 0;
    chain.forEach(function (h) { if (h.cx !== undefined) put(c, Z.d, h.cx, h.cy, h.ca, h.bee); }); loose.forEach(function (h) { put(c, Z.d, h.x, h.y, h.a, h.bee); });
  }
  function step(t) {
    requestAnimationFrame(step); var dt = Math.min(50, t - last || 16); last = t; if (!engine) return;
    var r = main.hidden ? null : box.getBoundingClientRect(), seen = r && r.height && r.top < innerHeight && r.bottom > 0;
    if (r && todo > 0) settle(seen ? 1e4 : 10);            // 還沒滑到之前就慢慢堆好，滑到時已經是靜止的
    for (left += dt; left >= 1000 / 60; left -= 1000 / 60) {
      if (seen) M.Engine.update(engine, 1000 / 60);
      if (chain.length && mouse && r) hang();
      loose = loose.filter(function (h) { h.vy += 1.5; h.x += h.vx; h.y += h.vy; h.a += h.va; return h.y < innerHeight + size * 2; });
    }
    if (seen) draw(); drawTop();
  }

  /* ---------- 滑鼠和手指 ---------- */
  function move(x, y) {
    if (!engine || leaving || S.reduce || main.hidden) return;
    var r = box.getBoundingClientRect(), now = performance.now(), was = over; over = y > r.top && y < r.bottom;
    if (!mouse) mouse = { x: x, y: y };
    if (over) trail += was ? Math.hypot(x - mouse.x, y - mouse.y) : 0; mouse.x = x; mouse.y = y;
    if (over && (!chain.length || trail > EVERY && now - when > WAIT)) { trail = 0; when = now; grab(); }
  }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') move(e.clientX, e.clientY); });
  ['touchstart', 'touchmove'].forEach(function (n) { box.addEventListener(n, function (e) { move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true }); });
  ['touchend', 'touchcancel'].forEach(function (n) { box.addEventListener(n, function () { if (!leaving) letGo(true); }); });
  box.addEventListener('click', function (e) {            // 全部往下掉，掉光就換頁
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || S.reduce) return;
    e.preventDefault(); if (leaving) return; leaving = true; letGo(false); S.buzz(14); engine.gravity.y = 3.4;
    clips.forEach(function (b) {
      b.collisionFilter.mask = 0; b.frictionAir = .004;
      M.Body.setVelocity(b, { x: (Math.random() - .5) * 7, y: -3 - Math.random() * 7 }); M.Body.setAngularVelocity(b, (Math.random() - .5) * .22);
    });
    setTimeout(function () { S.go('#/about'); }, 850);
  });

  var home = S.views.home, show = home.show;
  home.show = function () { show(); build(); };                                     // 回到首頁時重新堆一次
  home.hide = function () { if (chain.length) letGo(false); };                      // 換頁時鏈子鬆開掉下去
  var wide = 0; addEventListener('resize', function () { if (main.hidden || innerWidth === wide) return; wide = innerWidth; build(); });   // 手機網址列縮放時寬度不變，不用重來
  requestAnimationFrame(step);
})();
