/* ============================================================
   站群静态三页版 · 通用渲染脚本（zhanqun.js）
   数据源：data/content.js 中的 window.ZHANQUN_CONTENT（由
           tools/embed-content.js 从 data/content.json 生成）。
   纯静态、无外部依赖；file:// 与 http 静态服务均可运行。

   提供：
   - renderList(selector, array, tplId)：通用循环渲染引擎
   - 首页 / 列表页 / 展示页三套初始化逻辑
   ============================================================ */

(function () {
  'use strict';

  var DATA = window.ZHANQUN_CONTENT || {};

  /* ---------- 基础工具 ---------- */

  function byPath(obj, path) {
    return String(path).split('.').reduce(function (o, k) {
      return o == null ? o : o[k];
    }, obj);
  }

  function qp(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function decodeEntities(s) {
    if (s == null) return '';
    var ta = document.createElement('textarea');
    ta.innerHTML = String(s);
    return ta.value;
  }

  function text(v) {
    return decodeEntities(v == null ? '' : v);
  }

  function el(selector, root) {
    return (root || document).querySelector(selector);
  }

  function els(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* ---------- 字段绑定 ---------- */

  function setField(node, key, value) {
    var target = node.querySelector('[data-field="' + key + '"]');
    if (!target) return;
    if (key === 'photo' || key === 'cover') {
      // 图片兜底：空路径时替换为文字头像
      if (!value) {
        var avatar = document.createElement('div');
        avatar.className = target.className.replace(/photo|cover/, 'avatar');
        var name = text(node.getAttribute('data-avatar-name') || '');
        avatar.textContent = name ? name.charAt(0) : '·';
        target.parentNode.replaceChild(avatar, target);
      } else {
        target.setAttribute('src', value);
      }
      return;
    }
    target.textContent = text(value);
  }

  function bindFields(node, item) {
    if (item.id != null) node.setAttribute('data-id', item.id);
    if (item.name) node.setAttribute('data-avatar-name', item.name);
    Object.keys(item).forEach(function (key) {
      setField(node, key, item[key]);
    });
    // 派生字段：关键词、作者等拼接
    if (item.keywords) setField(node, 'keywords', item.keywords.join('、'));
    if (item.directions) setField(node, 'directions', item.directions.join(' · '));
    if (item.points) setField(node, 'points', item.points.join('、'));
    if (item.authors) {
      var parts = String(item.authors).split(/[、,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
      setField(node, 'authorsShort', parts.length ? parts[0] + (parts.length > 1 ? ' 等' : '') : '');
    }
    if (item.publisher || item.year) {
      setField(node, 'publisherYear', [item.publisher, item.year].filter(Boolean).join(' · '));
    }
  }

  /**
   * 通用循环渲染引擎
   * @param {string|Element} selector 容器选择器或节点
   * @param {Array} array 数据数组
   * @param {string} tplId <template> 节点 id
   */
  function renderList(selector, array, tplId) {
    var box = typeof selector === 'string' ? el(selector) : selector;
    if (!box) return;
    var tpl = document.getElementById(tplId);
    if (!tpl) return;
    box.innerHTML = '';
    var frag = document.createDocumentFragment();
    (array || []).forEach(function (item) {
      var node = tpl.content.firstElementChild.cloneNode(true);
      if (typeof item === 'string' || typeof item === 'number') {
        node.textContent = text(item);
      } else {
        bindFields(node, item);
      }
      frag.appendChild(node);
    });
    box.appendChild(frag);
  }

  /* ---------- 顶部品牌条 / 导航 ---------- */

  function renderBrand() {
    var brand = DATA.brand || {};
    el('.zq-top__icon').setAttribute('src', brand.icon);
    el('.zq-top__icon').setAttribute('alt', brand.name);
    el('.zq-top__name').textContent = text(brand.name);
    el('.zq-top__badge').textContent = text(brand.badge);

    var topLinks = el('.zq-top__links');
    topLinks.innerHTML = '';
    (brand.topLinks || []).forEach(function (link, i) {
      if (i > 0) {
        var sep = document.createElement('li');
        sep.className = 'sep';
        sep.textContent = '|';
        topLinks.appendChild(sep);
      }
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = link.href;
      a.textContent = text(link.text);
      li.appendChild(a);
      topLinks.appendChild(li);
    });

    var nav = el('.zq-nav__inner');
    nav.innerHTML = '';
    (DATA.nav || []).forEach(function (item) {
      var a = document.createElement('a');
      a.href = item.href;
      a.textContent = text(item.text);
      if (item.href === 'index.htm' && location.pathname.indexOf('index.htm') > -1) {
        a.className = 'is-active';
      }
      nav.appendChild(a);
    });
  }

  function renderFooter() {
    var f = DATA.footer || {};
    var copy = el('.zq-footer__copy');
    if (copy) copy.textContent = text(f.copyright);
    var addr = el('.zq-footer__address');
    if (addr) addr.textContent = text([f.address, f.postcode].filter(Boolean).join('　邮编：'));
    var email = el('.zq-footer__email');
    if (email) {
      email.textContent = f.email ? text(f.email) : '邮箱：待团队补充';
    }
  }

  /* ---------- 首页窗口 ---------- */

  var WINDOW_SOURCE = {
    news: function () { return (DATA.news || {}).items || []; },
    notices: function () { return (DATA.notices || {}).items || []; },
    research: function () { return (DATA.research || {}).directions || []; },
    platforms: function () { return (DATA.research || {}).platforms || []; },
    teacherLeaders: function () { return teacherGroup('leaders'); },
    teacherCore: function () { return teacherGroup('core'); },
    teacherYoung: function () { return teacherGroup('young'); },
    papers: function () { return (DATA.outputs || {}).papers || []; },
    patents: function () { return (DATA.outputs || {}).patents || []; },
    books: function () { return (DATA.outputs || {}).books || []; },
    awards: function () { return (DATA.outputs || {}).awards || []; },
    join: function () { return (DATA.join || {}).cards || []; }
  };

  var WINDOW_TPL = {
    news: 'tpl-news-item',
    notices: 'tpl-news-item',
    research: 'tpl-dir-card',
    platforms: 'tpl-platform-item',
    teacherLeaders: 'tpl-teacher-leader',
    teacherCore: 'tpl-teacher-card',
    teacherYoung: 'tpl-teacher-card',
    papers: 'tpl-paper-item',
    patents: 'tpl-patent-item',
    books: 'tpl-book-card',
    awards: 'tpl-award-item',
    join: 'tpl-join-card'
  };

  function teacherGroup(key) {
    var groups = (DATA.teachers || {}).groups || [];
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].key === key) return groups[i].items || [];
    }
    return [];
  }

  function renderWindowHead(winEl, cfg) {
    el('.zq-window__title h2', winEl).textContent = text(cfg.label);
    el('.zq-window__en', winEl).textContent = text(cfg.english || '');
    el('.zq-window__count', winEl).textContent = String(cfg.count);
    var more = el('.zq-window__more', winEl);
    if (cfg.more) {
      more.href = cfg.more.href;
      more.textContent = text(cfg.more.text || '更多+');
    }
  }

  // 首页窗口 -> 对应栏目（可点进详情）；无详情页的窗口留空
  var WINDOW_COL = {
    news: 'news',
    notices: 'notices',
    research: 'research',
    papers: 'papers',
    patents: 'patents',
    books: 'books',
    awards: 'awards'
  };

  function renderHomeWindows() {
    var windows = DATA.windows || {};
    Object.keys(windows).forEach(function (key) {
      var winEl = el('[data-window="' + key + '"]');
      if (!winEl) return;
      var cfg = windows[key];
      renderWindowHead(winEl, cfg);
      var source = WINDOW_SOURCE[key]();
      var slice = source.slice(0, cfg.count);
      var listEl = el('[data-loop]', winEl);
      renderList(listEl, slice, WINDOW_TPL[key]);

      var colKey = WINDOW_COL[key];
      if (colKey) {
        els('.zq-list__title, .zq-book-card__title', winEl).forEach(function (link) {
          var node = link.closest('[data-id]');
          if (node) link.href = listItemHref(colKey, { id: node.getAttribute('data-id') });
        });
      }
    });
  }

  function renderHero() {
    var h = DATA.hero || {};
    el('.zq-hero__img').setAttribute('src', h.image);
    el('.zq-hero__eyebrow').textContent = text(h.eyebrow);
    var title = el('.zq-hero__title');
    title.innerHTML = '';
    (h.title || []).forEach(function (line) {
      var span = document.createElement('span');
      span.textContent = text(line);
      title.appendChild(span);
    });
    el('.zq-hero__subtitle').textContent = text(h.subtitle);
    el('.zq-hero__copy').textContent = text(h.copy);
    var actions = el('.zq-hero__actions');
    actions.innerHTML = '';
    (h.actions || []).forEach(function (act) {
      var a = document.createElement('a');
      a.href = act.href;
      a.className = 'zq-hero__btn' + (act.kind === 'primary' ? ' zq-hero__btn--primary' : ' zq-hero__btn--ghost');
      a.textContent = text(act.text);
      actions.appendChild(a);
    });
  }

  function renderIntro() {
    var intro = DATA.intro || {};
    var paras = el('.zq-intro__paragraphs');
    paras.innerHTML = '';
    (intro.paragraphs || []).forEach(function (p) {
      var para = document.createElement('p');
      para.textContent = text(p);
      paras.appendChild(para);
    });
    renderList(el('.zq-intro__metrics'), intro.metrics || [], 'tpl-metric');
    renderList(el('.zq-intro__highlights'), intro.highlights || [], 'tpl-highlight');
  }

  function renderJoinContact() {
    var contact = (DATA.join || {}).contact || {};
    var box = el('.zq-contact');
    if (!box) return;
    el('.zq-contact__title').textContent = text(contact.title);
    var addr = el('.zq-contact__address');
    addr.textContent = text((contact.address || []).join('，'));
    el('.zq-contact__postcode').textContent = '邮编：' + text(contact.postcode);
    var email = el('.zq-contact__email');
    email.textContent = contact.email ? text(contact.email) : '邮箱：待团队补充';
    var off = el('.zq-contact__official');
    if (contact.official) {
      off.href = contact.official.href;
      off.textContent = text(contact.official.text);
    }
  }

  function initHome() {
    renderBrand();
    renderHero();
    renderIntro();
    renderHomeWindows();
    renderJoinContact();
    renderFooter();
  }

  /* ---------- 列表页 ---------- */

  function colArray(colKey) {
    var cfg = DATA.columns[colKey];
    if (!cfg) return null;
    return { cfg: cfg, items: byPath(DATA, cfg.source) || [] };
  }

  function listItemHref(colKey, item) {
    return 'display.htm?col=' + encodeURIComponent(colKey) + '&id=' + encodeURIComponent(item.id);
  }

  function renderListSidebar() {
    var side = el('.zq-side-notices');
    if (side) renderList(side, ((DATA.notices || {}).items || []).slice(0, 5), 'tpl-side-notice');
    var cols = el('.zq-side-columns');
    if (cols) {
      cols.innerHTML = '';
      Object.keys(DATA.columns || {}).forEach(function (key) {
        var c = DATA.columns[key];
        var a = document.createElement('a');
        a.href = 'list.htm?col=' + encodeURIComponent(key);
        a.textContent = text(c.label);
        cols.appendChild(a);
      });
    }
  }

  function renderPager(box, colKey, page, pageSize, total) {
    box.innerHTML = '';
    var pages = Math.max(1, Math.ceil(total / pageSize));
    var info = document.createElement('span');
    info.className = 'zq-pager__info';
    info.textContent = '共 ' + total + ' 条，第 ' + page + ' / ' + pages + ' 页';
    box.appendChild(info);

    function pageLink(p, label, disabled) {
      var elNode = disabled
        ? document.createElement('span')
        : document.createElement('a');
      if (disabled) elNode.className = 'is-disabled';
      else elNode.href = 'list.htm?col=' + encodeURIComponent(colKey) + '&page=' + p;
      elNode.textContent = label;
      return elNode;
    }

    box.appendChild(pageLink(page - 1, '上一页', page <= 1));
    for (var p = 1; p <= pages; p++) {
      if (p === page) {
        var cur = document.createElement('span');
        cur.className = 'is-current';
        cur.textContent = String(p);
        box.appendChild(cur);
      } else {
        box.appendChild(pageLink(p, String(p), false));
      }
    }
    box.appendChild(pageLink(page + 1, '下一页', page >= pages));
  }

  function initList() {
    renderBrand();
    renderFooter();
    var colKey = qp('col');
    var found = colArray(colKey);
    var mainPanel = el('.zq-list-panel');
    var crumb = el('.zq-crumb');

    if (!found) {
      crumb.innerHTML = '<a href="index.htm">首页</a><span class="sep">/</span><span>栏目不存在</span>';
      mainPanel.innerHTML =
        '<div class="zq-empty"><div class="zq-empty__title">栏目不存在</div>' +
        '<p>未找到该栏目，请返回首页选择其他栏目。</p></div>';
      renderListSidebar();
      return;
    }

    var cfg = found.cfg;
    var items = found.items;
    var pageSize = cfg.pageSize || (DATA.pagination || {}).pageSize || 10;
    var page = Math.max(1, parseInt(qp('page') || '1', 10) || 1);
    var pages = Math.max(1, Math.ceil(items.length / pageSize));
    if (page > pages) page = pages;
    var slice = items.slice((page - 1) * pageSize, page * pageSize);

    crumb.innerHTML =
      '<a href="index.htm">首页</a><span class="sep">/</span><span>' + text(cfg.label) + '</span>';

    el('.zq-list-head h1').textContent = text(cfg.label);
    el('.zq-list-head__en').textContent = text(cfg.label);

    var listEl = el('.zq-list');
    var tplId = colKey === 'teachers' ? 'tpl-teacher-card' : 'tpl-list-item';
    if (colKey === 'teachers') {
      listEl.classList.add('zq-teacher-grid');
      listEl.classList.remove('zq-list');
    }
    renderList(listEl, slice, tplId);

    // 条目链接绑定（教师卡片为纯展示，不进详情）
    els('.zq-list__item', listEl).forEach(function (node) {
      var id = node.getAttribute('data-id');
      if (!id) return;
      if (colKey === 'teachers') return;
      var titleLink = node.querySelector('.zq-list__title');
      if (titleLink) titleLink.href = listItemHref(colKey, { id: id });
    });

    renderPager(el('.zq-pager'), colKey, page, pageSize, items.length);
    renderListSidebar();
  }

  /* ---------- 展示页 ---------- */

  function initDisplay() {
    renderBrand();
    renderFooter();
    var colKey = qp('col');
    var id = qp('id');
    var found = colArray(colKey);
    var root = el('.zq-article');
    var crumb = el('.zq-crumb');

    function fallback(title, msg) {
      crumb.innerHTML = '<a href="index.htm">首页</a><span class="sep">/</span><a href="list.htm?col=' +
        encodeURIComponent(colKey || '') + '">返回列表</a>';
      root.innerHTML =
        '<div class="zq-empty"><div class="zq-empty__title">' + text(title) + '</div>' +
        '<p>' + text(msg) + '</p></div>';
    }

    if (!found) { fallback('栏目不存在', '未找到该栏目，请返回首页选择其他栏目。'); return; }
    var cfg = found.cfg;
    var index = -1;
    found.items.forEach(function (item, i) { if (String(item.id) === String(id)) index = i; });

    if (index === -1) {
      fallback('内容不存在', '未找到该条目，可能已下架或链接有误。可返回列表查看全部条目。');
      return;
    }

    var item = found.items[index];
    crumb.innerHTML =
      '<a href="index.htm">首页</a><span class="sep">/</span>' +
      '<a href="list.htm?col=' + encodeURIComponent(colKey) + '">' + text(cfg.label) + '</a>' +
      '<span class="sep">/</span><span>详情</span>';

    el('.zq-article__title').textContent = text(item.title);
    var meta = el('.zq-article__meta');
    meta.innerHTML = '';
    if (item.date) { var m1 = document.createElement('span'); m1.textContent = '发布时间：' + text(item.date); meta.appendChild(m1); }
    if (item.source) { var m2 = document.createElement('span'); m2.textContent = '来源：' + text(item.source); meta.appendChild(m2); }
    if (item.category) { var m3 = document.createElement('span'); m3.textContent = '栏目：' + text(item.category); meta.appendChild(m3); }

    var body = el('.zq-article__body');
    body.innerHTML = '';
    var bodyText = item.detail || item.summary || item.pageSummary || item.note || '';
    var para = document.createElement('p');
    para.textContent = text(bodyText);
    body.appendChild(para);
    if (item.keywords && item.keywords.length) {
      var kw = document.createElement('p');
      kw.textContent = '关键词：' + item.keywords.join('、');
      body.appendChild(kw);
    }

    var urlBox = el('.zq-article__url');
    if (item.url) {
      urlBox.innerHTML = '';
      var a = document.createElement('a');
      a.href = item.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = '查看原文链接';
      urlBox.appendChild(a);
    } else {
      urlBox.innerHTML = '';
    }

    // 上一篇 / 下一篇
    var navBox = el('.zq-article__nav');
    navBox.innerHTML = '';
    var prev = index > 0 ? found.items[index - 1] : null;
    var next = index < found.items.length - 1 ? found.items[index + 1] : null;

    var prevNode = prev
      ? document.createElement('a')
      : document.createElement('span');
    if (prev) prevNode.href = listItemHref(colKey, prev);
    else prevNode.className = 'is-disabled';
    prevNode.textContent = '‹ 上一篇：' + (prev ? text(prev.title) : '无');
    navBox.appendChild(prevNode);

    var back = document.createElement('a');
    back.className = 'is-center';
    back.href = 'list.htm?col=' + encodeURIComponent(colKey);
    back.textContent = '返回列表';
    navBox.appendChild(back);

    var nextNode = next
      ? document.createElement('a')
      : document.createElement('span');
    if (next) nextNode.href = listItemHref(colKey, next);
    else nextNode.className = 'is-disabled';
    nextNode.textContent = '下一篇：' + (next ? text(next.title) : '无') + ' ›';
    nextNode.className += ' is-next';
    navBox.appendChild(nextNode);
  }

  /* ---------- 启动 ---------- */

  function boot() {
    var page = document.body.getAttribute('data-page');
    if (page === 'home') initHome();
    else if (page === 'list') initList();
    else if (page === 'display') initDisplay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
