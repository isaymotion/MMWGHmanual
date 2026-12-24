/* MMWGH Manual cloud adapter, loaded on demand after js/vendor/firebase.js (window.BTFB). The app only talks to
   window.MM_CLOUD(config), so tests can swap in a mock with the same methods.
     programs/{code}/members/{uid}      Psych Tickler's member list (read only here)
     programs/{code}/manual/index       { rev, updated, by, packs: [{pack, title, issued, rid, n, len, images, people}] }
     programs/{code}/manualParts/{id}   { d, by }   one pack as text, cut into pieces under Firestore's 1 MB limit; id = rid-0, rid-1, ...
   New pieces are written first and the index last, so members never see a half-uploaded pack. */
(function () {
  'use strict';
  if (window.MM_CLOUD) return;
  window.MM_CLOUD = function (cfg) {
    var F = window.BTFB; if (!F) throw new Error('firebase-missing');
    var app = F.initializeApp(cfg.firebase), auth = F.getAuth(app), db = F.getFirestore(app), readyP = null;
    var owners = (cfg.owners || []).map(function (e) { return String(e).toLowerCase(); });
    function d() { return F.doc.apply(null, [db, cfg.root].concat([].slice.call(arguments))); }
    function me() { var u = auth.currentUser; if (!u) throw { code: 'signed-out' }; return u; }
    function user() { var u = auth.currentUser; if (!u) return null; var e = String(u.email || '').toLowerCase(); return { uid: u.uid, email: e, name: u.displayName || '', owner: !!u.emailVerified && owners.indexOf(e) > -1 }; }
    // A request that never gets an answer would leave the app waiting for good: give up after a while, so it can say so and be tried again.
    function limited(api, limits) {
      Object.keys(limits).forEach(function (k) {
        var fn = api[k]; if (!fn) return;
        api[k] = function () {
          var a = arguments, timer;
          return Promise.race([Promise.resolve().then(function () { return fn.apply(api, a); }), new Promise(function (ok, no) { timer = setTimeout(function () { no({ code: 'unavailable-timeout' }); }, limits[k] * 1000); })])
            .then(function (v) { clearTimeout(timer); return v; }, function (e) { clearTimeout(timer); throw e; });
        };
      });
      return api;
    }

    return limited({
      user: user,
      ready: function () {
        if (!readyP) readyP = F.setPersistence(auth, F.indexedDBLocalPersistence).catch(function () { return F.setPersistence(auth, F.browserLocalPersistence).catch(function () {}); })
          .then(function () { return F.getRedirectResult(auth).catch(function () { return null; }); })
          .then(function () { return new Promise(function (res) { var off = F.onAuthStateChanged(auth, function () { off(); res(user()); }); }); });
        return readyP;
      },
      signIn: function () {
        var p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
        return F.signInWithPopup(auth, p).then(user).catch(function (e) {
          if (/popup-blocked|operation-not-supported|web-storage-unsupported/.test(e && e.code || '')) return F.signInWithRedirect(auth, p).then(function () { return new Promise(function () {}); });
          throw e;
        });
      },
      signOut: function () { return F.signOut(auth); },
      space: function (code) { return F.getDoc(d(code)).then(function (s) { return s.exists() ? { name: s.data().name || '' } : null; }); },
      status: function (code) {
        var u = me();
        return F.getDoc(d(code, 'members', u.uid)).then(function (s) {
          if (s.exists()) return { state: 'member', admin: !!s.data().admin };
          return F.getDoc(d(code, 'requests', u.uid)).then(function (r) { return { state: r.exists() ? 'pending' : 'none', admin: false }; });
        });
      },
      index: function (code) { return F.getDoc(d(code, 'manual', 'index')).then(function (s) { return s.exists() ? s.data() : null; }); },
      setIndex: function (code, rev, packs) { return F.setDoc(d(code, 'manual', 'index'), { rev: rev, updated: Date.now(), by: me().uid, packs: packs }); },
      part: function (code, id) { return F.getDoc(d(code, 'manualParts', id)).then(function (s) { if (!s.exists()) throw { code: 'part-missing' }; return s.data().d; }); },
      putPart: function (code, id, text) { return F.setDoc(d(code, 'manualParts', id), { d: text, by: me().uid }); },
      delPart: function (code, id) { return F.deleteDoc(d(code, 'manualParts', id)); }
    }, { space: 25, status: 25, index: 25, setIndex: 60, part: 120, putPart: 180, delPart: 25 });
  };
})();
