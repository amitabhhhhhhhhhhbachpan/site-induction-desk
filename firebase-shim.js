/* Adapter: gives the page the small db / user / downloads API it was written against,
   backed by Firebase (Anonymous auth for visitors, Google sign-in for staff, Firestore for data).
   If Firebase is not configured the page still runs in local demo mode. */
(function () {
  var cfg = window.FIREBASE_CONFIG || {};
  var ok = !!(window.firebase && cfg.apiKey && String(cfg.apiKey).indexOf("YOUR_") !== 0);
  var auth = null, fs = null, fbUser = null, authReady;
  if (ok) {
    try { firebase.initializeApp(cfg); auth = firebase.auth(); fs = firebase.firestore(); } catch (e) { ok = false; }
  }
  function staffList() { return (window.STAFF_EMAILS || []).map(function (s) { return String(s).toLowerCase(); }); }
  function isStaff(u) { return !!(u && !u.isAnonymous && u.email && u.emailVerified && staffList().indexOf(u.email.toLowerCase()) >= 0); }
  authReady = ok ? new Promise(function (res) {
    var done = false;
    function fin(u) { if (!done) { done = true; res(u); } }
    auth.onAuthStateChanged(function (u) {
      if (u) { fbUser = u; fin(u); }
      else auth.signInAnonymously().catch(function () { fin(null); });
    });
    setTimeout(function () { fin(null); }, 10000);
  }) : Promise.resolve(null);

  window.staffAuth = {
    configured: ok,
    signIn: function () {
      var p = new firebase.auth.GoogleAuthProvider();
      return auth.signInWithPopup(p).then(function () { location.reload(); });
    },
    signOut: function () { return auth.signOut().then(function () { location.reload(); }); },
    email: function () { return fbUser && !fbUser.isAnonymous ? (fbUser.email || "") : ""; },
    name: function () { return fbUser && !fbUser.isAnonymous ? (fbUser.displayName || fbUser.email || "Staff") : ""; }
  };

  var dbShim = ok ? {
    doc: function (path) {
      var r = fs.doc(path);
      return {
        set: function (d) { return r.set(d); },
        get: function () { return r.get(); },
        update: function (d) { return r.set(d, { merge: true }); }   /* deep-merges maps, creates if missing */
      };
    },
    collection: function (path) {
      var c = fs.collection(path);
      return { onSnapshot: function (ok2, err) { return c.onSnapshot(ok2, err); } };
    }
  } : null;

  var userShim = {
    id: function () { return Promise.resolve(fbUser ? fbUser.uid : null); },
    canEdit: function () { return Promise.resolve(isStaff(fbUser)); },
    profiles: function (ids) { var o = {}; (ids || []).forEach(function (i) { o[i] = { name: "" }; }); return Promise.resolve(o); }
  };

  var downloadsShim = {
    save: function (req) {
      return new Promise(function (res, rej) {
        try {
          var blob = req.data instanceof Blob ? req.data : new Blob([req.data], { type: /\.csv$/.test(req.filename) ? "text/csv;charset=utf-8" : "application/octet-stream" });
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = req.filename;
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
          res({ status: "saved" });
        } catch (e) { rej(e); }
      });
    }
  };

  window.claude = {
    use: function (name) {
      return authReady.then(function () {
        if (name === "db") return fbUser ? dbShim : null;
        if (name === "user") return fbUser ? userShim : null;
        if (name === "downloads") return downloadsShim;
        return null;
      });
    }
  };
})();
