// Saving and loading. Version 1 keeps everything in this browser (localStorage).
// The online store will replace this file in a later step.
(function () {
  var KEY = "split-with-friends.v1";

  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && Array.isArray(data.trips)) return data;
    } catch (e) { /* unreadable: handled below */ }
    // Keep a copy of anything unreadable so it is never silently lost.
    if (raw) { try { localStorage.setItem(KEY + ".backup", raw); } catch (e) {} }
    return { trips: [] };
  }

  function write(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      alert("Could not save. Your browser may be in private mode or out of space.");
      return false;
    }
  }

  window.Store = {
    KEY: KEY,
    newId: function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
    trips: function () { return load().trips; },
    trip: function (id) { return load().trips.filter(function (t) { return t.id === id; })[0] || null; },
    save: function (trip) {
      var data = load();
      var i = data.trips.findIndex(function (t) { return t.id === trip.id; });
      if (i < 0) data.trips.unshift(trip); else data.trips[i] = trip;
      return write(data);
    }
  };
})();
