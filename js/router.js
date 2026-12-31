/* ------------------------------------------------------------------
   router.js：四頁都在 index.html 裡，這裡決定現在顯示哪一頁，不會重新整理。
   網址 # 後面的字就是頁面，可以直接傳給別人：
     （沒有）         首頁，從一條線開始
     #/               首頁，直接到夾著的作品
     #/projects       作品總覽
     #/project/代號   單一作品
     #/about          關於我
   瀏覽器的上一頁、下一頁可以用，會回到剛剛滑到的地方
   ------------------------------------------------------------------ */
(function () {
  var S = window.SITE, body = document.body, menu = document.getElementById('menu'), foot = document.querySelector('.foot'), views = {}, places = {}, now = null, name = null;
  var TITLE = { home: 'Yen Ting Bai', projects: 'Projects, Yen Ting Bai', project: 'Project, Yen Ting Bai', about: 'About, Yen Ting Bai' };
  document.querySelectorAll('.view').forEach(function (v) { views[v.dataset.view] = v; });
  function read(hash) { var p = hash.replace(/^#\/?/, '').split('/'); return { name: views[p[0]] ? p[0] : 'home', id: decodeURIComponent(p[1] || '') }; }

  function show(hash, back) {
    var r = read(hash), v = S.views[r.name] || {}, old = S.views[name] || {};
    if (now !== null) { places[now] = scrollY; if (old.hide) old.hide(); }
    now = hash; name = r.name;
    Object.keys(views).forEach(function (k) { views[k].hidden = k !== name; });
    body.classList.toggle('home', name === 'home'); body.classList.toggle('about', name === 'about'); foot.hidden = name === 'about';
    document.title = TITLE[name]; menu.classList.remove('solid'); menu.classList.toggle('on', name !== 'home' || hash !== '');
    menu.querySelectorAll('.lift').forEach(function (a) { if (read(a.getAttribute('href')).name === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (v.show) v.show(r.id);
    scrollTo(0, back && places[hash] !== undefined ? places[hash] : v.start && hash !== '' ? v.start() : 0);
  }
  S.go = function (hash) { show(hash, false); if (location.hash !== hash) location.hash = hash; views[name].focus({ preventScroll: true }); };

  // 選單以外的連結（作品封面、下一個作品…）：淡淡換過去
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var to = a.getAttribute('href'); e.preventDefault();
    if (document.startViewTransition && !S.reduce) document.startViewTransition(function () { S.go(to); }); else S.go(to);
  });
  addEventListener('hashchange', function () { if (location.hash !== now) show(location.hash, true); });   // 上一頁、下一頁
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  show(location.hash, false);
})();
