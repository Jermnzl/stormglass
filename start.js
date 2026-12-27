// While the loading page is up, the browser looks for a new version. If there is one, the loading page stays until it is here, and the game opens as the new one. js/main.js waits for oosNew before it shows the title.
(function () {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  var sw = navigator.serviceWorker, moved = false, wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  var just = function (now) { try { if (now) sessionStorage.setItem('oos.new', now); return Date.now() - sessionStorage.getItem('oos.new') < 60000; } catch (e) { return false; } };   // the host may hand out old and new by turns for some minutes: once a minute is enough, or the game would never open
  window.oosNew = sw.getRegistration().then(function (r) {
    if (!r || !sw.controller) { addEventListener('load', function () { setTimeout(function () { sw.register('sw.js', { updateViaCache: 'none' }).catch(function () {}); }, 6000); }); return; }   // the first visit: after the game's own files, not in their way
    sw.addEventListener('controllerchange', function () { if (!moved) { moved = true; just(Date.now()); location.reload(); } });   // never half of one version and half of another
    if (just()) return;
    return Promise.race([r.update(), wait(4000)]).catch(function () {}).then(function () {   // no connection, or a slow one: play what is here
      var w = r.installing || r.waiting, bar = window.oosBar; if (!w) return;
      if (bar) (window.oosBar = function () { bar(0, 'A new version is here. Fetching it'); })();
      var here = new Promise(function (ok) { if (w.state !== 'installing') ok(); w.addEventListener('statechange', ok); });
      return Promise.race([here, wait(20000)]).then(function () {
        if (!r.waiting) return;   // it takes too long, or did not arrive whole: next time
        w = r.waiting; [0, 1500, 3000].forEach(function (ms) { setTimeout(function () { w.postMessage('take over'); }, ms); }); return wait(5000);   // it stays away while the game is open in another window as well, and one that was shut a moment ago still counts
      }).then(function () { if (bar) window.oosBar = bar; });
    });
  }).catch(function () {});
})();
