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

  // For each friend: what they paid, their share, and the balance still open.
  // A positive balance means they get money back; negative means they have to pay.
  function summary(trip) {
    var people = {};
    trip.friends.forEach(function (f) { people[f.id] = { paid: 0, share: 0, balance: 0 }; });
    trip.expenses.forEach(function (e) {
      people[e.payer].paid += e.amount;
      people[e.payer].balance += e.amount;
      var shares = split(e.amount, e.split);
      Object.keys(shares).forEach(function (id) {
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

  // Accepts "2400" or "2,400". Returns null for anything that is not whole rupees above zero.
  function parseAmount(text) {
    var clean = String(text).replace(/[,\s₹]/g, "");
    if (!/^\d+$/.test(clean)) return null;
    var n = Number(clean);
    return n > 0 && n <= 10000000 ? n : null;
  }

  function rupees(n) { return "₹" + Math.abs(n).toLocaleString("en-IN"); }

  window.Money = { split: split, summary: summary, transfers: transfers, parseAmount: parseAmount, rupees: rupees };
})();
