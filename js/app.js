// The screens. The part of the address after # decides which one is shown.
(function () {
  var app = document.getElementById("app");
  var M = window.Money, S = window.Store;

  var PATHS = {
    back: "M19 12H5m7-7-7 7 7 7",
    people: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m0-18a4 4 0 0 1 0 8m3 4a5 5 0 0 1 3 4v2",
    plus: "M12 8v8m-4-4h8M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
    check: "M8 12l3 3 5-6M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
    share: "M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2",
    receipt: "M5 3v18l2-1.5L9.5 21 12 19.5 14.500 21 17 19.500 19 21V3l-2 1.500L14.500 3 12 4.500 9.500 3 7 4.500 5 3Zm4 6h6m-6 4h6",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    close: "M6 6l12 12M18 6 6 18",
    theme: "M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z",
    lost: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm3.500-13.500-2 5-5 2 2-5 5-2Z"
  };
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PATHS[name] + '"/></svg>';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function go(path) { location.hash = path; }
  function $(sel) { return app.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(app.querySelectorAll(sel)); }
  function on(sel, event, fn) { $$(sel).forEach(function (el) { el.addEventListener(event, fn); }); }

  function friendName(trip, id) {
    var f = trip.friends.filter(function (x) { return x.id === id; })[0];
    return f ? f.name : "Someone";
  }
  function avatar(trip, id) {
    var i = trip.friends.findIndex(function (f) { return f.id === id; });
    var name = friendName(trip, id);
    return '<span class="avatar c' + (i % 4) + '">' + esc(Array.from(name).slice(0, 2).join("").toUpperCase()) + "</span>";
  }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  function day(ms) { return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short" }); }

  var toastTimer;
  function toast(text) {
    var el = document.getElementById("toast");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3500);
  }

  // Runs a save. The button is off while waiting; if it fails, what was typed stays on screen.
  function act(button, work, then) {
    var here = location.hash;
    button.disabled = true;
    work.then(function () {
      if (location.hash === here) then();
    }).catch(function (e) {
      button.disabled = false;
      var box = $(".error");
      if (box) { box.textContent = e.message; box.scrollIntoView({ block: "center" }); } else toast(e.message);
    });
  }
  function topBar(backTo, title, sub) {
    return '<header class="bar"><a class="round" href="' + backTo + '" aria-label="Back">' + icon("back") + "</a>" +
      "<div><h1>" + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + '</div><span class="round ghost"></span></header>';
  }
  function themeButton() {
    return '<button type="button" class="round" data-theme-toggle aria-label="Switch between dark and light">' + icon("theme") + "</button>";
  }

  // Returns an error message, or "" when the name can be used.
  function nameProblem(name, friends) {
    if (!name) return "Type a name first.";
    var taken = friends.some(function (f) { return f.name.toLowerCase() === name.toLowerCase(); });
    return taken ? name + " is already on the list." : "";
  }

  /* ---------- Trips list ---------- */
  function tripsScreen() {
    var trips = S.seen();
    if (!trips.length) return createScreen();
    app.innerHTML =
      '<header class="title"><div><p>Split with friends</p><h1>Your trips</h1></div>' + themeButton() + "</header>" +
      '<ul class="rows">' + trips.map(function (t) {
        return '<li><a class="row" href="#/trip/' + t.id + '"><span class="badge-icon">' + icon("people") + "</span>" +
          '<span class="grow"><b>' + esc(t.name) + "</b><small>" + plural(t.friends, "friend") + " · " +
          plural(t.expenses, "expense") + "</small></span>" + icon("arrow") + "</a></li>";
      }).join("") + "</ul>" +
      '<footer class="bottom"><a class="pill" href="#/new">' + icon("plus") + "Create a trip</a></footer>";
  }

  /* ---------- Create a trip ---------- */
  var draft = { name: "", friends: [] }, draftCount = 0;

  function createScreen() {
    var hasTrips = S.seen().length > 0;
    app.innerHTML =
      (hasTrips ? topBar("#/", "Create a trip") : '<header class="title"><div><p>Split with friends</p><h1>Create a trip</h1></div>' + themeButton() + "</header>") +
      '<label for="trip-name">Trip name</label>' +
      '<input id="trip-name" maxlength="40" placeholder="Goa Roadtrip" value="' + esc(draft.name) + '">' +
      '<p class="hint">All amounts are in whole rupees (₹).</p>' +
      '<div class="heading"><h2>Add friends</h2><span>' + draft.friends.length + " added</span></div>" +
      '<form id="add-friend" class="inline"><input id="friend" maxlength="24" autocomplete="off" aria-label="Friend’s name" placeholder="' +
      (draft.friends.length ? "Friend’s name" : "Your name first") + '"><button class="pill slate">Add</button></form>' +
      '<ul class="rows">' + draft.friends.map(function (f, i) {
        return '<li class="row">' + avatar(draft, f.id) + '<span class="grow"><b>' + esc(f.name) + (i === 0 ? " (You)" : "") + "</b></span>" +
          '<button type="button" class="round" data-remove="' + f.id + '" aria-label="Remove ' + esc(f.name) + '">' + icon("close") + "</button></li>";
      }).join("") + "</ul>" +
      '<p class="error" role="alert"></p>' +
      '<footer class="bottom"><button type="button" class="pill" id="create">Create trip</button></footer>';

    $("#trip-name").addEventListener("input", function (e) { draft.name = e.target.value; });
    $("#add-friend").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#friend").value.trim();
      var problem = nameProblem(name, draft.friends);
      if (problem) { $(".error").textContent = problem; return; }
      draft.friends.push({ id: "d" + (++draftCount), name: name });
      createScreen();
      $("#friend").focus();
    });
    on("[data-remove]", "click", function (e) {
      var id = e.currentTarget.getAttribute("data-remove");
      draft.friends = draft.friends.filter(function (f) { return f.id !== id; });
      createScreen();
    });
    $("#create").addEventListener("click", function () {
      var name = draft.name.trim();
      if (!name) { $(".error").textContent = "Give your trip a name."; return; }
      if (draft.friends.length < 2) { $(".error").textContent = "Add at least 2 friends, including you."; return; }
      var code;
      act($("#create"), S.createTrip(name, draft.friends.map(function (f) { return f.name; })).then(function (c) { code = c; }), function () {
        draft = { name: "", friends: [] };
        go("#/trip/" + code);
      });
    });
  }

  /* ---------- Trip home ---------- */
  function balanceLabel(b) {
    if (b > 0) return { cls: "up", tag: "Gets back", text: M.rupees(b) };
    if (b < 0) return { cls: "down", tag: "Has to pay", text: M.rupees(b) };
    return { cls: "even", tag: "Settled", text: M.rupees(0) };
  }

  function tripScreen(trip) {
    var base = "#/trip/" + trip.id;
    var people = M.summary(trip);
    var total = trip.expenses.reduce(function (sum, e) { return sum + e.amount; }, 0);
    var head =
      '<header class="title"><div><p><a href="#/">Split with friends</a></p><h1>' + esc(trip.name) + "</h1></div>" +
      '<div class="actions">' + themeButton() + '<a class="round" href="' + base + '/friends" aria-label="Friends">' + icon("people") + "</a></div></header>";

    if (!trip.expenses.length) {
      app.innerHTML = head +
        '<section class="hero"><div><span>Total spent</span><strong>₹0</strong></div><span class="chip">' + plural(trip.friends.length, "friend") + "</span></section>" +
        '<section class="card center"><span class="badge-icon big warm">' + icon("receipt") + "</span><h2>No expenses yet</h2>" +
        "<p>Add your first cab ride, homestay booking or chai stop to start tracking who owes whom.</p>" +
        '<a class="pill" href="' + base + '/add">' + icon("plus") + "Add first expense</a>" +
        '<button type="button" class="pill quiet" data-share>' + icon("share") + "Copy trip link</button></section>";
    } else {
      app.innerHTML = head +
        '<section class="hero tall"><div><span>Total spent</span><strong>' + M.rupees(total) + "</strong></div>" +
        '<span class="chip">' + plural(trip.friends.length, "friend") + "</span>" +
        "<div><span>Per person avg</span><b>" + M.rupees(Math.round(total / trip.friends.length)) + "</b></div>" +
        '<a class="pill dark" href="' + base + '/settle">' + icon("check") + "Settle up</a></section>" +
        '<div class="heading"><h2>Balances</h2><span>Tap a person</span></div>' +
        '<ul class="grid">' + trip.friends.map(function (f) {
          var p = people[f.id], l = balanceLabel(p.balance);
          return '<li><a class="card person" href="' + base + "/person/" + f.id + '"><span class="who">' + avatar(trip, f.id) + esc(f.name) + "</span>" +
            '<span class="tag ' + l.cls + '">' + l.tag + '</span><strong class="' + l.cls + '">' + (p.balance > 0 ? "+" : p.balance < 0 ? "−" : "") + l.text + "</strong>" +
            "<small>Paid " + M.rupees(p.paid) + "<br>Share " + M.rupees(p.share) + "</small></a></li>";
        }).join("") + "</ul>" +
        '<div class="heading"><h2>Expenses</h2><span>' + plural(trip.expenses.length, "item") + "</span></div>" +
        expenseRows(trip, trip.expenses) +
        '<footer class="bottom dock"><a class="pill" href="' + base + '/add">' + icon("plus") + "Add expense</a>" +
        '<button type="button" class="round" data-share aria-label="Copy trip link">' + icon("share") + "</button></footer>";
    }
    on("[data-share]", "click", function () {
      var link = location.href;
      var done = function () { toast("Link copied. Anyone with it can see and change this trip."); };
      var manual = function () { prompt("Copy this link:", link); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, manual); else manual();
    });
  }

  function expenseRows(trip, list) {
    return '<ul class="rows">' + list.slice().reverse().map(function (e) {
      return '<li><a class="row" href="#/trip/' + trip.id + "/edit/" + e.id + '"><span class="badge-icon">' + icon("receipt") + "</span>" +
        '<span class="grow"><b>' + esc(e.title) + "</b><small>" + esc(friendName(trip, e.payer)) + " paid · " + day(e.createdAt) + "</small></span>" +
        '<b class="money">' + M.rupees(e.amount) + "</b></a></li>";
    }).join("") + "</ul>";
  }

  /* ---------- Add or edit an expense ---------- */
  function expenseScreen(trip, expense) {
    var base = "#/trip/" + trip.id;
    var payer = expense ? expense.payer : trip.friends[0].id;
    var chosen = {};
    trip.friends.forEach(function (f) { chosen[f.id] = expense ? expense.split.indexOf(f.id) >= 0 : true; });

    app.innerHTML =
      topBar(base, expense ? "Edit expense" : "Add expense", trip.name) +
      '<form id="expense" novalidate>' +
      '<section class="hero stack"><label for="amount">Amount in rupees</label>' +
      '<div class="amount"><span>₹</span><input id="amount" inputmode="numeric" autocomplete="off" placeholder="0" value="' + (expense ? expense.amount : "") + '"></div>' +
      '<small id="per"></small></section>' +
      '<label for="title">What for?</label><input id="title" maxlength="60" autocomplete="off" placeholder="Dinner, cab, homestay" value="' + esc(expense ? expense.title : "") + '">' +
      "<h2>Who paid?</h2>" +
      '<div class="grid">' + trip.friends.map(function (f) {
        return '<label class="choice"><input type="radio" name="payer" value="' + f.id + '"' + (f.id === payer ? " checked" : "") + "><span>" + esc(f.name) + "</span></label>";
      }).join("") + "</div>" +
      '<div class="heading"><h2>Split between</h2><span class="up">Equal split</span></div>' +
      '<ul class="rows">' + trip.friends.map(function (f) {
        return '<li><label class="row"><input type="checkbox" name="split" value="' + f.id + '"' + (chosen[f.id] ? " checked" : "") + ">" +
          '<span class="grow">' + esc(f.name) + '</span><b class="money" data-share-of="' + f.id + '"></b></label></li>';
      }).join("") + "</ul>" +
      '<p class="error" role="alert"></p>' +
      (expense ? '<button type="button" class="pill danger" id="delete">Delete expense</button>' : "") +
      '<footer class="bottom"><button class="pill" id="save"></button></footer></form>';

    function selected() { return $$('input[name="split"]:checked').map(function (el) { return el.value; }); }
    function refresh() {
      var amount = M.parseAmount($("#amount").value), ids = selected(), shares = M.split(amount || 0, ids);
      $$("[data-share-of]").forEach(function (el) {
        var id = el.getAttribute("data-share-of");
        el.textContent = id in shares ? M.rupees(shares[id]) : "Not included";
      });
      var each = !amount || !ids.length ? "" : amount % ids.length ? "About " + M.rupees(Math.floor(amount / ids.length)) + " per person · " : M.rupees(amount / ids.length) + " per person · ";
      $("#per").textContent = each + ids.length + " selected";
      $("#save").textContent = (expense ? "Save changes" : "Save expense") + (amount ? " · " + M.rupees(amount) : "");
    }
    on("input", "input", refresh);
    on("input", "change", refresh);
    refresh();

    $("#expense").addEventListener("submit", function (e) {
      e.preventDefault();
      var amount = M.parseAmount($("#amount").value), title = $("#title").value.trim(), ids = selected();
      var problem = !amount ? "Enter the amount in whole rupees, for example 450 (up to ₹1,00,00,000)." :
        !title ? "Say what it was for." :
        !ids.length ? "Choose at least one person to split between." : "";
      if (problem) { $(".error").textContent = problem; $(".error").scrollIntoView({ block: "center" }); return; }
      var item = {
        id: expense ? expense.id : null, title: title, amount: amount,
        payer: $('input[name="payer"]:checked').value, split: ids
      };
      act($("#save"), S.saveExpense(trip.id, item), function () { go(base); });
    });
    if (expense) $("#delete").addEventListener("click", function () {
      if (!confirm("Delete “" + expense.title + "”?")) return;
      act($("#delete"), S.deleteExpense(trip.id, expense.id), function () { go(base); });
    });
  }

  /* ---------- Settle up ---------- */
  function transferCard(trip, t, button) {
    return '<li class="card"><div class="transfer"><span class="who">' + avatar(trip, t.from) + esc(friendName(trip, t.from)) + "</span>" + icon("arrow") +
      '<span class="who">' + avatar(trip, t.to) + esc(friendName(trip, t.to)) + '</span><b class="money">' + M.rupees(t.amount) + "</b></div>" + button + "</li>";
  }

  function settleScreen(trip) {
    var list = M.transfers(trip);
    var total = list.reduce(function (sum, t) { return sum + t.amount; }, 0);
    var done = trip.payments.slice().reverse();
    app.innerHTML =
      topBar("#/trip/" + trip.id, "Settle up", trip.name) +
      '<section class="hero"><div><span>Total to settle</span><strong>' + M.rupees(total) + '</strong></div><span class="chip">' + plural(list.length, "transfer") + "</span></section>" +
      "<h2>Who pays whom</h2>" +
      (list.length ? '<ul class="rows">' + list.map(function (t, i) {
        return transferCard(trip, t, '<button type="button" class="pill" data-pay="' + i + '">' + icon("check") + "Mark as paid</button>");
      }).join("") + "</ul>" : '<p class="card center">Everyone is settled. Nothing to pay.</p>') +
      (done.length ? '<h2>Already paid</h2><ul class="rows">' + done.map(function (p) {
        return transferCard(trip, p, '<div class="done"><span class="up">' + icon("check") + 'Settled</span><button type="button" class="link" data-undo="' + p.id + '">Undo</button></div>');
      }).join("") + "</ul>" : "");

    on("[data-pay]", "click", function (e) {
      var button = e.currentTarget, t = list[Number(button.getAttribute("data-pay"))];
      button.disabled = true;
      // The database refuses if someone else changed the trip meanwhile, so nothing is paid twice.
      S.addPayment(trip.id, t, trip.version).catch(function (err) { toast(err.message); }).then(render);
    });
    on("[data-undo]", "click", function (e) {
      var button = e.currentTarget;
      button.disabled = true;
      S.deletePayment(trip.id, button.getAttribute("data-undo")).catch(function (err) { toast(err.message); }).then(render);
    });
  }

  /* ---------- One person ---------- */
  function personScreen(trip, id) {
    var p = M.summary(trip)[id], l = balanceLabel(p.balance);
    var mine = M.transfers(trip).filter(function (t) { return t.from === id || t.to === id; });
    var involved = trip.expenses.filter(function (e) { return e.payer === id || e.split.indexOf(id) >= 0; });
    app.innerHTML =
      topBar("#/trip/" + trip.id, friendName(trip, id), trip.name) +
      '<section class="hero"><div><span>' + l.tag + "</span><strong>" + l.text + "</strong></div>" + avatar(trip, id) + "</section>" +
      '<div class="grid"><p class="card"><small>Paid</small><b class="money">' + M.rupees(p.paid) + "</b></p>" +
      '<p class="card"><small>Their share</small><b class="money">' + M.rupees(p.share) + "</b></p></div>" +
      "<h2>" + (p.balance < 0 ? "Pay these people" : p.balance > 0 ? "Who pays them" : "Nothing left to pay") + "</h2>" +
      (mine.length ? '<ul class="rows">' + mine.map(function (t) {
        var other = t.from === id ? t.to : t.from;
        return '<li class="row">' + avatar(trip, other) + '<span class="grow">' +
          esc(t.from === id ? "Pay " + friendName(trip, other) : friendName(trip, other) + " pays") +
          '</span><b class="money">' + M.rupees(t.amount) + "</b></li>";
      }).join("") + '</ul><a class="pill quiet" href="#/trip/' + trip.id + '/settle">Go to settle up</a>' : "") +
      (involved.length ? "<h2>Their expenses</h2>" + expenseRows(trip, involved) : "");
  }

  /* ---------- Friends ---------- */
  function friendsScreen(trip) {
    var used = {};
    trip.expenses.forEach(function (e) { used[e.payer] = true; e.split.forEach(function (id) { used[id] = true; }); });
    trip.payments.forEach(function (p) { used[p.from] = used[p.to] = true; });
    app.innerHTML =
      topBar("#/trip/" + trip.id, "Friends", trip.name) +
      '<form id="add-friend" class="inline"><input id="friend" maxlength="24" autocomplete="off" aria-label="Friend’s name" placeholder="Friend’s name"><button class="pill slate">Add</button></form>' +
      '<p class="error" role="alert"></p>' +
      '<ul class="rows">' + trip.friends.map(function (f) {
        return '<li class="row">' + avatar(trip, f.id) + '<span class="grow"><b>' + esc(f.name) + "</b>" + (used[f.id] ? "<small>Part of an expense</small>" : "") + "</span>" +
          (used[f.id] ? "" : '<button type="button" class="round" data-remove="' + f.id + '" aria-label="Remove ' + esc(f.name) + '">' + icon("close") + "</button>") + "</li>";
      }).join("") + "</ul>" +
      '<p class="hint">New friends are not added to earlier expenses. Edit an expense to include them.</p>';

    $("#add-friend").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#friend").value.trim();
      var problem = nameProblem(name, trip.friends);
      if (problem) { $(".error").textContent = problem; return; }
      act($("#add-friend button"), S.addFriend(trip.id, name), function () {
        render().then(function () { if ($("#friend")) $("#friend").focus(); });
      });
    });
    on("[data-remove]", "click", function (e) {
      var button = e.currentTarget;
      act(button, S.removeFriend(trip.id, button.getAttribute("data-remove")), render);
    });
  }

  function notFoundScreen() {
    app.innerHTML =
      '<header class="title"><div><p>Split with friends</p></div></header>' +
      '<section class="card center"><span class="badge-icon big warm">' + icon("lost") + "</span><h2>Trip not found</h2>" +
      "<p>Check that you have the whole link. A trip link ends in a long code.</p>" +
      '<a class="pill" href="#/new">Create a new trip</a><a class="pill quiet" href="#/">Go to my trips</a></section>';
  }

  function offlineScreen(code) {
    var known = S.seen().filter(function (t) { return t.id === code; })[0];
    app.innerHTML =
      '<header class="title"><div><p><a href="#/">Split with friends</a></p></div></header>' +
      '<section class="card center"><span class="badge-icon big warm">' + icon("lost") + "</span><h2>No internet, try again</h2>" +
      "<p>Looks like you’re offline. Check your connection to see the latest " + esc(known ? known.name : "trip") + " expenses.</p>" +
      '<button type="button" class="pill" data-retry>Try again</button></section>';
    on("[data-retry]", "click", function () { shown = ""; render(); });
  }

  /* ---------- Which screen ---------- */
  var turn = 0;     // only the latest request may draw
  var shown = "";   // the address now on screen
  var data = "";    // the trip as last drawn

  function route() { return location.hash.replace(/^#\/?/, "").split("/"); }

  function draw(trip) {
    var parts = route(), page = parts[2], id = parts[3];
    data = JSON.stringify(trip);
    if (!page) return tripScreen(trip);
    if (page === "add") return expenseScreen(trip, null);
    if (page === "edit") {
      var expense = trip.expenses.filter(function (e) { return e.id === id; })[0];
      return expense ? expenseScreen(trip, expense) : tripScreen(trip);
    }
    if (page === "settle") return settleScreen(trip);
    if (page === "friends") return friendsScreen(trip);
    if (page === "person" && trip.friends.some(function (f) { return f.id === id; })) return personScreen(trip, id);
    return tripScreen(trip);
  }

  function render() {
    var parts = route(), mine = ++turn, here = location.hash;
    if (parts[0] !== "trip") {
      shown = here;
      if (parts[0] === "new") createScreen(); else tripsScreen();
      return Promise.resolve();
    }
    if (shown !== here) app.innerHTML = '<p class="hint" role="status">Loading…</p>';
    return S.get(parts[1]).then(function (trip) {
      if (mine !== turn) return;
      shown = here;
      if (!trip) return notFoundScreen();
      S.remember(trip);
      draw(trip);
    }, function (e) {
      if (mine !== turn) return;
      if (e.offline) offlineScreen(parts[1]); else notFoundScreen();
      shown = "";
    });
  }

  // Show friends' changes: check again now and then on screens where nothing is being typed.
  function refresh() {
    var parts = route(), mine = turn, here = location.hash;
    var reading = !parts[2] || parts[2] === "settle" || parts[2] === "person";
    if (parts[0] !== "trip" || !reading || shown !== here || document.hidden) return;
    S.get(parts[1]).then(function (trip) {
      if (mine === turn && trip && location.hash === here && JSON.stringify(trip) !== data) { S.remember(trip); draw(trip); }
    }, function () { /* offline: keep what is on screen */ });
  }
  setInterval(refresh, 10000);
  document.addEventListener("visibilitychange", refresh);

  function setTheme(name) {
    document.documentElement.setAttribute("data-theme", name);
  }
  try { setTheme(localStorage.getItem("split-with-friends.theme") || "dark"); } catch (e) { setTheme("dark"); }
  app.addEventListener("click", function (e) {
    if (!e.target.closest("[data-theme-toggle]")) return;
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("split-with-friends.theme", next); } catch (err) {}
  });

  window.addEventListener("hashchange", function () { window.scrollTo(0, 0); render(); });
  render();
})();
