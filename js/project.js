/* project.js：作品詳細頁，依照網址的 ?id= 顯示內容 */
(function () {
  var S = window.SITE, P = window.PROJECTS, box = document.getElementById('project');
  var id = new URLSearchParams(location.search).get('id'), i = P.findIndex(function (p) { return p.id === id; });
  if (i < 0) { box.append(S.el('h1', { class: 'p-title' }, 'Project not found'), S.el('p', { style: 'margin-top:24px' }, S.el('a', { class: 'big-link', href: 'projects.html' }, 'See all projects'))); return; }
  var p = P[i], next = P[(i + 1) % P.length], dl = S.el('dl');
  function row(k, v) { if (v) dl.append(S.el('div', {}, S.el('dt', {}, k), S.el('dd', { lang: S.zh(v) ? 'zh-Hant' : null }, v))); }
  document.title = p.title + ', Yen Ting Bai';
  row('No.', S.number(i)); row('Type', p.category); row('Year', p.year); row('Client', p.client); row('Chinese', p.zh);
  var imgs = S.el('div', { class: 'p-images' }, S.clip('clip back', 'b'));
  p.images.forEach(function (src, n) { var f = S.el('figure', {}, S.el('div', { class: 'pan', tabindex: '0', role: 'group', 'aria-label': 'Image ' + (n + 1) }, S.el('img', { src: src, alt: p.title + ', image ' + (n + 1), loading: n ? 'lazy' : null }))); imgs.append(f); });
  imgs.append(S.clip('clip', 'b-front'));
  // 手機直放：圖放大，用手指左右滑著看；從 focus 的位置開始
  function start() { imgs.querySelectorAll('.pan').forEach(function (d, n) { d.scrollLeft = (d.scrollWidth - d.clientWidth) * (n ? 0 : parseFloat(p.focus || 50) / 100); }); }
  addEventListener('load', start);
  box.append(
    S.el('h1', { class: 'p-title', lang: S.zh(p.title) ? 'zh-Hant' : null }, p.title),
    S.el('div', { class: 'p-info' }, dl, S.el('div', { class: 'p-text' }, p.text ? S.el('p', {}, p.text) : '', p.textZh ? S.el('p', { lang: 'zh-Hant' }, p.textZh) : '')),
    imgs,
    S.el('a', { class: 'p-next', href: 'project.html?id=' + next.id }, 'Next, ' + S.number((i + 1) % P.length), S.el('strong', { lang: S.zh(next.title) ? 'zh-Hant' : null }, next.title))
  );
})();
