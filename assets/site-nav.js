/* 全站导航单一来源：新增/调整导航项只改这里即可，各页面通过引入本文件自动注入。
   需在 <body> 开始处引入，保证导航在内容之前渲染。 */
(function () {
  var items = [
    { href: 'index.html', label: '📊 线段+中枢' },
    { href: 'TDXDLLFull.html', label: '🧩 通达信DLL完全体', isNew: true },
    { href: 'TDXDLL.html', label: '🔧 通达信DLL访问网站' },
    { href: 'TDXExtraLink.html', label: '🔗 外部链接' },
    { href: 'meclyksp.html', label: '📺 原课程视频' },
    { href: 'goodsites.html', label: '⭐ 推荐站点' },
    { href: 'whattodo.html', label: '📌 进阶路线' }
  ];

  var current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  var nav = document.createElement('div');
  nav.className = 'navbar';
  nav.setAttribute('role', 'navigation');
  nav.setAttribute('aria-label', '主导航');

  var logo = document.createElement('div');
  logo.className = 'logo-area';
  logo.innerHTML = '<h1>📈 摩尔缠论 · F30线段 + 日线线段 + 走势分类中枢 + 终完美中枢</h1><p>F30线段 | 日线中枢</p>';
  nav.appendChild(logo);

  var links = document.createElement('div');
  links.className = 'nav-links';
  links.setAttribute('aria-label', '页面导航');
  items.forEach(function (item, index) {
    var isCurrent = item.href.toLowerCase() === current;
    var a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    var cls = [];
    if (item.isNew) cls.push('nav-new');
    if (isCurrent) cls.push('active');
    if (index >= 3) cls.push('nav-extra');
    if (cls.length) a.className = cls.join(' ');
    if (isCurrent) a.setAttribute('aria-current', 'page');
    links.appendChild(a);
  });

  // 移动端折叠：第 4 项起收进「更多」
  var moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'nav-more';
  moreBtn.textContent = '更多 ▾';
  moreBtn.setAttribute('aria-expanded', 'false');
  moreBtn.addEventListener('click', function () {
    var expanded = links.classList.toggle('nav-expanded');
    moreBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    moreBtn.textContent = expanded ? '收起 ▴' : '更多 ▾';
  });
  links.appendChild(moreBtn);
  nav.appendChild(links);

  function insertNav() {
    if (document.querySelector('.navbar')) return;
    var skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = '#main-content';
    skip.textContent = '跳到主内容';
    document.body.insertBefore(skip, document.body.firstChild);
    document.body.insertBefore(nav, skip.nextSibling);
  }

  if (document.body) {
    insertNav();
  } else {
    document.addEventListener('DOMContentLoaded', insertNav);
  }

  // 注册 Service Worker（离线/弱网可用；file:// 下不支持，自动跳过）
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();
