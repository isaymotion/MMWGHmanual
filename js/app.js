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
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.8v.2"/>',
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    news: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h6M9 16h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4M12 13v4M10 15h4"/>',
    doc: '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>',
    clip: '<path d="M8 4h8v3H8zM6 5.5H5a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1h-1M8 12h8M8 16h5"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    ask: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9.6 9.6a2.4 2.4 0 1 1 3.3 2.2c-.6.3-.9.8-.9 1.4M12 16.2v.3"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/>',
    mark: '<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>',
    note: '<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 13h4"/>'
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
    { label: 'Quick answers', tkey: 'nav.answers', href: '#/answers', icon: 'ask', group: 'Start', tile: false },
    { label: 'Quiz', tkey: 'nav.quiz', href: '#/quiz', icon: 'check', group: 'Start', tile: false },
    { label: 'Saved', tkey: 'nav.saved', href: '#/saved', icon: 'mark', group: 'Start', tile: false },
    /* one entry per manual section and the appendices are added by manualNav() below */
    { label: 'Members’ pages', href: '#/private', icon: 'lock', group: 'App', tile: false },
    { label: 'What changed', href: '#/changes', icon: 'info', group: 'App', tile: false },
    { label: 'How to Use', href: '#/how-to-use', icon: 'help', group: 'App', tile: false },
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
    var radios = document.querySelectorAll('input[name="theme"], input[name="panelTheme"]');   // the Theme segment on the About page and in the Display sheet
    for (var j = 0; j < radios.length; j++) radios[j].checked = radios[j].value === mode;
  }
  function setTheme(mode) {
    if (mode !== 'light' && mode !== 'dark') mode = 'auto';
    if (mode === 'auto') store.del('theme'); else store.set('theme', mode);
    applyTheme(mode);
  }
  applyTheme(getTheme());
  /* ===== Colour themes (js/skins.js, shared across the isaymotion apps) ===== */
  if (window.Skins) Skins.init({ get: function () { return store.get('skin', 'app'); }, set: function (v) { if (v === 'app') store.del('skin'); else store.set('skin', v); } });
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
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', t('display.title'));
    document.body.appendChild(panel);
    function build() {
      var cur = String(store.get('textSize', '100'));
      panel.setAttribute('aria-label', t('display.title'));
      var th = document.documentElement.getAttribute('data-theme') || 'auto';
      panel.innerHTML = '<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head"><h2 class="sheet__title">' + esc(t('display.title')) + '</h2><button type="button" class="btn sheet__done" data-close-panel>' + esc(t('display.done')) + '</button></div>' +
        '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {
        return '<label><input type="radio" name="textSize" value="' + z[0] + '"' + (cur === z[0] ? ' checked' : '') + '><span style="font-size:' + (0.82 + i * 0.1).toFixed(2) + 'rem">' + esc(t(z[1])) + '</span></label>';
      }).join('') + '</div>' +
        '<p class="text-size-panel__title">' + esc(t('theme.title')) + '</p><div class="seg">' + ['auto', 'light', 'dark'].map(function (m) {
          return '<label><input type="radio" name="panelTheme" value="' + m + '"' + (th === m ? ' checked' : '') + '><span>' + esc(t('theme.' + m)) + '</span></label>';
        }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');
    }
    function open() { build(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = panel.querySelector('input:checked'); if (f) f.focus(); }
    function close() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('[data-close-panel]')) { close(); btn.focus(); } });
    panel.addEventListener('change', function (e) { if (e.target.name === 'panelTheme') setTheme(e.target.value); });
    window.openDisplayPanel = function () { setTimeout(open, 0); };
    panel.addEventListener('change', function (e) {
      if (e.target.name === 'skin') Skins.set(e.target.value);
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
  sidenav.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (!m) return;
    closeDrawer();
    if (m.getAttribute('data-more') === 'display' && window.openDisplayPanel) window.openDisplayPanel();
    if (m.getAttribute('data-more') === 'backup') { var bk = document.getElementById('backup'); if (bk) bk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) closeDrawer(); });
  /* ---------- Sidebar button: three views on iPad and desktop ----------
     Wide screens (sidebar docked, 1100px and up): sidebar shown -> sidebar hidden -> full screen -> shown.
     Tablets (721-1099px, where the sidebar is a drawer): normal -> full screen -> normal.
     Full screen hides the top bar, sidebar, bottom tabs and chapter contents rail so only the page shows.
     A small floating button in the top-right corner (or Esc) brings everything back, out of the way of
     the page's own buttons. Full screen is never remembered across reloads: the app
     always opens with its navigation in place. */
  var viewRoot = document.documentElement;
  var collapseBtn = document.getElementById('collapse-btn');
  var wideNav = window.matchMedia('(min-width: 1100px)');
  var ICON_PANEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 5v14" stroke="currentColor" stroke-width="2"/></svg>';
  var ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SHRINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var focusExit = document.createElement('button');
  focusExit.type = 'button'; focusExit.className = 'focus-exit'; focusExit.id = 'focus-exit'; focusExit.hidden = true;
  focusExit.innerHTML = ICON_SHRINK;
  document.body.appendChild(focusExit);
  var collapsedBeforeFocus = false, focusIdle = null;
  function inFocus() { return viewRoot.classList.contains('focus-mode'); }
  function nextView() {
    if (inFocus()) return 'show';
    if (wideNav.matches && !viewRoot.classList.contains('nav-collapsed')) return 'hide';
    return 'focus';
  }
  function labelCollapse() {
    var n = nextView(), key = n === 'hide' ? 'sidebar.hide' : n === 'focus' ? 'sidebar.focus' : 'sidebar.show';
    collapseBtn.setAttribute('aria-label', t(key));
    collapseBtn.setAttribute('title', t(key));
    collapseBtn.setAttribute('aria-expanded', String(!viewRoot.classList.contains('nav-collapsed') && !inFocus()));
    collapseBtn.innerHTML = n === 'hide' ? ICON_PANEL : ICON_EXPAND;
    focusExit.setAttribute('aria-label', t('focus.exit'));
    focusExit.setAttribute('title', t('focus.exit') + ' (Esc)');
  }
  function topPx() { return parseFloat(viewRoot.style.getPropertyValue('--top')) || 0; }
  /* Keep the line you were reading in the same place while the bars come and go. */
  function keepPlace(change) {
    var main = document.getElementById('main') || document.body, el = null, before = 0, gap = 0;
    if (window.scrollY > 0) {
      var r = main.getBoundingClientRect(), y0 = topPx();
      el = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1), y0 + 12);
      if (el && el.closest('.topbar, .sidenav, .focus-exit, .tabbar')) el = null;
      if (el) { before = el.getBoundingClientRect().top; gap = before - y0; }
    }
    change();
    if (el && el.isConnected) {
      var diff = el.getBoundingClientRect().top - (topPx() + gap);
      if (Math.abs(diff) > 1) window.scrollTo({ top: window.scrollY + diff, behavior: 'instant' });
    }
  }
  var standaloneApp = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function enterBrowserFullscreen() {   // also hides the browser's own bars where the browser allows it
    if (standaloneApp || fsElement()) return;
    var go = viewRoot.requestFullscreen || viewRoot.webkitRequestFullscreen;
    if (!go) return;
    try { var p = go.call(viewRoot); if (p && p.catch) p.catch(function () {}); } catch (e) { /* not allowed here: in-app full screen still works */ }
  }
  function leaveBrowserFullscreen() {
    if (!fsElement()) return;
    var stop = document.exitFullscreen || document.webkitExitFullscreen;
    try { var p = stop.call(document); if (p && p.catch) p.catch(function () {}); } catch (e) { /* already left */ }
  }
  function wakeExit() {
    if (!inFocus()) return;
    focusExit.classList.remove('is-idle');
    clearTimeout(focusIdle);
    focusIdle = setTimeout(function () { focusExit.classList.add('is-idle'); }, 2500);
  }
  function setNavView(v) {
    keepPlace(function () {
      if (v === 'focus') {
        if (document.body.classList.contains('drawer-open') && typeof closeDrawer === 'function') closeDrawer();
        collapsedBeforeFocus = viewRoot.classList.contains('nav-collapsed');
        viewRoot.classList.add('focus-mode', 'nav-collapsed');
        focusExit.hidden = false;
      } else {
        var collapsed = v === 'hidden' || (v === 'restore' && collapsedBeforeFocus);
        viewRoot.classList.remove('focus-mode');
        viewRoot.classList.toggle('nav-collapsed', collapsed);
        store.set('navCollapsed', collapsed);
        focusExit.hidden = true;
        focusExit.classList.remove('is-idle');
      }
      setTopVar();
    });
    if (v === 'focus') { enterBrowserFullscreen(); wakeExit(); } else leaveBrowserFullscreen();
    labelCollapse();
  }
  /* Leaving full screen: back to "sidebar shown" on wide screens (end of the cycle); elsewhere, as it was. */
  function exitFocus() { setNavView(wideNav.matches ? 'shown' : 'restore'); }
  collapseBtn.addEventListener('click', function () {
    var n = nextView();
    setNavView(n === 'hide' ? 'hidden' : n === 'focus' ? 'focus' : 'shown');
  });
  focusExit.addEventListener('click', function () { exitFocus(); collapseBtn.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !inFocus() || document.body.matches('.drawer-open, .presenting, .is-teaching') || document.querySelector('dialog[open]')) return;
    exitFocus(); collapseBtn.focus();
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (!fsElement() && inFocus()) exitFocus(); });   // browser's own Esc / X
  });
  ['mousemove', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wakeExit, { passive: true }); });
  if (wideNav.addEventListener) wideNav.addEventListener('change', labelCollapse); else if (wideNav.addListener) wideNav.addListener(labelCollapse);
  labelCollapse();
  /* Keyboard: Ctrl/Cmd+\ presses the sidebar button (shown -> hidden -> full screen -> shown). */
  document.addEventListener('keydown', function (e) {
    if (e.key !== '\\' || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (inFocus()) { e.preventDefault(); exitFocus(); }
    else if (collapseBtn.offsetParent !== null) { e.preventDefault(); collapseBtn.click(); }
  });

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
    html += '<div class="nav-group nav-group--more"><ul>' +
      '<li><button type="button" class="nav-item" data-more="display"><span class="nav-item__aa" aria-hidden="true">A<small>A</small></span><span>' + esc(t('more.display')) + '</span></button></li>' +
      '<li><button type="button" class="nav-item" data-more="backup"><svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('more.backup')) + '</span></button></li>' +
      '</ul></div>';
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
    shellIndex().concat(window.HowTo ? HowTo.searchEntries().map(function (e) { e.kind = 'Guide'; return e; }) : [], SEARCH_INDEX).forEach(function (e) {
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
  /* Phones: the search field lives behind the top bar's search icon and opens full screen */
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }
  function openSearch() { document.body.classList.add('search-open'); qInput.focus(); if (qInput.value.trim()) openSuggest(qInput.value); }
  function closeSearch() { document.body.classList.remove('search-open'); closeSuggest(); }
  window.openSearch = function () { if (inFocus()) exitFocus(); if (isPhone()) openSearch(); else { qInput.focus(); qInput.select(); } };
  var searchBtn = document.getElementById('search-btn'), searchCancel = document.getElementById('search-cancel');
  if (searchBtn) searchBtn.addEventListener('click', function () { openSearch(); });
  if (searchCancel) searchCancel.addEventListener('click', function () { qInput.value = ''; closeSearch(); if (searchBtn) searchBtn.focus(); });
  qInput.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('search-open')) closeSearch(); });
  window.addEventListener('hashchange', function () { if (document.body.classList.contains('search-open')) closeSearch(); });
  qInput.addEventListener('blur', function () { setTimeout(closeSuggest, 120); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.matches && e.target.matches('input, textarea, select'))) { e.preventDefault(); window.openSearch(); qInput.select(); }
  });

  /* ===== Hub home pieces (Dec 2026): eyebrow + headline + search field, one main card, tiles, one What's-new line ===== */
  function homeTop(eyebrow, headline) {
    return '<div class="home2__head"><p class="home2__eyebrow">' + esc(eyebrow) + '</p><h1 class="home2__h">' + esc(headline) + '</h1></div>' +
      '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>' + esc(t('search.placeholder')) + '</span></button>';
  }
  function homeCard(href, kicker, title, meta) {
    return '<a class="resume" href="' + esc(href) + '"><span class="resume__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="resume__body"><span class="resume__k">' + esc(kicker) + '</span><span class="resume__t">' + esc(title) + '</span>' + (meta ? '<span class="resume__m">' + esc(meta) + '</span>' : '') + '</span><svg class="resume__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>';
  }
  function hubTile(href, ico, title, meta) { return '<a class="hub" href="' + esc(href) + '">' + icon(ico, 'hub__ico') + '<span class="hub__t">' + esc(title) + '</span>' + (meta ? '<span class="hub__m">' + esc(meta) + '</span>' : '') + '</a>'; }
  function homeNews() {
    var e = CHANGELOG[0]; if (!e) return '';
    return '<a class="home2__news" href="#/whats-new">' + (unseenNews().length ? '<span class="home2__dot" aria-hidden="true"></span>' : '') + '<span>' + esc(tf('home.newIn', { version: e.version, title: e.title })) + '</span><span class="home2__see">' + esc(t('home.see')) + '</span></a>';
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-open-search]') && window.openSearch) window.openSearch(); });

  /* ===== Views ===== */
  var VIEWS = {};
  VIEWS['how-to-use'] = function (id) { return HowTo.page(id); };   // js/tour.js + data/howto.js
  var AFTER = {};      // optional: AFTER.myScreen = function (arg) { ...wire events after render... }
  var TITLES = { home: '' };   // key -> page title (the shell's own titles come from SHELL_TITLES)
  var SHELL_TITLES = { 'whats-new': 'nav.whatsNew', about: 'nav.about', search: 'search.title' };

  VIEWS['whats-new'] = function () {
    var unseen = {};
    unseenNews().forEach(function (e) { unseen[String(e.version)] = true; });
    var html = '<div class="wrap page news"><header class="page__head"><h1>' + esc(t('nav.whatsNew')) + '</h1><p>' + esc(t('news.intro1')) + '<span class="news__new">' + esc(t('news.new')) + '</span>' + esc(t('news.intro2')) + '</p></header>' +
      '<a class="card news-strip" href="#/changes"><strong>What changed from the printed manual</strong><span class="muted">Roster update, spelling fixes, and items kept as printed.</span></a>' +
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
      '<div class="prose"><p><strong>' + esc(APP_NAME) + '</strong> · ' + esc(t('about.version')) + ' ' + esc(META.version || '') + '</p><p>' + esc(ATTRIBUTION) + '</p><p>Content: MMWGH PPMH-RTP Manual 2026 (Version 4), with a few updates and corrections. <a href="#/changes">See what changed from the printed manual</a>.</p></div>' +
      '<h2>' + esc(t('about.settings')) + '</h2><div class="card">' +
        segGroup('lang', t('about.language'), [['en', t('about.langEn')], ['tl', t('about.langTl')]], lang) +
        segGroup('theme', t('theme.title'), [['auto', t('theme.auto')], ['light', t('theme.light')], ['dark', t('theme.dark')]], getTheme()) +
        segGroup('aboutTextSize', t('textsize.title'), sizes, String(store.get('textSize', '100'))) +
        (window.Skins ? Skins.pickerHTML(t('skin.title')) : '') +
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

  /* ----- Private packs (kept in this browser's IndexedDB, never in the repo, never in backups). They come from Firebase, see MEMBERS' PAGES; an admin can also add a locked file: -----
     File format: { "kind": "mmwgh-manual-private", "format": 1, "pack": "<id>", "title": "...", "issued": "YYYY-MM-DD",
                    "images": { "<key>": "data:image/jpeg;base64,..." }, "people": { "<id>": { ...fields } } }
     Several files can be imported; each replaces any earlier file with the same "pack" id. */
  var PRIV = { packs: {}, images: {}, people: {}, calendar: [], assign: null, text: {}, ready: false };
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
    PRIV.images = {}; PRIV.people = {}; PRIV.calendar = []; PRIV.assign = null; PRIV.text = {}; var qa = [], qz = [];
    Object.keys(PRIV.packs).sort().forEach(function (k) {
      var p = PRIV.packs[k];
      if (p.calendar && Array.isArray(p.calendar.events)) PRIV.calendar = PRIV.calendar.concat(p.calendar.events.filter(function (e) { return e && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.title; }));
      if (p.assign && Array.isArray(p.assign.rows)) PRIV.assign = p.assign;
      Object.keys(p.images || {}).forEach(function (i) { PRIV.images[i] = p.images[i]; });
      Object.keys(p.people || {}).forEach(function (i) { PRIV.people[i] = p.people[i]; });
      if (p.text) { Object.keys(p.text.blocks || {}).forEach(function (i) { PRIV.text[i] = p.text.blocks[i]; }); qa = qa.concat(p.text.qa || []); qz = qz.concat(p.text.quiz || []); }
    });
    manualRefresh(qa, qz);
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
  /* The passages that name people: { kind: 'mmwgh-manual-named', text: { blocks, qa, quiz } }. The admin keeps this file; never put it in the repository. */
  function validNamed(p) { return !!(p && p.kind === 'mmwgh-manual-named' && p.text && p.text.blocks && typeof p.text.blocks === 'object' && Array.isArray(p.text.qa) && Array.isArray(p.text.quiz)); }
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
    function say(m, err) { pvFileSay(m, err); }
    picking = false; if (!file) return;
    say('Reading “' + file.name + '”…');
    var passEl = document.getElementById('pv-pass'), pass = passEl ? passEl.value : '';
    var r = new FileReader();
    r.onerror = function () { say('That file could not be read.', true); };
    r.onload = function () {
      var p; try { p = JSON.parse(r.result); } catch (e) { say('That is not an MMWGH Manual private data file. Choose the file whose name ends in .json.', true); return; }
      if (validNamed(p)) {   // the named pages file is not locked, so it needs no passphrase
        privPut({ pack: 'named-pages', title: 'Named pages', issued: String(p.issued || ''), imported: new Date().toISOString(), images: {}, people: {}, text: p.text }, function (ok) {
          if (!ok) { say('This browser would not save the file (private browsing or storage full?).', true); return; }
          privLoad(function () { cloudNote = ''; route({ keepScroll: true }); pvFileSay('Added the named pages. One step left: tap Send to the cloud.', false, true); });
        });
        return;
      }
      if (!pass) { say('Type the passphrase first, then choose the file.', true); if (passEl) passEl.focus(); return; }
      if (!validEnvelope(p)) { say('That is not an MMWGH Manual private data file (or it is an old, unlocked version).', true); return; }
      say('Unlocking…');
      privDecrypt(p, pass).then(function (c) {
        if (!validContent(c)) { say('The file opened but its contents look damaged. Ask for a fresh copy.', true); return; }
        var pack = { pack: p.pack, title: String(p.title || p.pack), issued: String(p.issued || ''), imported: new Date().toISOString(), images: c.images || {}, people: c.people || {}, calendar: c.calendar || null, assign: c.assign || null };
        privPut(pack, function (ok) {
          if (!ok) { say('This browser would not save the file (private browsing or storage full?).', true); return; }
          privLoad(function () { cloudNote = ''; route({ keepScroll: true }); pvFileSay('Unlocked “' + pack.title + '”. One step left: tap Send to the cloud.', false, true); });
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
      '<span><strong>' + esc(kind || 'Photo') + ' kept private</strong><br>Sign in under Members’ pages to see it.</span></a>' +
      (cap ? '<figcaption>' + rich(cap) + '</figcaption>' : '') + '</figure>';
  }
  /* Appendix I: a faculty member's CV pages (private images listed in PRIV.people[id].cv). */
  function cvPanel(keys) { return privPages(keys, 'Curriculum vitae', 'Print this CV', 'person__cv'); }
  /* Scanned pages kept in the private data file (CVs, signed agreements): a printable panel, or a lock line if not imported. */
  function privPages(keys, label, printLabel, cls) {
    var srcs = (keys || []).map(function (k) { return PRIV.images[k]; }).filter(Boolean);
    if (!srcs.length) return '<a class="person__cvlock" href="#/private">' + icon('lock', 'fig__lock') + esc(label) + ' · for members, sign in to see it</a>';
    return '<details class="formpages ' + cls + '"><summary>' + esc(label) + ' · ' + srcs.length + (srcs.length === 1 ? ' page ' : ' pages ') + icon('lock', 'fig__lock') + '</summary>' +
      '<p class="formpages__bar"><button type="button" class="btn btn--solid" data-print-form>' + esc(printLabel) + '</button></p>' +
      srcs.map(function (s, i) { return '<img src="' + esc(s) + '" alt="' + esc(label) + ' page ' + (i + 1) + '" decoding="async">'; }).join('') + '</details>';
  }
  function pub(b) { return b.priv && PRIV.text[b.priv] ? PRIV.text[b.priv] : b; }   // a block that names people: the members' version once it is here
  function renderBlock(b) {
    b = pub(b);
    if (b.guest && Object.keys(PRIV.text).length) return '';   // a "sign in" note, not needed any more
    if (b.priv && b.lock) return '<a class="person__cvlock" href="#/private">' + icon('lock', 'fig__lock') + esc(b.lock) + ': for members, sign in to see it</a>';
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
      return '<figure class="fig"><img src="' + esc(src) + '" alt="' + esc((b.cap || '').split('.')[0]) + '" decoding="async"><span class="fig__private">' + icon('lock', 'fig__lock') + 'Private · members only</span>' + (b.cap ? '<figcaption>' + rich(b.cap) + '</figcaption>' : '') + '</figure>';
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
    b = pub(b);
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
  function indexSections() { ALL_SECS.forEach(function (sec) {
    var data = MAN[sec.id];
    if (!data) { SEARCH_INDEX.push({ title: secLabel(sec) + '. ' + sec.title, text: sec.title, href: '#/s/' + sec.id, kind: isAppendix(sec) ? 'Appendix' : 'Section' }); return; }
    var cur = { title: secLabel(sec) + '. ' + sec.title, href: '#/s/' + sec.id, text: [] }, list = [cur];
    data.blocks.forEach(function (b) {
      if (b.h) { cur = { title: b.h + ' ' + b.t, href: '#/s/' + sec.id + '/' + b.h, text: [] }; list.push(cur); }
      else cur.text.push(blockText(b));
    });
    list.forEach(function (e) {
      if (e === list[0] && !e.text.length && list.length > 1) e.text = [sec.title];
      SEARCH_INDEX.push({ title: e.title, text: e.text.join(' '), href: e.href, kind: isAppendix(sec) ? 'Appendix' : 'Section ' + sec.num, man: true });
    });
  }); }
  indexSections();
  /* Members' text arrived or left: put the named answers and questions in their places, and rebuild the search entries. */
  var QA0 = (window.MANUAL_QA || []).slice(), QZ0 = (window.MANUAL_QUIZ || []).slice();
  function manualRefresh(qa, qz) {
    function fill(dst, base, extra, ok) {
      var all = base.concat(extra).filter(ok), ord = {}; ALL_SECS.forEach(function (x, i) { ord[x.id] = i; });
      if (extra.length) all.sort(function (a, b) { return (ord[a.sec] - ord[b.sec]) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
      dst.length = 0; Array.prototype.push.apply(dst, all);
    }
    function okA(x) { return x && x.id && secById(x.sec); }
    function okQ(x) { return okA(x) && x.options && x.options.length > 1; }
    fill(QA, QA0, qa, okA); fill(QUIZ, QZ0, qz, okQ); window.MANUAL_QA = QA; window.MANUAL_QUIZ = QUIZ;
    Object.keys(QA_BY_ID).forEach(function (k) { delete QA_BY_ID[k]; }); QA.forEach(function (x) { QA_BY_ID[x.id] = x; });
    for (var i = SEARCH_INDEX.length - 1; i >= 0; i--) if (SEARCH_INDEX[i].man) SEARCH_INDEX.splice(i, 1);
    indexSections(); indexAnswers();
  }
  SEARCH_INDEX.push({ title: 'Members’ pages', text: 'Sign in with Google: private data, names, photos, ages, personal details, curriculum vitae, signed agreements, calendar, mentors.', href: '#/private', kind: 'App' });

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
      '<header class="page__head sec-head"><p class="sec-kicker">' + esc(secLabel(sec)) + '</p><h1>' + esc(sec.title) + '</h1>' + (data && data.page ? '<p>Manual page ' + esc(data.page) + '</p>' : '') +
      (data ? markBtn('#/s/' + id, secLabel(sec) + '. ' + sec.title, isAppendix(sec) ? 'Appendix' : 'Section', 'sec-head__mark') : '') + '</header>';
    var pager = '<nav class="pager" aria-label="Sections">' +
      (prev ? '<a class="btn pager__prev" href="#/s/' + prev.id + '"><span class="muted">Previous</span><br>' + esc(secLabel(prev)) + '</a>' : '<span></span>') +
      (next ? '<a class="btn pager__next" href="#/s/' + next.id + '"><span class="muted">Next</span><br>' + esc(secLabel(next)) + '</a>' : '<span></span>') + '</nav>';
    if (!data) return head + '<div class="empty"><h2>Coming in a later update</h2><p>This part of the manual is still being added to the app. See What’s new for progress.</p></div>' + pager + '</div>';
    store.set('lastRead', { id: id, t: Date.now() });
    var subs = sec.subs && sec.subs.length ? sec.subs : data.blocks.filter(function (b) { return b.h; }).map(function (b) { return [b.h, b.t]; });
    var jump = subs.length ? '<details class="jump card"' + (sub || subs.length > 12 ? '' : ' open') + '><summary>In this ' + (isAppendix(sec) ? 'appendix' : 'section') + ' (' + subs.length + ')</summary><ol>' + subs.map(function (s) {
      return '<li><a href="#/s/' + id + '/' + esc(s[0]) + '"><span class="sec-h__num">' + esc(s[0]) + '</span> ' + esc(s[1]) + '</a></li>';
    }).join('') + '</ol></details>' : '';
    var qaN = (window.MANUAL_QA || []).filter(function (x) { return x.sec === id; }).length, qzN = (window.MANUAL_QUIZ || []).filter(function (x) { return x.sec === id; }).length;
    var tools = qaN || qzN ? '<div class="sec-tools">' + (qaN ? '<a class="btn" href="#/answers/' + id + '">' + icon('ask', 'btn__ico') + qaN + ' quick answers</a>' : '') + (qzN ? '<a class="btn" href="#/quiz/' + id + '">' + icon('check', 'btn__ico') + 'Quiz this ' + (isAppendix(sec) ? 'appendix' : 'section') + '</a>' : '') + '</div>' : '';
    return head + jump + '<article class="prose reading">' + data.blocks.map(renderBlock).join('') + '</article>' + tools + noteCard(id) + pager + '</div>';
  };
  AFTER.s = function (id, sub) {
    var sec = secById(id);
    if (sec && MAN[id]) {
      Array.prototype.forEach.call(main.querySelectorAll('.reading h2.sec-h'), function (h) {
        var num = (h.querySelector('.sec-h__num') || {}).textContent || '', title = h.textContent.replace(num, '').trim();
        h.insertAdjacentHTML('beforeend', markBtn('#/s/' + id + '/' + num, (isAppendix(sec) ? secLabel(sec) + ' · ' : '') + num + ' ' + title, isAppendix(sec) ? 'Appendix' : 'Section ' + sec.num, 'mark-btn--sm sec-h__mark'));
      });
      if (FORM_SECS.indexOf(id) >= 0) Array.prototype.forEach.call(main.querySelectorAll('.reading h2.sec-h'), function (h) {
        var num = ((h.querySelector('.sec-h__num') || {}).textContent || '').trim();
        if (num) h.insertAdjacentHTML('afterend', '<p class="fill-link-p no-print"><a class="btn fill-link" href="#/forms/' + id + '-' + esc(num) + '">' + icon('pen', 'btn__ico') + 'Fill in this form</a></p>');
      });
      wireNote();
    }
    if (sub === 'note') { var ta = document.getElementById('sec-note'); if (ta) window.requestAnimationFrame(function () { window.scrollTo(0, ta.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3); ta.focus({ preventScroll: true }); }); return; }
    if (!sub) return;
    var el = partEl(sub);
    if (el) window.requestAnimationFrame(function () { window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - headerH() - 8); });
  };
  /* The part a link points to. Deeper numbers (7.7.3) are plain headings without an id, so look for the heading or
     lead-in that starts with that number, then fall back to the parent part (7.7). */
  function partEl(sub) {
    sub = String(sub);
    var el = document.getElementById(subSlug(sub)); if (el) return el;
    var hit = Array.prototype.filter.call(main.querySelectorAll('.reading h2, .reading h3, .reading h4, .reading h5, .reading p, .reading li, .reading summary'), function (e) {
      var t = e.textContent.trim(); return t.indexOf(sub) === 0 && !/^\.?\d/.test(t.slice(sub.length));
    })[0];
    if (hit) return hit;
    var up = sub.replace(/[.-][^.-]*$/, ''); return up && up !== sub ? partEl(up) : null;
  }

  /* ===================== MEMBERS' PAGES (Firebase, 1.23.0) =====================
     Names, photos, CVs, signed pages, calendar and mentors come from Firebase after a Google sign-in. The member list is Psych Tickler's.
     Downloaded packs are kept in IndexedDB (marked cloud: true) so the manual still works offline; they are erased on sign-out or removal.
     Store: cloud {code, name, state: 'member' | 'pending' | 'none' | 'removed', admin, last, err}. Never part of a backup. */
  var CCFG = window.CLOUD_CONFIG || {}, PART = 900000, CHECK_EVERY = 10 * 60 * 1000, CLOUD_KEYS = ['cloud'];
  var cloudApi = null, cloudLoading = null, cloudLoadErr = '', cloudBusy = null, cloudNote = '', cloudStarted = false;
  function cst() { var c = store.get('cloud', null); return c && typeof c === 'object' ? c : {}; }
  function cset(o) { var c = cst(); Object.keys(o).forEach(function (k) { c[k] = o[k]; }); store.set('cloud', c); return c; }
  function isMember() { var c = cst(); return c.state === 'member' && !!c.code; }
  function normCode(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); }
  function ptCode() {   // Psych Tickler in the same browser already knows the join code
    try { var c = JSON.parse(localStorage.getItem('pt:v1:cloud') || 'null'); return c && c.state === 'member' ? normCode(c.code) : ''; } catch (e) { return ''; }
  }
  function loadScript(src) { return new Promise(function (res, rej) { var sc = document.createElement('script'); sc.src = src; sc.onload = res; sc.onerror = function () { sc.remove(); rej({ code: 'network-load' }); }; document.head.appendChild(sc); }); }
  function cloud() {
    if (cloudApi) return Promise.resolve(cloudApi);
    if (!cloudLoading) cloudLoading = (window.MM_CLOUD ? Promise.resolve() : loadScript('js/vendor/firebase.js').then(function () { return loadScript('js/cloud.js'); }))
      .then(function () { var api = window.MM_CLOUD(CCFG); return api.ready().then(function () { cloudApi = api; cloudLoadErr = ''; return api; }); })
      .catch(function (e) { cloudLoading = null; cloudLoadErr = cloudErr(e); throw e; });
    return cloudLoading;
  }
  function cloudErr(e) {
    var c = String((e && (e.code || e.message)) || '');
    if (/permission/i.test(c)) return 'The cloud refused that. You may not be approved yet, or the security rules have not been published.';
    if (/signed-out/.test(c)) return 'Please sign in again to get updates.';
    if (/popup-closed|cancelled-popup|user-cancelled/i.test(c)) return 'The sign-in window was closed before it finished.';
    if (/part-missing|damaged/.test(c)) return 'The download was incomplete. Try again in a minute.';
    if (/storage/.test(c)) return 'This browser would not save the pages (private browsing, or storage is full).';
    if (/network|unavailable|offline|fetch|load/i.test(c)) return 'No connection to the cloud. Pages already on this device still work.';
    return 'Something went wrong (' + c.slice(0, 80) + '). Try again.';
  }
  function pvSay(m, err) { cloudNote = m; var st = document.getElementById('pv-status'); if (st) { st.textContent = m; st.classList.toggle('is-error', !!err); } }
  var picking = false;   // the phone's file picker is open: do not redraw the page under it, or the chosen file is lost
  function pvFileSay(m, err, show) {   // messages about a chosen file appear in the admin card, next to the buttons
    var st = document.getElementById('pv-file-status'); if (!st) { pvSay(m, err); return; }
    st.textContent = m; st.classList.toggle('is-error', !!err);
    if (show || err) (show ? document.getElementById('pv-admin') : st).scrollIntoView({ block: show ? 'start' : 'center' });
  }
  function putP(p) { return new Promise(function (res, rej) { privPut(p, function (ok) { if (ok) res(); else rej({ code: 'storage' }); }); }); }
  function delP(id) { return new Promise(function (res) { privDel(id, res); }); }
  function reloadP() { return new Promise(function (res) { privLoad(res); }); }
  function cloudPacks() { return Object.keys(PRIV.packs).map(function (k) { return PRIV.packs[k]; }).filter(function (p) { return p.cloud; }); }
  function forgetPages(state) { return Promise.all(cloudPacks().map(function (p) { return delP(p.pack); })).then(reloadP).then(function () { if (state) store.set('cloud', { state: state }); else store.del('cloud'); }); }
  function redraw() { if (picking) return; var k = parts()[0] || 'home'; if (!/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '') && k !== 'forms' && (k !== 'quiz' || !parts()[1])) route({ keepScroll: true }); }

  function fetchPack(api, code, m) {
    var out = [], next = 0, got = 0;
    function one() { var i = next++; if (i >= m.n) return Promise.resolve(); return api.part(code, m.rid + '-' + i).then(function (d) { out[i] = d; got++; pvSay('Getting “' + m.title + '”: ' + Math.round(got / m.n * 100) + '%'); return one(); }); }
    return Promise.all([one(), one(), one()]).then(function () {
      var s = out.join(''), c; if (s.length !== m.len) throw { code: 'damaged' };
      try { c = JSON.parse(s); } catch (e) { throw { code: 'damaged' }; }
      if (!validContent(c)) throw { code: 'damaged' };
      return putP({ pack: m.pack, title: m.title, issued: m.issued, imported: new Date().toISOString(), cloud: true, rid: m.rid, images: c.images || {}, people: c.people || {}, calendar: c.calendar || null, assign: c.assign || null, text: c.text || null });
    });
  }
  function cloudCheck(force) {   // membership, then anything new
    var c = cst();
    if (!isMember() && c.state !== 'pending') return Promise.resolve(false);
    if (cloudBusy) return cloudBusy;
    if (!force && c.last && Date.now() - Date.parse(c.last) < CHECK_EVERY) return Promise.resolve(false);
    cloudBusy = cloud().then(function (api) {
      if (!api.user()) throw { code: 'signed-out' };
      return api.status(c.code).then(function (s) {
        if (s.state === 'none' && api.user().owner) s = { state: 'member', admin: true };
        if (s.state !== 'member') { if (s.state === 'pending') { cset({ state: 'pending' }); return false; } return forgetPages('removed').then(function () { return true; }); }
        cset({ state: 'member', admin: s.admin || api.user().owner });
        return api.index(c.code).then(function (ix) {
          var want = (ix && ix.packs) || [], have = PRIV.packs, todo = want.filter(function (m) {
            var h = have[m.pack]; if (h && !h.cloud && cst().admin && Date.parse(h.imported) > (ix.updated || 0)) return false;   // the admin just added a newer file here: keep it until it is sent
            return !h || h.rid !== m.rid;
          });
          var gone = cloudPacks().filter(function (p) { return !want.some(function (m) { return m.pack === p.pack; }); });
          return todo.reduce(function (pr, m) { return pr.then(function () { return fetchPack(api, c.code, m); }); }, Promise.resolve())
            .then(function () { return Promise.all(gone.map(function (p) { return delP(p.pack); })); })
            .then(function () { return todo.length || gone.length ? reloadP().then(function () { return true; }) : false; });
        });
      });
    }).then(function (ch) { if (isMember()) { cset({ last: new Date().toISOString(), err: '' }); cloudNote = ch ? 'Everything is on this device now. It also works offline.' : ''; } return ch; },
      function (e) { cset({ err: cloudErr(e) }); cloudNote = ''; return reloadP().then(function () { return false; }); })
      .then(function (ch) { cloudBusy = null; if (ch || parts()[0] === 'private') redraw(); return ch; });
    return cloudBusy;
  }
  function cloudStart() {
    if (cloudStarted) return; cloudStarted = true;
    var c = cst(); if (isMember() || c.state === 'pending') setTimeout(function () { cloudCheck(c.state === 'pending'); }, 600);
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') cloudCheck(); });

  /* Admin: send everything private that is on this device in one go. */
  function asciiJSON(o) { return JSON.stringify(o).replace(/[\u007f-\uffff]/g, function (ch) { return '\\u' + ('0000' + ch.charCodeAt(0).toString(16)).slice(-4); }); }   // one byte per character, so a cut never lands inside one
  function newRid() { var a = new Uint32Array(3); window.crypto.getRandomValues(a); return 'p' + a[0].toString(36) + a[1].toString(36) + a[2].toString(36); }
  function toSend() { return Object.keys(PRIV.packs).map(function (k) { return PRIV.packs[k]; }).filter(function (p) { return !p.cloud; }); }
  function sendPacks(api, code, packs) {
    var made = [], old = [], listed = false;
    return api.index(code).then(function (ix) {
      var list = ((ix && ix.packs) || []).slice(), rev = ix ? ix.rev : 0;
      return packs.reduce(function (pr, p) {
        return pr.then(function () {
          var body = asciiJSON({ images: p.images || {}, people: p.people || {}, calendar: p.calendar || null, assign: p.assign || null, text: p.text || null }), rid = newRid(), n = Math.ceil(body.length / PART), i = 0;
          function step() {
            if (i >= n) return Promise.resolve();
            pvSay('Sending “' + p.title + '”: ' + Math.round(i / n * 100) + '%. Keep this page open.');
            var id = rid + '-' + i; made.push(id);
            return api.putPart(code, id, body.slice(i * PART, (i + 1) * PART)).then(function () { i++; return step(); });
          }
          return step().then(function () {
            list.filter(function (m) { return m.pack === p.pack; }).forEach(function (m) { for (var k = 0; k < m.n; k++) old.push(m.rid + '-' + k); });
            list = list.filter(function (m) { return m.pack !== p.pack; }).concat({ pack: p.pack, title: p.title, issued: p.issued || '', rid: rid, n: n, len: body.length, images: Object.keys(p.images || {}).length, people: Object.keys(p.people || {}).length });
          });
        });
      }, Promise.resolve()).then(function () { listed = true; return api.setIndex(code, rev + 1, list); });
    }).then(function () { return Promise.all(old.map(function (id) { return api.delPart(code, id).catch(function () {}); })); },
      function (e) {
        if (listed && /timeout/.test(String(e && e.code || ''))) throw e;   // the list may still arrive, so its pieces must stay
        return Promise.all(made.map(function (id) { return api.delPart(code, id).catch(function () {}); })).then(function () { throw e; }); });
  }

  TITLES['private'] = 'Members’ pages';
  VIEWS['private'] = function () {
    var c = cst(), n = privCounts(), u = cloudApi ? cloudApi.user() : null, st = '<p class="backup__status" id="pv-status" role="status" aria-live="polite">' + esc(cloudNote) + '</p>';
    var head = '<div class="wrap page"><header class="page__head"><h1>Members’ pages</h1><p>Names, photos, faculty CVs, signed agreements, the program calendar and the mentor list. Only approved members of the department can open them.</p></header>';
    var tail = '<h2>Please keep it private</h2><ul class="prose"><li>Do not share screenshots or printed copies outside the program.</li><li>Anyone who can open this app on your device can see these pages. Sign out before you lend or sell the device.</li><li>If you leave the department, the pages are erased the next time you open the app online.</li></ul></div>';
    function btn(id, label, solid) { return '<button type="button" class="btn' + (solid ? ' btn--solid' : '') + '" id="' + id + '">' + esc(label) + '</button>'; }
    function card(h, p, more) { return '<div class="card pv-card"><h2>' + esc(h) + '</h2><p>' + esc(p) + '</p>' + (more || '') + st + '</div>'; }
    if (!cloudApi) return head + (cloudLoadErr ? card('No connection', cloudLoadErr, '<div class="pv-actions">' + btn('pv-retry', 'Try again', true) + '</div>') : '<div class="card pv-card"><p class="muted">Connecting…</p></div>') + (n.packs ? '<p class="muted">Pages already on this device still work.</p>' : '') + tail;
    if (!u) return head + card('Sign in', c.state === 'member' ? 'Please sign in again to get updates. Pages already on this device still work.' : 'Use the Google account you use in Psych Tickler. The app never sees your password.', '<div class="pv-actions">' + btn('pv-in', 'Sign in with Google', true) + '</div>') + tail;
    var who = '<p class="muted">Signed in as ' + esc(u.email) + '. <button type="button" class="link-btn" id="pv-out">Sign out</button></p>';
    var join = ' <a href="' + esc(CCFG.tickler || '#') + '" target="_blank" rel="noopener">Open Psych Tickler</a>';
    if (c.state === 'pending') return head + who + card('Waiting for approval', 'Your request in Psych Tickler has not been approved yet. These pages open by themselves once it is.', '<div class="pv-actions">' + btn('pv-check', 'Check again', true) + '</div>') + tail;
    if (!isMember()) return head + who + (c.state === 'removed' ? '<div class="callout">This account is no longer a member of the department, so the members’ pages were removed from this device.</div>' : '') +
      '<form class="card pv-card" id="pv-join"><h2>Enter the join code</h2><p>It is the same code as in Psych Tickler. You type it only once on this device.</p><label class="pv-pass"><span>Join code</span><input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="ABCD-2345" value="' + esc(ptCode()) + '"></label>' +
        '<div class="pv-actions"><button type="submit" class="btn btn--solid">Open the members’ pages</button></div>' + st + (c.state === 'none' ? '<p>You are not in the department’s member list yet. Ask to join in Psych Tickler first, then come back here.' + join + '</p>' : '') + '</form>' + tail;
    var send = toSend();
    return head + who + '<div class="card pv-card"><h2>' + (n.packs ? 'The members’ pages are open' : 'You’re in') + '</h2><p>' + (n.packs ? n.images + (n.images === 1 ? ' photo or page' : ' photos and pages') + ' on this device. New versions arrive by themselves, and everything works offline.' : 'Nothing has been added yet. The pages appear here once the admin sends them.') + '</p>' +
        '<div class="pv-actions">' + btn('pv-check', 'Check for updates', true) + '</div>' + (c.err ? '<p class="backup__status is-error">' + esc(c.err) + '</p>' : '') + st + '</div>' +
      (c.admin ? '<div class="card pv-card" id="pv-admin"><h2>Admin: send pages to everyone</h2><p class="backup__status" id="pv-file-status" role="status" aria-live="polite"></p>' +
        (send.length ? '<p>Ready on this device: ' + send.map(function (p) { return '<strong>' + esc(p.title) + '</strong>'; }).join(', ') + '.</p><div class="pv-actions">' + btn('pv-send', 'Send to the cloud', true) + '</div>' : '<p>Everything on this device came from the cloud. ' + (n.packs ? '' : 'To send the photos and CVs, open this page on the device where you first imported them, or add the file below.') + '</p>') +
        '<details class="pv-more"><summary>Add or replace a private data file</summary><p class="muted">Only for the admin, when the department issues a new file.</p><label class="pv-pass" for="pv-pass"><span>Passphrase of the file (the named pages file needs none)</span><input type="password" id="pv-pass" autocomplete="off" autocapitalize="none" spellcheck="false"></label>' +
        '<div class="pv-actions"><input type="file" id="pv-file" class="sr-only" accept=".json,application/json"><label class="btn" for="pv-file">Choose file</label></div></details></div>' : '') + tail;
  };
  AFTER['private'] = function () {
    function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', function () { fn(el); }); }
    function again() { if (parts()[0] === 'private') route({ keepScroll: true }); }
    function fail(b) { return function (e) { if (b) b.disabled = false; pvSay(cloudErr(e), true); }; }
    if (!cloudApi) { if (!cloudLoadErr) cloud().then(again, again); on('pv-retry', function () { cloudLoadErr = ''; again(); }); return; }
    var api = cloudApi, u = api.user(), jf = document.getElementById('pv-join');
    function open(code, b) {
      b.disabled = true; pvSay('Checking…');
      return api.space(code).then(function (sp) {
        if (!sp) { b.disabled = false; pvSay('No department has that code. Check it with the admin.', true); return; }
        return api.status(code).then(function (s) {
          if (s.state === 'none' && u.owner) s = { state: 'member', admin: true };
          store.set('cloud', { code: s.state === 'none' ? '' : code, name: sp.name, state: s.state, admin: !!s.admin || u.owner }); cloudNote = '';
          if (s.state === 'member') { cloudNote = 'Opening…'; cloudCheck(true); } again();
        });
      }).catch(fail(b));
    }
    on('pv-in', function (b) {
      b.disabled = true; pvSay('Opening Google sign-in…');
      api.signIn().then(function () { cloudNote = ''; again(); if (cst().code) return cloudCheck(true); var f = document.getElementById('pv-join'), k = ptCode(); if (f && k) { u = api.user(); open(k, f.querySelector('button')); } }).catch(fail(b));
    });
    on('pv-out', function (b) { if (!window.confirm('Sign out? The members’ pages are erased from this device. In this browser, it also signs you out of Psych Tickler, Batch Tickler and DutySched.')) return; b.disabled = true; api.signOut().then(function () { return forgetPages(''); }).then(function () { cloudNote = ''; again(); }).catch(fail(b)); });
    on('pv-check', function (b) { b.disabled = true; pvSay('Checking…'); cloudCheck(true).then(function (ch) { if (!ch && !cst().err) { cloudNote = cst().state === 'pending' ? 'Not approved yet. Try again later.' : 'You have the latest version.'; again(); } }); });
    if (jf) jf.addEventListener('submit', function (e) { e.preventDefault(); var code = normCode(jf.code.value); if (code.length < 6) { pvSay('That code looks too short. Check it and try again.', true); return; } open(code, jf.querySelector('button')); });
    on('pv-send', function (b) {
      if (!window.confirm('Send these pages to the cloud? Every member of the department can then open them, including the CVs and signed agreements.')) return;
      b.disabled = true;
      sendPacks(api, cst().code, toSend())
        .then(function () { return cloudCheck(true); }).then(function () { if (!cst().err) { cloudNote = 'Sent. Every member gets these pages the next time they open the app.'; again(); } }).catch(fail(b));
    });
    var fi = document.getElementById('pv-file'); if (fi) { fi.addEventListener('click', function () { picking = true; }); fi.addEventListener('cancel', function () { picking = false; }); } if (fi) fi.addEventListener('change', function () { privImport(fi.files && fi.files[0]); fi.value = ''; });
  };
  function cloudStrip() {   // Home, until the members' pages are on this device
    var c = cst(); if (privCounts().packs && !(isMember() && c.err)) return '';
    return '<a class="card news-strip" href="#/private">' + icon('lock', 'nav-ico') + '<strong>Members’ pages</strong><span class="muted">' + esc(c.state === 'pending' ? 'Waiting for approval in Psych Tickler.' : c.err || 'Sign in with Google to see names, photos, the calendar and mentors.') + '</span></a>';
  }

  VIEWS.home = function () {
    var lr = lastRead(), lrSec = lr && secById(lr.id), first = TOC.sections[0], sec = lrSec || first;
    var ready = ALL_SECS.filter(function (s) { return !!MAN[s.id]; }).length, nM = marks().length, nN = Object.keys(notes()).length;
    return '<div class="wrap home2">' + homeTop((window.HOSPITAL ? window.HOSPITAL.shortName : 'MMWGH') + ' · ' + TOC.edition, 'The Residency Manual, in your pocket') +
        homeCard('#/s/' + sec.id, lrSec ? 'Continue reading' : 'Start reading', secLabel(sec)) +
        '<div class="hubs">' +
          hubTile('#/answers', 'ask', 'Quick answers', QA.length + ' answers') +
          hubTile('#/quiz', 'check', 'Quiz', QUIZ.length + ' questions') +
          (TRK ? hubTile('#/track', 'track', 'My residency', trackYear() ? TRK.years[trackYear() - 1].label + ' · ' + yearPct(trackYear()).pct + '% done' : 'Checklist and research') : '') +
          hubTile('#/saved', 'mark', 'Saved', nM || nN ? nM + ' bookmarks · ' + nN + ' notes' : 'Bookmarks and notes') +
        '</div>' +
        '<h2 class="home2__sub">Sections</h2><div class="toc">' + TOC.sections.map(secRow).join('') + '<a class="row toc-row" href="#/appendices"><span class="row__num">14</span><span><h3>Appendices</h3><p>' + TOC.appendices.length + ' appendices</p></span></a></div>' +
        '<p class="muted home__progress">' + ready + ' of ' + ALL_SECS.length + ' parts added so far.</p>' +
        cloudStrip() +
        homeNews() +
      '</div>';
  };

  /* ===================================================================================
     STUDY TOOLS (v1.9.0): Quick answers, Quiz, Saved (bookmarks + notes).
     Data: window.MANUAL_QA  [{id, sec, sub, topic, q, a, tags}]   (data/answers-*.js)
           window.MANUAL_QUIZ [{id, sec, sub, level, q, options[4], answer, why}] (data/quiz-*.js)
     Storage (mrm:v1:, so included in backups): marks [{href,title,kind,t}], notes {secId:{text,t}},
           quiz {qid:{n,ok,last,t}}, quizRuns [{t,set,label,score,total}]
     =================================================================================== */
  var QA = (window.MANUAL_QA || []).filter(function (x) { return x && x.id && secById(x.sec); });
  var QUIZ = (window.MANUAL_QUIZ || []).filter(function (x) { return x && x.id && secById(x.sec) && x.options && x.options.length > 1; });
  var QA_BY_ID = {}; QA.forEach(function (x) { QA_BY_ID[x.id] = x; });
  function secShort(sec) { return isAppendix(sec) ? 'App. ' + sec.num : '§' + sec.num; }
  function manualHref(x) { return '#/s/' + x.sec + (x.sub ? '/' + x.sub : ''); }
  function manualLink(x) {
    var sec = secById(x.sec);
    return '<a class="qa__src" href="' + esc(manualHref(x)) + '">' + icon('book', 'qa__ico') + 'Read ' + esc(x.sub ? (isAppendix(sec) ? secLabel(sec) + ' · ' + x.sub : x.sub) : secLabel(sec)) + ' in the manual</a>';
  }
  function secsWith(list) { return ALL_SECS.filter(function (s) { return list.some(function (x) { return x.sec === s.id; }); }); }

  /* ----- Bookmarks ----- */
  function marks() { var m = store.get('marks', []); return Array.isArray(m) ? m : []; }
  function isMarked(href) { return marks().some(function (m) { return m.href === href; }); }
  function toggleMark(href, title, kind) {
    var m = marks(), i = -1;
    for (var k = 0; k < m.length; k++) if (m[k].href === href) i = k;
    if (i >= 0) m.splice(i, 1); else m.unshift({ href: href, title: title, kind: kind, t: Date.now() });
    store.set('marks', m); return i < 0;
  }
  function markBtn(href, title, kind, cls) {
    var on = isMarked(href);
    return '<button type="button" class="mark-btn ' + (cls || '') + (on ? ' is-on' : '') + '" data-mark="' + esc(href) + '" data-mark-title="' + esc(title) + '" data-mark-kind="' + esc(kind) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove bookmark: ' : 'Bookmark: ') + esc(title) + '">' + icon('mark', 'mark-btn__ico') + '</button>';
  }
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-mark]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var on = toggleMark(b.getAttribute('data-mark'), b.getAttribute('data-mark-title'), b.getAttribute('data-mark-kind'));
    b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', (on ? 'Remove bookmark: ' : 'Bookmark: ') + b.getAttribute('data-mark-title'));
    toast(on ? 'Bookmarked. Find it under Saved.' : 'Bookmark removed.');
    if (currentKey() === 'saved' && !on) route({ keepScroll: true });
  });
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2200);
  }

  /* ----- Notes (one per section) ----- */
  function notes() { var n = store.get('notes', {}); return n && typeof n === 'object' ? n : {}; }
  function noteCard(id) {
    var n = notes()[id];
    return '<section class="card note-card" aria-labelledby="note-h"><h2 id="note-h" class="note-card__h">' + icon('note', 'nav-ico') + 'My notes</h2>' +
      '<p class="muted note-card__hint">Private to this device. Included when you export a backup.</p>' +
      '<textarea id="sec-note" data-note-sec="' + esc(id) + '" rows="4" placeholder="Questions to ask, reminders, what your consultant said…">' + esc(n ? n.text : '') + '</textarea>' +
      '<p class="note-card__status muted" id="note-status" role="status" aria-live="polite">' + (n && n.t ? 'Saved ' + esc(new Date(n.t).toLocaleString(locale(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) : '') + '</p></section>';
  }
  function wireNote() {
    var ta = document.getElementById('sec-note'); if (!ta) return;
    var timer = null, id = ta.getAttribute('data-note-sec');
    ta.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var all = notes(), v = ta.value.replace(/\s+$/, '');
        if (v) all[id] = { text: v, t: Date.now() }; else delete all[id];
        store.set('notes', all);
        var st = document.getElementById('note-status'); if (st) st.textContent = v ? 'Saved' : 'Note cleared';
      }, 500);
    });
  }

  /* ----- Search: quick answers are searchable too ----- */
  function indexAnswers() { QA.forEach(function (x) { SEARCH_INDEX.push({ title: x.q, text: String(x.a).replace(/\*\*/g, '') + ' ' + (x.tags || []).join(' ') + ' ' + (x.topic || ''), href: '#/answers/' + x.id, kind: 'Quick answer', man: true }); }); }
  indexAnswers();
  SEARCH_INDEX.push({ title: 'Quiz', text: 'Quiz yourself on the manual: orientation basics, by section, review missed questions.', href: '#/quiz', kind: 'App' });
  SEARCH_INDEX.push({ title: 'Saved', text: 'Bookmarks and notes.', href: '#/saved', kind: 'App' });

  /* ----- Quick answers ----- */
  TITLES.answers = 'Quick answers';
  var qaFilter = '';
  function qaItem(x, open) {
    return '<details class="qa card" id="' + esc(x.id) + '"' + (open ? ' open' : '') + ' data-qa-text="' + esc((x.q + ' ' + x.a + ' ' + (x.tags || []).join(' ') + ' ' + (x.topic || '')).toLowerCase().replace(/\*\*/g, '')) + '">' +
      '<summary><span class="qa__q">' + rich(x.q) + '</span></summary>' +
      '<div class="qa__a">' + qaAnswer(x.a) + '</div>' +
      '<div class="qa__foot">' + manualLink(x) + markBtn('#/answers/' + x.id, x.q, 'Quick answer', 'mark-btn--sm') + '</div></details>';
  }
  function qaAnswer(a) {
    var parts = String(a).split(' • ');
    if (parts.length < 3) return '<p>' + rich(a) + '</p>';
    var lead = /:$/.test(parts[0]) || parts[0].length > 90 ? '<p>' + rich(parts.shift()) + '</p>' : '';
    return lead + '<ul>' + parts.map(function (p) { return '<li>' + rich(p) + '</li>'; }).join('') + '</ul>';
  }
  VIEWS.answers = function (arg) {
    var one = arg && QA_BY_ID[arg], sel = one ? one.sec : (arg && secById(arg) ? arg : '');
    var secs = secsWith(QA);
    if (!QA.length) return '<div class="wrap page"><header class="page__head"><h1>Quick answers</h1></header><div class="empty"><h2>Coming soon</h2></div></div>';
    var list = QA.filter(function (x) { return !sel || x.sec === sel; });
    var body = secs.filter(function (s) { return !sel || s.id === sel; }).map(function (s) {
      var items = list.filter(function (x) { return x.sec === s.id; }), topics = [];
      items.forEach(function (x) { if (topics.indexOf(x.topic) < 0) topics.push(x.topic); });
      return '<section class="qa-sec" data-qa-sec="' + s.id + '"><h2 class="qa-sec__h"><a href="#/s/' + s.id + '">' + esc(secLabel(s)) + '. ' + esc(s.title) + '</a></h2>' +
        topics.map(function (tp) {
          return '<div class="qa-topic"><h3 class="qa-topic__h">' + esc(tp || 'General') + '</h3>' + items.filter(function (x) { return x.topic === tp; }).map(function (x) { return qaItem(x, one && x.id === one.id); }).join('') + '</div>';
        }).join('') + '</section>';
    }).join('');
    return '<div class="wrap page answers"><header class="page__head"><h1>Quick answers</h1><p>' + QA.length + ' answers to the questions residents and staff ask most, each linked to the exact part of the manual.</p></header>' +
      '<label class="qa-find"><span class="sr-only">Filter answers</span>' + '<input type="search" id="qa-find" placeholder="Filter answers… e.g. leave, grade, duty" autocomplete="off" value="' + esc(qaFilter) + '"></label>' +
      '<div class="filters qa-filters" role="group" aria-label="Sections"><a class="filter' + (sel ? '' : ' is-on') + '" href="#/answers"' + (sel ? '' : ' aria-current="true"') + '>All</a>' +
        secs.map(function (s) { var on = s.id === sel; return '<a class="filter' + (on ? ' is-on' : '') + '" href="#/answers/' + s.id + '"' + (on ? ' aria-current="true"' : '') + ' title="' + esc(s.title) + '">' + esc(secShort(s)) + ' ' + esc(shortTitle(s.title)) + '</a>'; }).join('') + '</div>' +
      '<div id="qa-list">' + body + '</div><p class="empty qa-none" id="qa-none" hidden>No answers match. Try the main search (top bar) to search the whole manual.</p>' +
      '<p class="muted qa-disclaimer">Quick answers summarise the manual. The manual’s own text, linked under each answer, is the official version.</p></div>';
  };
  function shortTitle(t) { var w = String(t).replace(/[,:(].*$/, '').split(/\s+/); return w.slice(0, 2).join(' ').replace(/\s(and|of|&)$/i, ''); }
  AFTER.answers = function (arg) {
    var inp = document.getElementById('qa-find');
    function apply() {
      var q = inp.value.trim().toLowerCase(); qaFilter = inp.value; var any = false;
      var terms = q.split(/\s+/).filter(Boolean);
      Array.prototype.forEach.call(main.querySelectorAll('.qa'), function (d) {
        var hit = terms.every(function (w) { return d.getAttribute('data-qa-text').indexOf(w) >= 0; });
        d.hidden = !hit; if (hit) any = true;
        if (terms.length && hit) d.open = d.open || false;
      });
      Array.prototype.forEach.call(main.querySelectorAll('.qa-topic, .qa-sec'), function (g) { g.hidden = !g.querySelector('.qa:not([hidden])'); });
      document.getElementById('qa-none').hidden = any;
    }
    if (inp) { inp.addEventListener('input', apply); if (qaFilter) apply(); }
    if (arg && QA_BY_ID[arg]) { var el = document.getElementById(arg); if (el) window.requestAnimationFrame(function () { window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - headerH() - 8); }); }
  };

  /* ----- Quiz ----- */
  TITLES.quiz = 'Quiz';
  function qStats() { var s = store.get('quiz', {}); return s && typeof s === 'object' ? s : {}; }
  function qRuns() { var r = store.get('quizRuns', []); return Array.isArray(r) ? r : []; }
  function missedIds() { var s = qStats(); return QUIZ.filter(function (x) { return s[x.id] && s[x.id].last === 0; }).map(function (x) { return x.id; }); }
  function quizSets() {
    var s = qStats(), sets = [];
    sets.push({ key: 'quick', label: 'Quick 10', desc: '10 random questions from the whole manual', pick: function () { return shuffle(QUIZ).slice(0, 10); } });
    var basics = QUIZ.filter(function (x) { return (x.level || 1) === 1; });
    if (basics.length) sets.push({ key: 'basics', label: 'Orientation basics', desc: '20 random questions from ' + basics.length + ' must-knows for new residents and staff', pick: function () { return shuffle(basics).slice(0, 20); } });
    var unseen = QUIZ.filter(function (x) { return !s[x.id]; });
    if (unseen.length && unseen.length < QUIZ.length) sets.push({ key: 'new', label: 'Not yet answered', desc: unseen.length + ' questions you haven’t tried', pick: function () { return shuffle(unseen).slice(0, 15); } });
    var miss = missedIds();
    if (miss.length) sets.push({ key: 'missed', label: 'Review missed', desc: miss.length + ' question' + (miss.length === 1 ? '' : 's') + ' you got wrong last time', pick: function () { return shuffle(QUIZ.filter(function (x) { return miss.indexOf(x.id) >= 0; })); } });
    return sets;
  }
  function secSet(sec) {
    var qs = QUIZ.filter(function (x) { return x.sec === sec.id; });
    return { key: sec.id, label: secLabel(sec) + '. ' + sec.title, desc: qs.length + ' questions', pick: function () { return shuffle(qs).slice(0, 25); } };
  }
  function findSet(key) {
    var a = quizSets().filter(function (x) { return x.key === key; })[0];
    if (a) return a; var sec = secById(key); return sec ? secSet(sec) : null;
  }
  function mastery(list) {
    var s = qStats(), ok = 0; list.forEach(function (x) { if (s[x.id] && s[x.id].last === 1) ok++; });
    return list.length ? Math.round(100 * ok / list.length) : 0;
  }
  var RUN = null;   // {set, label, items:[{x, order:[...]}], i, picked:null|n, score, wrong:[]}
  VIEWS.quiz = function (key) {
    if (!QUIZ.length) return '<div class="wrap page"><header class="page__head"><h1>Quiz</h1></header><div class="empty"><h2>Coming soon</h2></div></div>';
    if (key) {
      var set = findSet(key);
      if (!set && key === 'missed') return '<div class="wrap page quiz"><p class="crumb"><a href="#/quiz">Quiz</a> / Review missed</p><div class="empty"><h2>Nothing to review</h2><p>No questions are marked as missed right now. Questions you get wrong appear here.</p><p><a class="btn btn--solid" href="#/quiz">All quizzes</a></p></div></div>';
      if (!set) return missingView();
      if (!RUN || RUN.set !== key || RUN.done) startRun(set);
      return '<div class="wrap page quiz"><p class="crumb"><a href="#/quiz">Quiz</a> / ' + esc(set.label) + '</p><div id="quiz-run">' + runHtml() + '</div></div>';
    }
    RUN = null;
    var s = qStats(), tried = QUIZ.filter(function (x) { return s[x.id]; }).length, m = mastery(QUIZ), runs = qRuns();
    var secs = secsWith(QUIZ);
    return '<div class="wrap page quiz"><header class="page__head"><h1>Quiz</h1><p>' + QUIZ.length + ' questions written from the manual. Check yourself before orientation, evaluations or the HR exam.</p></header>' +
      '<div class="card quiz-stats"><div><strong>' + tried + '</strong><span>of ' + QUIZ.length + ' tried</span></div><div><strong>' + m + '%</strong><span>answered right (latest try)</span></div><div><strong>' + runs.length + '</strong><span>quizzes taken</span></div>' +
        '<div class="meter__bar" aria-hidden="true"><span style="width:' + m + '%"></span></div></div>' +
      '<h2>Start a quiz</h2><div class="quiz-sets">' + quizSets().map(function (st) {
        return '<a class="row quiz-set" href="#/quiz/' + st.key + '"><span class="row__num">' + icon(st.key === 'missed' ? 'note' : 'check', 'nav-ico') + '</span><span><h3>' + esc(st.label) + '</h3><p>' + esc(st.desc) + '</p></span></a>';
      }).join('') + '</div>' +
      '<h2>By section</h2><div class="toc">' + secs.map(function (sec) {
        var qs = QUIZ.filter(function (x) { return x.sec === sec.id; }), mm = mastery(qs);
        return '<a class="row toc-row" href="#/quiz/' + sec.id + '"><span class="row__num">' + esc(sec.num) + '</span><span><h3>' + esc(sec.title) + '</h3><p>' + qs.length + ' questions' + (mm ? ' · ' + mm + '% right' : '') + '</p></span></a>';
      }).join('') + '</div>' +
      (runs.length ? '<h2>Recent results</h2><ul class="quiz-hist">' + runs.slice(0, 6).map(function (r) {
        return '<li><span>' + esc(r.label) + '</span><strong>' + r.score + '/' + r.total + '</strong><span class="muted">' + esc(new Date(r.t).toLocaleDateString(locale(), { month: 'short', day: 'numeric' })) + '</span></li>';
      }).join('') + '</ul><p><button type="button" class="link-btn" id="quiz-reset">Reset quiz progress</button></p>' : '') + '</div>';
  };
  function startRun(set) {
    RUN = { set: set.key, label: set.label, items: set.pick().map(function (x) { return { x: x, order: shuffle(x.options.map(function (o, i) { return i; })) }; }), i: 0, picked: null, score: 0, wrong: [], done: false };
  }
  function runHtml() {
    if (!RUN.items.length) return '<div class="empty"><h2>Nothing here yet</h2><p><a class="btn" href="#/quiz">Back to Quiz</a></p></div>';
    if (RUN.done) {
      var pct = Math.round(100 * RUN.score / RUN.items.length);
      return '<div class="card quiz-end"><p class="sec-kicker">' + esc(RUN.label) + '</p><h1>' + RUN.score + ' / ' + RUN.items.length + '</h1><p>' + (pct >= 90 ? 'Excellent.' : pct >= 75 ? 'Well done.' : pct >= 50 ? 'Good start. Review the ones you missed.' : 'Worth a re-read. The links below take you to the right part of the manual.') + '</p>' +
        '<div class="meter__bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
        '<p class="quiz-end__btns">' + (RUN.wrong.length ? '<button type="button" class="btn btn--solid" data-quiz="retry-wrong">Retry the ' + RUN.wrong.length + ' missed</button> ' : '') + '<button type="button" class="btn' + (RUN.wrong.length ? '' : ' btn--solid') + '" data-quiz="again">New round</button> <a class="btn" href="#/quiz">All quizzes</a></p></div>' +
        (RUN.wrong.length ? '<h2>To review</h2>' + RUN.wrong.map(function (x) {
          return '<div class="card quiz-rev"><p class="quiz-rev__q">' + rich(x.q) + '</p><p><strong>Answer:</strong> ' + rich(x.options[x.answer]) + '</p>' + (x.why ? '<p class="muted">' + rich(x.why) + '</p>' : '') + '<p>' + manualLink(x) + '</p></div>';
        }).join('') : '');
    }
    var it = RUN.items[RUN.i], x = it.x, done = RUN.picked !== null, n = RUN.items.length;
    var sec = secById(x.sec);
    return '<div class="quiz-prog"><span>Question ' + (RUN.i + 1) + ' of ' + n + '</span><span>Score ' + RUN.score + '</span></div>' +
      '<div class="meter__bar" aria-hidden="true"><span style="width:' + Math.round(100 * (RUN.i + (done ? 1 : 0)) / n) + '%"></span></div>' +
      '<div class="card quiz-card"><p class="sec-kicker">' + esc(secLabel(sec)) + (x.sub ? ' · ' + esc(x.sub) : '') + '</p><h2 class="quiz-q" id="quiz-q" tabindex="-1">' + rich(x.q) + '</h2>' +
      '<div class="quiz-opts" role="group" aria-labelledby="quiz-q">' + it.order.map(function (oi, k) {
        var cls = '';
        if (done) { if (oi === x.answer) cls = ' is-right'; else if (oi === RUN.picked) cls = ' is-wrong'; }
        return '<button type="button" class="quiz-opt' + cls + '" data-opt="' + oi + '"' + (done ? ' disabled' : '') + '><span class="quiz-opt__k">' + 'ABCDEF'.charAt(k) + '</span><span>' + rich(x.options[oi]) + '</span></button>';
      }).join('') + '</div>' +
      (done ? '<div class="callout ' + (RUN.picked === x.answer ? 'callout--good' : 'callout--caution') + ' quiz-fb" role="status"><p class="callout__title">' + (RUN.picked === x.answer ? 'Correct' : 'Not quite') + '</p>' + (x.why ? rich(x.why) : '') + '<p class="quiz-fb__src">' + manualLink(x) + '</p></div>' +
        '<p class="quiz-next"><button type="button" class="btn btn--solid" data-quiz="next">' + (RUN.i + 1 < n ? 'Next question' : 'See results') + '</button></p>' : '') + '</div>' +
      '<p class="quiz-quit"><a class="link-btn" href="#/quiz">End quiz</a></p>';
  }
  function paintRun(focusQ) {
    var box = document.getElementById('quiz-run'); if (!box) return;
    box.innerHTML = runHtml();
    var f = focusQ ? document.getElementById('quiz-q') || box.querySelector('h1') : box.querySelector('[data-quiz="next"]');
    if (f) f.focus({ preventScroll: !focusQ });
    if (focusQ) window.scrollTo(0, 0);
  }
  main.addEventListener('click', function (e) {
    if (currentKey() !== 'quiz' || !RUN) return;
    var o = e.target.closest ? e.target.closest('[data-opt]') : null;
    if (o && RUN.picked === null && !RUN.done) {
      var it = RUN.items[RUN.i], x = it.x, pick = +o.getAttribute('data-opt'), ok = pick === x.answer;
      RUN.picked = pick; if (ok) RUN.score++; else RUN.wrong.push(x);
      var s = qStats(), r = s[x.id] || { n: 0, ok: 0 }; r.n++; if (ok) r.ok++; r.last = ok ? 1 : 0; r.t = Date.now(); s[x.id] = r; store.set('quiz', s);
      paintRun(false); return;
    }
    var a = e.target.closest ? e.target.closest('[data-quiz]') : null;
    if (!a) return;
    var act = a.getAttribute('data-quiz');
    if (act === 'next') {
      RUN.i++; RUN.picked = null;
      if (RUN.i >= RUN.items.length) {
        RUN.done = true;
        var runs = qRuns(); runs.unshift({ t: Date.now(), set: RUN.set, label: RUN.label, score: RUN.score, total: RUN.items.length }); store.set('quizRuns', runs.slice(0, 30));
      }
      paintRun(true);
    } else if (act === 'again') { startRun(findSet(RUN.set) || quizSets()[0]); paintRun(true); }
    else if (act === 'retry-wrong') {
      var w = RUN.wrong.slice();
      RUN = { set: RUN.set, label: RUN.label + ' (missed)', items: w.map(function (x) { return { x: x, order: shuffle(x.options.map(function (o2, i) { return i; })) }; }), i: 0, picked: null, score: 0, wrong: [], done: false };
      paintRun(true);
    }
  });
  AFTER.quiz = function (key) {
    var r = document.getElementById('quiz-reset');
    if (r) r.addEventListener('click', function () {
      if (!window.confirm('Reset all quiz progress on this device? (Bookmarks and notes are kept.)')) return;
      store.del('quiz'); store.del('quizRuns'); route({ keepScroll: true });
    });
  };

  /* ----- Saved: bookmarks + notes ----- */
  /* ===== What changed: where the app differs from the printed manual (data/changes.js) ===== */
  TITLES.changes = 'What changed from the printed manual';
  VIEWS.changes = function () {
    var C = window.MANUAL_CHANGES || { updated: [], fixed: [], asPrinted: [] };
    function group(title, lead, list) {
      return '<h2>' + esc(title) + '</h2><p class="muted">' + esc(lead) + '</p>' + list.map(function (x) {
        return '<div class="row chg-row"><span><h3>' + (x.href ? '<a href="' + esc(x.href) + '">' + esc(x.where) + '</a>' : esc(x.where)) + '</h3><p>' + esc(x.text) + '</p></span></div>';
      }).join('');
    }
    return '<div class="wrap page"><header class="page__head"><h1>What changed</h1><p>' + esc(C.intro || '') + '</p></header>' +
      group('Brought up to date', 'Changed on purpose so the app matches the program today.', C.updated) +
      group('Spelling slips corrected', 'Obvious misspellings fixed; the meaning is unchanged.', C.fixed) +
      group('Kept as printed', 'These look inconsistent but are shown exactly as printed while the program checks them. If in doubt, ask the Training Officer.', C.asPrinted) +
      '<p class="news__note">Last checked ' + esc(fmtDate(C.asOf || '')) + '. Spotted another difference? Email <a href="mailto:isaymotion@gmail.com">isaymotion@gmail.com</a>.</p>' +
      '<p><a class="btn" href="#/whats-new">' + esc(t('nav.whatsNew')) + '</a> <a class="btn" href="#/contents">Contents</a></p></div>';
  };
  SEARCH_INDEX.push({ title: 'What changed from the printed manual', text: 'Differences from the printed manual: roster updated to January 2027, spelling corrections, items kept as printed, inconsistencies, errata.', href: '#/changes', kind: 'App' });

  TITLES.saved = 'Saved';
  VIEWS.saved = function () {
    var m = marks(), n = notes(), noteIds = ALL_SECS.filter(function (s) { return n[s.id]; });
    var secMarks = m.filter(function (x) { return x.kind !== 'Quick answer'; }), qaMarks = m.filter(function (x) { return x.kind === 'Quick answer'; });
    function row(x) {
      return '<div class="row saved-row"><a class="saved-row__link" href="' + esc(x.href) + '"><span class="kind">' + esc(x.kind) + '</span><h3>' + esc(x.title) + '</h3></a>' + markBtn(x.href, x.title, x.kind, 'mark-btn--sm') + '</div>';
    }
    var empty = !m.length && !noteIds.length;
    return '<div class="wrap page saved"><header class="page__head"><h1>Saved</h1><p>Your bookmarks and notes. They stay on this device and are included in backups.</p></header>' +
      (empty ? '<div class="empty"><h2>Nothing saved yet</h2><p>Tap ' + icon('mark', 'mark-inline') + ' beside a section, a subsection or a quick answer to bookmark it. Each section also has a <strong>My notes</strong> box at the end.</p><p><a class="btn btn--solid" href="#/contents">Browse the manual</a> <a class="btn" href="#/answers">Quick answers</a></p></div>' : '') +
      (secMarks.length ? '<h2>Bookmarks</h2><div class="saved-list">' + secMarks.map(row).join('') + '</div>' : '') +
      (qaMarks.length ? '<h2>Saved answers</h2><div class="saved-list">' + qaMarks.map(row).join('') + '</div>' : '') +
      (noteIds.length ? '<h2>My notes</h2>' + noteIds.map(function (s) {
        var x = n[s.id];
        return '<a class="card saved-note" href="#/s/' + s.id + '/note"><p class="sec-kicker">' + esc(secLabel(s)) + ' · ' + esc(s.title) + '</p><p class="saved-note__t">' + esc(x.text.length > 220 ? x.text.slice(0, 220) + '…' : x.text) + '</p><p class="muted">Edited ' + esc(new Date(x.t).toLocaleDateString(locale(), { month: 'short', day: 'numeric', year: 'numeric' })) + '</p></a>';
      }).join('') : '') + '</div>';
  };

  /* ----- My residency: year-level checklist + research tracker (data/tracker.js) ----- */
  var TRK = window.RESIDENCY_TRACKER || null;
  if (TRK) {
    ICONS.track = '<path d="M9 5h11M9 12h11M9 19h11"/><path d="M3.5 5l1.5 1.5L7.5 4M3.5 12l1.5 1.5L7.5 11M3.5 19l1.5 1.5L7.5 18"/>';
    for (var ni = 0; ni < NAV.length; ni++) if (NAV[ni].href === '#/saved') { NAV.splice(ni + 1, 0, { label: 'My residency', href: '#/track', icon: 'track', group: 'Start', tile: false }, { label: 'Calendar', href: '#/track/calendar', icon: 'cal', group: 'Start', tile: false }); break; }
    SEARCH_INDEX.push({ title: 'Calendar: Grand Rounds schedule', text: 'Grand Rounds schedule, graduation, oral examination dates. Supervisors and mentors list. Members’ pages.', href: '#/track/calendar', kind: 'App' });
    SEARCH_INDEX.push({ title: 'My residency', text: 'Checklist of rotations, courses, evaluations, exams, graduation requirements by year level. Research tracker: proposal, technical review, ethics, data gathering, case report. Portfolio: case log, supervision, journal club, presentations, mentoring.', href: '#/track', kind: 'App' });
  }
  function ticks() { var x = store.get('track', {}); return x && typeof x === 'object' ? x : {}; }
  function trackYear() { var y = +store.get('trackYear', 0); return y >= 1 && y <= 3 ? y : 0; }
  function yearItems(y) {
    var yr = TRK.years[y - 1], out = [];
    yr.groups.forEach(function (g) { out = out.concat(g.items); });
    return out.concat(TRK.everyYear.items.map(function (it) { return { id: 'y' + y + '-' + it.id, t: it.t, src: it.src }; }));
  }
  function yearPct(y) { var tk = ticks(), its = yearItems(y), d = its.filter(function (i) { return tk[i.id]; }).length; return { done: d, total: its.length, pct: its.length ? Math.round(100 * d / its.length) : 0 }; }
  function srcLink(src) {
    var p = String(src).split('/'), sec = secById(p[0]);
    return sec ? '<a class="trk-src" href="#/s/' + p[0] + (p[1] ? '/' + p[1] : '') + '">' + esc(p[1] || secLabel(sec)) + '</a>' : '';
  }
  function trkItem(it) {
    var on = !!ticks()[it.id];
    return '<li class="trk-item' + (on ? ' is-done' : '') + '"><label><input type="checkbox" data-trk="' + esc(it.id) + '"' + (on ? ' checked' : '') + '><span>' + esc(it.t) + '</span></label>' + srcLink(it.src) + '</li>';
  }
  function researchList() { var r = store.get('research', []); return Array.isArray(r) ? r : []; }
  TITLES.track = 'My residency';
  VIEWS.track = function (arg, arg2, arg3) {
    if (!TRK) return missingView();
    var tabs = '<div class="trk-tabs">' + [['', 'Checklist'], ['portfolio', 'Portfolio'], ['research', 'Research'], ['calendar', 'Calendar'], ['mentors', 'Mentors']].map(function (tb) {
      var on = (arg || '') === tb[0] || (!tb[0] && !/^(portfolio|research|calendar|mentors)$/.test(arg || ''));
      return '<a class="filter' + (on ? ' is-on' : '') + '" href="#/track' + (tb[0] ? '/' + tb[0] : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + tb[1] + '</a>';
    }).join('') + '</div>';
    var head = '<div class="wrap page track"><header class="page__head"><h1>My residency</h1><p>Your own checklist, built from the manual’s requirements. It stays on this device and is included in backups.</p></header>' + tabs;
    if (arg === 'portfolio' && PF) return head + portfolioView(arg2, arg3) + '</div>';
    if (arg === 'research') return head + researchView(arg2) + '</div>';
    if (arg === 'calendar') return head + calendarView(arg2 === 'past') + '</div>';
    if (arg === 'mentors') return head + mentorsView() + '</div>';
    var y = +arg >= 1 && +arg <= 3 ? +arg : trackYear();
    var pick = '<fieldset class="trk-year"><legend>Year level</legend><div class="seg">' + TRK.years.map(function (yr) {
      return '<label><input type="radio" name="trkYear" value="' + yr.level + '"' + (yr.level === y ? ' checked' : '') + '><span>' + esc(yr.label) + '</span></label>';
    }).join('') + '</div></fieldset>';
    if (!y) return head + '<div class="card trk-intro"><p>Choose your year level to see what you need to complete this year: rotations, courses, evaluations, exams and (for third years) graduation requirements.</p>' + pick + '</div></div>';
    var yr = TRK.years[y - 1], pc = yearPct(y);
    var every = { title: TRK.everyYear.title, items: TRK.everyYear.items.map(function (it) { return { id: 'y' + y + '-' + it.id, t: it.t, src: it.src }; }) };
    return head + pick +
      '<div class="card trk-sum"><p class="sec-kicker">' + esc(yr.label) + '</p><h2>' + esc(yr.outcome) + '</h2><p class="muted">' + esc(yr.expertise) + ' · ' + esc(yr.pmh) + ' ' + srcLink('s06/6.5') + '</p>' +
        '<p class="trk-count"><strong>' + pc.done + '</strong> of ' + pc.total + ' done</p><div class="meter__bar" aria-hidden="true"><span style="width:' + pc.pct + '%"></span></div></div>' +
      yr.groups.concat([every]).map(function (g) {
        var tk = ticks(), d = g.items.filter(function (i) { return tk[i.id]; }).length;
        return '<section class="trk-group"><h2 class="trk-group__h">' + esc(g.title) + ' <span class="muted">' + d + '/' + g.items.length + '</span></h2><ul class="trk-list">' + g.items.map(trkItem).join('') + '</ul></section>';
      }).join('') +
      '<a class="card trk-bee" href="https://isaymotion.github.io/KaplanStudy/#/bee" target="_blank" rel="noopener"><strong>Kaplan Quiz Bee prep</strong><span>Study plan to June, rapid-fire and team rounds, weak spots and peer review sessions, in the Kaplan Study app.</span></a>' +
      '<div class="callout"><p class="callout__title">Promotion rule</p>To move up a year you must pass all clinical, academic and non-academic requirements of your year level: written, oral and Grand Rounds at 75% or higher, and an overall Cumulative Residency Performance Record of 75%. <a href="#/s/s07/7.2">Read 7.2</a></div>' +
      '<p><button type="button" class="link-btn" id="trk-reset">Clear the ticks for this year level</button></p>';
  };
  function researchView(editId) {
    var list = researchList(), st = TRK.researchStages;
    var form = function (r) {
      r = r || {};
      return '<form class="card trk-form" id="rs-form" data-id="' + esc(r.id || '') + '"><h2>' + (r.id ? 'Edit project' : 'Add a project') + '</h2>' +
        '<label>Title<input name="title" required maxlength="300" value="' + esc(r.title || '') + '"></label>' +
        '<label>Kind<select name="kind">' + TRK.researchKinds.map(function (k) { return '<option' + (r.kind === k ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
        '<label>Research agenda area <a class="trk-src" href="#/s/a04/A">App. IV · A</a><select name="area"><option value="">—</option>' + TRK.researchAreas.map(function (k) { return '<option' + (r.area === k ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
        '<label>Adviser(s)<input name="adviser" maxlength="200" value="' + esc(r.adviser || '') + '"></label>' +
        '<label>Stage<select name="stage">' + st.map(function (k, i) { return '<option value="' + i + '"' + (+r.stage === i ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></label>' +
        '<label>Next deadline<input type="date" name="due" value="' + esc(r.due || '') + '"></label>' +
        '<label>Notes<textarea name="notes" rows="3" maxlength="2000">' + esc(r.notes || '') + '</textarea></label>' +
        '<p class="trk-form__btns"><button class="btn btn--solid" type="submit">Save</button> <a class="btn" href="#/track/research">Cancel</a>' + (r.id ? ' <button type="button" class="link-btn" data-rs-del="' + esc(r.id) + '">Delete</button>' : '') + '</p></form>';
    };
    if (editId === 'new') return form(null);
    var ed = list.filter(function (r) { return r.id === editId; })[0];
    if (ed) return form(ed);
    return '<p class="muted">Track your research study and case report through the stages used in the department’s research inventory (<a href="#/s/a04/B">Appendix IV</a>). Graduation needs a presented final research output and at least one case report (<a href="#/s/s07/7.3">7.3</a>).</p>' +
      (list.length ? list.map(function (r) {
        var pct = Math.round(100 * (+r.stage + 1) / st.length);
        return '<a class="card trk-proj" href="#/track/research/' + esc(r.id) + '"><span class="kind">' + esc(r.kind || '') + '</span><h3>' + esc(r.title) + '</h3><p><strong>' + esc(st[+r.stage] || '') + '</strong>' + (r.due ? ' · next deadline ' + esc(fmtDate(r.due)) : '') + (r.adviser ? '<br><span class="muted">Adviser: ' + esc(r.adviser) + '</span>' : '') + '</p><div class="meter__bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div></a>';
      }).join('') : '<div class="empty"><h2>No projects yet</h2><p>Add your research study and your case report to keep track of where each one is.</p></div>') +
      '<p><a class="btn btn--solid" href="#/track/research/new">Add a project</a></p>';
  }
  /* Private: program calendar (Grand Rounds etc.) and supervisor/mentor assignments, from the private data file only. */
  function me() { return String(store.get('me', '') || ''); }
  function residentNames() {
    var n = [];
    (PRIV.assign ? PRIV.assign.rows : []).forEach(function (r) { if (n.indexOf(r.res) < 0) n.push(r.res); });
    PRIV.calendar.forEach(function (e) { if (e.who && n.indexOf(e.who) < 0) n.push(e.who); });
    return n;
  }
  function mePicker() {
    var names = residentNames(); if (!names.length) return '';
    return '<label class="trk-me">I am <select id="trk-me"><option value="">— choose your name —</option>' + names.map(function (n) { return '<option' + (n === me() ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>';
  }
  function privLocked(what) {
    return '<div class="card trk-lock">' + icon('lock', 'fig__lock') + '<div><h2>' + esc(what) + ' is for members</h2><p>It names residents, so it is not published. Sign in with Google to see it here.</p><p><a class="btn btn--solid" href="#/private">Open Members’ pages</a></p></div></div>';
  }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmtDay(iso, opts) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(locale(), opts || { weekday: 'short', month: 'short', day: 'numeric' }); }
  function calEvents() { return PRIV.calendar.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }
  function evTitle(e) { return e.title + (e.who ? ': ' + e.who : ''); }
  function calendarView(showPast) {
    var ev = calEvents(); if (!ev.length) return privLocked('The program calendar');
    var t = todayISO(), mine = me(), up = ev.filter(function (e) { return (e.end || e.date) >= t || (e.tba && e.date.slice(0, 7) >= t.slice(0, 7)); }), list = showPast ? ev : up;
    var dated = up.filter(function (e) { return !e.tba; }), next = dated[0], myNext = mine ? dated.filter(function (e) { return e.who === mine; })[0] : null;
    var months = [], byM = {};
    list.forEach(function (e) { var m = e.date.slice(0, 7); if (!byM[m]) { byM[m] = []; months.push(m); } byM[m].push(e); });
    return mePicker() +
      (myNext ? '<div class="card cal-mine"><p class="sec-kicker">Your next</p><h2>' + esc(myNext.title) + '</h2><p><strong>' + esc(fmtDay(myNext.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })) + '</strong> · ' + daysTo(myNext.date) + '</p><p><a class="btn" href="#/forms/a03-5">Grand Rounds evaluation form</a> <a class="btn" href="#/s/s08/8.3">About Grand Rounds</a></p></div>' :
        next ? '<div class="card cal-next"><p class="sec-kicker">Next up</p><h2>' + esc(evTitle(next)) + '</h2><p><strong>' + esc(fmtDay(next.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })) + '</strong>' + (next.end ? ' – ' + esc(fmtDay(next.end, { month: 'long', day: 'numeric' })) : '') + ' · ' + daysTo(next.date) + '</p></div>' : '') +
      (months.length ? months.map(function (m) {
        return '<h2 class="cal-month">' + esc(fmtDay(m + '-01', { month: 'long', year: 'numeric' })) + '</h2><ul class="cal-list">' + byM[m].map(function (e) {
          var past = (e.end || e.date) < t, isMe = mine && e.who === mine;
          return '<li class="cal-ev cal-ev--' + esc(e.kind || 'event') + (past ? ' is-past' : '') + (isMe ? ' is-me' : '') + '"><span class="cal-ev__d">' + (e.tba ? '<strong>?</strong>TBA' : '<strong>' + esc(fmtDay(e.date, { day: 'numeric' })) + '</strong>' + esc(fmtDay(e.date, { weekday: 'short' }))) + '</span><span class="cal-ev__t"><strong>' + esc(e.title) + '</strong>' + (e.who ? '<span>' + esc(e.who) + (isMe ? ' (you)' : '') + '</span>' : '') + (e.end ? '<span>until ' + esc(fmtDay(e.end)) + '</span>' : '') + '</span>' +
            (e.tba ? '' : '<button type="button" class="mark-btn mark-btn--sm cal-ics" data-ics="' + esc(e.date + '|' + evTitle(e)) + '" aria-label="Add to my calendar: ' + esc(evTitle(e)) + '">' + icon('cal', 'mark-btn__ico') + '</button>') + '</li>';
        }).join('') + '</ul>';
      }).join('') : '<div class="empty"><h2>No upcoming events</h2></div>') +
      '<p class="cal-actions"><button type="button" class="btn" id="cal-all">Add all upcoming to my calendar</button> <a class="link-btn" href="#/track/calendar' + (showPast ? '' : '/past') + '">' + (showPast ? 'Hide past events' : 'Show past events') + '</a></p>' +
      '<p class="muted cal-src">From the department’s schedule (issued ' + esc(String((PRIV.packs && Object.keys(PRIV.packs).map(function (k) { return PRIV.packs[k].issued; }).filter(Boolean)[0]) || '')) + '). Dates can change, so check announcements from the Training Office.</p>';
  }
  function daysTo(iso) {
    var p = iso.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), n = new Date(); n.setHours(0, 0, 0, 0);
    var k = Math.round((d - n) / 864e5); return k === 0 ? 'today' : k === 1 ? 'tomorrow' : k > 0 ? 'in ' + k + ' days' : Math.abs(k) + ' days ago';
  }
  function mentorsView() {
    var A = PRIV.assign; if (!A) return privLocked('The supervisor and mentor list');
    var mine = me(), row = A.rows.filter(function (r) { return r.res === mine; })[0];
    var yrs = [3, 2, 1];
    return mePicker() +
      (row ? '<div class="card cal-mine"><p class="sec-kicker">Your supervisors and mentor</p><dl class="mnt-dl"><dt>Supervisor 1</dt><dd>' + esc(row.sup1) + '</dd><dt>Supervisor 2</dt><dd>' + esc(row.sup2) + '</dd><dt>Mentor</dt><dd>' + esc(row.mentor) + '</dd></dl>' +
        '<p><a class="btn" href="#/forms/a03-12">Supervision log</a> <a class="btn" href="#/forms/a03-11">Mentoring log</a></p><p class="muted">At least one formal supervision session a month for new cases (<a href="#/s/s08/8.6">8.6</a>) and one formal mentoring session a quarter (<a href="#/s/s08/8.5">8.5</a>).</p></div>' : '') +
      yrs.map(function (y) {
        var rs = A.rows.filter(function (r) { return +r.year === y; }); if (!rs.length) return '';
        return '<h2>' + ['', 'First years', 'Second years', 'Third years'][y] + '</h2><div class="mnt-list">' + rs.map(function (r) {
          return '<div class="card mnt' + (r.res === mine ? ' is-me' : '') + '"><h3>' + esc(r.res) + '</h3><p><span class="muted">Supervisors</span> ' + esc(r.sup1) + ' · ' + esc(r.sup2) + '<br><span class="muted">Mentor</span> ' + esc(r.mentor) + '</p></div>';
        }).join('') + '</div>';
      }).join('') + '<p class="muted cal-src">From the department’s supervision and mentoring list.</p>';
  }
  function icsFor(list) {
    function d(iso) { return iso.replace(/-/g, ''); }
    function next(iso) { var p = iso.split('-'), x = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1)); return x.toISOString().slice(0, 10).replace(/-/g, ''); }
    function clean(t) { return String(t).replace(/[\\,;]/g, function (c) { return '\\' + c; }); }
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//isaymotion//MMWGH Manual//EN\r\nCALSCALE:GREGORIAN\r\n' + list.map(function (e, i) {
      return 'BEGIN:VEVENT\r\nUID:mmwgh-' + d(e.date) + '-' + i + '-' + clean(evTitle(e)).replace(/\W+/g, '').slice(0, 24) + '@isaymotion.github.io\r\nDTSTAMP:' + stamp + '\r\nDTSTART;VALUE=DATE:' + d(e.date) + '\r\nDTEND;VALUE=DATE:' + next(e.end || e.date) + '\r\nSUMMARY:' + clean(evTitle(e)) + '\r\nDESCRIPTION:MMWGH PPMH-RTP\r\nEND:VEVENT\r\n';
    }).join('') + 'END:VCALENDAR\r\n';
  }
  function downloadIcs(list, name) {
    try {
      var blob = new Blob([icsFor(list)], { type: 'text/calendar' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('Calendar file downloaded. Open it to add to your calendar.');
    } catch (e) { toast('Couldn’t create the calendar file on this device.'); }
  }
  AFTER.track = function (arg) {
    if (arg === 'portfolio' && PF) pfAfter();
    var mp = document.getElementById('trk-me');
    if (mp) mp.addEventListener('change', function () { store.set('me', mp.value); route({ keepScroll: true }); });
    Array.prototype.forEach.call(main.querySelectorAll('[data-ics]'), function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-ics'), e = calEvents().filter(function (x) { return x.date + '|' + evTitle(x) === k; })[0];
        if (e) downloadIcs([e], (evTitle(e).replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') || 'event') + '.ics');
      });
    });
    var all = document.getElementById('cal-all');
    if (all) all.addEventListener('click', function () { var t = todayISO(); downloadIcs(calEvents().filter(function (e) { return !e.tba && (e.end || e.date) >= t; }), 'MMWGH-program-calendar.ics'); });
    Array.prototype.forEach.call(main.querySelectorAll('input[name="trkYear"]'), function (r) {
      r.addEventListener('change', function () { store.set('trackYear', +r.value); route({ keepScroll: true }); });
    });
    Array.prototype.forEach.call(main.querySelectorAll('[data-trk]'), function (c) {
      c.addEventListener('change', function () {
        var tk = ticks(), id = c.getAttribute('data-trk');
        if (c.checked) tk[id] = Date.now(); else delete tk[id];
        store.set('track', tk); route({ keepScroll: true });
        var again = main.querySelector('[data-trk="' + id + '"]'); if (again) again.focus({ preventScroll: true });
      });
    });
    var rs = document.getElementById('trk-reset');
    if (rs) rs.addEventListener('click', function () {
      var y = trackYear(); if (!y || !window.confirm('Clear all ticks for the ' + TRK.years[y - 1].label.toLowerCase() + '?')) return;
      var tk = ticks(); yearItems(y).forEach(function (i) { delete tk[i.id]; }); store.set('track', tk); route({ keepScroll: true });
    });
    var f = document.getElementById('rs-form');
    if (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var list = researchList(), id = f.getAttribute('data-id') || ('r' + Date.now().toString(36)), fd = {};
        ['title', 'kind', 'area', 'adviser', 'stage', 'due', 'notes'].forEach(function (k) { fd[k] = f.elements[k].value.trim(); });
        if (!fd.title) return;
        fd.id = id; fd.stage = +fd.stage; fd.t = Date.now();
        var i = -1; list.forEach(function (r, k) { if (r.id === id) i = k; });
        if (i >= 0) list[i] = fd; else list.push(fd);
        store.set('research', list); location.hash = '#/track/research';
      });
      var del = f.querySelector('[data-rs-del]');
      if (del) del.addEventListener('click', function () {
        if (!window.confirm('Delete this project from your tracker?')) return;
        store.set('research', researchList().filter(function (r) { return r.id !== del.getAttribute('data-rs-del'); })); location.hash = '#/track/research';
      });
    }
  };

  /* ----- Residency Portfolio (My residency › Portfolio; data/portfolio.js) -----
     Lists under store keys pf.cases, pf.sup, pf.jc, pf.talks, pf.mentor (arrays of entries with id + fields).
     Case codes only, never names (looksLikeName check). Export = counts and completion only. */
  var PF = window.PORTFOLIO || null;
  if (PF && TRK) {
    SEARCH_INDEX.push({ title: 'Residency Portfolio', text: 'Case log by post and diagnosis, supervision log (new and continuing case, monthly), journal club appraisal, NNT NNH calculator, presentations, Grand Rounds score, mentoring sessions, export summary for evaluation.', href: '#/track/portfolio', kind: 'App' });
    SEARCH_INDEX.push({ title: 'Case log', text: 'Log de-identified cases by post, diagnosis, new or continuing, psychotherapy.', href: '#/track/portfolio/cases', kind: 'App' });
    SEARCH_INDEX.push({ title: 'Supervision log', text: 'Clinical Supervision Notes format: date, time, supervisor, objectives, key learnings (knowledge, skills, attitude), action points. Copy notes.', href: '#/track/portfolio/supervision', kind: 'App' });
    SEARCH_INDEX.push({ title: 'Journal club appraisal', text: 'Structured appraisal: study design, sample size, biases, statistical validity, local applicability. NNT and NNH calculator.', href: '#/track/portfolio/journal', kind: 'App' });
  }
  function looksLikeName(s) { return /^[A-Za-zÑñ.'-]{2,}( [A-Za-zÑñ.'-]{2,})+$/.test(String(s).trim()); }
  function pfList(k) { var x = store.get('pf.' + k, []); return Array.isArray(x) ? x : []; }
  function pfSave(k, list) { store.set('pf.' + k, list); }
  function pfYear() { var y = +store.get('pf.year', 0); return y > 2000 ? y : new Date().getFullYear(); }
  function inYear(e, y) { return String(e.date || '').slice(0, 4) === String(y); }
  function qOf(iso) { return Math.floor((+String(iso).slice(5, 7) - 1) / 3); }
  function byDateDesc(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.t || 0) - (a.t || 0); }
  function postName(c) { var p = PF.posts.filter(function (x) { return x.code === c; })[0]; return p ? p.name : c || ''; }
  function talkKind(k) { return PF.talks.filter(function (x) { return x.k === k; })[0] || { t: k, form: '', src: '' }; }
  function myAssign() { var A = PRIV.assign; if (!A || !me()) return null; return A.rows.filter(function (r) { return r.res === me(); })[0] || null; }
  function supervisorNames() {
    var n = [], row = myAssign();
    if (row) [row.sup1, row.sup2].forEach(function (x) { if (x && n.indexOf(x) < 0) n.push(x); });
    pfList('sup').forEach(function (s) { if (s.who && n.indexOf(s.who) < 0) n.push(s.who); });
    return n;
  }
  function mentorNames() {
    var n = [], row = myAssign();
    if (row && row.mentor) n.push(row.mentor);
    pfList('mentor').forEach(function (s) { if (s.who && n.indexOf(s.who) < 0) n.push(s.who); });
    return n;
  }
  /* Form schemas: [key, label, type, options/extra]. Types: code, date, time, text, num, sel, check, area, list(datalist). */
  var PF_FORMS = {
    cases: { title: 'case', list: 'cases', fields: function () { return [
      ['code', 'Case code (no names or initials)', 'code', { req: true, ph: 'e.g. MW-B12' }],
      ['date', 'Date first seen', 'date', { req: true }],
      ['post', 'Post or rotation', 'sel', { opts: PF.posts.map(function (p) { return [p.code, p.name]; }) }],
      ['dx', 'Primary diagnosis group', 'sel', { opts: PF.dx.map(function (d) { return [d, d]; }) }],
      ['type', 'Case', 'seg', { opts: [['new', 'New case'], ['cont', 'Continuing case']] }],
      ['year', 'Your year level when seen', 'seg', { opts: [['1', 'First year'], ['2', 'Second year'], ['3', 'Third year']] }],
      ['pt', 'Psychotherapy case', 'check'],
      ['supd', 'Presented to a consultant supervisor', 'check']
    ]; } },
    sup: { title: 'supervision session', list: 'sup', fields: function () { return [
      ['date', 'Date', 'date', { req: true }],
      ['start', 'Time started', 'time'],
      ['end', 'Time ended', 'time'],
      ['who', 'Supervisor', 'list', { opts: supervisorNames(), req: true }],
      ['kind', 'Supervision for a', 'seg', { opts: PF.supKinds.map(function (k, i) { return [i ? 'cont' : 'new', k]; }) }],
      ['fmt', 'Format', 'seg', { opts: PF.supFormats.map(function (k) { return [k.toLowerCase(), k]; }) }],
      ['pres', 'I presented the case', 'check'],
      ['code', 'Case code (optional, no names)', 'code', { ph: 'e.g. OPU-07' }],
      ['obj', 'Objectives of the supervision session', 'area'],
      ['know', 'Key learnings: Knowledge', 'area'],
      ['skill', 'Key learnings: Skills', 'area'],
      ['att', 'Key learnings: Attitude', 'area'],
      ['act', 'Action points for improving patient care', 'area']
    ]; } },
    jc: { title: 'journal club appraisal', list: 'jc', fields: function () { return [
      ['title', 'Article title', 'text', { req: true }],
      ['cite', 'Journal, year', 'text', { ph: 'e.g. Lancet Psychiatry, 2026' }],
      ['date', 'Date presented', 'date', { req: true }],
      ['design', 'Type of study', 'sel', { opts: PF.designs.map(function (d) { return [d, d]; }) }],
      ['n', 'Number of participants (n)', 'num']
    ].concat(PF.appraisal.map(function (a) { return ['a_' + a.k, a.t, 'area', { hint: a.hint }]; })).concat([
      ['nnt', '', 'nnt'],
      ['verdict', 'Bottom line', 'seg', { opts: PF.verdicts.map(function (v) { return [v, v]; }) }]
    ]); } },
    talks: { title: 'presentation', list: 'talks', fields: function () { return [
      ['kind', 'Kind', 'sel', { opts: PF.talks.map(function (k) { return [k.k, k.t]; }) }],
      ['date', 'Date', 'date', { req: true }],
      ['title', 'Topic or title (no patient names)', 'text', { req: true }],
      ['who', 'Consultant or moderator', 'text'],
      ['score', 'Score, if given (%)', 'num', { min: 0, max: 100 }]
    ]; } },
    mentor: { title: 'mentoring session', list: 'mentor', fields: function () { return [
      ['date', 'Date of mentoring', 'date', { req: true }],
      ['who', 'Mentor', 'list', { opts: mentorNames(), req: true }],
      ['kind', 'Session', 'seg', { opts: PF.mentorKinds.map(function (k) { return [k, k]; }) }],
      ['learn', 'Key learnings / reflections', 'area']
    ]; } }
  };
  function pfField(f, r) {
    var k = f[0], lab = f[1], ty = f[2], o = f[3] || {}, v = r[k] == null ? '' : r[k], id = 'pf-' + k, req = o.req ? ' required' : '';
    if (ty === 'check') return '<label class="pf-check"><input type="checkbox" name="' + k + '"' + (v ? ' checked' : '') + '><span>' + esc(lab) + '</span></label>';
    if (ty === 'seg') return '<fieldset class="pf-seg"><legend>' + esc(lab) + '</legend><div class="seg">' + o.opts.map(function (op, i) {
      var on = v === '' ? i === 0 : String(v) === String(op[0]);
      return '<label><input type="radio" name="' + k + '" value="' + esc(op[0]) + '"' + (on ? ' checked' : '') + '><span>' + esc(op[1]) + '</span></label>';
    }).join('') + '</div></fieldset>';
    if (ty === 'sel') return '<label>' + esc(lab) + '<select name="' + k + '">' + o.opts.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (String(v) === String(op[0]) ? ' selected' : '') + '>' + esc(op[1]) + '</option>'; }).join('') + '</select></label>';
    if (ty === 'area') return '<label>' + esc(lab) + (o.hint ? '<small class="pf-hint">' + esc(o.hint) + '</small>' : '') + '<textarea name="' + k + '" rows="3" maxlength="3000">' + esc(v) + '</textarea></label>';
    if (ty === 'list') return '<label>' + esc(lab) + '<input name="' + k + '" list="' + id + '-dl" maxlength="120" value="' + esc(v) + '"' + req + '><datalist id="' + id + '-dl">' + (o.opts || []).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist></label>';
    if (ty === 'nnt') return nntBox(r);
    var type = ty === 'num' ? 'number' : ty === 'code' ? 'text' : ty;
    if (ty === 'date' && !v && o.req) v = todayISO();
    return '<label>' + esc(lab) + '<input type="' + type + '" name="' + k + '"' + (ty === 'code' ? ' autocomplete="off" autocapitalize="characters" maxlength="24" data-code="1"' : ty === 'text' ? ' maxlength="300"' : '') +
      (ty === 'num' ? ' inputmode="decimal" step="any"' + (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') : '') +
      (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + ' value="' + esc(v) + '"' + req + '></label>';
  }
  /* NNT / NNH from control and experimental event rates (in %). */
  function nntCalc(cer, eer, good) {
    cer = parseFloat(cer); eer = parseFloat(eer);
    if (isNaN(cer) || isNaN(eer) || cer < 0 || eer < 0 || cer > 100 || eer > 100) return null;
    var c = cer / 100, e = eer / 100, benefit = good ? e - c : c - e;    // absolute benefit (positive = the treatment helps)
    var out = { arr: benefit, rr: c ? e / c : null };
    if (!good && c) out.rrr = (c - e) / c;
    if (good && c) out.rbi = (e - c) / c;
    if (benefit > 0) out.nnt = Math.ceil(1 / benefit - 1e-9); else if (benefit < 0) out.nnh = Math.ceil(1 / -benefit - 1e-9);
    return out;
  }
  function nntText(r) {
    var x = nntCalc(r.cer, r.eer, r.good === 'good');
    if (!x) return 'Enter both event rates (0–100%).';
    var pct = function (v) { return (Math.round(v * 1000) / 10) + '%'; };
    var good = r.good === 'good', up = x.arr >= 0, s;
    if (good) s = (up ? 'Absolute benefit increase ' : 'Absolute benefit decrease ') + pct(Math.abs(x.arr)) + '. ' + (x.rbi != null ? (up ? 'Relative benefit increase ' : 'Relative benefit decrease ') + pct(Math.abs(x.rbi)) + '. ' : '');
    else s = (up ? 'Absolute risk reduction ' : 'Absolute risk increase ') + pct(Math.abs(x.arr)) + '. ' + (x.rrr != null ? (up ? 'Relative risk reduction ' : 'Relative risk increase ') + pct(Math.abs(x.rrr)) + '. ' : '');
    if (x.nnt) s += 'NNT = ' + x.nnt + ': treat ' + x.nnt + ' patients for one more to benefit.';
    else if (x.nnh) s += 'NNH = ' + x.nnh + ': treating ' + x.nnh + ' patients causes one more to be worse off.';
    else s += 'No difference between groups.';
    return s;
  }
  function nntBox(r) {
    return '<fieldset class="pf-nnt"><legend>NNT / NNH calculator</legend><p class="muted">From the trial’s main outcome. Event rate = % of patients with the outcome in each group.</p>' +
      '<div class="seg"><label><input type="radio" name="good" value="bad"' + (r.good !== 'good' ? ' checked' : '') + '><span>Bad outcome (relapse, side effect)</span></label><label><input type="radio" name="good" value="good"' + (r.good === 'good' ? ' checked' : '') + '><span>Good outcome (response, remission)</span></label></div>' +
      '<div class="pf-nnt__in"><label>Control group (%)<input type="number" name="cer" inputmode="decimal" step="any" min="0" max="100" value="' + esc(r.cer == null ? '' : r.cer) + '"></label>' +
      '<label>Treatment group (%)<input type="number" name="eer" inputmode="decimal" step="any" min="0" max="100" value="' + esc(r.eer == null ? '' : r.eer) + '"></label></div>' +
      '<p class="pf-nnt__out" id="pf-nnt-out" aria-live="polite">' + esc(nntText(r)) + '</p></fieldset>';
  }
  function pfForm(kind, r) {
    var F = PF_FORMS[kind], isNew = !r || !r.id; r = r || {};
    if (kind === 'cases' && isNew) r = { year: String(trackYear() || 1) };
    return '<form class="card trk-form pf-form" id="pf-form" data-kind="' + kind + '" data-id="' + esc(r.id || '') + '"><h2>' + (isNew ? 'Add a ' : 'Edit ') + esc(F.title) + '</h2>' +
      (kind === 'cases' || kind === 'sup' ? '<p class="pf-warn">Use a code only, never a name or initials. Everything stays on this device.</p>' : '') +
      F.fields().map(function (f) { return pfField(f, r); }).join('') +
      '<p class="pf-err" id="pf-err" role="alert"></p>' +
      '<p class="trk-form__btns"><button class="btn btn--solid" type="submit">Save</button> <a class="btn" href="' + pfBack(kind) + '">Cancel</a>' +
      (kind === 'sup' && !isNew ? ' <button type="button" class="btn" id="pf-copy">Copy notes</button>' : '') +
      (!isNew ? ' <button type="button" class="link-btn" id="pf-del">Delete</button>' : '') + '</p></form>';
  }
  function pfBack(kind) { return '#/track/portfolio/' + ({ cases: 'cases', sup: 'supervision', jc: 'journal', talks: 'talks', mentor: 'talks' })[kind]; }
  function supNotes(s) {
    return 'Clinical Supervision Notes\nDate: ' + fmtDate(s.date) + '\nTime started: ' + (s.start || '') + '\nTime ended: ' + (s.end || '') +
      '\nSupervisor: ' + (s.who || '') + '\nSession: ' + (s.kind === 'cont' ? 'Continuing case' : 'New case') + ' supervision, ' + (s.fmt || 'individual') + (s.code ? ' (' + s.code + ')' : '') +
      '\n\nObjectives of the supervision session:\n' + (s.obj || '') + '\n\nSummary of key learnings\nKnowledge: ' + (s.know || '') + '\nSkills: ' + (s.skill || '') + '\nAttitude: ' + (s.att || '') +
      '\n\nAction points for improving patient care:\n' + (s.act || '') + '\n\nName and signature of supervisor: ____________________\n';
  }
  function copyText(txt) {
    function done() { toast('Copied. Paste it into your supervision notes.'); }
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(txt).then(done, fallback); return; } } catch (e) {}
    fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('Couldn’t copy on this device.'); }
      ta.remove();
    }
  }
  /* Year statistics, shared by the summary and the export. */
  function pfStats(y) {
    var now = new Date(), cy = now.getFullYear(), lastM = y < cy ? 11 : y > cy ? -1 : now.getMonth(), lastQ = lastM < 0 ? -1 : Math.floor(lastM / 3);
    var cases = pfList('cases').filter(function (e) { return inYear(e, y); }), sup = pfList('sup').filter(function (e) { return inYear(e, y); });
    var jc = pfList('jc').filter(function (e) { return inYear(e, y); }), talks = pfList('talks').filter(function (e) { return inYear(e, y); }), men = pfList('mentor').filter(function (e) { return inYear(e, y); });
    var months = [], i, byPost = {}, byDx = {}, byTalk = {};
    for (i = 0; i < 12; i++) months.push({ n: 0, c: 0 });
    sup.forEach(function (s) { var m = +s.date.slice(5, 7) - 1; if (s.kind === 'cont') months[m].c++; else months[m].n++; });
    var mq = [0, 0, 0, 0], jq = [0, 0, 0, 0];
    men.forEach(function (e) { mq[qOf(e.date)]++; });
    jc.forEach(function (e) { jq[qOf(e.date)]++; });
    cases.forEach(function (c) { byPost[c.post] = (byPost[c.post] || 0) + 1; byDx[c.dx] = (byDx[c.dx] || 0) + 1; });
    talks.forEach(function (t) { byTalk[t.kind] = (byTalk[t.kind] || 0) + 1; });
    /* Months before the first thing logged (e.g. before residency started) are not counted as missed. */
    var first = null;
    ['cases', 'sup', 'jc', 'talks', 'mentor'].forEach(function (k) { pfList(k).forEach(function (e) { if (e.date && (!first || e.date < first)) first = e.date; }); });
    var fy = first ? +first.slice(0, 4) : null, firstM = !first || fy > y ? lastM + 1 : fy < y ? 0 : +first.slice(5, 7) - 1, firstQ = Math.floor(firstM / 3);
    var met = 0, mN = 0, mC = 0;
    months.forEach(function (m, k) { if (k <= lastM && k >= firstM) { if (m.n) mN++; if (m.c) mC++; if (m.n && m.c) met++; } });
    var gr = talks.filter(function (t) { return t.kind === 'gr' && t.score !== '' && t.score != null && !isNaN(+t.score); }).map(function (t) { return +t.score; });
    return {
      y: y, lastM: lastM, lastQ: lastQ, firstM: firstM, firstQ: firstQ, elapsed: Math.max(0, lastM - firstM + 1), elapsedQ: Math.max(0, lastQ - firstQ + 1), cases: cases, sup: sup, jc: jc, talks: talks, men: men, months: months, mq: mq, jq: jq,
      byPost: byPost, byDx: byDx, byTalk: byTalk, met: met, mN: mN, mC: mC,
      newC: cases.filter(function (c) { return c.type !== 'cont'; }).length, pt: cases.filter(function (c) { return c.pt; }).length,
      grBest: gr.length ? Math.max.apply(null, gr) : null
    };
  }
  function pfYears() {
    var ys = [new Date().getFullYear()];
    ['cases', 'sup', 'jc', 'talks', 'mentor'].forEach(function (k) { pfList(k).forEach(function (e) { var y = +String(e.date || '').slice(0, 4); if (y > 2000 && ys.indexOf(y) < 0) ys.push(y); }); });
    if (ys.indexOf(pfYear()) < 0) ys.push(pfYear());
    return ys.sort();
  }
  var MON = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  function monthName(k) { return new Date(2026, k, 1).toLocaleDateString(locale(), { month: 'long' }); }
  function pfSummary() {
    var S = pfStats(pfYear()), y = S.y;
    var yearSel = '<label class="pf-yearsel">Year <select id="pf-year">' + pfYears().map(function (v) { return '<option' + (v === y ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label>';
    var bars = function (obj, label) {
      var keys = Object.keys(obj).sort(function (a, b) { return obj[b] - obj[a]; }), max = keys.length ? obj[keys[0]] : 1;
      return keys.length ? '<ul class="pf-bars">' + keys.map(function (k) { return '<li><span class="pf-bars__l">' + esc(label(k)) + '</span><span class="pf-bars__n">' + obj[k] + '</span><span class="pf-bars__b" aria-hidden="true"><span style="width:' + Math.round(100 * obj[k] / max) + '%"></span></span></li>'; }).join('') + '</ul>' : '';
    };
    var monthCells = S.months.map(function (m, k) {
      var future = k > S.lastM || k < S.firstM, ok = m.n && m.c, cls = future ? 'is-future' : ok ? 'is-ok' : (m.n || m.c) ? 'is-part' : 'is-miss';
      var lab = monthName(k) + ': ' + (k < S.firstM && k <= S.lastM ? 'before you started logging' : future ? 'not yet' : (m.n ? m.n + ' new-case' : 'no new-case') + ', ' + (m.c ? m.c + ' continuing-case' : 'no continuing-case') + ' supervision');
      return '<li class="pf-mon ' + cls + '" title="' + esc(lab) + '"><span class="pf-mon__m">' + MON[k] + '</span><span class="pf-mon__d"><b class="' + (m.n ? 'on' : '') + '">N</b><b class="' + (m.c ? 'on' : '') + '">C</b></span><span class="sr-only">' + esc(lab) + '</span></li>';
    }).join('');
    var quarters = function (arr, what) {
      return '<ul class="pf-q">' + arr.map(function (n, q) {
        var future = q > S.lastQ || q < S.firstQ, cls = future ? 'is-future' : n ? 'is-ok' : 'is-miss';
        return '<li class="' + cls + '"><strong>Q' + (q + 1) + '</strong><span>' + (n ? n + ' ' + what + (n > 1 ? 's' : '') : future ? '—' : 'none') + '</span></li>';
      }).join('') + '</ul>';
    };
    var elapsed = S.elapsed, rule = function (r) { return '<p class="pf-rule">' + esc(r.text) + ' ' + srcLink(r.src) + '</p>'; };
    return '<p class="pf-printhead" id="pf-printhead"></p><div class="pf-top no-print">' + yearSel + '<p class="muted">Counts for ' + y + ' from what you log here.</p></div>' +
      '<div class="pf-stats">' +
        '<a class="card pf-stat" href="#/track/portfolio/cases"><strong>' + S.cases.length + '</strong><span>cases</span><small>' + S.newC + ' new · ' + (S.cases.length - S.newC) + ' continuing · ' + S.pt + ' psychotherapy</small></a>' +
        '<a class="card pf-stat" href="#/track/portfolio/supervision"><strong>' + S.sup.length + '</strong><span>supervision sessions</span><small>' + (elapsed > 0 ? S.met + ' of ' + elapsed + ' months fully met' : 'year not started') + '</small></a>' +
        '<a class="card pf-stat" href="#/track/portfolio/journal"><strong>' + S.jc.length + '</strong><span>journal appraisals</span><small>' + S.jq.filter(Boolean).length + ' of ' + S.elapsedQ + ' quarter' + (S.elapsedQ === 1 ? '' : 's') + '</small></a>' +
        '<a class="card pf-stat" href="#/track/portfolio/talks"><strong>' + S.talks.length + '</strong><span>presentations</span><small>' + S.men.length + ' mentoring session' + (S.men.length === 1 ? '' : 's') + '</small></a>' +
      '</div>' +
      '<section class="card pf-sec"><h2>Supervision, month by month</h2>' + rule(PF.rules.supervision) + '<ul class="pf-months">' + monthCells + '</ul><p class="pf-legend"><b class="on">N</b> new case · <b class="on">C</b> continuing case · green = both done</p><p><a class="btn" href="#/track/portfolio/supervision/new">Log a supervision</a> <a class="btn" href="#/forms/a03-12">Supervision Monitoring Form</a></p></section>' +
      '<section class="card pf-sec"><h2>Mentoring</h2>' + rule(PF.rules.mentoring) + quarters(S.mq, 'session') + '<p><a class="btn" href="#/track/portfolio/talks/new-mentor">Log mentoring</a> <a class="btn" href="#/forms/a03-11">Mentoring Monitoring Form</a></p></section>' +
      '<section class="card pf-sec"><h2>Journal club</h2>' + rule(PF.rules.journal) + quarters(S.jq, 'appraisal') + '<p><a class="btn" href="#/track/portfolio/journal/new">Appraise an article</a> <a class="btn" href="#/forms/a03-8">Journal Presentation Evaluation Form</a></p></section>' +
      '<section class="card pf-sec"><h2>Cases by post</h2>' + (S.cases.length ? bars(S.byPost, postName) : '<p class="muted">No cases logged for ' + y + ' yet.</p>') + '<p><a class="btn" href="#/track/portfolio/cases/new">Log a case</a></p></section>' +
      (S.cases.length ? '<section class="card pf-sec"><h2>Cases by diagnosis group</h2>' + bars(S.byDx, function (k) { return k; }) + '</section>' : '') +
      '<section class="card pf-sec"><h2>Presentations</h2>' + rule(PF.rules.grandRounds) + (S.talks.length ? bars(S.byTalk, function (k) { return talkKind(k).t; }) : '<p class="muted">None logged for ' + y + ' yet.</p>') +
        (S.grBest != null ? '<p class="pf-gr ' + (S.grBest >= 75 ? 'is-ok' : 'is-miss') + '">Best Grand Rounds score: <strong>' + S.grBest + '%</strong> ' + (S.grBest >= 75 ? '(passed)' : '(below 75%)') + '</p>' : '') + '</section>' +
      '<section class="card pf-sec pf-export no-print"><h2>Summary for your evaluation</h2><p>Counts and completion only: no case codes, no names and none of your notes. Add a code your Training Office will recognise, such as your batch number, in place of your name.</p>' +
        '<label class="pf-codein">Your code<input id="pf-mycode" maxlength="24" autocomplete="off" value="' + esc(store.get('pf.code', '')) + '" placeholder="e.g. R1-2027-04"></label><p class="pf-err" id="pf-code-err" role="alert"></p>' +
        '<p><button type="button" class="btn btn--solid" id="pf-csv">Download summary (CSV)</button> <button type="button" class="btn" id="pf-print">Print summary</button></p>' +
        '<p class="muted">Your full entries are kept in the app’s backup (About › Backup), not in this summary.</p></section>';
  }
  function pfRows(kind) {
    var list = pfList(kind === 'talks' ? 'talks' : PF_FORMS[kind].list).slice().sort(byDateDesc);
    var row = function (href, title, meta) { return '<li><a class="pf-row" href="' + href + '"><strong>' + title + '</strong><span>' + meta + '</span></a></li>'; };
    if (kind === 'cases') return list.map(function (c) { return row('#/track/portfolio/cases/' + esc(c.id), esc(c.code) + ' · ' + esc(postName(c.post)), esc(fmtDate(c.date)) + ' · ' + esc(c.dx) + ' · ' + (c.type === 'cont' ? 'continuing' : 'new') + (c.pt ? ' · psychotherapy' : '')); });
    if (kind === 'sup') return list.map(function (s) { return row('#/track/portfolio/supervision/' + esc(s.id), (s.kind === 'cont' ? 'Continuing case' : 'New case') + (s.fmt === 'group' ? ' · group' : ''), esc(fmtDate(s.date)) + ' · ' + esc(s.who || '') + (s.code ? ' · ' + esc(s.code) : '')); });
    if (kind === 'jc') return list.map(function (j) { return row('#/track/portfolio/journal/' + esc(j.id), esc(j.title), esc(fmtDate(j.date)) + (j.design ? ' · ' + esc(j.design) : '') + (j.verdict ? ' · ' + esc(j.verdict) : '')); });
    return list.map(function (t) { return row('#/track/portfolio/talks/' + esc(t.id), esc(t.title), esc(fmtDate(t.date)) + ' · ' + esc(talkKind(t.kind).t) + (t.score !== '' && t.score != null ? ' · ' + esc(t.score) + '%' : '')); });
  }
  function pfListView(kind, empty, addHref, addLabel, intro) {
    var rows = pfRows(kind);
    return (intro ? '<p class="muted">' + intro + '</p>' : '') + '<p><a class="btn btn--solid" href="' + addHref + '">' + addLabel + '</a></p>' +
      (rows.length ? '<ul class="pf-list">' + rows.join('') + '</ul>' : '<div class="empty"><h2>' + esc(empty) + '</h2></div>');
  }
  function portfolioView(sub, id) {
    var tabs = [['', 'Summary'], ['cases', 'Cases'], ['supervision', 'Supervision'], ['journal', 'Journal club'], ['talks', 'Talks & mentoring']];
    var nav = '<nav class="pf-tabs" aria-label="Portfolio">' + tabs.map(function (tb) {
      var on = (sub || '') === tb[0];
      return '<a class="pf-tab' + (on ? ' is-on' : '') + '" href="#/track/portfolio' + (tb[0] ? '/' + tb[0] : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + tb[1] + '</a>';
    }).join('') + '</nav>';
    var find = function (k) { return pfList(k).filter(function (e) { return e.id === id; })[0]; };
    var body;
    if (sub === 'cases') body = id === 'new' ? pfForm('cases') : find('cases') ? pfForm('cases', find('cases')) :
      pfListView('cases', 'No cases yet', '#/track/portfolio/cases/new', 'Log a case', 'De-identified case log by post and diagnosis. Case codes only; never names or initials (<a href="#/s/s08/8.3">8.3</a>).');
    else if (sub === 'supervision') body = id === 'new' ? pfForm('sup') : find('sup') ? pfForm('sup', find('sup')) :
      pfListView('sup', 'No supervision sessions yet', '#/track/portfolio/supervision/new', 'Log a supervision', 'In the Clinical Supervision Notes format of <a href="#/s/s08/8.6">8.6</a>. Open a session to copy its notes.');
    else if (sub === 'journal') body = id === 'new' ? pfForm('jc') : find('jc') ? pfForm('jc', find('jc')) :
      pfListView('jc', 'No appraisals yet', '#/track/portfolio/journal/new', 'Appraise an article', 'Structured appraisal as <a href="#/s/s08/8.3">8.3.4</a> asks: design, sample size, biases, statistical validity and applicability to our patients, with an NNT/NNH calculator.');
    else if (sub === 'talks') {
      if (id === 'new' || id === 'new-talk') body = pfForm('talks');
      else if (id === 'new-mentor') body = pfForm('mentor');
      else if (find('talks')) body = pfForm('talks', find('talks'));
      else if (find('mentor')) body = pfForm('mentor', find('mentor'));
      else {
        var ms = pfList('mentor').slice().sort(byDateDesc);
        body = pfListView('talks', 'No presentations yet', '#/track/portfolio/talks/new-talk', 'Log a presentation', 'Grand Rounds, case conferences, case presentations and other talks (<a href="#/s/s08/8.3">8.3</a>).') +
          '<h2 class="pf-h2">Mentoring sessions</h2><p class="muted">At least one formal session a quarter (<a href="#/s/s08/8.5">8.5</a>).' + (myAssign() ? ' Your mentor: ' + esc(myAssign().mentor) + '.' : '') + '</p><p><a class="btn btn--solid" href="#/track/portfolio/talks/new-mentor">Log mentoring</a></p>' +
          (ms.length ? '<ul class="pf-list">' + ms.map(function (m) { return '<li><a class="pf-row" href="#/track/portfolio/talks/' + esc(m.id) + '"><strong>' + esc(m.who || 'Mentoring') + '</strong><span>' + esc(fmtDate(m.date)) + ' · ' + esc(m.kind || '') + '</span></a></li>'; }).join('') + '</ul>' : '<div class="empty"><h2>No mentoring sessions yet</h2></div>');
      }
    } else body = pfSummary();
    return '<div class="pf">' + nav + body + '</div>';
  }
  function pfCsv() {
    var S = pfStats(pfYear()), code = String(store.get('pf.code', '') || '').trim(), rows = [];
    var add = function (k, v) { rows.push([k, v]); };
    add('Program', 'MMWGH ' + (window.HOSPITAL ? HOSPITAL.program : ''));
    add('Resident code', code); add('Year', S.y); add('Generated', todayISO()); add('App version', APP_META.version);
    add('Cases: total', S.cases.length); add('Cases: new', S.newC); add('Cases: continuing', S.cases.length - S.newC); add('Cases: psychotherapy', S.pt);
    add('Cases: presented to a supervisor', S.cases.filter(function (c) { return c.supd; }).length);
    PF.posts.forEach(function (p) { if (S.byPost[p.code]) add('Cases at ' + p.name, S.byPost[p.code]); });
    PF.dx.forEach(function (d) { if (S.byDx[d]) add('Cases: ' + d, S.byDx[d]); });
    add('Supervision: sessions', S.sup.length);
    add('Supervision: months counted (from first entry)', S.elapsed);
    add('Supervision: months with a new-case session', S.mN); add('Supervision: months with a continuing-case session', S.mC); add('Supervision: months meeting 8.6 (both)', S.met);
    S.months.forEach(function (m, k) { if (k <= S.lastM && k >= S.firstM) add('Supervision ' + monthName(k), 'new ' + m.n + ' / continuing ' + m.c); });
    add('Mentoring: sessions', S.men.length); add('Mentoring: quarters with a session', S.mq.filter(Boolean).length + ' of ' + S.elapsedQ);
    add('Journal club: appraisals', S.jc.length); add('Journal club: quarters with an appraisal', S.jq.filter(Boolean).length + ' of ' + S.elapsedQ);
    PF.talks.forEach(function (t) { if (S.byTalk[t.k]) add('Presentations: ' + t.t, S.byTalk[t.k]); });
    if (S.grBest != null) add('Grand Rounds: best score (%)', S.grBest);
    var q = function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '﻿Item,Value\r\n' + rows.map(function (r) { return q(r[0]) + ',' + q(r[1]); }).join('\r\n') + '\r\n';
  }
  function pfDownload(name, text, type) {
    try {
      var blob = new Blob([text], { type: type }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('Summary downloaded.');
    } catch (e) { toast('Couldn’t create the file on this device.'); }
  }
  function pfCodeOk() {
    var el = document.getElementById('pf-mycode'), err = document.getElementById('pf-code-err'), v = el ? el.value.trim() : '';
    if (v && looksLikeName(v)) { if (err) err.textContent = 'That looks like a name. Use a code such as R1-2027-04 instead.'; if (el) el.focus(); return false; }
    if (err) err.textContent = ''; store.set('pf.code', v); return true;
  }
  function pfAfter() {
    var ys = document.getElementById('pf-year');
    if (ys) ys.addEventListener('change', function () { store.set('pf.year', +ys.value); route({ keepScroll: true }); });
    var csv = document.getElementById('pf-csv');
    if (csv) csv.addEventListener('click', function () { if (pfCodeOk()) pfDownload('MMWGH-portfolio-summary-' + pfYear() + '.csv', pfCsv(), 'text/csv'); });
    var pr = document.getElementById('pf-print');
    if (pr) pr.addEventListener('click', function () {
      if (!pfCodeOk()) return;
      var c = store.get('pf.code', ''), h = document.getElementById('pf-printhead');
      if (h) h.textContent = 'Residency Portfolio summary · ' + pfYear() + (c ? ' · ' + c : '') + ' · printed ' + fmtDate(todayISO());
      document.body.classList.add('printing-pf'); window.print();
      setTimeout(function () { document.body.classList.remove('printing-pf'); }, 600);
    });
    var f = document.getElementById('pf-form');
    if (!f) return;
    var kind = f.getAttribute('data-kind'), F = PF_FORMS[kind], err = document.getElementById('pf-err');
    var out = document.getElementById('pf-nnt-out');
    if (out) f.addEventListener('input', function () { out.textContent = nntText(pfRead(f, F)); });
    if (out) f.addEventListener('change', function () { out.textContent = nntText(pfRead(f, F)); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = pfRead(f, F), bad = null;
      F.fields().forEach(function (fd) { if (fd[2] === 'code' && r[fd[0]] && looksLikeName(r[fd[0]]) && !bad) bad = fd[0]; });
      if (bad) { err.textContent = 'That looks like a name. Use a code such as MW-B12 instead.'; f.elements[bad].focus(); return; }
      if (kind === 'cases' && !/\d/.test(r.code) && r.code.length <= 4 && /^[A-Za-zÑñ.]+$/.test(r.code)) { err.textContent = 'That looks like initials. Use a code with a number, such as MW-B12.'; f.elements.code.focus(); return; }
      var list = pfList(F.list), id = f.getAttribute('data-id') || (kind.charAt(0) + Date.now().toString(36));
      r.id = id; r.t = Date.now();
      var i = -1; list.forEach(function (x, k) { if (x.id === id) i = k; });
      if (i >= 0) list[i] = r; else list.push(r);
      pfSave(F.list, list); toast('Saved.'); location.hash = pfBack(kind);
    });
    var del = document.getElementById('pf-del');
    if (del) del.addEventListener('click', function () {
      if (!window.confirm('Delete this ' + F.title + '?')) return;
      var id = f.getAttribute('data-id'); pfSave(F.list, pfList(F.list).filter(function (x) { return x.id !== id; })); location.hash = pfBack(kind);
    });
    var cp = document.getElementById('pf-copy');
    if (cp) cp.addEventListener('click', function () { copyText(supNotes(pfRead(f, F))); });
  }
  function pfRead(f, F) {
    var r = {};
    F.fields().forEach(function (fd) {
      var k = fd[0], ty = fd[2];
      if (ty === 'nnt') { ['cer', 'eer'].forEach(function (x) { r[x] = f.elements[x].value.trim(); }); var g = f.querySelector('input[name="good"]:checked'); r.good = g ? g.value : 'bad'; return; }
      if (ty === 'check') { r[k] = !!f.elements[k].checked; return; }
      if (ty === 'seg') { var c = f.querySelector('input[name="' + k + '"]:checked'); r[k] = c ? c.value : ''; return; }
      var v = f.elements[k].value.trim(); r[k] = ty === 'code' ? v.toUpperCase() : v;
    });
    return r;
  }

  /* ----- Fill-in forms (Appendices III and V): built from the transcribed form blocks.
     ____ → text box, [ ] / ( ) → tick box, rating columns (O/A/P/E/N/NA, 4/3/2/1/N/A, 5…1, descriptor columns) → one choice per row,
     empty cells → inputs. Weighted 1–5 tables compute Weight × Rating ÷ 5 and a total; rating tables show an average.
     Drafts: store 'forms' {key:{v:{fieldId:value}, rows:{tableId:n}, t}}. Printing uses the browser's print / Save as PDF. ===== */
  var FORM_SECS = ['a03', 'a05'];
  function formList() {
    var out = [];
    FORM_SECS.forEach(function (sid) {
      var d = MAN[sid]; if (!d) return;
      var cur = null;
      d.blocks.forEach(function (b, i) {
        if (b.h) { cur = { key: sid + '-' + b.h, sec: sid, num: b.h, title: b.t, blocks: [], start: i, pages: null }; out.push(cur); return; }
        if (!cur) return;
        if (b.pages) { cur.pages = b.pages; return; }
        cur.blocks.push(b);
      });
    });
    return out;
  }
  function formByKey(k) { return formList().filter(function (f) { return f.key === k; })[0]; }
  function formNo(f) {
    var m = null; f.blocks.forEach(function (b) { var s = b.p || b.note || ''; var x = /MMH-[A-Z]{2,4}-[\d-]+/.exec(s); if (x && !m) m = x[0]; });
    return m;
  }
  function drafts() { var d = store.get('forms', {}); return d && typeof d === 'object' ? d : {}; }
  var OPT_RE = /^(O|A|P|E|N|NA|N\/A|[1-5])$|^[1-5]\s*-\s*[A-Z]/;
  function optCols(head) { var o = []; (head || []).forEach(function (h, i) { if (OPT_RE.test(String(h).trim())) o.push(i); }); return o; }
  function optVal(h) { var s = String(h).trim(); var m = /^([0-5])/.exec(s); if (m) return +m[1]; return { O: 4, A: 3, P: 2, E: 1, N: 0 }[s]; }
  function optLabel(h) { return String(h).trim().replace(/^([1-5])\s*-\s*/, '$1 · '); }
  var NUM_HEAD = /score|rating|marks|total|subtotal|equivalent|raw|%/i;
  function fillPara(text, fid) {
    var n = 0, s = String(text);
    if (/Click or tap here to enter text\.?/.test(s)) {
      var lab = s.replace(/Click or tap here to enter text\.?/, '').trim();
      return '<label class="fill-block"><span>' + rich(lab) + '</span><textarea data-f="' + fid + '-t" rows="3"></textarea></label>';
    }
    var html = esc(s).replace(/\[ \]|\( \)/g, function () { return '<input type="checkbox" class="fill-check" data-f="' + fid + '-c' + (n++) + '" aria-label="Tick">'; });
    var parts = html.split(/_{2,}/);
    if (parts.length === 1) return '<p>' + html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</p>';
    var out = '';
    parts.forEach(function (p, i) {
      out += '<span class="fill-txt">' + p + '</span>';
      if (i < parts.length - 1) {
        var lab = (p.replace(/<[^>]+>/g, '').split(/\s{2,}/).pop() || '').replace(/[:\s]+$/, '').trim() || 'Answer';
        var wide = /comment|recommend|remark|strength|improve/i.test(lab);
        out += wide ? '<textarea class="fill-in fill-in--wide" data-f="' + fid + '-b' + i + '" rows="2" aria-label="' + lab + '"></textarea>' : '<input class="fill-in" data-f="' + fid + '-b' + i + '" aria-label="' + lab + '"' + (/date/i.test(lab) ? ' type="date"' : '') + '>';
      }
    });
    return '<p class="fill-line">' + out + '</p>';
  }
  function fillTable(b, tid, extra) {
    var tb = b.table, head = tb.head || [], oc = optCols(head);
    var descriptorOpts = oc.length && tb.rows.some(function (r) { return oc.some(function (c) { return String(r[c] || '').length > 12; }); });
    var wCol = -1, rCol = -1, xCol = -1;
    head.forEach(function (h, i) { h = String(h); if (/weight|^percent/i.test(h) && wCol < 0) wCol = i; if (/rating \(1-5\)|marks \(b\)|1 - 5/i.test(h)) rCol = i; if (/rating\*%|actual marks/i.test(h)) xCol = i; });
    var weighted = wCol >= 0 && rCol >= 0 && xCol >= 0;
    var rows = tb.rows.slice(), isLog = !oc.length && rows.length && rows.every(function (r) { return r.every(function (c) { return !String(c).trim(); }); });
    for (var k = 0; k < (extra || 0); k++) rows.push(head.map(function () { return ''; }));
    var body = rows.map(function (r, ri) {
      var first = String(r[0] || '');
      if (oc.length && !descriptorOpts && /^[IVX]+\.\s/.test(first) && oc.every(function (c) { return !String(r[c] || '').trim(); })) return '<tr class="fill-sub"><th colspan="' + head.length + '" scope="rowgroup">' + rich(first) + '</th></tr>';
      if (weighted) {
        var lab = r.filter(function (c, ci) { return ci !== wCol && String(c).trim() && !/^[\d.]+$/.test(String(c).trim()); })[0] || '';
        var letters = String(lab).replace(/[^A-Za-z]/g, '');
        if (!lab || /^\d[A-Z]:/.test(lab) || /^total$/i.test(lab) || (letters.length > 3 && letters === letters.toUpperCase()))
          return '<tr class="fill-sub">' + r.map(function (c, ci) { return ci === rCol || ci === xCol ? '<td></td>' : '<th scope="rowgroup">' + rich(String(c || '')) + '</th>'; }).join('') + '</tr>';
      }
      var cells = r.map(function (c, ci) {
        var id = tid + '-' + ri + '-' + ci, txt = String(c || '');
        if (oc.indexOf(ci) >= 0) {
          var nm = tid + '-' + ri + '-opt';
          return '<td class="fill-opt' + (descriptorOpts ? ' fill-opt--desc' : '') + '"><label><input type="radio" name="' + nm + '" value="' + esc(head[ci]) + '" data-f="' + nm + '"' + (optVal(head[ci]) != null ? ' data-v="' + optVal(head[ci]) + '"' : '') + '>' + (descriptorOpts ? '<span>' + (txt ? rich(txt) : esc(optLabel(head[ci]))) + '</span>' : '<span class="fill-opt__k">' + esc(head[ci]) + '</span>') + '</label></td>';
        }
        if (txt.trim() && !(txt === '0' && isLog)) return '<td>' + rich(txt) + '</td>';
        if (weighted && ci === xCol) return '<td><output class="fill-calc" data-calc="' + tid + '-' + ri + '"></output></td>';
        var num = NUM_HEAD.test(String(head[ci] || '')) && !/comment/i.test(String(head[ci] || ''));
        var attrs = weighted && ci === rCol ? ' type="number" min="1" max="5" step="1" inputmode="numeric" data-rate="' + tid + '-' + ri + '" data-w="' + (parseFloat(String(r[wCol]).replace('%', '')) || 0) + '"' : (num ? ' inputmode="decimal" data-num="' + tid + '"' : '');
        return '<td><input class="fill-cell' + (num ? ' fill-cell--num' : '') + '" data-f="' + id + '"' + attrs + ' aria-label="' + esc((head[ci] || '') + (first ? ': ' + first.replace(/\*\*/g, '').slice(0, 60) : '')) + '"></td>';
      }).join('');
      return '<tr data-row="' + tid + '-' + ri + '">' + cells + '</tr>';
    }).join('');
    var foot = '';
    if (weighted) foot = '<p class="fill-total">Total (calculated): <output data-total="' + tid + '">—</output> <span class="muted">Weight × Rating ÷ 5. Please check before signing.</span></p>';
    else if (oc.length && !descriptorOpts && oc.some(function (c) { return optVal(head[c]) != null; })) foot = '<p class="fill-total">Average (calculated): <output data-avg="' + tid + '">—</output> <span class="muted">' + (head.indexOf('O') >= 0 ? 'O = 4 … N = 0; NA not counted.' : 'N/A not counted.') + '</span></p>';
    var stack = oc.length && !descriptorOpts;
    return '<div class="table-wrap fill-table' + (stack ? ' fill-table--opts' : '') + (weighted ? ' fill-table--w' : '') + '"><table>' + (b.cap ? '<caption class="sr-only">' + esc(b.cap) + '</caption>' : '') + '<thead><tr>' + head.map(function (h, i) { return '<th scope="col"' + (oc.indexOf(i) >= 0 ? ' class="fill-opt-h"' : '') + '>' + rich(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>' + foot +
      (isLog ? '<p class="no-print"><button type="button" class="btn" data-addrow="' + tid + '">Add a row</button></p>' : '');
  }
  TITLES.forms = 'Fill-in forms';
  VIEWS.forms = function (key) {
    var list = formList(), dr = drafts();
    if (!key) {
      return '<div class="wrap page forms"><header class="page__head"><h1>Fill-in forms</h1><p>Fill in the program’s evaluation and development forms on your phone, then print them or save them as a PDF. Drafts are kept on this device and included in backups.</p></header>' +
        FORM_SECS.map(function (sid) {
          var sec = secById(sid);
          return '<h2>' + esc(secLabel(sec)) + '. ' + esc(sec.title) + '</h2><div class="toc">' + list.filter(function (f) { return f.sec === sid; }).map(function (f) {
            var d = dr[f.key];
            return '<a class="row toc-row" href="#/forms/' + f.key + '"><span class="row__num">' + esc(f.num) + '</span><span><h3>' + esc(f.title) + '</h3><p>' + (d && d.t ? 'Draft saved ' + esc(new Date(d.t).toLocaleDateString(locale(), { month: 'short', day: 'numeric' })) : 'Blank') + '</p></span></a>';
          }).join('') + '</div>';
        }).join('') + '</div>';
    }
    var f = formByKey(key); if (!f) return missingView();
    TITLES.forms = f.title;
    var sec = secById(f.sec), no = formNo(f), d = dr[key] || {}, rowsExtra = d.rows || {};
    var H = window.HOSPITAL || {};
    var body = f.blocks.map(function (b, i) {
      var fid = key + '-' + i;
      if (b.table) return fillTable(b, fid, rowsExtra[fid] || 0);
      var hn = String((window.HOSPITAL || {}).name || '').toLowerCase(), pt = b.p ? b.p.trim() : '';
      if (b.p && (/^(Psychiatry and Public Mental Health Residency Training Program|Form No\. MMH-[A-Z0-9-]+)$/.test(pt) || (hn && pt.toLowerCase().replace(/ & /, ' and ') === hn))) return '';
      if (b.p) return fillPara(b.p, fid);
      if (b.h3) return '<h3 class="sec-h3">' + rich(b.h3) + '</h3>';
      if (b.ul) return '<ul>' + b.ul.map(function (x, k) { return '<li>' + (/^\[ \]/.test(x) ? '<label class="fill-checkline"><input type="checkbox" data-f="' + fid + '-l' + k + '"> ' + rich(x.replace(/^\[ \]\s*/, '')) + '</label>' : rich(x)) + '</li>'; }).join('') + '</ul>';
      if (b.ol) return '<ol>' + b.ol.map(function (x, k) { return '<li>' + rich(x) + '<textarea class="fill-in fill-in--wide" data-f="' + fid + '-o' + k + '" rows="3" aria-label="' + esc(String(x).split(':')[0]) + '"></textarea></li>'; }).join('') + '</ol>';
      if (b.note) return /^Printed|Buttons shown|too small to read/i.test(b.note) ? '' : '<p class="sec-note">' + rich(b.note) + '</p>';
      if (b.callout) return '<div class="callout">' + rich(b.callout) + '</div>';
      return '';
    }).join('');
    return '<div class="wrap page fill" data-form="' + esc(key) + '"><p class="crumb no-print"><a href="#/forms">Fill-in forms</a> / ' + esc(secLabel(sec)) + '</p>' +
      '<div class="fill-bar no-print"><button type="button" class="btn btn--solid" id="fill-print">Print / Save as PDF</button><a class="btn" href="#/s/' + f.sec + '/' + f.num + '">Original form</a><button type="button" class="link-btn" id="fill-clear">Clear form</button><span class="muted fill-status" id="fill-status" role="status" aria-live="polite">' + (d.t ? 'Draft saved on this device' : 'Saved as you type, on this device only') + '</span></div>' +
      '<article class="card fill-sheet"><header class="fill-head"><p class="fill-hosp">' + esc(H.name || '') + '</p><p class="fill-prog">Psychiatry and Public Mental Health Residency Training Program</p><h1>' + esc(f.title) + '</h1>' + (no ? '<p class="fill-no">Form No. ' + esc(no) + '</p>' : '') + '</header>' + body + '</article>' +
      '<p class="muted no-print fill-foot">Transcribed from ' + esc(secLabel(sec)) + ' of the manual. If anything differs, the original form (the button above) is the official version.</p></div>';
  };
  function fillCalc(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-rate]'), function (inp) {
      var out = root.querySelector('[data-calc="' + inp.getAttribute('data-rate') + '"]'), v = parseFloat(inp.value), w = parseFloat(inp.getAttribute('data-w'));
      if (out) out.textContent = v >= 1 && v <= 5 && w ? (Math.round(w * v / 5 * 100) / 100).toString() : '';
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-total]'), function (o) {
      var t = 0, any = false; Array.prototype.forEach.call(root.querySelectorAll('[data-calc^="' + o.getAttribute('data-total') + '-"]'), function (c) { if (c.textContent) { t += parseFloat(c.textContent); any = true; } });
      o.textContent = any ? (Math.round(t * 100) / 100).toString() : '—';
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-avg]'), function (o) {
      var tid = o.getAttribute('data-avg'), s = 0, n = 0;
      Array.prototype.forEach.call(root.querySelectorAll('input[type="radio"][name^="' + tid + '-"]:checked'), function (r) { var v = r.getAttribute('data-v'); if (v != null) { s += +v; n++; } });
      o.textContent = n ? (Math.round(s / n * 100) / 100) + ' (' + n + ' rated)' : '—';
    });
  }
  AFTER.forms = function (key) {
    var root = main.querySelector('.fill'); if (!root) return;
    var all = drafts(), d = all[key] || { v: {}, rows: {} }, v = d.v || {};
    Array.prototype.forEach.call(root.querySelectorAll('[data-f]'), function (el) {
      var id = el.getAttribute('data-f');
      if (el.type === 'radio') el.checked = v[id] === el.value;
      else if (el.type === 'checkbox') el.checked = !!v[id];
      else if (v[id] != null) el.value = v[id];
    });
    fillCalc(root);
    var timer = null;
    function save() {
      var vals = {};
      Array.prototype.forEach.call(root.querySelectorAll('[data-f]'), function (el) {
        var id = el.getAttribute('data-f');
        if (el.type === 'radio') { if (el.checked) vals[id] = el.value; }
        else if (el.type === 'checkbox') { if (el.checked) vals[id] = 1; }
        else if (el.value) vals[id] = el.value;
      });
      var a2 = drafts(); a2[key] = { v: vals, rows: (a2[key] && a2[key].rows) || {}, t: Date.now() }; store.set('forms', a2);
      var st = document.getElementById('fill-status'); if (st) st.textContent = 'Draft saved on this device';
    }
    root.addEventListener('input', function () { fillCalc(root); clearTimeout(timer); timer = setTimeout(save, 400); });
    root.addEventListener('change', function () { fillCalc(root); clearTimeout(timer); timer = setTimeout(save, 100); });
    root.addEventListener('click', function (e) {
      var ad = e.target.closest ? e.target.closest('[data-addrow]') : null;
      if (ad) { save(); var a3 = drafts(), rec = a3[key] || { v: {}, rows: {} }; rec.rows = rec.rows || {}; rec.rows[ad.getAttribute('data-addrow')] = (rec.rows[ad.getAttribute('data-addrow')] || 0) + 1; rec.t = Date.now(); a3[key] = rec; store.set('forms', a3); route({ keepScroll: true }); }
    });
    document.getElementById('fill-print').addEventListener('click', function () { save(); document.body.classList.add('printing-fill'); var done = function () { document.body.classList.remove('printing-fill'); window.removeEventListener('afterprint', done); }; window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500); });
    document.getElementById('fill-clear').addEventListener('click', function () {
      if (!window.confirm('Clear everything typed in this form on this device?')) return;
      var a4 = drafts(); delete a4[key]; store.set('forms', a4); route({ keepScroll: true });
    });
  };
  if (formList().length) {
    ICONS.pen = '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>';
    for (var nj = 0; nj < NAV.length; nj++) if (NAV[nj].href === '#/saved') { NAV.splice(nj + 1, 0, { label: 'Fill-in forms', href: '#/forms', icon: 'pen', group: 'Start', tile: false }); break; }
    SEARCH_INDEX.push({ title: 'Fill-in forms', text: 'Fill in and print evaluation forms: RCEF, oral examination, Grand Rounds, case presentation, didactics, journal, psychotherapy, research, mentoring, supervision, 360-degree, LDNA, IDP. Save as PDF.', href: '#/forms', kind: 'App' });
  }

  /* Load private data, then re-render the current screen so private photos appear. */
  privLoad(function () { if (privCounts().packs) route({ keepScroll: true }); cloudStart(); });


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
    else if (n === 'skin' && window.Skins) Skins.set(v);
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
        if (k && k.indexOf(PREFIX) === 0 && CLOUD_KEYS.indexOf(k.slice(PREFIX.length)) < 0) data[k.slice(PREFIX.length)] = localStorage.getItem(k);
      }
    } catch (e) {}
    return data;
  }
  function bkReplace(data) {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0 && CLOUD_KEYS.indexOf(k.slice(PREFIX.length)) < 0) keys.push(k); }
    keys.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(data).forEach(function (k) { if (CLOUD_KEYS.indexOf(k) < 0) localStorage.setItem(PREFIX + k, data[k]); });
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

  /* ===== New version notice (1.23.3) =====
     An app left open, or resumed from the Home Screen, keeps running the files it started with. Now and then it asks the
     site for data/app-meta.js (never from a cache) and, if the version there is higher, shows a bar. Tapping it waits for
     the new service worker to take over (it downloads the new files first), then reloads. Nothing is reloaded unasked. */
  (function () {
    if (!/^https?:$/.test(location.protocol) || !window.fetch) return;
    var mine = (window.APP_META || {}).version || '', last = 0, bar = null, swapped = false, sw = navigator.serviceWorker, had = !!(sw && sw.controller);
    function newer(a, b) {
      var x = String(a).split('.'), y = String(b).split('.');
      for (var i = 0; i < 3; i++) { var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0); if (d) return d > 0; }
      return false;
    }
    if (sw) sw.addEventListener('controllerchange', function () { if (had) swapped = true; had = true; });   // the new files are already in place
    function reg() { return sw && sw.getRegistration ? sw.getRegistration().catch(function () { return null; }) : Promise.resolve(null); }
    function show(v) {
      if (bar) return;
      bar = document.createElement('button'); bar.type = 'button'; bar.id = 'update-bar'; bar.className = 'update-bar';
      bar.textContent = 'Version ' + v + ' is out. Tap to update.';
      bar.addEventListener('click', function () {
        bar.disabled = true; bar.textContent = 'Updating…';
        var done = false, go = function () { if (!done) { done = true; location.reload(); } };
        if (swapped || !sw) { go(); return; }
        sw.addEventListener('controllerchange', go);
        setTimeout(go, 20000);   // slow connection: reload anyway, the files come from the network first
        reg().then(function (r) {
          if (!r) { go(); return; }
          if (r.installing || r.waiting) return;   // already on its way: wait for it to take over
          return r.update().then(function () { if (!r.installing && !r.waiting) go(); });   // nothing newer to install: just reload
        }).catch(go);
      });
      document.body.appendChild(bar);
      if (sw && !swapped) reg().then(function (r) { if (r) r.update().catch(function () {}); });   // start fetching the new files now
    }
    function check() {
      if (bar || document.hidden || navigator.onLine === false || Date.now() - last < 5 * 60 * 1000) return;
      last = Date.now();
      fetch('data/app-meta.js?check=' + last, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        var m = /version:\s*'(\d+\.\d+\.\d+)'/.exec(t); if (m && newer(m[1], mine)) show(m[1]);
      }).catch(function () {});
    }
    window.addEventListener('load', function () { setTimeout(check, 3000); });
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
  })();
})();
