// Saving and loading. Trips live online (Supabase); every request needs the trip's secret code.
// This browser only remembers which trips it has opened, for the "Your trips" list.
(function () {
  var SEEN = "split-with-friends.seen", DEVICE = "split-with-friends.device", OPENED = "split-with-friends.opened.";
  var loaded = {}, deviceNow = "";

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  // A random id for this browser, made once. It says nothing about who you are.
  function device() {
    if (deviceNow) return deviceNow;
    try { deviceNow = localStorage.getItem(DEVICE) || ""; } catch (e) { /* private mode */ }
    if (!deviceNow) {
      deviceNow = newId();
      try { localStorage.setItem(DEVICE, deviceNow); } catch (e) { /* kept until the page closes */ }
    }
    return deviceNow;
  }
  // The friend this device is on that trip, or null.
  function actor(code) {
    var trip = loaded[code];
    return (trip && window.Store.actorOf && window.Store.actorOf(trip)) || null;
  }
  // Every change says which device made it, and who that is, for the trip's activity list.
  function write(action, values) {
    var signed = {};
    Object.keys(values).forEach(function (k) { signed[k] = values[k]; });
    signed.p_device = device();
    signed.p_actor = values.p_code ? actor(values.p_code) : null;
    return call(action, signed).catch(function (e) {
      // The database has not had the activity update yet: save the change without it.
      if (e.code === "PGRST202") return call(action, values);
      throw e;
    });
  }

  function call(action, values) {
    var options = {
      method: "POST",
      headers: { apikey: window.CONFIG.key, "Content-Type": "application/json" },
      body: JSON.stringify(values)
    };
    if (window.AbortSignal && AbortSignal.timeout) options.signal = AbortSignal.timeout(12000);
    var offline = function () { var e = new Error("No internet, try again."); e.offline = true; throw e; };
    return fetch(window.CONFIG.url + "/rest/v1/rpc/" + action, options).then(function (res) {
      if (res.status >= 500) return offline();
      return res.text().then(function (text) {
        var data = text ? JSON.parse(text) : null;
        // P0001 marks the messages our own database rules write for people to read.
        if (!res.ok) {
          var e = new Error(data && data.code === "P0001" ? data.message : "Something went wrong. Please try again.");
          e.code = data && data.code;
          throw e;
        }
        return data;
      });
    }, offline);
  }

  function seen() {
    try { return JSON.parse(localStorage.getItem(SEEN)) || []; } catch (e) { return []; }
  }

  window.Store = {
    seen: seen,
    // Only this browser's list; nothing online is touched.
    forget: function () { try { localStorage.removeItem(SEEN); } catch (e) { /* private mode */ } },
    remember: function (trip) {
      var list = seen(), item = { id: trip.id, name: trip.name, friends: trip.friends.length, expenses: trip.expenses.length };
      var i = list.findIndex(function (t) { return t.id === trip.id; });
      // "at" is when this device first saw the trip, so a new empty trip counts as recent.
      item.at = i < 0 ? Date.now() : list[i].at;
      if (i < 0) list.unshift(item); else list[i] = item;
      try { localStorage.setItem(SEEN, JSON.stringify(list)); } catch (e) { /* private mode: the link still works */ }
    },
    get: function (code) {
      return call("get_trip", { p_code: code }).then(function (trip) { if (trip) loaded[code] = trip; return trip; });
    },
    device: device,
    // Takes a trip off this device's list. Nothing online is touched.
    unremember: function (code) {
      try { localStorage.setItem(SEEN, JSON.stringify(seen().filter(function (t) { return t.id !== code; }))); } catch (e) { /* private mode */ }
    },
    // Only the creator may delete a trip; the database checks that again.
    canDelete: function (code) { return call("can_delete_trip", { p_code: code, p_device: device(), p_actor: actor(code) }); },
    deleteTrip: function (code) { return call("delete_trip", { p_code: code, p_device: device(), p_actor: actor(code) }); },
    // Records "opened" once per trip per browser session. True the first time.
    logOpen: function (code) {
      try {
        if (sessionStorage.getItem(OPENED + code)) return false;
        sessionStorage.setItem(OPENED + code, "1");
      } catch (e) { return false; }
      call("log_open", { p_code: code, p_device: device(), p_actor: actor(code) }).catch(function () { /* not worth bothering anyone */ });
      return true;
    },
    activity: function (code) { return call("get_activity", { p_code: code, p_limit: 50 }); },
    createTrip: function (name, friends, budget) {
      var values = { p_name: name, p_friends: friends };
      if (budget) values.p_budget = budget;
      return write("create_trip", values);
    },
    setBudget: function (code, budget) { return write("set_budget", { p_code: code, p_budget: budget }); },
    addFriend: function (code, name) { return write("add_friend", { p_code: code, p_name: name }); },
    removeFriend: function (code, id) { return write("remove_friend", { p_code: code, p_friend: id }); },
    saveExpense: function (code, e) {
      var values = { p_code: code, p_expense: e.id, p_title: e.title, p_amount: e.amount, p_payer: e.payer, p_split: e.split,
        p_split_mode: e.splitMode, p_shares: e.shares, p_split_inputs: e.splitInputs, p_category: e.category, p_paid: e.paid, p_date: e.date };
      var signed = { p_device: device(), p_actor: actor(code) };
      Object.keys(values).forEach(function (k) { signed[k] = values[k]; });
      return call("save_expense", signed).then(function () { return {}; }, function (err) {
        if (err.code !== "PGRST202") throw err;
        // The database has not had the expense update yet: save what the old one understands.
        if (e.splitMode === "percent" || Object.keys(e.paid).length > 1) throw new Error("Several payers and percent splits need the database update first.");
        var old = { p_code: code, p_expense: e.id, p_title: e.title, p_amount: e.amount, p_payer: e.payer, p_split: e.split };
        if (e.splitMode !== "equal") { old.p_split_mode = e.splitMode; old.p_shares = e.shares; old.p_split_inputs = e.splitInputs; }
        return write("save_expense", old).then(function () { return { partial: true }; });
      });
    },
    deleteExpense: function (code, id) { return write("delete_expense", { p_code: code, p_expense: id }); },
    addPayment: function (code, t, version) {
      return write("add_payment", { p_code: code, p_from: t.from, p_to: t.to, p_amount: t.amount, p_version: version });
    },
    deletePayment: function (code, id) { return write("delete_payment", { p_code: code, p_payment: id }); }
  };
})();
