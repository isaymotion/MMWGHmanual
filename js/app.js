/* MMWGH Residency Manual - app shell: router, menu, search, theme, text size, language, backup, What's new.
   Plain ES5 in one IIFE, no build step. To add a screen: add one entry to VIEWS and one to NAV
   (see "APP VIEWS" below). Patterns come from the isaymotion Companion apps (Stahl / DSMVapp),
   MSEtrainer and sheatrainer. */
(function () {
  'use strict';

  /* ===== Storage (try/catch so the app works with storage blocked) ===== */
  var PREFIX = 'mrm:v1:';
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ }
    },
    del: function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} }
  };

  /* ===== Key migration (for restyled apps whose storage PREFIX changed, so saved progress survives).
     map = { 'old:prefix:': 'sub-prefix' | function (rest, oldKey) { return 'new-suffix'; } }.
     Every localStorage key starting with an old prefix is copied under PREFIX, then the old key is removed.
     A string value is put in front of the rest of the key ('' just swaps the prefix); a function returns the new
     suffix (a falsy result skips that key). An existing key under PREFIX is never overwritten. ===== */
  function migrateKeys(map) {
    try {
      if (!map || typeof map !== 'object') return;
      var keys = [], i;
      for (i = 0; i < localStorage.length; i++) { var k0 = localStorage.key(i); if (k0) keys.push(k0); }
      Object.keys(map).forEach(function (oldP) {
        if (!oldP) return;
        var to = map[oldP], growing = PREFIX.indexOf(oldP) === 0;   // new prefix extends the old one: do not re-migrate
        keys.forEach(function (k) {
          if (k.indexOf(oldP) !== 0) return;
          if (growing && k.indexOf(PREFIX) === 0) return;
          var rest = k.slice(oldP.length), suffix = typeof to === 'function' ? to(rest, k) : (typeof to === 'string' ? to + rest : null);
          if (typeof suffix !== 'string' || !suffix) return;
          var nk = PREFIX + suffix;
          if (nk === k) return;
          try {
            if (localStorage.getItem(nk) == null) localStorage.setItem(nk, localStorage.getItem(k));
            localStorage.removeItem(k);
          } catch (e) { /* leave the old key in place */ }
        });
      });
    } catch (e) { /* storage unavailable */ }
  }
  if (window.MIGRATE_KEYS) migrateKeys(window.MIGRATE_KEYS);

  var META = window.APP_META || {};
  var CHANGELOG = window.APP_CHANGELOG || [];
  var ATTRIBUTION = META.attribution || '';
  var APP_NAME = META.name || document.title;
  var APP_LINKS = window.APP_LINKS || [];

  /* ===== Language: 'en' (default) or 'tl' (Tagalog). Shell UI strings live in data/strings.js. ===== */
  var STRINGS = window.STRINGS || {};
  var lang = store.get('lang', 'en') === 'tl' ? 'tl' : 'en';
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function t(key) {
    var s = STRINGS[lang] && has(STRINGS[lang], key) ? STRINGS[lang][key] : null;
    if (typeof s !== 'string' || !s) s = STRINGS.en && has(STRINGS.en, key) ? STRINGS.en[key] : null;
    return typeof s === 'string' && s ? s : key;
  }
  function tf(key, vars) { return t(key).replace(/\{(\w+)\}/g, function (m, k) { return vars && has(vars, k) ? String(vars[k]) : m; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[\[(.+?)\]\]/g, '<kbd>$1</kbd>'); }   // **bold** and [[key]] in strings
  function locale() { return lang === 'tl' ? 'fil' : undefined; }

  /* ===== Helpers ===== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (!m) return String(iso);
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(locale(), { month: 'long', day: 'numeric', year: 'numeric' });
  }

  var main = document.getElementById('main');
  var sidenav = document.getElementById('sidenav');
  var backdrop = document.getElementById('nav-backdrop');
  var menuBtn = document.getElementById('menu-btn');
  var tabMenu = document.getElementById('tab-menu');
  var qInput = document.getElementById('q');
  var suggestBox = document.getElementById('suggest');

  /* ===== Icons (inline SVG, 24x24, stroke = currentColor). NAV items refer to these by key. ===== */
  var ICONS = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    news: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h6M9 16h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
    doc: '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>',
    clip: '<path d="M8 4h8v3H8zM6 5.5H5a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1h-1M8 12h8M8 16h5"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || 'nav-ico') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.star) + '</svg>';
  }

  /* ===== NAV: one entry per screen. Builds the sidenav (grouped by `group`) and the home tiles.
     {label, href, icon, group}  Optional: tile:false (keep off the home grid), badge:'news' (unseen What's new count),
     tkey:'nav.x' (label comes from data/strings.js). The "Other apps" group is added after these from window.APP_LINKS. ===== */
  var NAV = [
    { label: 'Home', tkey: 'nav.home', href: '#/', icon: 'home', group: 'Start', tile: false },
    { label: 'Contents', href: '#/contents', icon: 'list', group: 'Start', tile: false },
    /* one entry per manual section and the appendices are added by manualNav() below */
    { label: 'Private data', href: '#/private', icon: 'lock', group: 'App', tile: false },
    { label: 'What’s new', tkey: 'nav.whatsNew', href: '#/whats-new', icon: 'news', group: 'App', tile: false, badge: 'news' },
    { label: 'About', tkey: 'nav.about', href: '#/about', icon: 'info', group: 'App', tile: false }
  ];
  var NAV_GROUPS = { Start: 'nav.start', Screens: 'nav.screens', App: 'nav.app' };   // other group names show as written ('Manual', 'Appendices')   // group name -> strings key
  function navLabel(n) { return n.tkey ? t(n.tkey) : n.label; }

  /* ===== Search index: fill with {title, text, href, kind}. Rebuild it from your own data if you like.
     The shell's own entries (What's new, About) are added by shellIndex() so they follow the language. ===== */
  var SEARCH_INDEX = [
    /* { title: 'Example', text: 'Words people might search for.', href: '#/example', kind: 'Screen' } */
  ];
  function shellIndex() {
    return [
      { title: t('nav.whatsNew'), text: t('search.newsText'), href: '#/whats-new', kind: t('nav.app') },
      { title: t('nav.about'), text: t('search.aboutText'), href: '#/about', kind: t('nav.app') }
    ];
  }

  /* ===== Theme: auto (match device) / light / dark. No data-theme attribute = match device. ===== */
  var THEME_ICONS = {
    auto: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function getTheme() {
    var cur = store.get('theme', 'auto');
    return cur === 'light' || cur === 'dark' ? cur : 'auto';
  }
  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode); else root.removeAttribute('data-theme');
    var dark = mode === 'dark' || (mode !== 'light' && darkMQ && darkMQ.matches);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0E1F20' : '#1C676E');
    var btn = document.getElementById('theme-btn');
    if (btn) {
      var label = tf('theme.label', { name: t('theme.' + mode) });
      btn.innerHTML = THEME_ICONS[mode];
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
    var opts = document.querySelectorAll('[data-theme-opt]');
    for (var i = 0; i < opts.length; i++) opts[i].setAttribute('aria-pressed', opts[i].getAttribute('data-theme-opt') === mode ? 'true' : 'false');
    var radios = document.querySelectorAll('input[name="theme"]');   // the Theme segment on the About page
    for (var j = 0; j < radios.length; j++) radios[j].checked = radios[j].value === mode;
  }
  function setTheme(mode) {
    if (mode !== 'light' && mode !== 'dark') mode = 'auto';
    if (mode === 'auto') store.del('theme'); else store.set('theme', mode);
    applyTheme(mode);
  }
  applyTheme(getTheme());
  (function () {
    var btn = document.getElementById('theme-btn');
    if (btn) btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'auto';
      setTheme({ auto: 'light', light: 'dark', dark: 'auto' }[cur]);
    });
    function onDeviceChange() { applyTheme(document.documentElement.getAttribute('data-theme') || 'auto'); }
    if (darkMQ) { if (darkMQ.addEventListener) darkMQ.addEventListener('change', onDeviceChange); else if (darkMQ.addListener) darkMQ.addListener(onDeviceChange); }
  })();

  /* ===== Header height -> --top ===== */
  function headerH() { var t = document.querySelector('.topbar'); return t ? t.offsetHeight : 64; }
  function setTopVar() { document.documentElement.style.setProperty('--top', headerH() + 'px'); }
  window.addEventListener('resize', setTopVar);
  setTopVar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setTopVar);

  /* ===== Text size (Aa panel) ===== */
  var TEXT_SIZES = [['90', 'textsize.smaller'], ['100', 'textsize.default'], ['112.5', 'textsize.larger'], ['125', 'textsize.largest']];   // [value, strings key]
  function syncSizeRadios(v) {   // the text-size segment on the About page
    var radios = document.querySelectorAll('input[name="aboutTextSize"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === v;
  }
  function applyTextSize(v) {
    var ok = TEXT_SIZES.some(function (z) { return z[0] === v; });
    document.documentElement.style.fontSize = ok && v !== '100' ? v + '%' : '';
    setTopVar();
  }
  (function () {
    var btn = document.getElementById('textSizeBtn');
    if (!btn) return;
    var panel = document.createElement('div');
    panel.className = 'text-size-panel'; panel.id = 'textSizePanel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', t('textsize.title'));
    document.body.appendChild(panel);
    function build() {
      var cur = String(store.get('textSize', '100'));
      panel.setAttribute('aria-label', t('textsize.title'));
      panel.innerHTML = '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {
        return '<label><input type="radio" name="textSize" value="' + z[0] + '"' + (cur === z[0] ? ' checked' : '') + '><span style="font-size:' + (0.82 + i * 0.1).toFixed(2) + 'rem">' + esc(t(z[1])) + '</span></label>';
      }).join('') + '</div>';
    }
    function open() { build(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = panel.querySelector('input:checked'); if (f) f.focus(); }
    function close() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('change', function (e) {
      if (e.target.name === 'textSize') { store.set('textSize', e.target.value); applyTextSize(e.target.value); syncSizeRadios(e.target.value); }
    });
    document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
    window.addEventListener('hashchange', close);
  })();

  /* ===== In-app back/forward buttons (index-stamped history) ===== */
  var HIST_KEY = PREFIX + 'hist';
  var hist = (function () { try { return JSON.parse(sessionStorage.getItem(HIST_KEY)) || { cur: 0, max: 0 }; } catch (e) { return { cur: 0, max: 0 }; } })();
  function saveHist() { try { sessionStorage.setItem(HIST_KEY, JSON.stringify(hist)); } catch (e) {} }
  function stamp(i) { try { history.replaceState({ spIdx: i }, ''); } catch (e) {} }
  function syncHist() {
    var st = history.state;
    if (st && typeof st.spIdx === 'number') {
      hist.cur = st.spIdx;
      if (hist.cur > hist.max) hist.max = hist.cur;
    } else {
      hist.cur = hist.cur + 1;     // a new page: anything that was ahead is discarded
      hist.max = hist.cur;
      stamp(hist.cur);
    }
    saveHist(); paintHist();
  }
  function paintHist() {
    var b = document.getElementById('nav-back'), f = document.getElementById('nav-fwd');
    if (b) b.disabled = hist.cur <= 0;
    if (f) f.disabled = hist.cur >= hist.max;
  }
  (function initHist() {
    var st = history.state;
    if (st && typeof st.spIdx === 'number') { hist.cur = st.spIdx; if (hist.max < hist.cur) hist.max = hist.cur; }
    else { hist = { cur: 0, max: 0 }; stamp(0); }
    saveHist(); paintHist();
    var b = document.getElementById('nav-back'), f = document.getElementById('nav-fwd');
    if (b) b.addEventListener('click', function () { if (!b.disabled) history.back(); });
    if (f) f.addEventListener('click', function () { if (!f.disabled) history.forward(); });
  })();

  /* Alt+Left / Alt+Right (ignores typing in fields and other modifiers) */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if (e.altKey && !typing && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') history.back(); else history.forward();
    }
  });

  /* ===== Scroll restoration (only on back/forward, not on ordinary link clicks) ===== */
  var scrollMemo = {}, scrollKey = location.hash || '#/', fromHistory = false, scrollPending = false;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('scroll', function () {
    if (scrollPending) return;
    scrollPending = true;
    setTimeout(function () { scrollPending = false; scrollMemo[scrollKey] = window.scrollY; }, 120);
  }, { passive: true });
  window.addEventListener('popstate', function (e) { fromHistory = !!(e.state && typeof e.state.spIdx === 'number'); });

  /* ===== Menu: docked sidebar on desktop, drawer on phones/tablets ===== */
  function isDrawerMode() { return window.matchMedia('(max-width: 1099px)').matches; }
  function setMenuExpanded(v) { [menuBtn, tabMenu].forEach(function (b) { if (b) b.setAttribute('aria-expanded', v ? 'true' : 'false'); }); }
  function openDrawer() {
    if (!isDrawerMode()) return;
    document.body.classList.add('drawer-open');
    backdrop.hidden = false;
    setMenuExpanded(true);
    var target = sidenav.querySelector('.sidenav__close');
    setTimeout(function () { if (target) target.focus(); }, 60);
  }
  function closeDrawer() {
    if (!document.body.classList.contains('drawer-open')) return;
    document.body.classList.remove('drawer-open');
    backdrop.hidden = true;
    setMenuExpanded(false);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { openDrawer(); });
  if (tabMenu) tabMenu.addEventListener('click', function () { if (document.body.classList.contains('drawer-open')) closeDrawer(); else openDrawer(); });
  document.getElementById('nav-close').addEventListener('click', function () { closeDrawer(); if (menuBtn) menuBtn.focus(); });
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) { closeDrawer(); if (menuBtn) menuBtn.focus(); } });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) closeDrawer(); });
  var collapseBtn = document.getElementById('collapse-btn');   // desktop: hide/show the docked sidebar
  function labelCollapse() {
    var c = document.documentElement.classList.contains('nav-collapsed');
    collapseBtn.setAttribute('aria-label', t(c ? 'sidebar.show' : 'sidebar.hide'));
    collapseBtn.setAttribute('title', t(c ? 'sidebar.show' : 'sidebar.hide'));
  }
  collapseBtn.addEventListener('click', function () {
    var c = !document.documentElement.classList.contains('nav-collapsed');
    document.documentElement.classList.toggle('nav-collapsed', c);
    store.set('navCollapsed', c); labelCollapse(); setTopVar();
  });
  labelCollapse();

  /* APP_LINKS minus this app's own entry (matched on the repo slug at the end of the URL). Menu only: never tiles, search or tabs. */
  function otherApps() {
    if (!window.SHOW_OTHER_APPS) return [];   // off until she is ready to interlink the apps (data/app-meta.js)
    var me = String(META.repo || '').toLowerCase();
    return APP_LINKS.filter(function (a) {
      if (!a || !a.name || !/^https?:\/\//i.test(String(a.href || ''))) return false;
      var slug = String(a.href).replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase();
      return !me || slug !== me;
    });
  }
  function currentKey() { var p = parts(); return p.length ? p[0] : 'home'; }
  function buildNav() {
    var cur = location.hash || '#/';
    if (cur === '#') cur = '#/';
    var groups = [], byName = {};
    NAV.forEach(function (n) {
      var g = n.group || 'Menu';
      if (!byName[g]) { byName[g] = { label: g, items: [] }; groups.push(byName[g]); }
      byName[g].items.push(n);
    });
    var html = groups.map(function (g) {
      return '<div class="nav-group"><div class="nav-label">' + esc(NAV_GROUPS[g.label] ? t(NAV_GROUPS[g.label]) : g.label) + '</div><ul>' + g.items.map(function (n) {
        var active = n.href === cur || (n.href !== '#/' && cur.indexOf(n.href + '/') === 0);
        return '<li><a class="nav-item' + (active ? ' is-active' : '') + '" href="' + esc(n.href) + '"' + (active ? ' aria-current="page"' : '') + '>' + icon(n.icon) + '<span>' + esc(navLabel(n)) + '</span>' +
          (n.badge ? '<span class="badge" data-badge="' + esc(n.badge) + '" hidden></span>' : '') + '</a></li>';
      }).join('') + '</ul></div>';
    }).join('');
    var others = otherApps();
    if (others.length) {
      html += '<div class="nav-group"><div class="nav-label">' + esc(t('nav.otherApps')) + '</div><ul>' + others.map(function (a) {
        return '<li><a class="nav-item" href="' + esc(a.href) + '" target="_blank" rel="noopener">' + icon('external') + '<span>' + esc(a.name) + '</span><span class="sr-only"> ' + esc(t('nav.newTab')) + '</span></a></li>';
      }).join('') + '</ul></div>';
    }
    document.getElementById('sidenav-body').innerHTML = html;
    var tabs = document.querySelectorAll('.tabbar [data-tab]');
    var key = currentKey();
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === key;
      if (tabs[i].tagName === 'A') { tabs[i].classList.toggle('is-active', on); if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current'); }
    }
  }

  /* ===== What's new: unseen badge keyed on the version string ===== */
  function latestNewsVersion() { return CHANGELOG.length ? String(CHANGELOG[0].version) : ''; }
  function seenNewsVersion() {
    var s = store.get('seenNews', null);
    if (s == null) { s = latestNewsVersion(); store.set('seenNews', s); }   // brand-new visitors start up to date
    return s;
  }
  function unseenNews() {
    var seen = seenNewsVersion(), out = [];
    for (var i = 0; i < CHANGELOG.length; i++) {
      if (String(CHANGELOG[i].version) === seen) return out;
      out.push(CHANGELOG[i]);
    }
    return out;
  }
  function updateNavBadges() {
    var n = unseenNews().length;
    var els = document.querySelectorAll('[data-badge="news"]');
    for (var i = 0; i < els.length; i++) { els[i].textContent = n; els[i].hidden = !n; }
  }

  /* ===== Search ===== */
  var sugIndex = -1, sugTimer = null, searchKind = '';
  function terms(q) { return String(q).toLowerCase().replace(/[^\p{L}\p{N}\-\s.]/gu, ' ').split(/\s+/).filter(function (t) { return t.length > 0; }); }
  function runSearch(q) {
    var ts = terms(q);
    if (!ts.length) return [];
    var out = [];
    shellIndex().concat(SEARCH_INDEX).forEach(function (e) {
      var t = String(e.title || '').toLowerCase(), x = String(e.text || '').toLowerCase(), score = 0, ok = true;
      ts.forEach(function (w) {
        var iT = t.indexOf(w), iX = x.indexOf(w);
        if (iT < 0 && iX < 0) { ok = false; return; }
        if (iT >= 0) score += iT === 0 ? 6 : 4;
        if (iX >= 0) score += 1;
      });
      if (ok) out.push({ e: e, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.map(function (r) { return r.e; });
  }
  function highlight(text, ts) {
    text = String(text == null ? '' : text);
    if (!ts.length) return esc(text);
    var re = new RegExp('(' + ts.map(escRe).join('|') + ')', 'gi');
    return text.split(re).map(function (seg, i) { return i % 2 ? '<mark>' + esc(seg) + '</mark>' : esc(seg); }).join('');
  }
  function snippet(text, ts, len) {
    text = String(text || '');
    if (text.length <= len) return text;
    var low = text.toLowerCase(), at = -1;
    for (var i = 0; i < ts.length && at < 0; i++) at = low.indexOf(ts[i]);
    var start = Math.max(0, (at < 0 ? 0 : at) - 40);
    return (start > 0 ? '…' : '') + text.slice(start, start + len) + (start + len < text.length ? '…' : '');
  }
  function openSuggest(q) {
    q = String(q || '').trim();
    if (!q) { closeSuggest(); return; }
    var ts = terms(q), res = runSearch(q), shown = res.slice(0, 6);
    sugIndex = -1;
    qInput.removeAttribute('aria-activedescendant');
    if (!shown.length) {
      suggestBox.innerHTML = '<div class="suggest__empty">' + esc(tf('search.noMatches', { q: q })) + '</div>';
    } else {
      suggestBox.innerHTML = shown.map(function (e, i) {
        return '<a class="suggest__item" role="option" id="sug-' + i + '" href="' + esc(e.href) + '" aria-selected="false"><span class="suggest__meta"><span class="kind">' + esc(e.kind || '') + '</span><span>' + highlight(e.title, ts) + '</span></span><span class="suggest__text">' + highlight(snippet(e.text, ts, 140), ts) + '</span></a>';
      }).join('') + '<a class="suggest__item suggest__all" role="option" id="sug-all" href="#/search/' + encodeURIComponent(q) + '" aria-selected="false">' + esc(tf(res.length === 1 ? 'search.seeAll1' : 'search.seeAllN', { n: res.length })) + '</a>';
    }
    suggestBox.hidden = false;
    qInput.setAttribute('aria-expanded', 'true');
  }
  function closeSuggest() {
    if (!suggestBox) return;
    suggestBox.hidden = true; sugIndex = -1;
    qInput.setAttribute('aria-expanded', 'false');
    qInput.removeAttribute('aria-activedescendant');
  }
  function moveSug(d) {
    var items = suggestBox.querySelectorAll('.suggest__item');
    if (!items.length) return;
    sugIndex = (sugIndex + d + items.length) % items.length;
    items.forEach(function (it, i) { it.setAttribute('aria-selected', String(i === sugIndex)); });
    qInput.setAttribute('aria-activedescendant', items[sugIndex].id);
    items[sugIndex].scrollIntoView({ block: 'nearest' });
  }
  qInput.addEventListener('input', function () {
    clearTimeout(sugTimer);
    sugTimer = setTimeout(function () { openSuggest(qInput.value); }, 110);
  });
  qInput.addEventListener('focus', function () { if (qInput.value.trim()) openSuggest(qInput.value); });
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (suggestBox.hidden) openSuggest(qInput.value); moveSug(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSug(-1); }
    else if (e.key === 'Escape') { closeSuggest(); qInput.blur(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var items = suggestBox.querySelectorAll('.suggest__item');
      var target = sugIndex > -1 && items[sugIndex] ? items[sugIndex].getAttribute('href') : (qInput.value.trim() ? '#/search/' + encodeURIComponent(qInput.value.trim()) : null);
      closeSuggest();
      if (target) { if (location.hash === target) route(); else location.hash = target; qInput.blur(); }
    }
  });
  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });
  qInput.addEventListener('blur', function () { setTimeout(closeSuggest, 120); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.matches && e.target.matches('input, textarea, select'))) { e.preventDefault(); qInput.focus(); qInput.select(); }
  });

  /* ===== Views ===== */
  var VIEWS = {};
  var AFTER = {};      // optional: AFTER.myScreen = function (arg) { ...wire events after render... }
  var TITLES = { home: '' };   // key -> page title (the shell's own titles come from SHELL_TITLES)
  var SHELL_TITLES = { 'whats-new': 'nav.whatsNew', about: 'nav.about', search: 'search.title' };

  VIEWS.home = function () {
    var tiles = NAV.filter(function (n) { return n.tile !== false && n.href !== '#/'; });
    var first = tiles[0];
    var latest = CHANGELOG[0];
    return '<section class="hero"><div class="wrap hero__inner">' +
        '<h1>' + esc(APP_NAME) + '</h1>' +
        '<p class="hero__lead">The official Psychiatry and Public Mental Health Residency Training Program manual, in your pocket.</p>' +
        (first ? '<p><a class="btn btn--solid" href="' + esc(first.href) + '">' + esc(navLabel(first)) + '</a></p>' : '') +
      '</div></section>' +
      '<div class="wrap home">' +
        (tiles.length
          ? '<h2 class="home__h">' + esc(t('home.explore')) + '</h2><div class="cards">' + tiles.map(function (n) {
              return '<a class="card tile" href="' + esc(n.href) + '">' + icon(n.icon, 'tile__ico') + '<h3>' + esc(navLabel(n)) + '</h3></a>';
            }).join('') + '</div>'
          : '<div class="empty"><h2>' + esc(t('home.emptyTitle')) + '</h2><p>' + esc(t('home.emptyText')) + '</p></div>') +
        '<a class="card news-strip" href="#/whats-new"><span class="badge" data-badge="news" hidden></span><strong>' + esc(t('nav.whatsNew')) + '</strong>' +
          (latest ? '<span class="muted">' + esc(tf('home.latest', { title: latest.title, version: latest.version })) + '</span>' : '') + '</a>' +
      '</div>';
  };

  VIEWS['whats-new'] = function () {
    var unseen = {};
    unseenNews().forEach(function (e) { unseen[String(e.version)] = true; });
    var html = '<div class="wrap page news"><header class="page__head"><h1>' + esc(t('nav.whatsNew')) + '</h1><p>' + esc(t('news.intro1')) + '<span class="news__new">' + esc(t('news.new')) + '</span>' + esc(t('news.intro2')) + '</p></header>' +
      CHANGELOG.map(function (e) {
        var isNew = !!unseen[String(e.version)];
        return '<article class="news__entry' + (isNew ? ' is-new' : '') + '"><div class="news__date"><time datetime="' + esc(e.date) + '">' + esc(fmtDate(e.date)) + '</time><span class="news__ver">' + esc(tf('news.version', { v: e.version })) + '</span>' + (isNew ? '<span class="news__new">' + esc(t('news.new')) + '</span>' : '') + '</div>' +
          '<div class="news__body"><h2>' + esc(e.title) + '</h2>' + (e.summary ? '<p>' + esc(e.summary) + '</p>' : '') + '<ul>' +
          (e.items || []).map(function (it) {
            var ty = String(it.type || 'feature'), tyLabel = t('news.type.' + ty);
            if (tyLabel === 'news.type.' + ty) tyLabel = ty.charAt(0).toUpperCase() + ty.slice(1);
            return '<li><span class="news__type news__type--' + esc(ty) + '">' + esc(tyLabel) + '</span><span class="news__text">' + esc(it.text) + (it.href ? ' <a href="' + esc(it.href) + '">' + esc(t('news.open')) + '</a>' : '') + '</span></li>';
          }).join('') + '</ul></div></article>';
      }).join('') +
      '<p class="news__note">' + esc(t('news.note')) + '<a href="mailto:isaymotion@gmail.com">isaymotion@gmail.com</a>.</p></div>';
    store.set('seenNews', latestNewsVersion());   // opening the page marks everything as seen
    return html;
  };

  function segGroup(name, label, opts, cur) {   // opts: [[value, label], ...]; radios inside the shared .seg control
    return '<fieldset class="setting"><legend>' + esc(label) + '</legend><div class="seg">' + opts.map(function (o) {
      return '<label><input type="radio" name="' + esc(name) + '" value="' + esc(o[0]) + '"' + (cur === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  VIEWS.about = function () {
    var sizes = TEXT_SIZES.map(function (z) { return [z[0], t(z[1])]; });
    return '<div class="wrap page"><header class="page__head"><h1>' + esc(t('nav.about')) + '</h1><p>' + esc(META.tagline || '') + '</p></header>' +
      '<div class="prose"><p><strong>' + esc(APP_NAME) + '</strong> · ' + esc(t('about.version')) + ' ' + esc(META.version || '') + '</p><p>' + esc(ATTRIBUTION) + '</p></div>' +
      '<h2>' + esc(t('about.settings')) + '</h2><div class="card">' +
        segGroup('lang', t('about.language'), [['en', t('about.langEn')], ['tl', t('about.langTl')]], lang) +
        segGroup('theme', t('theme.title'), [['auto', t('theme.auto')], ['light', t('theme.light')], ['dark', t('theme.dark')]], getTheme()) +
        segGroup('aboutTextSize', t('textsize.title'), sizes, String(store.get('textSize', '100'))) +
      '</div>' +
      '<h2>' + esc(t('about.tips')) + '</h2><div class="card"><ul class="prose" style="margin:0;padding-left:1.2em">' +
        [1, 2, 3, 4, 5].map(function (i) { return '<li>' + rich(t('about.tip' + i)) + '</li>'; }).join('') +
      '</ul></div></div>';
  };

  VIEWS.search = function (q) {
    q = String(q || '');
    var ts = terms(q), res = runSearch(q);
    var kinds = [];
    res.forEach(function (e) { var k = e.kind || ''; if (k && kinds.indexOf(k) < 0) kinds.push(k); });
    if (searchKind && kinds.indexOf(searchKind) < 0) searchKind = '';
    var shown = searchKind ? res.filter(function (e) { return e.kind === searchKind; }) : res;
    return '<div class="wrap page search-page"><header class="page__head"><h1>' + esc(t('search.title')) + '</h1><p>' +
        esc(q ? tf(shown.length === 1 ? 'search.count1' : 'search.countN', { n: shown.length, q: q }) : t('search.prompt')) + '</p></header>' +
      (kinds.length > 1 ? '<div class="filters" role="group" aria-label="' + esc(t('search.filterBy')) + '"><button type="button" class="filter" data-kind="" aria-pressed="' + (!searchKind) + '">' + esc(t('search.all')) + '</button>' +
        kinds.map(function (k) { return '<button type="button" class="filter" data-kind="' + esc(k) + '" aria-pressed="' + (searchKind === k) + '">' + esc(k) + '</button>'; }).join('') + '</div>' : '') +
      (shown.length
        ? '<div class="results">' + shown.map(function (e) {
            return '<div class="result"><a href="' + esc(e.href) + '"><span class="result__meta"><span class="kind">' + esc(e.kind || '') + '</span></span><span class="result__title">' + highlight(e.title, ts) + '</span><span class="result__text">' + highlight(snippet(e.text, ts, 220), ts) + '</span></a></div>';
          }).join('') + '</div>'
        : (q ? '<div class="empty"><h2>' + esc(t('search.noneTitle')) + '</h2><p>' + esc(t('search.noneText')) + '</p></div>' : ''))
      + '</div>';
  };
  AFTER.search = function (q) { if (qInput && document.activeElement !== qInput) qInput.value = q || ''; };

  function missingView() {
    return '<div class="wrap page"><div class="empty"><h2>' + esc(t('notfound.title')) + '</h2><p>' + esc(t('notfound.text')) + '</p><p><a class="btn btn--solid" href="#/">' + esc(t('notfound.home')) + '</a></p></div></div>';
  }

  /* ===== APP VIEWS: add your screens here =====
     1. Add a function to VIEWS that returns an HTML string:   VIEWS.birthdays = function (arg) { return '<div class="wrap page">...</div>'; };
        (arg = the part of the hash after the screen name, e.g. #/birthdays/march -> 'march'.) Use esc() on all data.
     2. Add one entry to NAV above (label, href '#/birthdays', icon key from ICONS, group).
     3. Optional: add rows to SEARCH_INDEX, an entry to TITLES, and AFTER.birthdays = function () { ... } to wire events.
     Reusable classes are in css/app.css. */
  /* ===================================================================================
     MANUAL: table of contents, section reader, private data file.
     Content: data/toc.js (window.MANUAL_TOC) + data/sections/*.js (window.MANUAL[id] = {page, blocks}).
     =================================================================================== */
  var TOC = window.MANUAL_TOC || { sections: [], appendices: [] };
  var MAN = window.MANUAL || {};
  var ALL_SECS = TOC.sections.concat(TOC.appendices || []);
  function secById(id) { for (var i = 0; i < ALL_SECS.length; i++) if (ALL_SECS[i].id === id) return ALL_SECS[i]; return null; }
  function isAppendix(sec) { return /^a/.test(sec.id); }
  function secLabel(sec) { return (isAppendix(sec) ? 'Appendix ' : 'Section ') + sec.num; }
  function subSlug(num) { return 's-' + String(num).replace(/\./g, '-'); }

  /* Menu: Manual group (one row per section) + Appendices row, inserted before "Private data". */
  (function manualNav() {
    var at = 0;
    for (var i = 0; i < NAV.length; i++) if (NAV[i].href === '#/private') { at = i; break; }
    var items = TOC.sections.map(function (s) {
      return { label: s.num + '. ' + s.title, href: '#/s/' + s.id, icon: 'book', group: 'Manual', tile: false };
    });
    items.push({ label: 'Appendices', href: '#/appendices', icon: 'clip', group: 'Manual', tile: false });
    Array.prototype.splice.apply(NAV, [at, 0].concat(items));
  })();

  /* ----- Private data file (kept in this browser's IndexedDB, never in the repo, never in backups) -----
     File format: { "kind": "mmwgh-manual-private", "format": 1, "pack": "<id>", "title": "...", "issued": "YYYY-MM-DD",
                    "images": { "<key>": "data:image/jpeg;base64,..." }, "people": { "<id>": { ...fields } } }
     Several files can be imported; each replaces any earlier file with the same "pack" id. */
  var PRIV = { packs: {}, images: {}, people: {}, ready: false };
  var PDB = 'mmwghmanual-private', PSTORE = 'packs';
  function pdbOpen(cb) {
    try {
      var rq = indexedDB.open(PDB, 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore(PSTORE, { keyPath: 'pack' }); };
      rq.onsuccess = function () { cb(rq.result); };
      rq.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function privMerge() {
    PRIV.images = {}; PRIV.people = {};
    Object.keys(PRIV.packs).sort().forEach(function (k) {
      var p = PRIV.packs[k];
      Object.keys(p.images || {}).forEach(function (i) { PRIV.images[i] = p.images[i]; });
      Object.keys(p.people || {}).forEach(function (i) { PRIV.people[i] = p.people[i]; });
    });
  }
  function privLoad(cb) {
    pdbOpen(function (db) {
      if (!db) { PRIV.ready = true; cb && cb(); return; }
      try {
        var rq = db.transaction(PSTORE, 'readonly').objectStore(PSTORE).getAll();
        rq.onsuccess = function () { PRIV.packs = {}; (rq.result || []).forEach(function (p) { PRIV.packs[p.pack] = p; }); privMerge(); PRIV.ready = true; cb && cb(); };
        rq.onerror = function () { PRIV.ready = true; cb && cb(); };
      } catch (e) { PRIV.ready = true; cb && cb(); }
    });
  }
  function privPut(pack, cb) {
    pdbOpen(function (db) {
      if (!db) { cb(false); return; }
      try {
        var tx = db.transaction(PSTORE, 'readwrite'); tx.objectStore(PSTORE).put(pack);
        tx.oncomplete = function () { cb(true); }; tx.onerror = function () { cb(false); };
      } catch (e) { cb(false); }
    });
  }
  function privDel(packId, cb) {
    pdbOpen(function (db) {
      if (!db) { cb(false); return; }
      try {
        var os = db.transaction(PSTORE, 'readwrite');
        if (packId) os.objectStore(PSTORE).delete(packId); else os.objectStore(PSTORE).clear();
        os.oncomplete = function () { cb(true); }; os.onerror = function () { cb(false); };
      } catch (e) { cb(false); }
    });
  }
  /* Encrypted file: { kind, format: 2, pack, title, issued, enc: { alg: 'AES-GCM', kdf: 'PBKDF2-SHA256', iter, salt, iv }, data }
     salt / iv / data are base64; data decrypts (with the passphrase) to JSON { images: {...}, people: {...} }. */
  function b64bytes(s) { var bin = atob(String(s)), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function validEnvelope(p) {
    return !!(p && p.kind === 'mmwgh-manual-private' && p.format === 2 && typeof p.pack === 'string' && /^[\w-]{1,40}$/.test(p.pack) &&
      p.enc && p.enc.alg === 'AES-GCM' && p.enc.kdf === 'PBKDF2-SHA256' && +p.enc.iter >= 100000 && p.enc.salt && p.enc.iv && typeof p.data === 'string');
  }
  function validContent(c) {
    if (!c || typeof c !== 'object') return false;
    var ok = true;
    Object.keys(c.images || {}).forEach(function (k) { if (!/^data:image\/(jpeg|png|webp);base64,/.test(String(c.images[k]))) ok = false; });
    Object.keys(c.people || {}).forEach(function (k) { var x = c.people[k]; if (!x || typeof x !== 'object' || (x.photo && !/^data:image\/(jpeg|png|webp);base64,/.test(String(x.photo)))) ok = false; });
    return ok;
  }
  function privDecrypt(p, pass) {
    var subtle = window.crypto && window.crypto.subtle;
    if (!subtle) return Promise.reject(new Error('nocrypto'));
    return subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b64bytes(p.enc.salt), iterations: +p.enc.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    }).then(function (key) {
      return subtle.decrypt({ name: 'AES-GCM', iv: b64bytes(p.enc.iv) }, key, b64bytes(p.data));
    }).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }
  function privImport(file) {
    function say(m, err) { var st = document.getElementById('pv-status'); if (st) { st.textContent = m; st.classList.toggle('is-error', !!err); } }
    if (!file) return;
    var passEl = document.getElementById('pv-pass'), pass = passEl ? passEl.value : '';
    if (!pass) { say('Type the passphrase first, then choose the file.', true); if (passEl) passEl.focus(); return; }
    var r = new FileReader();
    r.onerror = function () { say('That file could not be read.', true); };
    r.onload = function () {
      var p; try { p = JSON.parse(r.result); } catch (e) { say('That is not an MMWGH Manual private data file.', true); return; }
      if (!validEnvelope(p)) { say('That is not an MMWGH Manual private data file (or it is an old, unlocked version).', true); return; }
      say('Unlocking…');
      privDecrypt(p, pass).then(function (c) {
        if (!validContent(c)) { say('The file opened but its contents look damaged. Ask for a fresh copy.', true); return; }
        var pack = { pack: p.pack, title: String(p.title || p.pack), issued: String(p.issued || ''), imported: new Date().toISOString(), images: c.images || {}, people: c.people || {} };
        privPut(pack, function (ok) {
          if (!ok) { say('This browser would not save the file (private browsing or storage full?).', true); return; }
          privLoad(function () { route({ keepScroll: true }); say('Unlocked and imported “' + pack.title + '”. It stays on this device only.'); });
        });
      }).catch(function (e) {
        say(e && e.message === 'nocrypto' ? 'This browser cannot unlock the file. Open the app from its https:// address and try again.' : 'Wrong passphrase, or the file is damaged. Check the passphrase and try again.', true);
      });
    };
    r.readAsText(file);
  }
  function privCounts() {
    return { packs: Object.keys(PRIV.packs).length, images: Object.keys(PRIV.images).length, people: Object.keys(PRIV.people).length };
  }

  /* ----- Block renderer ----- */
  function lockCard(cap, kind) {
    return '<figure class="fig fig--locked"><a class="locked" href="#/private">' + icon('lock', 'locked__ico') +
      '<span><strong>' + esc(kind || 'Photo') + ' kept private</strong><br>Import the department’s private data file to see it on this device.</span></a>' +
      (cap ? '<figcaption>' + rich(cap) + '</figcaption>' : '') + '</figure>';
  }
  /* Appendix I: a faculty member's CV pages (private images listed in PRIV.people[id].cv). */
  function cvPanel(keys) { return privPages(keys, 'Curriculum vitae', 'Print this CV', 'person__cv'); }
  /* Scanned pages kept in the private data file (CVs, signed agreements): a printable panel, or a lock line if not imported. */
  function privPages(keys, label, printLabel, cls) {
    var srcs = (keys || []).map(function (k) { return PRIV.images[k]; }).filter(Boolean);
    if (!srcs.length) return '<a class="person__cvlock" href="#/private">' + icon('lock', 'fig__lock') + esc(label) + ' kept in the private data file</a>';
    return '<details class="formpages ' + cls + '"><summary>' + esc(label) + ' · ' + srcs.length + (srcs.length === 1 ? ' page ' : ' pages ') + icon('lock', 'fig__lock') + '</summary>' +
      '<p class="formpages__bar"><button type="button" class="btn btn--solid" data-print-form>' + esc(printLabel) + '</button></p>' +
      srcs.map(function (s, i) { return '<img src="' + esc(s) + '" alt="' + esc(label) + ' page ' + (i + 1) + '" decoding="async">'; }).join('') + '</details>';
  }
  function renderBlock(b) {
    if (b.h) return '<h2 class="sec-h" id="' + subSlug(b.h) + '"><span class="sec-h__num">' + esc(b.h) + '</span> ' + esc(b.t) + '</h2>';
    if (b.h3) return '<h3 class="sec-h3">' + esc(b.h3) + '</h3>';
    if (b.lead) return '<p class="sec-lead">' + rich(b.lead) + '</p>';
    if (b.p) return '<p>' + rich(b.p) + '</p>';
    if (b.note) return '<p class="sec-note">' + rich(b.note) + '</p>';
    if (b.ul) return '<ul>' + b.ul.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>';
    if (b.ol) return '<ol' + (b.start ? ' start="' + (+b.start) + '"' : '') + '>' + b.ol.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ol>';
    if (b.fig) return '<figure class="fig"><img src="' + esc(b.fig) + '" alt="' + esc((b.cap || '').split('.').slice(0, 2).join('.')) + '" loading="lazy" decoding="async">' + (b.cap ? '<figcaption>' + rich(b.cap) + '</figcaption>' : '') + '</figure>';
    if (b.pfig) {
      var src = PRIV.images[b.pfig];
      if (!src) return lockCard(b.cap, b.kind);
      return '<figure class="fig"><img src="' + esc(src) + '" alt="' + esc((b.cap || '').split('.')[0]) + '" decoding="async"><span class="fig__private">' + icon('lock', 'fig__lock') + 'Private · this device only</span>' + (b.cap ? '<figcaption>' + rich(b.cap) + '</figcaption>' : '') + '</figure>';
    }
    if (b.table) {
      var tb = b.table;
      return '<div class="table-wrap"><table>' + (b.cap ? '<caption class="sr-only">' + esc(b.cap) + '</caption>' : '') +
        (tb.head ? '<thead><tr>' + tb.head.map(function (h) { return '<th scope="col">' + rich(h) + '</th>'; }).join('') + '</tr></thead>' : '') +
        '<tbody>' + tb.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + rich(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    if (b.cards) return '<div class="vm-cards">' + b.cards.map(function (c) { return '<div class="card vm-card"><p class="vm-card__t">' + esc(c.t) + '</p><p>' + rich(c.b) + '</p></div>'; }).join('') + '</div>';
    if (b.org) {
      var o = b.org;
      return '<section class="org' + (o.chain ? ' org--chain' : '') + '"><h3 class="org__title">' + esc(o.title) + '</h3><ol class="org__list">' + o.people.map(function (pp) {
        return '<li class="org__item"><span class="org__name">' + esc(pp[0]) + '</span><span class="org__role">' + esc(pp[1]) + '</span></li>';
      }).join('') + '</ol></section>';
    }
    if (b.people) {
      var pq = b.people;
      return '<section class="people"><h3 class="org__title">' + esc(pq.title) + '</h3>' + pq.list.map(function (x) {
        var pr = PRIV.people[x.id] || {}, ini = x.name.replace(/,.*$/, '').split(/\s+/).filter(function (w) { return /^[A-Z]/.test(w) && !/\.$/.test(w); });
        ini = (ini[0] || '').charAt(0) + (ini.length > 1 ? ini[ini.length - 1].charAt(0) : '');
        var av = pr.photo ? '<img class="person__photo" src="' + esc(pr.photo) + '" alt="" decoding="async">' : '<span class="person__photo person__ini" aria-hidden="true">' + esc(ini) + '</span>';
        return '<article class="person card">' + av + '<div class="person__body"><h4 class="person__name">' + esc(x.name) + '</h4>' +
          '<ul class="person__roles">' + x.roles.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
          (pr.bio ? '<details class="person__bio"><summary>Profile ' + icon('lock', 'fig__lock') + '</summary><p>' + esc(pr.bio) + '</p></details>' : '') +
          (pr.facts ? '<dl class="person__facts">' + pr.facts.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>' : '') +
          '</div>' + (pq.cv ? '<div class="person__wide">' + cvPanel(pr.cv) + '</div>' : '') + '</article>';
      }).join('') + '</section>';
    }
    if (b.pages) {
      return '<details class="formpages card"><summary>Original form · ' + b.pages.length + (b.pages.length === 1 ? ' page' : ' pages') + '</summary>' +
        '<p class="formpages__bar"><button type="button" class="btn btn--solid" data-print-form>Print this form</button></p>' +
        b.pages.map(function (n) { return '<img src="img/forms/p' + (+n) + '.jpg" alt="Form page (manual PDF page ' + (+n) + ')" loading="lazy" decoding="async">'; }).join('') + '</details>';
    }
    if (b.ppages) return privPages(b.ppages, b.label || 'Signed original', b.print || 'Print the original', 'person__cv');
    if (b.callout) return '<div class="callout">' + (b.title ? '<p class="callout__title">' + esc(b.title) + '</p>' : '') + rich(b.callout) + '</div>';
    return '';
  }
  function blockText(b) {
    var out = [];
    ['t', 'p', 'lead', 'note', 'cap', 'h3', 'callout'].forEach(function (k) { if (b[k]) out.push(String(b[k])); });
    if (b.ul) out.push(b.ul.join(' ')); if (b.ol) out.push(b.ol.join(' '));
    if (b.table) { if (b.table.head) out.push(b.table.head.join(' ')); b.table.rows.forEach(function (r) { out.push(r.join(' ')); }); }
    if (b.cards) b.cards.forEach(function (c) { out.push(c.t + ' ' + c.b); });
    if (b.org) { out.push(b.org.title); b.org.people.forEach(function (pp) { out.push(pp[0] + ' ' + pp[1]); }); }
    if (b.people) { out.push(b.people.title); b.people.list.forEach(function (x) { out.push(x.name + ' ' + x.roles.join(' ')); }); }
    return out.join(' ').replace(/\*\*/g, '');
  }

  /* ----- Search index: one entry per subsection (or per section when it has none) ----- */
  ALL_SECS.forEach(function (sec) {
    var data = MAN[sec.id];
    if (!data) { SEARCH_INDEX.push({ title: secLabel(sec) + '. ' + sec.title, text: sec.title, href: '#/s/' + sec.id, kind: isAppendix(sec) ? 'Appendix' : 'Section' }); return; }
    var cur = { title: secLabel(sec) + '. ' + sec.title, href: '#/s/' + sec.id, text: [] }, list = [cur];
    data.blocks.forEach(function (b) {
      if (b.h) { cur = { title: b.h + ' ' + b.t, href: '#/s/' + sec.id + '/' + b.h, text: [] }; list.push(cur); }
      else cur.text.push(blockText(b));
    });
    list.forEach(function (e) {
      if (e === list[0] && !e.text.length && list.length > 1) e.text = [sec.title];
      SEARCH_INDEX.push({ title: e.title, text: e.text.join(' '), href: e.href, kind: isAppendix(sec) ? 'Appendix' : 'Section ' + sec.num });
    });
  });
  SEARCH_INDEX.push({ title: 'Private data', text: 'Import the private data file: photos, ages, personal details, curriculum vitae. Stays on this device.', href: '#/private', kind: 'App' });

  /* ----- Views ----- */
  function lastRead() { var l = store.get('lastRead', null); return l && secById(l.id) ? l : null; }
  function secRow(sec) {
    var ready = !!MAN[sec.id];
    return '<a class="row toc-row' + (ready ? '' : ' is-soon') + '" href="#/s/' + sec.id + '"><span class="row__num">' + esc(sec.num) + '</span><span><h3>' + esc(sec.title) + '</h3>' +
      (ready ? (sec.subs && sec.subs.length ? '<p>' + sec.subs.length + ' parts</p>' : '') : '<p>Coming in a later update</p>') + '</span></a>';
  }

  TITLES.contents = 'Contents';
  VIEWS.contents = function () {
    return '<div class="wrap page"><header class="page__head"><h1>Contents</h1><p>' + esc(TOC.title) + ' · ' + esc(TOC.edition) + '</p></header>' +
      '<div class="toc">' + TOC.sections.map(secRow).join('') + '</div>' +
      '<h2>Appendices</h2><div class="toc">' + TOC.appendices.map(secRow).join('') + '</div></div>';
  };

  TITLES.appendices = 'Appendices';
  VIEWS.appendices = function () {
    return '<div class="wrap page"><p class="crumb"><a href="#/contents">Contents</a> / Appendices</p><header class="page__head"><h1>Appendices</h1><p>Section 14 of the manual.</p></header>' +
      '<div class="toc">' + TOC.appendices.map(secRow).join('') + '</div></div>';
  };

  VIEWS.s = function (id, sub) {
    var sec = secById(id);
    if (!sec) return missingView();
    TITLES.s = secLabel(sec) + ' · ' + sec.title;
    var data = MAN[id], idx = ALL_SECS.indexOf(sec), prev = ALL_SECS[idx - 1], next = ALL_SECS[idx + 1];
    var head = '<div class="wrap page reader"><p class="crumb"><a href="#/contents">Contents</a>' + (isAppendix(sec) ? ' / <a href="#/appendices">Appendices</a>' : '') + ' / ' + esc(secLabel(sec)) + '</p>' +
      '<header class="page__head"><p class="sec-kicker">' + esc(secLabel(sec)) + '</p><h1>' + esc(sec.title) + '</h1>' + (data && data.page ? '<p>Manual page ' + esc(data.page) + '</p>' : '') + '</header>';
    var pager = '<nav class="pager" aria-label="Sections">' +
      (prev ? '<a class="btn pager__prev" href="#/s/' + prev.id + '"><span class="muted">Previous</span><br>' + esc(secLabel(prev)) + '</a>' : '<span></span>') +
      (next ? '<a class="btn pager__next" href="#/s/' + next.id + '"><span class="muted">Next</span><br>' + esc(secLabel(next)) + '</a>' : '<span></span>') + '</nav>';
    if (!data) return head + '<div class="empty"><h2>Coming in a later update</h2><p>This part of the manual is still being added to the app. See What’s new for progress.</p></div>' + pager + '</div>';
    store.set('lastRead', { id: id, t: Date.now() });
    var subs = sec.subs && sec.subs.length ? sec.subs : data.blocks.filter(function (b) { return b.h; }).map(function (b) { return [b.h, b.t]; });
    var jump = subs.length ? '<details class="jump card"' + (sub || subs.length > 12 ? '' : ' open') + '><summary>In this ' + (isAppendix(sec) ? 'appendix' : 'section') + ' (' + subs.length + ')</summary><ol>' + subs.map(function (s) {
      return '<li><a href="#/s/' + id + '/' + esc(s[0]) + '"><span class="sec-h__num">' + esc(s[0]) + '</span> ' + esc(s[1]) + '</a></li>';
    }).join('') + '</ol></details>' : '';
    return head + jump + '<article class="prose reading">' + data.blocks.map(renderBlock).join('') + '</article>' + pager + '</div>';
  };
  AFTER.s = function (id, sub) {
    if (!sub) return;
    var el = document.getElementById(subSlug(sub));
    if (el) window.requestAnimationFrame(function () { window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - headerH() - 8); });
  };

  TITLES['private'] = 'Private data';
  VIEWS['private'] = function () {
    var c = privCounts(), packs = Object.keys(PRIV.packs).map(function (k) { return PRIV.packs[k]; });
    return '<div class="wrap page"><header class="page__head"><h1>Private data</h1><p>Photos and personal details of faculty and residents are not published with this app.</p></header>' +
      '<div class="callout"><p class="callout__title">How it works</p>The program shares a locked private data file (a <strong>.json</strong> file) with its members, and the passphrase separately. Type the passphrase, choose the file, and the app fills in the photographs and personal details. The unlocked details are kept only in this browser on this device. They are not uploaded anywhere and are not included in app backups.</div>' +
      '<div class="card pv-card"><p class="pv-sum">' + (c.packs ? '<strong>On this device:</strong> ' + c.packs + (c.packs === 1 ? ' file' : ' files') + ' · ' + c.images + (c.images === 1 ? ' photo' : ' photos') + (c.people ? ' · ' + c.people + (c.people === 1 ? ' person' : ' people') : '') : 'No private data on this device yet.') + '</p>' +
        '<label class="pv-pass" for="pv-pass"><span>Passphrase</span><input type="password" id="pv-pass" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="From the program, sent separately"></label>' +
        '<div class="pv-actions"><input type="file" id="pv-file" class="sr-only" accept=".json,application/json"><label class="btn btn--solid" for="pv-file">Choose file and unlock</label>' +
        (c.packs ? '<button type="button" class="btn" id="pv-clear">Remove all private data</button>' : '') + '</div>' +
        '<p class="backup__status" id="pv-status" role="status" aria-live="polite"></p></div>' +
      (packs.length ? '<h2>Imported files</h2>' + packs.map(function (p) {
        return '<div class="row pv-row"><span class="row__num">' + icon('lock', 'nav-ico') + '</span><span><h3>' + esc(p.title) + '</h3><p>' + (p.issued ? 'Issued ' + esc(fmtDate(p.issued)) + ' · ' : '') + Object.keys(p.images || {}).length + ' photos' + (Object.keys(p.people || {}).length ? ' · ' + Object.keys(p.people).length + ' people' : '') + '</p></span>' +
          '<button type="button" class="link-btn" data-pv-del="' + esc(p.pack) + '">Remove</button></div>';
      }).join('') : '') +
      '<h2>Please keep it private</h2><ul class="prose"><li>Do not post the file or the passphrase publicly or forward them outside the program. Never send the passphrase in the same message as the file.</li><li>Anyone who can open this app on your device can see the imported details. Remove them before lending or selling the device.</li><li>When the department sends an updated file, import it again; it replaces the older one.</li></ul></div>';
  };
  AFTER['private'] = function () {
    var fi = document.getElementById('pv-file'), cl = document.getElementById('pv-clear');
    if (fi) fi.addEventListener('change', function () { privImport(fi.files && fi.files[0]); fi.value = ''; });
    if (cl) cl.addEventListener('click', function () {
      if (!window.confirm('Remove all private photos and details from this device? You can import the file again later.')) return;
      privDel(null, function () { privLoad(function () { route({ keepScroll: true }); }); });
    });
    var dels = main.querySelectorAll('[data-pv-del]');
    for (var i = 0; i < dels.length; i++) dels[i].addEventListener('click', function () {
      var id = this.getAttribute('data-pv-del');
      if (!window.confirm('Remove this private data file from this device?')) return;
      privDel(id, function () { privLoad(function () { route({ keepScroll: true }); }); });
    });
  };

  VIEWS.home = function () {
    var lr = lastRead(), lrSec = lr && secById(lr.id), first = TOC.sections[0];
    var latest = CHANGELOG[0], ready = ALL_SECS.filter(function (s) { return !!MAN[s.id]; }).length;
    return '<section class="hero"><div class="wrap hero__inner">' +
        '<p class="sec-kicker">' + esc(window.HOSPITAL ? window.HOSPITAL.shortName : 'MMWGH') + ' · ' + esc(TOC.edition) + '</p>' +
        '<h1>Residency Manual</h1>' +
        '<p class="hero__lead">The official manual of the Psychiatry and Public Mental Health Residency Training Program of ' + esc(window.HOSPITAL ? window.HOSPITAL.name : 'MMWGH') + ', made for reading on your phone.</p>' +
        '<p><a class="btn btn--solid" href="' + (lrSec ? '#/s/' + lrSec.id : '#/s/' + first.id) + '">' + esc(lrSec ? 'Continue: ' + secLabel(lrSec) : 'Start reading') + '</a> <a class="btn" href="#/contents">Contents</a></p>' +
      '</div></section>' +
      '<div class="wrap home">' +
        '<h2 class="home__h">Sections</h2><div class="toc">' + TOC.sections.map(secRow).join('') + '<a class="row toc-row" href="#/appendices"><span class="row__num">14</span><span><h3>Appendices</h3><p>' + TOC.appendices.length + ' appendices</p></span></a></div>' +
        '<p class="muted home__progress">' + ready + ' of ' + ALL_SECS.length + ' parts added so far.</p>' +
        (privCounts().packs ? '' : '<a class="card news-strip" href="#/private">' + icon('lock', 'nav-ico') + '<strong>Private data</strong><span class="muted">Import the department’s file to see photos and personal details.</span></a>') +
        '<a class="card news-strip" href="#/whats-new"><span class="badge" data-badge="news" hidden></span><strong>' + esc(t('nav.whatsNew')) + '</strong>' +
          (latest ? '<span class="muted">' + esc(tf('home.latest', { title: latest.title, version: latest.version })) + '</span>' : '') + '</a>' +
      '</div>';
  };

  /* Load private data, then re-render the current screen so private photos appear. */
  privLoad(function () { if (privCounts().packs) route({ keepScroll: true }); });


  /* ===== Study-app features (flashcards, quiz, spaced repetition) are intentionally NOT included.
     Copy them from the Stahl / DSMVapp repos or /tmp/isaymotion-extract/js-patterns.md section 8 when needed. ===== */

  /* ===== Router ===== */
  function parts() {
    var h = location.hash.replace(/^#\/?/, '');
    return h.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
  }
  function titleFor(key) {
    if (has(TITLES, key)) return TITLES[key];
    if (has(SHELL_TITLES, key)) return t(SHELL_TITLES[key]);
    for (var i = 0; i < NAV.length; i++) if (NAV[i].href === '#/' + key) return navLabel(NAV[i]);
    return key;
  }
  function setView(key, html, title) {
    main.innerHTML = html;
    document.title = title ? title + ' — ' + APP_NAME : APP_NAME;
    buildNav();
    updateNavBadges();
  }
  function route(opts) {
    opts = opts || {};
    closeSuggest(); closeDrawer();
    var p = parts(), key = p.length ? p[0] : 'home', restoreY = null;
    if (!opts.keepScroll) {
      scrollMemo[scrollKey] = window.scrollY;                 // the page we are leaving
      scrollKey = location.hash || '#/';
      restoreY = fromHistory && scrollMemo.hasOwnProperty(scrollKey) ? scrollMemo[scrollKey] : null;
      fromHistory = false;
    }
    var html, title, args = p.slice(1);
    if (key !== 'missing' && Object.prototype.hasOwnProperty.call(VIEWS, key) && typeof VIEWS[key] === 'function') {
      html = VIEWS[key].apply(null, args); title = titleFor(key);
    } else {
      key = 'missing'; html = missingView(); title = t('notfound.title');
    }
    setView(key, html, title);
    if (AFTER[key]) AFTER[key].apply(null, args);
    if (opts.focus) main.focus({ preventScroll: true });
    if (opts.keepScroll) return;
    if (restoreY !== null) { window.requestAnimationFrame(function () { window.scrollTo(0, restoreY); }); return; }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', function () { syncHist(); route({ focus: true }); });
  main.addEventListener('change', function (e) {   // About > Settings
    var n = e.target && e.target.name, v = e.target && e.target.value;
    if (n === 'lang') { setLang(v); var again = main.querySelector('input[name="lang"]:checked'); if (again) again.focus(); }
    else if (n === 'theme') setTheme(v);
    else if (n === 'aboutTextSize') { store.set('textSize', v); applyTextSize(v); }
  });
  main.addEventListener('click', function (e) {
    var pf = e.target.closest ? e.target.closest('[data-print-form]') : null;
    if (pf) {
      var box = pf.closest('.formpages'), imgs = box.querySelectorAll('img');
      for (var k = 0; k < imgs.length; k++) imgs[k].loading = 'eager';
      // Mark the chain from <body> to the panel so print CSS can drop (display:none) everything else — no trailing blank pages.
      var path = []; for (var an = box.parentElement; an && an !== document.body; an = an.parentElement) { an.classList.add('print-path'); path.push(an); }
      box.classList.add('is-printing'); document.body.classList.add('printing-form');
      var done = function () { box.classList.remove('is-printing'); document.body.classList.remove('printing-form'); path.forEach(function (x) { x.classList.remove('print-path'); }); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      var wait = Array.prototype.map.call(imgs, function (im) { return im.complete ? Promise.resolve() : new Promise(function (r) { im.onload = im.onerror = r; }); });
      Promise.all(wait).then(function () { window.print(); setTimeout(done, 1500); });
      return;
    }
    var f = e.target.closest ? e.target.closest('.search-page .filter[data-kind]') : null;
    if (f) { searchKind = f.getAttribute('data-kind'); route({ keepScroll: true }); }
  });

  /* ===== Mobile tab bar: hides on scroll down, shows on scroll up ===== */
  (function initTabbar() {
    var lastY = window.scrollY, hold = 0, ticking = false;
    // Guard both: classList.add/remove rewrite the attribute even when nothing changes,
    // which would re-fire the MutationObserver below forever.
    function show() { if (document.body.classList.contains('tabbar-hidden')) document.body.classList.remove('tabbar-hidden'); }
    function hide() { if (!document.body.classList.contains('tabbar-hidden')) document.body.classList.add('tabbar-hidden'); }
    function update() {
      ticking = false;
      var y = window.scrollY, dy = y - lastY, max = document.documentElement.scrollHeight - window.innerHeight;
      var a = document.activeElement;
      var typing = !!(a && a.matches && a.matches('input, textarea, select'));
      if (Date.now() < hold || document.body.classList.contains('drawer-open') || typing || y < 80 || y > max - 80) { show(); lastY = y; }
      else if (dy > 10) { hide(); lastY = y; }
      else if (dy < -6) { show(); lastY = y; }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('hashchange', function () { hold = Date.now() + 700; show(); });
    document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('input, textarea, select')) show(); });
    new MutationObserver(function () { if (document.body.classList.contains('drawer-open')) show(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  })();

  /* ===== Backup: export / import / undo (everything stored under PREFIX) ===== */
  var BK_APP = 'mmwghmanual', BK_UNDO = BK_APP + ':undo-import';
  function bkCollect() {
    var data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) data[k.slice(PREFIX.length)] = localStorage.getItem(k);
      }
    } catch (e) {}
    return data;
  }
  function bkReplace(data) {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) keys.push(k); }
    keys.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(data).forEach(function (k) { localStorage.setItem(PREFIX + k, data[k]); });
  }
  function bkSummary(data) {
    var n = Object.keys(data || {}).filter(function (k) { return k !== 'lastBackup'; }).length;
    return n ? tf(n === 1 ? 'backup.item1' : 'backup.itemN', { n: n }) : t('backup.nothing');
  }
  function bkDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(locale(), { year: 'numeric', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
  }
  function bkStatus(msg, isErr) {
    var el = document.getElementById('bk-status');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('is-error', !!isErr);
  }
  function bkPaint() {
    var meta = document.getElementById('bk-meta'), un = document.getElementById('bk-undo');
    var last = store.get('lastBackup', null);
    if (meta) meta.textContent = tf('backup.onDevice', { summary: bkSummary(bkCollect()) }) + ' ' + (last && bkDate(last) ? tf('backup.lastExported', { date: bkDate(last) }) : t('backup.notExported'));
    var has = false;
    try { has = !!localStorage.getItem(BK_UNDO); } catch (e) {}
    if (un) un.hidden = !has;
  }
  function bkExport() {
    var now = new Date();
    store.set('lastBackup', now.toISOString());
    var data = bkCollect();
    var payload = { app: BK_APP, format: 1, exported: now.toISOString(), attribution: ATTRIBUTION, summary: bkSummary(data), data: data };
    var name = BK_APP + '-backup-' + now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) + '.json';
    var json = JSON.stringify(payload, null, 1);
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    var file = null;
    try { file = new File([json], name, { type: 'application/json' }); } catch (e) {}
    if (standalone && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      // Installed apps on phones cannot always download files; the share sheet can save to Files or send it on.
      navigator.share({ files: [file], title: tf('backup.shareTitle', { app: APP_NAME }) }).then(function () {
        bkStatus(t('backup.shared')); bkPaint();
      }).catch(function () { bkStatus(t('backup.exportCancelled')); });
      return;
    }
    var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    bkStatus(tf('backup.saved', { name: name }));
    bkPaint();
  }
  function bkImport(file) {
    if (!file) return;
    var reader = new FileReader();
    var bad = tf('backup.notBackup', { app: APP_NAME });
    reader.onerror = function () { bkStatus(t('backup.unreadable'), true); };
    reader.onload = function () {
      var p;
      try { p = JSON.parse(reader.result); } catch (e) { bkStatus(bad, true); return; }
      var ok = p && p.app === BK_APP && p.data && typeof p.data === 'object' &&
        Object.keys(p.data).every(function (k) { return typeof p.data[k] === 'string' && k.length < 80; });
      if (ok) Object.keys(p.data).forEach(function (k) { try { JSON.parse(p.data[k]); } catch (e) { ok = false; } });
      if (!ok) { bkStatus(bad, true); return; }
      var msg = tf('backup.confirmImport', { date: bkDate(p.exported) || t('backup.unknownDate'), backup: bkSummary(p.data), device: bkSummary(bkCollect()) });
      if (!window.confirm(msg)) { bkStatus(t('backup.importCancelled')); return; }
      try {
        localStorage.setItem(BK_UNDO, JSON.stringify({ saved: new Date().toISOString(), data: bkCollect() }));
        bkReplace(p.data);
      } catch (e) { bkStatus(t('backup.importFailed'), true); return; }
      bkStatus(t('backup.imported'));
      setTimeout(function () { location.reload(); }, 700);
    };
    reader.readAsText(file);
  }
  function bkUndo() {
    var snap; try { snap = JSON.parse(localStorage.getItem(BK_UNDO)); } catch (e) {}
    if (!snap || !snap.data) { bkPaint(); return; }
    if (!window.confirm(tf('backup.confirmUndo', { summary: bkSummary(snap.data) }))) return;
    try { bkReplace(snap.data); localStorage.removeItem(BK_UNDO); } catch (e) { bkStatus(t('backup.undoFailed'), true); return; }
    bkStatus(t('backup.restored'));
    setTimeout(function () { location.reload(); }, 700);
  }
  (function initBackup() {
    var ex = document.getElementById('bk-export'), fi = document.getElementById('bk-file'), un = document.getElementById('bk-undo');
    if (!ex || !fi) return;
    ex.addEventListener('click', bkExport);
    fi.addEventListener('change', function () { bkImport(fi.files && fi.files[0]); fi.value = ''; });
    if (un) un.addEventListener('click', bkUndo);
    bkPaint();
  })();

  /* ===== Language switching: static markup (data-i18n / data-i18n-attr in index.html), then re-render ===== */
  function applyStatic() {
    document.documentElement.setAttribute('lang', lang);
    var els = document.querySelectorAll('[data-i18n]'), i, v;
    for (i = 0; i < els.length; i++) { v = t(els[i].getAttribute('data-i18n')); if (v !== els[i].getAttribute('data-i18n')) els[i].textContent = v; }
    els = document.querySelectorAll('[data-i18n-attr]');
    for (i = 0; i < els.length; i++) {
      var pairs = els[i].getAttribute('data-i18n-attr').split(';');
      for (var j = 0; j < pairs.length; j++) {
        var at = pairs[j].indexOf(':'), key = pairs[j].slice(at + 1);
        if (at > 0 && t(key) !== key) els[i].setAttribute(pairs[j].slice(0, at), t(key));
      }
    }
    var brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', tf('brand.home', { name: APP_NAME }));
    var panel = document.getElementById('textSizePanel');
    if (panel) panel.setAttribute('aria-label', t('textsize.title'));
    labelCollapse();
    applyTheme(getTheme());
  }
  function setLang(l) {
    lang = l === 'tl' ? 'tl' : 'en';
    store.set('lang', lang);
    applyStatic();
    bkPaint();
    var panel = document.getElementById('textSizePanel');
    if (panel && !panel.hidden) { panel.hidden = true; var tb = document.getElementById('textSizeBtn'); if (tb) tb.setAttribute('aria-expanded', 'false'); }
    route({ keepScroll: true });   // re-render the current view and the menu in the new language
  }

  /* ===== Start ===== */
  applyStatic();
  route();

  /* ===== Service worker (https or localhost only) ===== */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
