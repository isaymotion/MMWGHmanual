/* Colour themes ("skins") for isaymotion apps — shared module, same file in every app.
   A skin overrides the Companion colour tokens (--night, --paper, --ink, --accent …) for light and dark.
   "app" = no override: the app's own colours. The light/dark/device theme button keeps working;
   fixed skins (Pocket LCD = light only, OLED black = dark only) look the same in both.
   Usage in js/app.js:
     Skins.init({ get: function () { return store.get('skin', 'app'); }, set: function (v) { store.set('skin', v); } });
     panel HTML: Skins.pickerHTML(title)   change: if (e.target.name === 'skin') Skins.set(e.target.value);
   Palettes are contrast-checked (text ≥ 4.5:1) by tools in the isaymotion-app-design skill. */
(function () {
  var DATA = /*DATA*/{};
  var ORDER = ['app', 'lcd', 'retro', 'indigo', 'pastel', 'sepia', 'contrast', 'oled', 'ube', 'mango', 'jeepney', 'sunset'];
  var MODE_NOTE = { light: 'light only', dark: 'dark only' };
  var io = { get: function () { return 'app'; }, set: function () {} };
  var appSwatch = null, cur = 'app';
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function block(v) { var s = ''; for (var k in v) s += '--' + k + ':' + v[k] + ';'; return s; }
  function css(id) {
    var d = DATA[id]; if (!d) return '';
    var L = d.light || d.dark, D = d.dark || d.light;
    var l = block(L) + 'color-scheme:' + (d.light ? 'light' : 'dark') + ';';
    var k = block(D) + 'color-scheme:' + (d.dark ? 'dark' : 'light') + ';';
    var out = ':root[data-skin="' + id + '"]{' + l + '}' +
      ':root[data-skin="' + id + '"][data-theme="dark"]{' + k + '}' +
      '@media (prefers-color-scheme: dark){:root[data-skin="' + id + '"]:not([data-theme="light"]){' + k + '}}';
    if (d.pixel) out += ':root[data-skin="' + id + '"]{--display:"Silkscreen",ui-monospace,monospace}:root[data-skin="' + id + '"] .brand__name{font-size:.86rem;letter-spacing:0}';
    if (d.lightChrome) out += ':root[data-skin="' + id + '"]:not([data-theme="dark"]) .topbar :is(button,input,a){border-color:rgba(0,0,0,.22)}' +
      '@media (prefers-color-scheme: dark){:root[data-skin="' + id + '"]:not([data-theme]) .topbar :is(button,input,a){border-color:rgba(255,255,255,.2)}}';
    return out;
  }
  function fontOnce() {
    if (document.getElementById('skin-font')) return;
    var l = document.createElement('link'); l.id = 'skin-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Silkscreen&display=swap';
    document.head.appendChild(l);
  }
  function meta() {
    var m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
    var c = getComputedStyle(root).getPropertyValue('--night').trim(); if (c && m.getAttribute('content') !== c) m.setAttribute('content', c);
  }
  function apply(id) {
    if (id !== 'app' && !DATA[id]) id = 'app';
    cur = id;
    var el = document.getElementById('skin-css');
    if (id === 'app') { root.removeAttribute('data-skin'); if (el) el.textContent = ''; }
    else {
      if (!el) { el = document.createElement('style'); el.id = 'skin-css'; }
      document.head.appendChild(el);   // keep it last so it wins over css/app.css
      el.textContent = css(id);
      root.setAttribute('data-skin', id);
      if (DATA[id].pixel) fontOnce();
    }
    meta();
    var r = document.querySelectorAll('input[name="skin"]');
    for (var i = 0; i < r.length; i++) r[i].checked = r[i].value === id;
    var n = document.querySelectorAll('[data-skin-note]');
    for (var j = 0; j < n.length; j++) n[j].textContent = note(id);
  }
  function note(id) {
    if (id === 'app') return 'App colour · light and dark';
    var d = DATA[id]; return d.name + ' · ' + (d.fixed ? MODE_NOTE[d.fixed] : 'light and dark');
  }
  function swatch(id) {
    if (id === 'app') return appSwatch;
    var p = DATA[id].light || DATA[id].dark;
    return { night: p.night, paper: p.paper, accent: p.accent };
  }
  function label(id) { return id === 'app' ? 'App colour' : DATA[id].name; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pickerHTML(title) {
    return '<div class="skin-pick"><p class="text-size-panel__title">' + esc(title || 'Colour') + '</p><div class="skin-grid" role="radiogroup" aria-label="' + esc(title || 'Colour') + '">' +
      ORDER.map(function (id) {
        var s = swatch(id);
        return '<label class="skin-opt" title="' + esc(label(id)) + '"><input type="radio" name="skin" value="' + id + '"' + (id === cur ? ' checked' : '') + '>' +
          '<span class="skin-dot" aria-hidden="true" style="--sw-a:' + s.night + ';--sw-b:' + s.paper + ';--sw-c:' + s.accent + '"></span>' +
          '<span class="skin-name">' + esc(label(id).replace('Manila Bay sunset', 'Sunset').replace('Indigo handheld', 'Indigo').replace('Sepia paper', 'Sepia')) + '</span></label>';
      }).join('') + '</div><p class="skin-note" data-skin-note>' + esc(note(cur)) + '</p></div>';
  }
  function init(o) {
    io = o || io;
    var cs = getComputedStyle(root);   // read the app's own colours before any skin is applied
    appSwatch = { night: cs.getPropertyValue('--night').trim() || '#333', paper: cs.getPropertyValue('--paper').trim() || '#fff', accent: cs.getPropertyValue('--accent').trim() || '#06c' };
    if (!document.getElementById('skin-base')) {
      var b = document.createElement('style'); b.id = 'skin-base';
      b.textContent = '.text-size-panel{max-height:calc(100vh - var(--top,64px) - 24px);overflow-y:auto}.skin-pick{margin-top:14px}.skin-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 4px}' +
        '.skin-opt{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:62px;cursor:pointer;position:relative;padding:2px 0;border-radius:10px}' +
        '.skin-opt input{position:absolute;opacity:0;width:1px;height:1px}' +
        '.skin-dot{width:40px;height:40px;border-radius:50%;background:linear-gradient(var(--sw-a) 50%,var(--sw-b) 50%);box-shadow:0 0 0 1px var(--rule);position:relative}' +
        '.skin-dot::after{content:"";position:absolute;left:50%;top:68%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:var(--sw-c)}' +
        '.skin-opt input:checked+.skin-dot{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--accent)}' +
        '.skin-opt input:focus-visible+.skin-dot{outline:3px solid var(--focus);outline-offset:4px}' +
        '.skin-name{font-size:.72rem;line-height:1.15;text-align:center}.skin-opt input:checked~.skin-name{font-weight:700}' +
        '.skin-note{margin:10px 0 0;font-size:.8rem;color:var(--ink-2)}';
      document.head.appendChild(b);
    }
    apply(String(io.get() || 'app'));
    var mo = window.MutationObserver ? new MutationObserver(meta) : null;
    if (mo) mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    var tm = document.querySelector('meta[name="theme-color"]');   // the app's own theme code may rewrite it; keep the skin's colour
    if (mo && tm) new MutationObserver(meta).observe(tm, { attributes: true, attributeFilter: ['content'] });
    if (mq) { var f = function () { setTimeout(meta, 0); }; if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); }
  }
  function set(id) { io.set(id); apply(id); }
  window.Skins = { init: init, set: set, apply: apply, current: function () { return cur; }, pickerHTML: pickerHTML, ids: ORDER.slice(), data: DATA, label: label };
})();
