// Saving and loading. Trips live online (Supabase); every request needs the trip's secret code.
// This browser only remembers which trips it has opened, for the "Your trips" list.
(function () {
  var SEEN = "split-with-friends.seen";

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
        if (!res.ok) throw new Error(data && data.code === "P0001" ? data.message : "Something went wrong. Please try again.");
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
      var list = seen(), item = {
        id: trip.id, name: trip.name, friends: trip.friends.length, expenses: trip.expenses.length,
        names: trip.friends.map(function (f) { return f.name; }),
        spent: trip.expenses.reduce(function (sum, e) { return sum + e.amount; }, 0)
      };
      var i = list.findIndex(function (t) { return t.id === trip.id; });
      if (i < 0) list.unshift(item); else list[i] = item;
      try { localStorage.setItem(SEEN, JSON.stringify(list)); } catch (e) { /* private mode: the link still works */ }
    },
    get: function (code) { return call("get_trip", { p_code: code }); },
    createTrip: function (name, friends, budget) {
      var values = { p_name: name, p_friends: friends };
      if (budget) values.p_budget = budget;
      return call("create_trip", values);
    },
    setBudget: function (code, budget) { return call("set_budget", { p_code: code, p_budget: budget }); },
    addFriend: function (code, name) { return call("add_friend", { p_code: code, p_name: name }); },
    removeFriend: function (code, id) { return call("remove_friend", { p_code: code, p_friend: id }); },
    saveExpense: function (code, e) {
      var values = { p_code: code, p_expense: e.id, p_title: e.title, p_amount: e.amount, p_payer: e.payer, p_split: e.split };
      // Left out for equal splits: the database then stores "equal" and no per-person amounts.
      if (e.splitMode !== "equal") { values.p_split_mode = e.splitMode; values.p_shares = e.shares; values.p_split_inputs = e.splitInputs; }
      return call("save_expense", values);
    },
    deleteExpense: function (code, id) { return call("delete_expense", { p_code: code, p_expense: id }); },
    addPayment: function (code, t, version) {
      return call("add_payment", { p_code: code, p_from: t.from, p_to: t.to, p_amount: t.amount, p_version: version });
    },
    deletePayment: function (code, id) { return call("delete_payment", { p_code: code, p_payment: id }); }
  };
})();
