// The money maths. Every amount is a whole number of rupees.
(function () {
  // Split equally. Leftover rupees go one each to the first people listed.
  function split(amount, ids) {
    var shares = {};
    if (!ids.length) return shares;
    var base = Math.floor(amount / ids.length);
    var extra = amount - base * ids.length;
    ids.forEach(function (id, i) { shares[id] = base + (i < extra ? 1 : 0); });
    return shares;
  }

  // Split by shares (weights). Each gets the rounded-down amount; leftover rupees go one each
  // to the largest remainders, ties to the person listed first.
  function byShares(amount, ids, weights) {
    var total = ids.reduce(function (sum, id) { return sum + weights[id]; }, 0);
    if (!total) return null;
    var shares = {}, given = 0;
    var rest = ids.map(function (id, i) {
      shares[id] = Math.floor(amount * weights[id] / total);
      given += shares[id];
      return { id: id, part: (amount * weights[id]) % total, at: i };
    });
    rest.sort(function (a, b) { return b.part - a.part || a.at - b.at; });
    for (var i = 0; i < amount - given; i++) shares[rest[i].id] += 1;
    return shares;
  }

  // "Exact" mode: how much of the amount is still unassigned (negative means too much).
  function exactStatus(amount, inputs, ids) {
    var left = ids.reduce(function (sum, id) { return sum - (inputs[id] || 0); }, amount);
    var text = left > 0 ? rupees(left) + " left to assign" : left < 0 ? rupees(left) + " too much" : "All assigned";
    return { left: left, text: text };
  }

  // "Percent" mode: how much of 100% is still unassigned.
  function percentStatus(inputs, ids) {
    var left = Math.round(ids.reduce(function (sum, id) { return sum - (inputs[id] || 0); }, 100) * 100) / 100;
    var text = left > 0 ? left + "% left to assign" : left < 0 ? -left + "% too much" : "All assigned";
    return { left: left, text: text };
  }

  // Rounded-down part for each person, by weight; the leftover rupees all go to one person.
  function toPayer(amount, ids, weights, whole, payer) {
    var shares = {}, given = 0;
    ids.forEach(function (id) {
      shares[id] = Math.floor(Math.round(amount * weights[id] * 100) / Math.round(whole * 100));
      given += shares[id];
    });
    shares[ids.indexOf(payer) >= 0 ? payer : ids[0]] += amount - given;
    return shares;
  }

  // Rupees per person for any mode. The result always adds up to the amount;
  // when that is impossible (numbers that do not add up, or no shares at all) it is null.
  // Leftover rupees from rounding go to the payer, or to the first person if the payer is not in the split.
  function computeShares(amount, mode, inputs, friendIds, payer) {
    var values = {};
    friendIds.forEach(function (id) {
      var v = inputs && inputs[id];
      values[id] = v === undefined || v === "" ? (mode === "shares" ? 1 : 0) : Number(v);
    });
    if (!friendIds.length) return null;
    var usable = friendIds.every(function (id) { return values[id] >= 0; });
    if (mode === "exact") {
      var whole = usable && friendIds.every(function (id) { return values[id] % 1 === 0; });
      return whole && exactStatus(amount, values, friendIds).left === 0 ? values : null;
    }
    if (mode === "percent") {
      return usable && percentStatus(values, friendIds).left === 0 ? toPayer(amount, friendIds, values, 100, payer) : null;
    }
    var weights = values;
    if (mode !== "shares") { weights = {}; friendIds.forEach(function (id) { weights[id] = 1; }); }
    var total = friendIds.reduce(function (sum, id) { return sum + weights[id]; }, 0);
    if (!total) return null;
    if (payer) return toPayer(amount, friendIds, weights, total, payer);
    return mode === "shares" ? byShares(amount, friendIds, weights) : split(amount, friendIds);
  }

  // What each person paid on one expense. Older expenses have a single payer.
  function paidBy(e) {
    if (e.paid) return e.paid;
    var one = {};
    one[e.payer] = e.amount;
    return one;
  }

  function total(trip) { return trip.expenses.reduce(function (sum, e) { return sum + e.amount; }, 0); }

  // Only for display: the budget never changes balances or who pays whom.
  function budgetStatus(spent, budget) {
    var over = spent > budget;
    return {
      over: over,
      percent: Math.min(100, Math.round(spent * 100 / budget)),
      text: rupees(budget - spent) + (over ? " over budget" : " left")
    };
  }

  // For each friend: what they paid, their share, and the balance still open.
  // A positive balance means they get money back; negative means they have to pay.
  function summary(trip) {
    var people = {};
    trip.friends.forEach(function (f) { people[f.id] = { paid: 0, share: 0, balance: 0 }; });
    trip.expenses.forEach(function (e) {
      var paid = paidBy(e);
      Object.keys(paid).forEach(function (id) {
        if (!people[id]) return;
        people[id].paid += paid[id];
        people[id].balance += paid[id];
      });
      var shares = e.shares || split(e.amount, e.split);
      Object.keys(shares).forEach(function (id) {
        if (!people[id]) return;
        people[id].share += shares[id];
        people[id].balance -= shares[id];
      });
    });
    trip.payments.forEach(function (p) {
      people[p.from].balance += p.amount;
      people[p.to].balance -= p.amount;
    });
    return people;
  }

  // Who pays whom: match the biggest debt with the biggest credit until all are zero.
  function transfers(trip) {
    var people = summary(trip);
    var owe = [], get = [];
    trip.friends.forEach(function (f) {
      var b = people[f.id].balance;
      if (b < 0) owe.push({ id: f.id, left: -b });
      if (b > 0) get.push({ id: f.id, left: b });
    });
    var list = [];
    function biggestFirst(a, b) { return b.left - a.left; }
    while (owe.length && get.length) {
      owe.sort(biggestFirst);
      get.sort(biggestFirst);
      var amount = Math.min(owe[0].left, get[0].left);
      list.push({ from: owe[0].id, to: get[0].id, amount: amount });
      owe[0].left -= amount;
      get[0].left -= amount;
      if (!owe[0].left) owe.shift();
      if (!get[0].left) get.shift();
    }
    return list;
  }

  // How many separate "X owes Y" pairs the expenses create before they are combined.
  // Used for "3 payments instead of 6". Payments already made are not counted here.
  function directDebts(trip) {
    var pairs = {};
    trip.expenses.forEach(function (e) {
      var paid = paidBy(e), share = e.shares || split(e.amount, e.split), owes = {}, gets = {}, total = 0;
      trip.friends.forEach(function (f) {
        var net = (paid[f.id] || 0) - (share[f.id] || 0);
        if (net < 0) owes[f.id] = -net;
        if (net > 0) { gets[f.id] = net; total += net; }
      });
      Object.keys(owes).forEach(function (from) {
        Object.keys(gets).forEach(function (to) {
          var sign = from < to ? 1 : -1, key = from < to ? from + "|" + to : to + "|" + from;
          pairs[key] = (pairs[key] || 0) + sign * owes[from] * gets[to] / total;
        });
      });
    });
    return Object.keys(pairs).filter(function (k) { return Math.abs(pairs[k]) >= 0.5; }).length;
  }

  // Accepts "2400" or "2,400". Returns null for anything that is not whole rupees above zero.
  function parseAmount(text) {
    var clean = String(text).replace(/[,\s₹]/g, "");
    if (!/^\d+$/.test(clean)) return null;
    var n = Number(clean);
    return n > 0 && n <= 10000000 ? n : null;
  }

  function rupees(n) { return "₹" + Math.abs(n).toLocaleString("en-IN"); }

  window.Money = {
    split: split, computeShares: computeShares, exactStatus: exactStatus, percentStatus: percentStatus, paidBy: paidBy, directDebts: directDebts, total: total, budgetStatus: budgetStatus, summary: summary, transfers: transfers, parseAmount: parseAmount, rupees: rupees
  };
})();
