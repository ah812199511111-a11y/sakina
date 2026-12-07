/* runs before the app: moves settings saved under a shared older key
   into this app's own key, once, so nothing saved is lost. */
(function () {
  var NEW = 'sakina.settings.v1';
  var LEGACY = ['zad.settings.v1', 'athar.settings.v1', 'ghayth.settings.v1', 'siraj.settings.v1'];
  try {
    if (localStorage.getItem(NEW) !== null) return;
    for (var i = 0; i < LEGACY.length; i++) {
      var v = localStorage.getItem(LEGACY[i]);
      if (v !== null) { localStorage.setItem(NEW, v); return; }
    }
  } catch (e) {}
})();
