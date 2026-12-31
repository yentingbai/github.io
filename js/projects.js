/* projects.js：1.0 作品總覽 */
(function () {
  var S = window.SITE, P = window.PROJECTS, grid = document.getElementById('grid'), bar = document.getElementById('filter');
  var cards = P.map(function (p, i) {
    var paper = S.el('div', { class: 'card-paper' }, S.el('img', { src: p.cover, alt: '', loading: 'lazy', style: 'object-position:' + (p.focus || '50%') + ' 50%' }));
    var cap = S.el('div', { class: 'card-cap' }, S.el('span', {}, S.number(i)), S.el('h2', { lang: S.zh(p.title) ? 'zh-Hant' : null }, p.title), S.el('span', { class: 'cat' }, p.category), p.zh ? S.el('p', { lang: 'zh-Hant' }, p.zh) : '');
    var a = S.el('a', { href: '#/project/' + p.id }, S.clip('card-clip back', 'b'), paper, S.clip('card-clip', 'b-hold'), cap);
    var li = S.el('li', { class: 'card' }, a); li.dataset.cat = p.category; grid.append(li); return li;
  });
  // 手機沒有滑鼠：滑到畫面中間的作品自動變彩色、被 B 夾住
  if (S.touch && window.IntersectionObserver) {
    var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); }); }, { rootMargin: '-46% 0px -46% 0px' });
    cards.forEach(function (li) { eye.observe(li.querySelector('.card-paper').parentNode.parentNode); });
  }
  S.views.projects = { hide: function () { grid.classList.remove('flip'); } };
  var cats = ['All']; P.forEach(function (p) { if (cats.indexOf(p.category) < 0) cats.push(p.category); });
  cats.forEach(function (c) {
    var b = S.el('button', { type: 'button', 'aria-pressed': c === 'All' }, c + ' (' + (c === 'All' ? P.length : P.filter(function (p) { return p.category === c; }).length) + ')');
    b.onclick = function () {
      [].forEach.call(bar.children, function (x) { x.setAttribute('aria-pressed', x === b); });
      var n = 0; cards.forEach(function (li) { li.hidden = c !== 'All' && li.dataset.cat !== c; if (!li.hidden) li.style.animationDelay = n++ * 40 + 'ms'; });
      grid.classList.remove('flip'); void grid.offsetWidth; grid.classList.add('flip');      // 跟影片一樣，翻一次面
    };
    bar.append(b);
  });
})();
