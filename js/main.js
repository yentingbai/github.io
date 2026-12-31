/* main.js：每一頁共用的小工具 */
window.SITE = {
  views: {},                                                      // 每一頁打開時要做的事，由各頁的 js 登記，js/router.js 呼叫
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  number: function (i) { return '1.' + (i + 1); },               // 作品編號 1.1、1.2…
  zh: function (s) { return /[\u4e00-\u9fff]/.test(s); },
  // 安全地建立元素：SITE.el('p', {class: 'x'}, '文字')
  el: function (tag, attr) {
    var e = document.createElement(tag), k;
    for (k in attr || {}) if (attr[k] !== null && attr[k] !== undefined) e.setAttribute(k, attr[k]);
    for (k = 2; k < arguments.length; k++) if (arguments[k] !== null && arguments[k] !== '') e.append(arguments[k]);
    return e;
  },
  clip: function (cls, id) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    s.setAttribute('class', cls); s.setAttribute('viewBox', '-126 -161 246 322'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.append(u); return s;
  },
  touch: matchMedia('(hover: none)').matches,                      // 手機、平板：沒有滑鼠
  buzz: function (ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (x) {} },   // 輕輕震一下（Android 才有）
  // 讓 canvas 在高解析螢幕保持清楚
  fit: function (canvas) {
    var w = canvas.offsetWidth, h = canvas.offsetHeight, d = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(w * d), H = Math.round(h * d);
    if (canvas.width !== W) canvas.width = W; if (canvas.height !== H) canvas.height = H;
    return { w: w, h: h, d: d };
  }
};
