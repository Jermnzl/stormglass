// Before the game loads: a version that arrived last time takes over now, while there is nothing to lose. Afterwards the browser looks for the next one.
(function () {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  var moved = false;
  navigator.serviceWorker.getRegistration().then(function (r) {
    if (r && r.waiting && navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (!moved) { moved = true; location.reload(); } }); r.waiting.postMessage('take over'); return;
    }
    addEventListener('load', function () { setTimeout(function () { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (g) { return g.update && g.update(); }).catch(function () {}); }, 6000); });   // after the game's own files, not in their way
  });
})();
