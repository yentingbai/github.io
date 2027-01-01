/* projects.js：1.0 作品總覽。三個一排；滑鼠移過去，B 會夾住那張，下面浮出黑色漸層、作品名稱和年份 */
(function () {
  var S = window.SITE, P = window.PROJECTS, grid = document.getElementById('grid');
  var cards = P.map(function (p) {
    var t = p.thumb || [p.cover, p.focus];                // thumb：直式的封面圖和裁切位置，在 data/projects.js
    var paper = S.el('div', { class: 'card-paper' },
      S.el('img', { src: t[0], alt: '', loading: 'lazy', style: 'object-position:' + (t[1] || '50%') + ' 50%' }),
      S.el('div', { class: 'card-cap' }, S.el('h2', { lang: S.zh(p.title) ? 'zh-Hant' : null }, p.title), S.el('p', {}, p.year || p.category)));
    var li = S.el('li', { class: 'card' }, S.el('a', { href: '#/project/' + p.id }, S.clip('card-clip back', 'b'), paper, S.clip('card-clip', 'b-hold')));
    grid.append(li); return li;
  });
  // 手機沒有滑鼠：滑到畫面中間的作品自動被 B 夾住，浮出名稱
  if (S.touch && window.IntersectionObserver) {
    var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); }); }, { rootMargin: '-46% 0px -46% 0px' });
    cards.forEach(function (li) { eye.observe(li); });
  }
})();
