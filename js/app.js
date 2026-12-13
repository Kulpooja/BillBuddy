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
    sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-14v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    trips: "M9 7V5h6v2M4 7h16v13H4Z",
    food: "M6 3v7a3 3 0 0 0 6 0V3M9 3v18M18 21V3c-2 1-3 4-3 8h3",
    stay: "M3 19V6m0 9h18v4M3 11h10a4 4 0 0 1 4 4M7 9.500h.01",
    travel: "M5 16V8l2-4h10l2 4v8H5Zm0-6h14M7.500 19.500V16m9 3.500V16M8 13h.01M16 13h.01",
    activity: "M3 20 10 6l4 8 2-3 5 9H3Z",
    shopping: "M5 8h14l-1 13H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
    money: "M7 5h10M7 9h10M9 5c6 0 6 8 0 8H7l7 7",
    camera: "M4 8h4l2-3h4l2 3h4v11H4V8Zm8 9a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7Z",
    left: "M15 5l-7 7 7 7",
    right: "M9 5l7 7-7 7",
    insights: "M5 20V10m7 10V4m7 16v-7",
    profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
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
  // Friends' photos are added on this device and stay on it.
  var PHOTOKEY = "split-with-friends.photos";
  function photos() {
    try { return JSON.parse(localStorage.getItem(PHOTOKEY)) || {}; } catch (e) { return {}; }
  }
  function photoOf(id) {
    var p = photos()[id];
    return typeof p === "string" && p.indexOf("data:image/jpeg;base64,") === 0 ? p : "";
  }
  function savePhoto(id, value) {
    var all = photos();
    if (value) all[id] = value; else delete all[id];
    try { localStorage.setItem(PHOTOKEY, JSON.stringify(all)); } catch (e) { toast("No room to save that photo on this device."); }
  }
  // Cuts the picture to a small square, so it takes very little space.
  function shrink(file, done) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var side = Math.min(img.width, img.height), canvas = document.createElement("canvas");
      canvas.width = canvas.height = 144;
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 144, 144);
      URL.revokeObjectURL(url);
      done(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast("That file could not be opened as a photo."); };
    img.src = url;
  }
  function avatar(trip, id) {
    var i = trip.friends.findIndex(function (f) { return f.id === id; });
    var name = friendName(trip, id), photo = photoOf(id);
    return '<span class="avatar c' + (i % 4) + '">' + (photo ? '<img src="' + photo + '" alt="">' : esc(Array.from(name).slice(0, 2).join("").toUpperCase())) + "</span>";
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
    return '<button type="button" class="round" data-theme-toggle aria-label="Switch between dark and light">' +
      '<span class="in-dark">' + icon("sun") + '</span><span class="in-light">' + icon("theme") + "</span></button>";
  }

  // The bottom bar. Screens that show it just add this to their markup.
  var TABS = [["trips", "#/", "Trips"], ["insights", "#/insights", "Insights"], ["profile", "#/profile", "Profile"]];
  function tabBar(active) {
    return '<nav class="tabs" aria-label="Main">' + TABS.map(function (t) {
      return '<a href="' + t[1] + '"' + (t[0] === active ? ' aria-current="page"' : "") + ">" + icon(t[0]) + "<span>" + t[2] + "</span></a>";
    }).join("") + "</nav>";
  }

  // "Your name", kept on this device only.
  var PROFILE = "split-with-friends.profile", THEME = "split-with-friends.theme";
  function profile() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(PROFILE)); } catch (e) { /* unreadable: start again */ }
    return { name: (p && p.name) || "", alerts: !p || p.alerts !== false, reminders: !p || p.reminders !== false };
  }
  function saveProfile(p) {
    try { localStorage.setItem(PROFILE, JSON.stringify(p)); } catch (e) { toast("Could not save on this device."); }
  }
  // The friend whose name matches "Your name" (capitals do not matter), or "".
  function myId(trip) {
    var name = profile().name.toLowerCase();
    var match = trip.friends.filter(function (f) { return f.name.toLowerCase() === name; })[0];
    return match ? match.id : "";
  }

  // Returns an error message, or "" when the name can be used.
  function nameProblem(name, friends) {
    if (!name) return "Type a name first.";
    var taken = friends.some(function (f) { return f.name.toLowerCase() === name.toLowerCase(); });
    return taken ? name + " is already on the list." : "";
  }

  /* ---------- Trips list ---------- */
  // Photos we are allowed to reuse (see images/CREDITS.md). Other places get a drawing.
  var PHOTOS = [{ match: /manali|solang|rohtang/i, folder: "images/manali/", shots: [
    ["rohtang", "Snow peaks at Rohtang Pass", "Saad Faruque · CC BY 2.0"],
    ["solang", "Paragliding in Solang Valley", "Vyacheslav Argenberg · CC BY 4.0"],
    ["beas", "Beas river at Manali", "In Transit · CC BY 4.0"],
    ["forest", "Pine forest, Kullu Valley", "Vyacheslav Argenberg · CC BY 4.0"]
  ] }];
  var DRAWING = '<svg class="drawing" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="320" height="150" fill="#566b85"/><circle cx="250" cy="42" r="22" fill="#e3a997"/>' +
    '<path d="M0 150 90 55l55 60 45-40 130 75Z" fill="#5b5d8c"/><path d="M0 150v-25l70-25 90 40 80-30 80 25v15Z" fill="#74b48b"/></svg>';

  function cover(t) {
    var set = PHOTOS.filter(function (p) { return p.match.test(t.name); })[0];
    if (!set) return '<a class="cover" href="#/trip/' + t.id + '" tabindex="-1">' + DRAWING + "</a>";
    return '<div class="cover"><ul class="photos" tabindex="0" aria-label="Photos of ' + esc(t.name) + ', swipe to see more">' + set.shots.map(function (x) {
      return '<li><a href="#/trip/' + t.id + '" tabindex="-1"><img src="' + set.folder + x[0] + '.jpg" alt="' + x[1] + '">' +
        "<span><b>" + x[1] + "</b>" + x[2] + "</span></a></li>";
    }).join("") + "</ul>" +
      '<button type="button" class="slide prev" data-slide="-1" aria-label="Previous photo">' + icon("left") + "</button>" +
      '<button type="button" class="slide next" data-slide="1" aria-label="Next photo">' + icon("right") + "</button></div>";
  }

  // Overlapping circles, a photo if one was added.
  function faces(trip) {
    var more = trip.friends.length - 4;
    return '<span class="faces" aria-hidden="true">' + trip.friends.slice(0, 4).map(function (f) { return avatar(trip, f.id); }).join("") +
      (more > 0 ? '<span class="avatar more">+' + more + "</span>" : "") + "</span>";
  }

  // The friends, then the trip's expenses stacked, newest first.
  function tripDetails(t) {
    var latest = t.expenses.slice().reverse(), more = latest.length - 5;
    return '<span class="trip-line">' + faces(t) + '<span class="grow"><b>' + plural(t.friends.length, "friend") + '</b><small class="names">' +
      esc(t.friends.map(function (f) { return f.name; }).join(", ")) + "</small></span></span>" +
      '<span class="stack-title">' + (latest.length ? plural(latest.length, "expense") : "No expenses yet") + "</span>" +
      (latest.length ? '<span class="stack">' + latest.slice(0, 5).map(function (e) {
        return '<span class="stack-row">' + expenseIcon(e.title) + '<span class="grow"><b>' + esc(e.title) + "</b><small>Paid by " +
          esc(friendName(t, e.payer)) + '</small></span><b class="money">' + M.rupees(e.amount) + "</b></span>";
      }).join("") + "</span>" : "") +
      (more > 0 ? '<span class="stack-title">+ ' + plural(more, "more expense") + "</span>" : "");
  }

  // "full" holds the trips already fetched; the others show what this device remembers.
  function tripCards(trips, full) {
    return trips.map(function (item) {
      var t = full[item.id];
      return '<li class="trip-card">' + cover(t || item) + '<a class="trip-info" href="#/trip/' + item.id + '">' +
        '<span class="trip-line"><b class="grow trip-name">' + esc((t || item).name) + "</b>" +
        (t ? '<b class="money total">' + M.rupees(M.total(t)) + "</b>" : "") + icon("arrow") + "</span>" +
        (t ? tripDetails(t) : "<small>" + plural(item.friends, "friend") + " · " + plural(item.expenses, "expense") + "</small>") + "</a></li>";
    }).join("");
  }

  // "Payment reminders": what you still owe, above your trips.
  function showReminders(trips) {
    if (!profile().reminders || !profile().name) return;
    $("#reminders").innerHTML = trips.map(function (t) {
      var me = myId(t), owed = me ? -M.summary(t)[me].balance : 0;
      return owed > 0 ? '<a class="row reminder" href="#/trip/' + t.id + '/settle"><span class="grow"><b>You owe ' + M.rupees(owed) + "</b><small>" + esc(t.name) + "</small></span>" + icon("arrow") + "</a>" : "";
    }).join("");
  }

  function tripsScreen() {
    var trips = S.seen();
    if (!trips.length) return createScreen();
    var mine = turn;
    app.innerHTML =
      '<header class="title"><div><p>Split with friends</p><h1>Your trips</h1></div>' + themeButton() + "</header>" + '<div id="reminders"></div>' +
      '<ul class="rows" id="trip-cards">' + tripCards(trips, {}) + "</ul>" +
      '<footer class="bottom"><a class="pill" href="#/new">' + icon("plus") + "Create a trip</a></footer>" + tabBar("trips");
    $("#trip-cards").addEventListener("click", function (e) {
      var button = e.target.closest("[data-slide]");
      if (!button) return;
      var strip = button.parentNode.querySelector(".photos");
      strip.scrollBy({ left: Number(button.getAttribute("data-slide")) * strip.clientWidth, behavior: "smooth" });
    });
    // Friends may have added things since this device last looked.
    loadSeen().then(function (got) {
      if (mine !== turn || !$("#trip-cards")) return;
      var full = {};
      got.trips.forEach(function (t) { full[t.id] = t; S.remember(t); });
      $("#trip-cards").innerHTML = tripCards(S.seen(), full);
      showReminders(got.trips);
    });
  }

  /* ---------- Create a trip ---------- */
  var draft = { name: "", budget: "", friends: [] }, draftCount = 0;

  function createScreen() {
    var hasTrips = S.seen().length > 0;
    app.innerHTML =
      (hasTrips ? topBar("#/", "Create a trip") : '<header class="title"><div><p>Split with friends</p><h1>Create a trip</h1></div>' + themeButton() + "</header>") +
      '<label for="trip-name">Trip name</label>' +
      '<input id="trip-name" maxlength="40" placeholder="Goa Roadtrip" value="' + esc(draft.name) + '">' +
      '<label for="budget">Trip budget (₹), optional</label>' +
      '<input id="budget" inputmode="numeric" autocomplete="off" placeholder="Leave empty for no budget" value="' + esc(draft.budget) + '">' +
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
    $("#budget").addEventListener("input", function (e) { draft.budget = e.target.value; });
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
      var budget = draft.budget.trim() ? M.parseAmount(draft.budget) : null;
      if (draft.budget.trim() && !budget) { $(".error").textContent = BUDGET_HELP; return; }
      var code;
      act($("#create"), S.createTrip(name, draft.friends.map(function (f) { return f.name; }), budget).then(function (c) { code = c; }), function () {
        draft = { name: "", budget: "", friends: [] };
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

  var BUDGET_HELP = "Enter the budget in whole rupees, for example 50000 (up to ₹1,00,00,000).";

  // The top of the trip page: what has been spent, against the budget if there is one.
  function spentBlock(trip, spent) {
    var link = '<a class="text-link" href="#/trip/' + trip.id + '/budget">' + (trip.budget ? "Edit budget" : "Set a budget") + "</a>";
    if (!trip.budget) return "<div><span>Total spent</span><strong>" + M.rupees(spent) + "</strong>" + link + "</div>";
    return budgetBar(spent, trip.budget, link);
  }

  function progressBar(b) {
    return '<div class="progress' + (b.over ? " over" : "") + '" role="progressbar" aria-label="Budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + b.percent + '">' +
      '<i style="width:' + b.percent + '%"></i></div>';
  }
  function budgetText(b) { return '<b class="' + (b.over ? "warning" : "") + '">' + (b.over ? "⚠ " : "") + b.text + "</b>"; }
  function budgetBar(spent, budget, extra) {
    var b = M.budgetStatus(spent, budget);
    return '<div class="budget"><span>Spent</span><strong>' + M.rupees(spent) + "</strong><span>of " + M.rupees(budget) + "</span>" +
      progressBar(b) + budgetText(b) + extra + "</div>";
  }

  // Short amounts for the narrow columns: ₹950, ₹12.4k, ₹1.2L.
  function short(n) {
    function one(x) { return String(Math.round(x * 10) / 10); }
    return n >= 100000 ? "₹" + one(n / 100000) + "L" : n >= 1000 ? "₹" + one(n / 1000) + "k" : "₹" + n;
  }

  // The summary card: the total, one column per friend for what they paid, and the budget.
  function ledger(trip, people, total, me) {
    var max = trip.friends.reduce(function (m, f) { return Math.max(m, people[f.id].paid); }, 0);
    function who(f) { return f.id === me ? "You" : f.name; }
    var summary = "Paid by each friend: " + trip.friends.map(function (f) { return who(f) + " " + M.rupees(people[f.id].paid); }).join(", ");
    var link = '<a class="text-link" href="#/trip/' + trip.id + '/budget">' + (trip.budget ? "Edit budget" : "Set a budget") + "</a>";
    var budget = link;
    if (trip.budget) {
      var b = M.budgetStatus(total, trip.budget);
      budget = '<div class="budget">' + progressBar(b) + '<div class="budget-line"><span>' + budgetText(b) + " of " + M.rupees(trip.budget) + "</span>" + link + "</div></div>";
    }
    return '<section class="hero ledger"><div class="ledger-top"><div><span>Total group spend</span><strong>' + M.rupees(total) + "</strong></div>" +
      '<span class="chip">' + M.rupees(Math.round(total / trip.friends.length)) + " / head</span></div>" +
      '<ul class="columns" aria-label="' + esc(summary) + '">' + trip.friends.map(function (f) {
        var paid = people[f.id].paid;
        return '<li><span class="money">' + short(paid) + '</span><span class="column" aria-hidden="true"><i style="height:' +
          (paid ? Math.max(14, Math.round(paid * 100 / max)) : 0) + '%"></i></span><span class="column-name">' + esc(who(f)) + "</span></li>";
      }).join("") + "</ul>" + budget + "</section>";
  }

  function budgetScreen(trip) {
    var base = "#/trip/" + trip.id;
    app.innerHTML =
      topBar(base, "Trip budget", trip.name) +
      '<form id="budget-form" novalidate><label for="budget">Trip budget (₹)</label>' +
      '<input id="budget" inputmode="numeric" autocomplete="off" placeholder="50000" value="' + (trip.budget || "") + '">' +
      '<p class="hint">The budget only tracks spending. It does not change who owes what.</p>' +
      '<p class="error" role="alert"></p>' +
      '<button class="pill" id="save-budget">Save budget</button>' +
      (trip.budget ? '<button type="button" class="pill quiet" id="clear-budget">Remove budget</button>' : "") + "</form>";
    $("#budget-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var budget = M.parseAmount($("#budget").value);
      if (!budget) { $(".error").textContent = BUDGET_HELP; return; }
      act($("#save-budget"), S.setBudget(trip.id, budget), function () { go(base); });
    });
    if (trip.budget) $("#clear-budget").addEventListener("click", function () {
      act($("#clear-budget"), S.setBudget(trip.id, null), function () { go(base); });
    });
  }

  function tripScreen(trip) {
    var base = "#/trip/" + trip.id;
    var people = M.summary(trip);
    var total = M.total(trip);
    var me = myId(trip);
    var friends = trip.friends.slice().sort(function (a, b) { return (b.id === me) - (a.id === me); });
    var dates = "Split with friends";
    if (trip.expenses.length) {
      var times = trip.expenses.map(function (e) { return e.createdAt; });
      var first = day(Math.min.apply(null, times)), last = day(Math.max.apply(null, times));
      dates = first === last ? first : first + " – " + last;
    }
    var head =
      '<header class="title"><a class="round peach" href="#/" aria-label="Back to trips">' + icon("back") + "</a>" +
      '<div class="grow"><p>' + dates + "</p><h1>" + esc(trip.name) + "</h1></div>" +
      '<a class="round" href="' + base + '/friends" aria-label="Friends">' + icon("people") + "</a></header>";

    if (!trip.expenses.length) {
      app.innerHTML = head +
        '<section class="hero">' + spentBlock(trip, 0) + '<span class="chip">' + plural(trip.friends.length, "friend") + "</span></section>" +
        '<section class="card center"><span class="badge-icon big warm">' + icon("receipt") + "</span><h2>No expenses yet</h2>" +
        "<p>Add your first cab ride, homestay booking or chai stop to start tracking who owes whom.</p>" +
        '<a class="pill" href="' + base + '/add">' + icon("plus") + "Add first expense</a>" +
        '<button type="button" class="pill quiet" data-share>' + icon("share") + "Copy trip link</button></section>" + tabBar("trips");
    } else {
      app.innerHTML = head + ledger(trip, people, total, me) +
        '<div class="heading middle"><h2>Who owes whom</h2><a class="pill quiet small" href="' + base + '/settle">Settle up</a></div>' +
        '<ul class="rows">' + friends.map(function (f) {
          var p = people[f.id], l = balanceLabel(p.balance), mine = f.id === me;
          var status = p.balance > 0 ? (mine ? "You are owed" : "Is owed") : p.balance < 0 ? (mine ? "You owe" : "Owes group") : "Settled";
          return '<li><a class="row person" href="' + base + "/person/" + f.id + '">' + avatar(trip, f.id) +
            '<span class="grow"><b>' + (mine ? "You" : esc(f.name)) + '</b><small><span class="' + l.cls + '">' + status + "</span><br>Share " + M.rupees(p.share) + "</small></span>" +
            '<b class="money balance ' + l.cls + '">' + (p.balance > 0 ? "+" : p.balance < 0 ? "−" : "") + l.text + "</b></a></li>";
        }).join("") + "</ul>" +
        '<div class="heading"><h2>Expenses</h2><span>' + trip.expenses.length + (trip.expenses.length === 1 ? " entry" : " entries") + "</span></div>" +
        expenseRows(trip, trip.expenses, me) +
        '<footer class="bottom dock"><a class="pill" href="' + base + '/add">' + icon("plus") + "Add expense</a>" +
        '<button type="button" class="round" data-share aria-label="Copy trip link">' + icon("share") + "</button></footer>" + tabBar("trips");
    }
    on("[data-share]", "click", function () {
      var link = location.href;
      var done = function () { toast("Link copied. Anyone with it can see and change this trip."); };
      var manual = function () { prompt("Copy this link:", link); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, manual); else manual();
    });
  }

  // An icon and colour guessed from what the expense was for.
  var KINDS = [
    ["food", /food|dinner|lunch|breakfast|chai|coffee|cafe|snack|drink|meal|restaurant|maggi/i, "c2"],
    ["stay", /stay|hotel|homestay|villa|room|hostel|resort|camp/i, "c0"],
    ["travel", /travel|cab|taxi|fuel|petrol|diesel|train|flight|bus|scooter|bike|toll|auto|rental/i, "c1"],
    ["activity", /ticket|entry|raft|paraglid|trek|ski|boat|ride|activity/i, "c3"],
    ["shopping", /shop|market|souvenir|gift|clothes|jacket/i, "c2"]
  ];
  function expenseIcon(title) {
    var k = KINDS.filter(function (x) { return x[1].test(title); })[0] || ["money", null, "c3"];
    return '<span class="kind ' + k[2] + '">' + icon(k[0]) + "</span>";
  }

  var HOW = { equal: "Split equally", exact: "Exact split", shares: "Split by shares" };
  function expenseRows(trip, list, me) {
    return '<ul class="rows">' + list.slice().reverse().map(function (e) {
      return '<li><a class="row" href="#/trip/' + trip.id + "/edit/" + e.id + '">' + expenseIcon(e.title) +
        '<span class="grow"><b>' + esc(e.title) + "</b><small>Paid by " + (e.payer === me ? "you" : esc(friendName(trip, e.payer))) + " · " + (HOW[e.splitMode] || HOW.equal) + "</small></span>" +
        '<b class="money">' + M.rupees(e.amount) + "</b></a></li>";
    }).join("") + "</ul>";
  }

  /* ---------- Add or edit an expense ---------- */
  var MODES = [["equal", "Equally"], ["exact", "Exact ₹"], ["shares", "Shares"]];

  // What was typed in an exact field: blank is 0, anything that is not whole rupees is NaN.
  function typed(text) {
    var clean = String(text || "").replace(/[,\s₹]/g, "");
    return clean === "" ? 0 : /^\d+$/.test(clean) ? Number(clean) : NaN;
  }

  function expenseScreen(trip, expense) {
    var base = "#/trip/" + trip.id;
    var payer = expense ? expense.payer : trip.friends[0].id;
    var mode = (expense && expense.splitMode) || "equal";
    var saved = (expense && expense.splitInputs) || {};
    // Kept across mode changes: who is included, and what was typed in each mode.
    var included = {}, exact = {}, weight = {};
    trip.friends.forEach(function (f) {
      included[f.id] = expense ? expense.split.indexOf(f.id) >= 0 : true;
      exact[f.id] = mode === "exact" && included[f.id] ? String(saved[f.id] !== undefined ? saved[f.id] : expense.shares[f.id]) : "";
      weight[f.id] = mode === "shares" && saved[f.id] !== undefined ? Number(saved[f.id]) : 1;
    });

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
      "<h2>Split between</h2>" +
      '<div class="segmented" role="radiogroup" aria-label="How to split">' + MODES.map(function (m) {
        return '<label class="choice"><input type="radio" name="mode" value="' + m[0] + '"' + (m[0] === mode ? " checked" : "") + "><span>" + m[1] + "</span></label>";
      }).join("") + "</div>" +
      '<p id="assign" role="status"></p>' +
      '<ul class="rows" id="people"></ul>' +
      '<p class="error" role="alert"></p>' +
      (expense ? '<button type="button" class="pill danger" id="delete">Delete expense</button>' : "") +
      '<footer class="bottom"><button class="pill" id="save"></button></footer></form>';

    function ids() { return trip.friends.map(function (f) { return f.id; }).filter(function (id) { return included[id]; }); }
    function weightShown(id) { return included[id] ? weight[id] || 1 : 0; }

    function drawPeople() {
      $("#people").innerHTML = trip.friends.map(function (f) {
        var id = f.id, name = esc(f.name), money = '<b class="money" data-share-of="' + id + '"></b>';
        if (mode === "exact") {
          return '<li class="row"><label class="grow" for="x-' + id + '">' + name + "</label><span>₹</span>" +
            '<input class="exact" id="x-' + id + '" data-exact="' + id + '" inputmode="numeric" autocomplete="off" placeholder="0" value="' + esc(included[id] ? exact[id] : "") + '"></li>';
        }
        if (mode === "shares") {
          return '<li class="row"><span class="grow">' + name + "<small>" + money + "</small></span>" +
            '<span class="stepper"><button type="button" class="round" data-step="-1" data-id="' + id + '" aria-label="Fewer shares for ' + name + '">−</button>' +
            '<output data-weight="' + id + '" aria-label="Shares for ' + name + '">' + weightShown(id) + "</output>" +
            '<button type="button" class="round" data-step="1" data-id="' + id + '" aria-label="More shares for ' + name + '">+</button></span></li>';
        }
        return '<li><label class="row"><input type="checkbox" name="split" value="' + id + '"' + (included[id] ? " checked" : "") + ">" +
          '<span class="grow">' + name + "</span>" + money + "</label></li>";
      }).join("");
    }

    // Everything needed to show and save the split as it stands now.
    function current() {
      var amount = M.parseAmount($("#amount").value), list = ids(), inputs = {}, shares = null, status = null;
      list.forEach(function (id) { inputs[id] = mode === "exact" ? typed(exact[id]) : weightShown(id); });
      if (mode === "exact") {
        list = list.filter(function (id) { return inputs[id] !== 0; });
        if (list.some(function (id) { return isNaN(inputs[id]); })) status = { left: NaN, text: "Use whole rupees only" };
        else status = amount ? M.exactStatus(amount, inputs, list) : { left: NaN, text: "Enter the amount first" };
      }
      if (amount && list.length) shares = M.computeShares(amount, mode, inputs, list);
      var kept = {};
      list.forEach(function (id) { kept[id] = inputs[id]; });
      return { amount: amount, ids: list, inputs: kept, shares: shares, status: status };
    }

    function update() {
      var now = current(), amount = now.amount, n = now.ids.length;
      var preview = now.shares || (mode === "equal" ? M.split(0, now.ids) : {});
      $$("[data-share-of]").forEach(function (el) {
        var id = el.getAttribute("data-share-of");
        el.textContent = id in preview ? M.rupees(preview[id]) : now.ids.indexOf(id) >= 0 ? M.rupees(0) : "Not included";
      });
      $$("[data-weight]").forEach(function (el) { el.textContent = weightShown(el.getAttribute("data-weight")); });
      var each = mode !== "equal" || !amount || !n ? "" : (amount % n ? "About " : "") + M.rupees(Math.floor(amount / n)) + " per person · ";
      $("#per").textContent = each + n + " selected";
      $("#assign").textContent = now.status ? now.status.text : "";
      $("#assign").className = now.status && now.status.left !== 0 ? "down" : "up";
      $("#save").textContent = (expense ? "Save changes" : "Save expense") + (amount ? " · " + M.rupees(amount) : "");
      $("#save").disabled = mode === "exact" && !(now.status.left === 0 && n);
    }

    var form = $("#expense");
    function changed(e) {
      var el = e.target;
      if (el.name === "mode") { mode = el.value; drawPeople(); }
      if (el.name === "split") included[el.value] = el.checked;
      var id = el.getAttribute("data-exact");
      if (id) { exact[id] = el.value; included[id] = typed(el.value) !== 0; }
      update();
    }
    form.addEventListener("input", changed);
    form.addEventListener("change", changed);
    form.addEventListener("click", function (e) {
      var button = e.target.closest("[data-step]");
      if (!button) return;
      var id = button.getAttribute("data-id");
      var next = Math.min(20, Math.max(0, weightShown(id) + Number(button.getAttribute("data-step"))));
      included[id] = next > 0;
      if (next) weight[id] = next;
      update();
    });
    drawPeople();
    update();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var now = current(), title = $("#title").value.trim();
      var problem = !now.amount ? "Enter the amount in whole rupees, for example 450 (up to ₹1,00,00,000)." :
        !title ? "Say what it was for." :
        !now.ids.length ? "Choose at least one person to split between." :
        !now.shares ? now.status.text : "";
      if (problem) { $(".error").textContent = problem; $(".error").scrollIntoView({ block: "center" }); return; }
      var item = {
        id: expense ? expense.id : null, title: title, amount: now.amount,
        payer: $('input[name="payer"]:checked').value, split: now.ids, splitMode: mode,
        shares: mode === "equal" ? null : now.shares, splitInputs: mode === "equal" ? null : now.inputs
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
    var used = {};   // friend id: why they cannot be removed
    trip.payments.forEach(function (p) { used[p.from] = used[p.to] = "Part of a payment"; });
    trip.expenses.forEach(function (e) {
      used[e.payer] = "Paid for an expense";
      e.split.forEach(function (id) { used[id] = "Has a share in an expense"; });
      Object.keys(e.shares || {}).forEach(function (id) { if (e.shares[id] > 0) used[id] = "Has a share in an expense"; });
    });
    app.innerHTML =
      topBar("#/trip/" + trip.id, "Friends", trip.name) +
      '<form id="add-friend" class="inline"><input id="friend" maxlength="24" autocomplete="off" aria-label="Friend’s name" placeholder="Friend’s name"><button class="pill slate">Add</button></form>' +
      '<p class="error" role="alert"></p>' +
      '<ul class="rows">' + trip.friends.map(function (f) {
        return '<li class="row"><label class="photo-pick">' + avatar(trip, f.id) + '<span class="camera">' + icon("camera") + "</span>" +
          '<input type="file" accept="image/*" data-photo="' + f.id + '" aria-label="Add a photo of ' + esc(f.name) + '"></label>' +
          '<span class="grow"><b>' + esc(f.name) + "</b>" + (used[f.id] ? "<small>" + used[f.id] + ", so can’t be removed</small>" : "") +
          (photoOf(f.id) ? '<button type="button" class="link" data-unphoto="' + f.id + '">Remove photo</button>' : "") + "</span>" +
          (used[f.id] ? "" : '<button type="button" class="round" data-remove="' + f.id + '" aria-label="Remove ' + esc(f.name) + '">' + icon("close") + "</button>") + "</li>";
      }).join("") + "</ul>" +
      '<p class="hint">Tap a circle to add a photo. Photos stay on this device.</p>' +
      '<p class="hint">New friends are not added to earlier expenses. Edit an expense to include them.</p>';

    on("[data-photo]", "change", function (e) {
      var id = e.target.getAttribute("data-photo"), file = e.target.files[0];
      if (file) shrink(file, function (value) { savePhoto(id, value); render(); });
    });
    on("[data-unphoto]", "click", function (e) { savePhoto(e.currentTarget.getAttribute("data-unphoto"), ""); render(); });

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

  /* ---------- Trips from this device ---------- */
  // Loads the 10 most recent trips at once (plus the one asked for). A failure does not stop the rest.
  function loadSeen(wanted) {
    var codes = S.seen().map(function (t) { return t.id; }).slice(0, 10);
    if (wanted && codes.indexOf(wanted) < 0) codes.push(wanted);
    return Promise.all(codes.map(function (code) {
      return S.get(code).then(function (trip) { return { trip: trip }; }, function (e) { return { offline: e.offline }; });
    })).then(function (results) {
      var trips = results.filter(function (r) { return r.trip; }).map(function (r) { return r.trip; });
      return { trips: trips, failed: results.length - trips.length, offline: !trips.length && results.some(function (r) { return r.offline; }) };
    });
  }
  function failedNote(n) { return n ? '<p class="hint" role="status">Couldn’t load ' + plural(n, "trip") + "</p>" : ""; }

  // A trip shows up on a device once its link has been opened there.
  function linkForm() {
    return '<form id="open-link" class="card link-form" novalidate><label for="trip-link">Have a trip link? Paste it here</label>' +
      '<div class="inline"><input id="trip-link" autocomplete="off" placeholder="https://…/#/trip/…"><button class="pill slate">Open</button></div>' +
      '<p class="error" role="alert" id="link-error"></p></form>';
  }
  function bindLinkForm() {
    $("#open-link").addEventListener("submit", function (e) {
      e.preventDefault();
      var found = $("#trip-link").value.match(/[0-9a-f]{32}/i);
      if (found) go("#/trip/" + found[0].toLowerCase()); else $("#link-error").textContent = "That does not look like a trip link.";
    });
  }

  /* ---------- Insights ---------- */
  function heading(title) { return '<header class="title"><div><p>Split with friends</p><h1>' + title + "</h1></div></header>"; }

  // One horizontal bar: a label, the rupee value, and a fill in proportion to the biggest value.
  function bar(label, value, max, cls) {
    return '<span class="chart-line"><span class="grow">' + label + '</span><b class="money">' + M.rupees(value) + "</b></span>" +
      '<span class="track" aria-hidden="true"><i class="' + (cls || "") + '" style="width:' + (max ? Math.round(value * 100 / max) : 0) + '%"></i></span>';
  }
  function biggest(numbers) { return numbers.reduce(function (a, b) { return Math.max(a, b); }, 0); }
  // A chart with a heading; the summary is what a screen reader hears.
  function chart(title, summary, items) {
    return "<h2>" + title + '</h2><ul class="rows" aria-label="' + esc(title + ". " + summary) + '">' + items + "</ul>";
  }

  function allTripsChart(trips) {
    var list = trips.map(function (t) { return { trip: t, spent: M.total(t) }; }).sort(function (a, b) { return b.spent - a.spent; });
    var max = biggest(list.map(function (x) { return x.spent; }));
    return chart("Total spent by trip", list.map(function (x) { return x.trip.name + " " + M.rupees(x.spent); }).join(", "),
      list.map(function (x) {
        return '<li><a class="chart-card" href="#/insights/' + x.trip.id + '">' + bar(esc(x.trip.name), x.spent, max) + "</a></li>";
      }).join(""));
  }

  function tile(label, value, note, cls) {
    return '<li class="tile"><small>' + label + '</small><strong class="' + (cls || "") + '">' + value + "</strong>" + (note ? "<small>" + esc(note) + "</small>" : "") + "</li>";
  }
  function percent(part, whole) { return whole ? Math.round(part * 100 / whole) : 0; }
  function sortedBy(list, value) { return list.slice().sort(function (a, b) { return value(b) - value(a); }); }
  function byDay(expenses) {
    var days = [];
    expenses.slice().sort(function (a, b) { return a.createdAt - b.createdAt; }).forEach(function (e) {
      var label = day(e.createdAt), last = days[days.length - 1];
      if (last && last.label === label) last.spent += e.amount; else days.push({ label: label, spent: e.amount });
    });
    return days;
  }

  // A ring split by friend. "what" is "paid" or "share".
  var SLICES = ["var(--peach)", "var(--pill)", "var(--sage)", "var(--slate)", "var(--focus)", "var(--muted)"];
  function donut(trip, people, what) {
    var total = M.total(trip), start = 0;
    var parts = sortedBy(trip.friends, function (f) { return people[f.id][what]; }).filter(function (f) { return people[f.id][what] > 0; })
      .map(function (f, i) { return { name: f.id === myId(trip) ? "You" : f.name, value: people[f.id][what], color: SLICES[i % SLICES.length] }; });
    var label = (what === "paid" ? "Who paid" : "Whose share") + ": " + parts.map(function (x) { return x.name + " " + M.rupees(x.value); }).join(", ");
    var rings = parts.map(function (x) {
      var size = x.value * 100 / total;
      var ring = '<circle r="15.915" cx="21" cy="21" pathLength="100" style="stroke:' + x.color + ";stroke-dasharray:" + Math.max(size - (parts.length > 1 ? 0.8 : 0), 0.2) + " 100;stroke-dashoffset:" + (-start) + '"/>';
      start += size;
      return ring;
    }).join("");
    return '<div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="' + esc(label) + '">' + rings + "</svg>" +
      '<ul class="legend">' + parts.map(function (x) {
        return '<li><i style="background:' + x.color + '"></i><span class="grow">' + esc(x.name) + " · " + percent(x.value, total) + '%</span><b class="money">' + M.rupees(x.value) + "</b></li>";
      }).join("") + "</ul></div>";
  }

  function tripCharts(trip) {
    if (!trip.expenses.length) {
      return '<section class="card center"><h2>No expenses yet</h2><a class="pill" href="#/trip/' + trip.id + '/add">' + icon("plus") + "Add an expense</a></section>";
    }
    var people = M.summary(trip), me = myId(trip), total = M.total(trip), days = byDay(trip.expenses);
    function who(f) { return f.id === me ? "You" : f.name; }
    var biggestOnes = sortedBy(trip.expenses, function (e) { return e.amount; });
    var big = biggestOnes[0];
    var payer = sortedBy(trip.friends, function (f) { return people[f.id].paid; })[0];
    var busiest = sortedBy(days, function (d) { return d.spent; })[0];

    var tiles = tile("Total spent", M.rupees(total), plural(trip.expenses.length, "expense")) +
      tile("Per person", M.rupees(Math.round(total / trip.friends.length)), plural(trip.friends.length, "friend")) +
      tile("Biggest expense", M.rupees(big.amount), big.title) +
      tile("Top payer", esc(who(payer)), "Paid " + M.rupees(people[payer.id].paid));
    if (me) {
      var balance = people[me].balance;
      tiles += tile(balance < 0 ? "You owe" : balance > 0 ? "You get back" : "Your balance", M.rupees(balance), "", balance < 0 ? "down" : "up");
    }
    var facts = [who(payer) + " paid " + percent(people[payer.id].paid, total) + "% of the money spent.",
      "“" + big.title + "” is " + percent(big.amount, total) + "% of the total."];
    if (days.length > 1) facts.push(busiest.label + " was the costliest day, at " + M.rupees(busiest.spent) + ".");
    var unpaid = M.transfers(trip).length;
    facts.push(unpaid ? plural(unpaid, "payment") + " will settle everyone." : "Everyone is settled.");

    var html = '<ul class="tiles">' + tiles + "</ul>" +
      '<section class="card"><h2>What stands out</h2><ul class="facts">' + facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul></section>" +
      '<section class="card"><h2>Where the money came from</h2>' +
      '<div class="segmented two" role="radiogroup" aria-label="Chart shows">' + [["paid", "Who paid"], ["share", "Whose share"]].map(function (o, i) {
        return '<label class="choice"><input type="radio" name="ring" value="' + o[0] + '"' + (i ? "" : " checked") + "><span>" + o[1] + "</span></label>";
      }).join("") + '</div><div id="ring">' + donut(trip, people, "paid") + "</div></section>";

    var top = biggest(days.map(function (d) { return d.spent; }));
    html += '<section class="card"><h2>Spending per day</h2><ul class="days" aria-label="' + esc("Spending per day: " + days.map(function (d) { return d.label + " " + M.rupees(d.spent); }).join(", ")) + '">' +
      days.map(function (d) {
        return '<li><b class="money">' + short(d.spent) + '</b><span class="day-bar" aria-hidden="true"><i style="height:' + Math.max(8, percent(d.spent, top)) + '%"></i></span><small>' + d.label + "</small></li>";
      }).join("") + "</ul></section>";

    html += chart("Biggest expenses", biggestOnes.slice(0, 3).map(function (e) { return e.title + " " + M.rupees(e.amount); }).join(", "),
      biggestOnes.slice(0, 3).map(function (e) { return '<li class="chart-card">' + bar(esc(e.title), e.amount, big.amount) + "</li>"; }).join(""));

    var max = biggest(trip.friends.map(function (f) { return Math.max(people[f.id].paid, people[f.id].share); }));
    function standing(f) {
      var b = people[f.id].balance;
      if (!b) return "settled";
      return (f.id === me ? (b > 0 ? "get back " : "owe ") : (b > 0 ? "gets back " : "owes ")) + M.rupees(b);
    }
    html += chart("Paid and share, per person",
      trip.friends.map(function (f) { return who(f) + " paid " + M.rupees(people[f.id].paid) + ", share " + M.rupees(people[f.id].share) + ", " + standing(f); }).join(". "),
      trip.friends.map(function (f) {
        var p = people[f.id];
        return '<li class="chart-card"><span class="chart-line"><b class="grow">' + esc(who(f)) + '</b><span class="' + (p.balance < 0 ? "down" : "up") + '">' + standing(f) + "</span></span>" +
          bar("Paid", p.paid, max, "paid") + bar("Share", p.share, max, "share") + "</li>";
      }).join(""));

    if (trip.budget) {
      html += '<h2>Budget</h2><section class="hero" aria-label="' + esc("Budget. Spent " + M.rupees(total) + " of " + M.rupees(trip.budget) + ", " + M.budgetStatus(total, trip.budget).text) + '">' +
        budgetBar(total, trip.budget, "") + "</section>";
    }
    return html;
  }

  function insightsScreen(tripId) {
    var mine = ++turn, here = location.hash;
    var title = heading("Insights");
    function empty() {
      app.innerHTML = title + '<section class="card center"><h2>No trips on this device</h2><p>Create a trip, or open one with its link, to see where the money goes.</p>' +
        '<a class="pill" href="#/new">' + icon("plus") + "Create a trip</a></section>" + linkForm() + tabBar("insights");
      bindLinkForm();
    }
    if (!S.seen().length && !tripId) { shown = here; empty(); return Promise.resolve(); }
    app.innerHTML = title + '<p class="hint" role="status">Loading…</p>' + tabBar("insights");
    return loadSeen(tripId).then(function (got) {
      if (mine !== turn) return;
      if (got.offline) { shown = ""; return offlineScreen(tripId); }
      shown = here;
      got.trips.forEach(function (t) { S.remember(t); });
      // With only one trip, show it straight away.
      var only = !tripId && got.trips.length === 1;
      var trip = only ? got.trips[0] : got.trips.filter(function (t) { return t.id === tripId; })[0];
      var body = "";
      if (got.trips.length > 1 || (tripId && !trip)) {
        body = '<label for="switch">Trip</label><select id="switch"><option value="">All trips</option>' +
          got.trips.map(function (t) { return '<option value="' + t.id + '"' + (t.id === tripId ? " selected" : "") + ">" + esc(t.name) + "</option>"; }).join("") + "</select>";
      } else if (trip) body = "<h2>" + esc(trip.name) + "</h2>";
      if (trip) body += tripCharts(trip);
      else if (tripId) body += '<p class="card center">This trip could not be loaded.</p>';
      else if (got.trips.length) {
        var expenses = got.trips.reduce(function (all, t) { return all.concat(t.expenses); }, []);
        var spent = got.trips.reduce(function (sum, t) { return sum + M.total(t); }, 0);
        var big = sortedBy(expenses, function (e) { return e.amount; })[0];
        body += '<ul class="tiles">' + tile("Total spent", M.rupees(spent), "across " + plural(got.trips.length, "trip")) +
          tile("Expenses", expenses.length, "") + (big ? tile("Biggest expense", M.rupees(big.amount), big.title) : "") + "</ul>" + allTripsChart(got.trips);
      }
      app.innerHTML = title + failedNote(got.failed) + body + tabBar("insights");
      if ($("#switch")) $("#switch").addEventListener("change", function (e) { go("#/insights" + (e.target.value ? "/" + e.target.value : "")); });
      on('input[name="ring"]', "change", function (e) { $("#ring").innerHTML = donut(trip, M.summary(trip), e.target.value); });
    });
  }

  /* ---------- Profile ---------- */
  function initials(name) { return name ? Array.from(name).slice(0, 2).join("").toUpperCase() : "?"; }
  function toggle(key, title, about, checked) {
    return '<li><label class="row"><span class="grow"><b>' + title + "</b><small>" + about + '</small></span><input type="checkbox" role="switch" class="switch" data-setting="' + key + '"' + (checked ? " checked" : "") + "></label></li>";
  }

  function profileScreen() {
    var mine = ++turn, p = profile(), loaded = null;
    shown = location.hash;
    app.innerHTML = '<header class="title"><div><p>Split with friends</p><h1>Profile</h1></div>' + themeButton() + "</header>" +
      '<section class="card me-card"><span class="avatar c0 large" id="initials" aria-hidden="true">' + esc(initials(p.name)) + "</span>" +
      '<div class="grow"><label for="my-name">Your name</label><input id="my-name" maxlength="24" autocomplete="off" placeholder="For example, Asha" value="' + esc(p.name) + '"></div></section>' +
      '<p class="hint" id="found" role="status"></p>' +
      '<ul class="tiles" id="summary"></ul>' +
      "<h2>Notifications</h2><ul class=\"rows\">" +
      toggle("alerts", "New expense alerts", "A message when a friend adds an expense to the trip you have open.", p.alerts) +
      toggle("reminders", "Payment reminders", "Shows what you owe above your trips. Needs your name.", p.reminders) + "</ul>" +
      "<h2>Trips</h2>" + linkForm() +
      '<button type="button" class="pill danger" id="forget">Delete trip</button>' +
      '<p class="hint">Your name and settings are saved on this device only.</p>' + tabBar("profile");

    // Where the name was found, and what that adds up to.
    function showMine() {
      var name = profile().name;
      $("#initials").textContent = initials(name);
      if (!loaded) return;
      var found = name ? loaded.trips.filter(myId) : [];
      $("#found").textContent = !name ? "Add your name to see what you paid and what you owe." :
        loaded.offline ? "Connect to the internet to check your trips." :
        found.length ? "✓ Found you in: " + found.map(function (t) { return t.name; }).join(", ") :
        "No trip has a friend called “" + name + "” yet. Type it as it appears in the trip.";
      var paid = 0, owe = 0, get = 0;
      found.forEach(function (t) {
        var x = M.summary(t)[myId(t)];
        paid += x.paid;
        if (x.balance < 0) owe -= x.balance; else get += x.balance;
      });
      $("#summary").innerHTML = found.length ? tile("Trips", found.length, "") + tile("You paid", M.rupees(paid), "") +
        tile("You get back", M.rupees(get), "", "up") + tile("You owe", M.rupees(owe), "", "down") : "";
    }

    $("#my-name").addEventListener("input", function (e) {
      var fresh = profile();
      fresh.name = e.target.value.trim();
      saveProfile(fresh);
      showMine();
    });
    on("[data-setting]", "change", function (e) {
      var fresh = profile();
      fresh[e.target.getAttribute("data-setting")] = e.target.checked;
      saveProfile(fresh);
    });
    bindLinkForm();
    $("#forget").addEventListener("click", function () {
      if (!confirm("Delete all trips, photos and your name from this device?\n\nNothing is deleted online: anyone with a trip link can still open it. Keep your links, because these trips will no longer be listed here.")) return;
      S.forget();
      try { localStorage.removeItem(PROFILE); localStorage.removeItem(PHOTOKEY); } catch (e) { /* private mode */ }
      profileScreen();
      toast("Deleted from this device.");
    });

    return loadSeen().then(function (got) {
      if (mine !== turn) return;
      loaded = got;
      showMine();
    });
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
    if (page === "budget") return budgetScreen(trip);
    if (page === "settle") return settleScreen(trip);
    if (page === "friends") return friendsScreen(trip);
    if (page === "person" && trip.friends.some(function (f) { return f.id === id; })) return personScreen(trip, id);
    return tripScreen(trip);
  }

  function render() {
    var parts = route();
    if (parts[0] === "insights") return insightsScreen(parts[1]);
    if (parts[0] === "profile") return profileScreen();
    var mine = ++turn, here = location.hash;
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
      if (mine !== turn || !trip || location.hash !== here || JSON.stringify(trip) === data) return;
      var before = JSON.parse(data).expenses.map(function (e) { return e.id; });
      var added = trip.expenses.filter(function (e) { return before.indexOf(e.id) < 0; });
      S.remember(trip);
      draw(trip);
      if (added.length && profile().alerts) {
        var e = added[added.length - 1];
        toast(friendName(trip, e.payer) + " paid " + M.rupees(e.amount) + " for " + e.title);
      }
    }, function () { /* offline: keep what is on screen */ });
  }
  setInterval(refresh, 10000);
  document.addEventListener("visibilitychange", refresh);

  function setTheme(name) {
    document.documentElement.setAttribute("data-theme", name);
  }
  function saveTheme(name) {
    setTheme(name);
    try { localStorage.setItem(THEME, name); } catch (e) { /* private mode */ }
  }
  try { setTheme(localStorage.getItem(THEME) || "dark"); } catch (e) { setTheme("dark"); }
  app.addEventListener("click", function (e) {
    if (!e.target.closest("[data-theme-toggle]")) return;
    saveTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  window.addEventListener("hashchange", function () { window.scrollTo(0, 0); render(); });
  render();
})();
