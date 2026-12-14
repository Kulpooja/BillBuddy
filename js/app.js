// The screens. The part of the address after # decides which one is shown.
(function () {
  var app = document.getElementById("app");
  var M = window.Money, S = window.Store, T = window.Track;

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
    home: "M3 11l9-8 9 8M5 9.500V21h14V9.500",
    link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1m2 8a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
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
  // Grey shapes in place of a blank screen while something loads.
  var SKELETON = '<div class="skeleton" role="status"><span class="sr">Loading…</span><i></i><i></i><i></i></div>';

  function topBar(backTo, title, sub) {
    return '<header class="bar"><a class="round" href="' + backTo + '" aria-label="Back">' + icon("back") + "</a>" +
      "<div><h1>" + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + '</div><span class="round ghost"></span></header>';
  }
  function themeButton() {
    return '<button type="button" class="round" data-theme-toggle aria-label="Switch between dark and light">' +
      '<span class="in-dark">' + icon("sun") + '</span><span class="in-light">' + icon("theme") + "</span></button>";
  }

  // The bottom bar. Screens that show it just add this to their markup.
  var TABS = [["home", "#/", "Home"], ["insights", "#/insights", "Insights"], ["profile", "#/profile", "Profile"]];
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
    var name = read(NAME);
    return { name: name !== null ? name : (p && p.name) || "", alerts: !p || p.alerts !== false, reminders: !p || p.reminders !== false };
  }
  function saveProfile(p) {
    try { localStorage.setItem(PROFILE, JSON.stringify(p)); localStorage.setItem(NAME, p.name); } catch (e) { toast("Could not save on this device."); }
  }
  // "Which one are you" for each trip: { tripId: friendId }. "" means do not ask.
  var ME = "split-with-friends.me";
  var ONBOARDED = "bb_onboarded", OLD_ONBOARDED = "split-with-friends.onboarded", NAME = "bb_my_name";
  var TIP = "bb_tip_first_expense", FIRSTS = "bb_first_expense", DEMO = "bb_demo";
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }
  function drop(key) { try { localStorage.removeItem(key); } catch (e) { /* private mode */ } }
  // Trips where the "first expense" screen has been shown.
  function firsts() { try { return JSON.parse(read(FIRSTS)) || {}; } catch (e) { return {}; } }
  function choices() {
    try { return JSON.parse(localStorage.getItem(ME)) || {}; } catch (e) { return {}; }
  }
  function saveMine(tripId, friendId) {
    var all = choices();
    all[tripId] = friendId;
    try { localStorage.setItem(ME, JSON.stringify(all)); } catch (e) { toast("Could not save on this device."); }
  }
  function onboarded() { return read(ONBOARDED) === "1"; }
  function setOnboarded() { write(ONBOARDED, "1"); }
  // The friend with this name (capitals do not matter), or "".
  function idByName(trip, name) {
    var wanted = String(name).toLowerCase();
    var match = trip.friends.filter(function (f) { return f.name.toLowerCase() === wanted; })[0];
    return match ? match.id : "";
  }
  // The friend chosen for this trip on this device; otherwise the one matching "Your name".
  function myId(trip) {
    var chosen = choices()[trip.id];
    if (chosen && trip.friends.some(function (f) { return f.id === chosen; })) return chosen;
    return idByName(trip, profile().name);
  }

  S.actorOf = function (trip) { return myId(trip); };

  // Returns an error message, or "" when the name can be used.
  function nameProblem(name, friends) {
    if (!name) return "Type a name first.";
    var taken = friends.some(function (f) { return f.name.toLowerCase() === name.toLowerCase(); });
    return taken ? name + " is already on the list." : "";
  }

  /* ---------- Home ---------- */
  function ago(ms) {
    var mins = Math.floor((Date.now() - ms) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return mins + "m ago";
    var hours = Math.floor(mins / 60);
    if (hours < 24) return hours + "h ago";
    var days = Math.floor(hours / 24);
    return days === 1 ? "yesterday" : days < 7 ? days + " days ago" : day(ms);
  }

  // What Home needs to know about one trip. "balance" is null when we do not know which friend is you.
  function standingOf(trip, seenItem) {
    var me = myId(trip), people = M.summary(trip);
    var times = trip.expenses.map(function (e) { return e.createdAt; }).concat(seenItem.at || 0);
    return {
      trip: trip,
      balance: me ? people[me].balance : null,
      settled: trip.expenses.length > 0 && trip.friends.every(function (f) { return !people[f.id].balance; }),
      updated: Math.max.apply(null, times)
    };
  }
  function mineText(x) {
    if (x.settled) return '<span class="tag even">Settled</span>';
    if (!x.trip.expenses.length) return "<small>No expenses yet</small>";
    if (x.balance === null) return "<small>Who are you?</small>";
    if (x.balance < 0) return '<small class="down">You owe</small><b class="money down">' + M.rupees(x.balance) + "</b>";
    if (x.balance > 0) return '<small class="up">You’re owed</small><b class="money up">' + M.rupees(x.balance) + "</b>";
    return "<small>You’re even</small>";
  }

  // The big card: everything you owe and are owed, across the trips where we know who you are.
  function summaryCard(list) {
    var counted = list.filter(function (x) { return x.balance !== null; });
    if (!counted.length) return '<section class="summary"><p>Open a trip and choose who you are to see what you owe.</p></section>';
    var owe = 0, owed = 0;
    counted.forEach(function (x) { if (x.balance < 0) owe -= x.balance; else owed += x.balance; });
    var net = owed - owe;
    var headline = !owe && !owed ? "<strong>All settled up</strong>" : !net ? "<strong>You’re even overall</strong>" :
      "<span>Overall, " + (net > 0 ? "you’re owed" : "you owe") + "</span><strong>" + M.rupees(net) + "</strong>";
    // Owed overall: remind the friends. Owing: settle up. Nothing open: no button.
    function largest(sign) { return sortedBy(counted.filter(function (x) { return x.balance * sign > 0; }), function (x) { return x.balance * sign; })[0]; }
    var button = "";
    if (net > 0) button = '<a class="pill outline" id="remind" target="_blank" rel="noopener" href="' + esc(reminderLink(largest(1).trip)) + '">Remind friends</a>';
    else if (owe) button = '<a class="pill outline" href="#/trip/' + largest(-1).trip.id + '/settle">Settle up</a>';
    return '<section class="summary' + (net < 0 ? " owing" : "") + '">' + headline +
      "<small>You owe " + M.rupees(owe) + " · You’re owed " + M.rupees(owed) + " · across " + plural(counted.length, "trip") + "</small>" + button + "</section>";
  }

  // A WhatsApp message listing who still has to pay you on this trip.
  function reminderLink(trip) {
    var me = myId(trip);
    var lines = M.transfers(trip).filter(function (t) { return t.to === me; })
      .map(function (t) { return friendName(trip, t.from) + " owes me " + M.rupees(t.amount); });
    var link = location.href.split("#")[0] + "#/trip/" + trip.id;
    return "https://wa.me/?text=" + encodeURIComponent("A friendly reminder for " + trip.name + ": " + lines.join(", ") + ". Details on BillBuddy 👉 " + link);
  }

  function activeCard(x) {
    var t = x.trip, base = "#/trip/" + t.id;
    return '<h2 class="label">Active trip</h2><section class="card active"><div class="trip-line"><div class="grow"><b class="trip-name">' + esc(t.name) + "</b>" +
      "<small>" + plural(t.friends.length, "friend") + " · " + M.rupees(M.total(t)) + " spent</small></div>" +
      '<div class="standing">' + mineText(x) + "</div></div>" +
      // Once per device: a nudge on a brand-new, empty trip.
      (!t.expenses.length && read(TIP) !== "1" ?
        '<div class="tip" role="note"><b>Takes 10 seconds</b><p>Who paid, how much, and split with whom. BillBuddy does the maths.</p><button type="button" class="pill dark" id="home-tip-ok">Got it</button></div>' : "") +
      '<a class="pill coral' + (!t.expenses.length && read(TIP) !== "1" ? " ringed" : "") + '" id="home-add" href="' + base + '/add">' + icon("plus") + "Add expense</a>" +
      '<a class="pill outline" href="' + base + '">Open trip</a></section>';
  }

  function tripRow(id, name, detail, right, settled) {
    return '<li><a class="row' + (settled ? " settled" : "") + '" href="#/trip/' + id + '"><span class="grow"><b>' + esc(name) + "</b><small>" + detail +
      '</small></span><span class="standing">' + right + "</span></a></li>";
  }

  // Latest changes across your trips. Without the activity log, the latest expenses stand in.
  function recentActivity(trips) {
    return Promise.all(trips.map(function (t) {
      function fromExpenses() {
        return t.expenses.map(function (e) {
          return { at: e.createdAt, who: payers(e)[0], trip: t,
            text: (payers(e)[0] === myId(t) ? "You" : esc(friendName(t, payers(e)[0]))) + " paid " + M.rupees(e.amount) + " for " + esc(e.title) };
        });
      }
      return S.activity(t.id).then(function (list) {
        var rows = list.filter(function (a) { return a.action !== "trip_opened"; }).map(function (a) {
          return { at: a.at, who: a.actor, trip: t, text: sentence(t, a) };
        }).filter(function (r) { return r.text; });
        return rows.length ? rows : fromExpenses();
      }, fromExpenses);
    })).then(function (lists) {
      return sortedBy([].concat.apply([], lists), function (r) { return r.at; }).slice(0, 5);
    });
  }

  function homeHead() {
    var name = profile().name;
    return '<header class="title home-head"><p class="brand">' + logo(36) + '<span class="wordmark small">Bill<span>Buddy</span></span></p>' +
      '<a class="avatar c0 me" href="#/profile" aria-label="Your profile">' + esc(initials(name)) + "</a></header>" +
      '<h1 class="hi">Hi ' + esc(name || "there") + "</h1>";
  }

  function emptyHome() {
    app.innerHTML = homeHead() +
      '<section class="card center empty">' + logo(112) + "<h2>No trips yet</h2>" +
      "<p>Planning a trip with friends? Create it here and everyone can add their expenses from one link.</p>" +
      '<a class="pill" href="#/new">Create your first trip</a><a class="link" href="#/demo">See a demo trip</a></section>' +
      '<div class="row tip-row"><span class="badge-icon">' + icon("link") + '</span><span class="grow"><b>Got a trip link from a friend?</b>' +
      "<small>Open it and the trip will appear here automatically.</small></span></div>" + tabBar("home");
  }

  function homeScreen() {
    var seen = S.seen(), mine = turn;
    if (!seen.length) return emptyHome();
    var newTrip = '<div class="heading middle"><h2 class="label">Your trips</h2><a class="pill outline small" href="#/new">+ New trip</a></div>';
    // What this device remembers shows at once; the figures follow.
    app.innerHTML = homeHead() + '<div id="home">' + SKELETON + newTrip + '<ul class="rows">' +
      seen.map(function (t) { return tripRow(t.id, t.name, plural(t.friends, "friend"), "", false); }).join("") + "</ul></div>" + tabBar("home");

    // Only the trips created or opened on this device are ever asked for.
    loadSeen(null, 30).then(function (got) {
      if (mine !== turn || !$("#home")) return;
      seen = S.seen();   // deleted trips have just dropped off
      if (!seen.length) return emptyHome();
      var loaded = {};
      got.trips.forEach(function (t) { S.remember(t); loaded[t.id] = standingOf(t, seen.filter(function (x) { return x.id === t.id; })[0] || {}); });
      var list = seen.map(function (x) { return loaded[x.id]; }).filter(Boolean);
      var open = sortedBy(list.filter(function (x) { return !x.settled; }), function (x) { return x.updated; });
      var done = list.filter(function (x) { return x.settled; });
      var active = open[0];
      var rows = open.slice(1).concat(done).map(function (x) {
        return tripRow(x.trip.id, x.trip.name, plural(x.trip.friends.length, "friend") + " · " + M.rupees(M.total(x.trip)), mineText(x), x.settled);
      }).join("") + seen.filter(function (x) { return !loaded[x.id]; }).map(function (x) {
        return tripRow(x.id, x.name, "Could not load", "", false);
      }).join("");
      // With one trip, its own card already shows the balance.
      var top = got.offline ? '<p class="hint" role="status">You’re offline. Connect to see your balances.</p>' : seen.length > 1 ? summaryCard(list) : "";
      $("#home").innerHTML = top +
        (active ? activeCard(active) : got.offline ? "" : '<a class="pill" href="#/new">' + icon("plus") + "New trip</a>") + newTrip + (rows ? '<ul class="rows">' + rows + "</ul>" : '<p class="hint">No other trips yet.</p>') +
        '<div id="recent"></div>';

      on("#home-add", "click", function () { write(TIP, "1"); });
      on("#home-tip-ok", "click", function () {
        write(TIP, "1");
        $(".active .tip").parentNode.removeChild($(".active .tip"));
        $("#home-add").classList.remove("ringed");
      });
      if ($("#remind")) $("#remind").addEventListener("click", function () { T.event("reminder_sent", {}); });

      recentActivity(sortedBy(list, function (x) { return x.updated; }).slice(0, 10).map(function (x) { return x.trip; })).then(function (events) {
        if (mine !== turn || !$("#recent") || !events.length) return;
        $("#recent").innerHTML = '<h2 class="label">Recent activity</h2><ul class="recent">' + events.map(function (r) {
          return "<li>" + avatar(r.trip, r.who) + '<span class="grow">' + r.text + "<small>" + esc(r.trip.name) + " · " + ago(r.at) + "</small></span></li>";
        }).join("") + "</ul>";
      });
    });
  }

  /* ---------- Your name, then create a trip ---------- */
  var draft = { name: "", budget: "", friends: [], budgetOpen: false };
  var QUICK = ["Goa", "Manali", "Weekend trip", "Office offsite"];

  // Back button, and "Step n of 2" with a bar while this is a first visit.
  function stepTop(backTo, step) {
    var first = !onboarded();
    return '<div class="onb step-top"><a class="round" href="' + backTo + '" aria-label="Back">' + icon("back") + "</a>" +
      (first ? "<span>Step " + step + " of 2</span>" : "") + "</div>" +
      (first ? '<div class="steps" aria-hidden="true"><i class="on"></i><i' + (step === 2 ? ' class="on"' : "") + "></i></div>" : "");
  }

  function nameScreen() {
    var name = profile().name;
    app.innerHTML = stepTop(onboarded() ? "#/" : "#/intro/3", 1) +
      '<h1 class="question">What should friends call you?</h1>' +
      '<p class="hint">This is how you’ll show up in every trip and every split.</p>' +
      '<form id="name-form" novalidate><label for="call-me">Your name</label>' +
      '<input id="call-me" autocapitalize="words" maxlength="24" autocomplete="off" value="' + esc(name) + '">' +
      '<p class="row" id="preview" hidden></p><p class="error" role="alert"></p>' +
      '<button class="pill onb-actions" id="next">Continue</button></form>';
    function preview() {
      var typedName = $("#call-me").value.trim();
      $("#next").disabled = !typedName;
      $("#preview").hidden = !typedName;
      $("#preview").innerHTML = '<span class="avatar c0">' + esc(initials(typedName)) + '</span><span class="grow"><b>' + esc(typedName) + " (You)</b><small>How friends see you</small></span>";
    }
    $("#call-me").addEventListener("input", preview);
    $("#name-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var typedName = $("#call-me").value.trim();
      if (!typedName) return;
      var p = profile();
      p.name = typedName;
      saveProfile(p);
      if (!onboarded()) T.event("name_entered", {});
      if (location.hash === "#/new") render(); else go("#/new");
    });
    preview();
  }

  function createScreen() {
    var me = profile().name;
    if (!me) return nameScreen();
    var others = draft.friends.filter(function (n) { return n.toLowerCase() !== me.toLowerCase(); });
    draft.friends = others;
    app.innerHTML = stepTop(onboarded() ? "#/" : "#/name", 2) +
      '<h1 class="question">Where are you headed?</h1>' +
      '<label for="trip-name">Trip name</label><input id="trip-name" autocapitalize="words" maxlength="40" autocomplete="off" value="' + esc(draft.name) + '">' +
      '<div class="picks">' + QUICK.map(function (q) {
        return '<button type="button" class="pick" data-quick="' + q + '" aria-pressed="' + (draft.name === q) + '">' + q + "</button>";
      }).join("") + "</div>" +
      '<div class="heading"><label for="friend">Who’s coming?</label><span>' + (others.length + 1) + " added</span></div>" +
      '<form id="add-friend" class="inline" novalidate><input id="friend" autocapitalize="words" maxlength="24" autocomplete="off" placeholder="Friend’s name"><button class="pill slate">Add</button></form>' +
      '<ul class="picks"><li class="pick mine">' + esc(me) + " (You)</li>" + others.map(function (n, i) {
        return '<li><button type="button" class="pick" data-remove="' + i + '" aria-label="Remove ' + esc(n) + '">' + esc(n) + " " + icon("close") + "</button></li>";
      }).join("") + "</ul>" +
      (draft.budgetOpen || draft.budget ?
        '<label for="budget">Trip budget (₹), optional</label><input id="budget" inputmode="numeric" autocomplete="off" placeholder="Leave empty for no budget" value="' + esc(draft.budget) + '">' :
        '<button type="button" class="link left" id="open-budget">+ Set a budget (optional)</button>') +
      '<p class="error" role="alert"></p>' +
      '<div class="onb-actions"><button type="button" class="pill" id="create">Create trip</button>' +
      '<p class="hint centred">You can add more friends later with a link</p>' +
      (onboarded() ? "" : '<button type="button" class="link" id="later">I’ll do this later</button>') + "</div>";
    if ($("#later")) $("#later").addEventListener("click", function () { setOnboarded(); completed("new"); go("#/"); });

    function markPicks() {
      $$("[data-quick]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-quick") === draft.name)); });
    }
    $("#trip-name").addEventListener("input", function (e) { draft.name = e.target.value; markPicks(); });
    on("[data-quick]", "click", function (e) {
      draft.name = e.currentTarget.getAttribute("data-quick");
      $("#trip-name").value = draft.name;
      markPicks();
    });
    if ($("#budget")) $("#budget").addEventListener("input", function (e) { draft.budget = e.target.value; });
    if ($("#open-budget")) $("#open-budget").addEventListener("click", function () { draft.budgetOpen = true; createScreen(); $("#budget").focus(); });
    $("#add-friend").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#friend").value.trim();
      var problem = nameProblem(name, [me].concat(draft.friends).map(function (n) { return { name: n }; }));
      if (problem) { $(".error").textContent = problem; return; }
      draft.friends.push(name);
      createScreen();
      $("#friend").focus();
    });
    on("[data-remove]", "click", function (e) {
      draft.friends.splice(Number(e.currentTarget.getAttribute("data-remove")), 1);
      createScreen();
    });
    $("#create").addEventListener("click", function () {
      var name = draft.name.trim();
      if (!name) { $(".error").textContent = "Give your trip a name."; return; }
      if (!draft.friends.length) { $(".error").textContent = "Add at least one friend."; return; }
      var budget = draft.budget.trim() ? M.parseAmount(draft.budget) : null;
      if (draft.budget.trim() && !budget) { $(".error").textContent = BUDGET_HELP; return; }
      var code, names = [me].concat(draft.friends), made = { friends: names.length, has_budget: !!budget };
      var first = !onboarded();
      act($("#create"), S.createTrip(name, names, budget).then(function (c) {
        code = c;
        // The first name is you. If this look-up fails, the trip link asks instead.
        return S.get(c).then(function (trip) {
          if (!trip) return;
          S.remember(trip);
          saveMine(trip.id, idByName(trip, me));
        }, function () {});
      }), function () {
        T.event("trip_created", made);
        draft = { name: "", budget: "", friends: [], budgetOpen: false };
        setOnboarded();
        if (first) { T.event("first_trip_created", { friends: made.friends }); completed("new"); }
        go(first ? "#/" : "#/trip/" + code);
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
  function ledger(trip, people, total, me, noLink) {
    var max = trip.friends.reduce(function (m, f) { return Math.max(m, people[f.id].paid); }, 0);
    function who(f) { return f.id === me ? "You" : f.name; }
    var summary = "Paid by each friend: " + trip.friends.map(function (f) { return who(f) + " " + M.rupees(people[f.id].paid); }).join(", ");
    var link = '<a class="text-link" href="#/trip/' + trip.id + '/budget">' + (trip.budget ? "Edit budget" : "Set a budget") + "</a>";
    if (noLink) link = "";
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
          (paid ? Math.max(6, paid * 100 / max) : 0) + '%"></i></span><span class="column-name">' + esc(who(f)) + "</span></li>";
      }).join("") + "</ul>" + budget + "</section>";
  }

  function budgetScreen(trip) {
    var base = "#/trip/" + trip.id;
    app.innerHTML =
      topBar(base, "Trip budget", trip.name) +
      '<form id="budget-form" novalidate><label for="budget">Trip budget</label>' +
      '<span class="money-field"><i aria-hidden="true">₹</i><input id="budget" inputmode="numeric" autocomplete="off" placeholder="50000" value="' + (trip.budget || "") + '"></span>' +
      '<p class="hint">The budget only tracks spending. It does not change who owes what.</p>' +
      '<p class="error" role="alert"></p>' +
      '<button class="pill" id="save-budget">Save budget</button>' +
      (trip.budget ? '<button type="button" class="pill quiet" id="clear-budget">Remove budget</button>' : "") + "</form>";
    $("#budget-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var budget = M.parseAmount($("#budget").value);
      if (!budget) { $(".error").textContent = BUDGET_HELP; return; }
      act($("#save-budget"), S.setBudget(trip.id, budget).then(function () { T.event("budget_set", { amount: budget }); }), function () { go(base); });
    });
    if (trip.budget) $("#clear-budget").addEventListener("click", function () {
      act($("#clear-budget"), S.setBudget(trip.id, null), function () { go(base); });
    });
  }

  function tripScreen(trip) {
    var base = "#/trip/" + trip.id;
    var hint = hintFor === trip.id ? '<div class="strip join-hint" role="note"><span class="grow">Tap + to add an expense you paid.</span><button type="button" class="link" id="hint-ok">Got it</button></div>' : "";
    var people = M.summary(trip);
    var total = M.total(trip);
    var me = myId(trip);
    var friends = trip.friends.slice().sort(function (a, b) { return (b.id === me) - (a.id === me); });
    var dates = "BillBuddy";
    if (trip.expenses.length) {
      var times = trip.expenses.map(function (e) { return e.createdAt; });
      var first = day(Math.min.apply(null, times)), last = day(Math.max.apply(null, times));
      dates = first === last ? first : first + " – " + last;
    }
    var head =
      '<header class="title"><a class="round peach" href="#/" aria-label="Back to Home">' + icon("back") + "</a>" +
      '<div class="grow"><p>' + dates + "</p><h1>" + esc(trip.name) + "</h1></div>" +
      '<a class="round" href="' + base + '/friends" aria-label="Trip settings">' + icon("people") + "</a></header>";

    if (!trip.expenses.length) {
      var tip = read(TIP) !== "1";
      app.innerHTML = head + hint +
        '<section class="hero">' + spentBlock(trip, 0) + '<span class="chip">' + plural(trip.friends.length, "friend") + "</span></section>" +
        '<section class="card center"><span class="badge-icon big warm">' + icon("receipt") + "</span><h2>No expenses yet</h2>" +
        "<p>Add your first cab ride, homestay booking or chai stop to start tracking who owes whom.</p>" +
        '<a class="pill' + (tip ? " ringed" : "") + '" id="first-add" href="' + base + '/add">' + icon("plus") + "Add first expense</a>" +
        (tip ? '<div class="tip" role="note"><b>Takes 10 seconds</b><p>Who paid, how much, and split with whom. BillBuddy does the maths.</p><button type="button" class="pill dark" id="tip-ok">Got it</button></div>' : "") +
        '<button type="button" class="pill quiet" data-share>' + icon("share") + "Copy trip link</button></section>" + tabBar("home");
    } else {
      app.innerHTML = head + hint + ledger(trip, people, total, me) +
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
        '<button type="button" class="round" data-share aria-label="Copy trip link">' + icon("share") + "</button></footer>" + tabBar("home");
    }
    on("[data-share]", "click", function () { copyLink(location.href); });
    on("#hint-ok", "click", function () { hintFor = ""; $(".join-hint").parentNode.removeChild($(".join-hint")); });
    on("#first-add", "click", function () { write(TIP, "1"); });
    on("#tip-ok", "click", function () {
      write(TIP, "1");
      $(".tip").parentNode.removeChild($(".tip"));
      $("#first-add").classList.remove("ringed");
    });
  }

  function copyLink(link) {
    var sent = function () { T.event("link_shared", { method: "copy" }); };
    var done = function () { sent(); toast("Link copied. Anyone with it can see and change this trip."); };
    var manual = function () { sent(); prompt("Copy this link:", link); };
    if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, manual); else manual();
  }

  // Categories: id, label, icon, colour.
  var CATS = [["food", "Food", "food", "c2"], ["stay", "Stay", "stay", "c0"], ["travel", "Travel", "travel", "c1"],
    ["activities", "Activities", "activity", "c3"], ["shopping", "Shopping", "shopping", "c2"], ["other", "Other", "money", "c3"]];
  // A category guessed from what the expense was for, for expenses without one.
  var GUESS = [
    ["food", /food|dinner|lunch|breakfast|chai|coffee|cafe|snack|drink|meal|restaurant|maggi/i],
    ["stay", /stay|hotel|homestay|villa|room|hostel|resort|camp/i],
    ["travel", /travel|cab|taxi|fuel|petrol|diesel|train|flight|bus|scooter|bike|toll|auto|rental/i],
    ["activities", /ticket|entry|raft|paraglid|trek|ski|boat|ride|activity/i],
    ["shopping", /shop|market|souvenir|gift|clothes|jacket/i]
  ];
  function guess(title) {
    var g = GUESS.filter(function (x) { return x[1].test(title); })[0];
    return g ? g[0] : "other";
  }
  function expenseIcon(title, category) {
    var id = category || guess(title);
    var c = CATS.filter(function (x) { return x[0] === id; })[0] || CATS[5];
    return '<span class="kind ' + c[3] + '" title="' + c[1] + '">' + icon(c[2]) + "</span>";
  }

  // Who paid, biggest amount first.
  function payers(e) {
    var paid = M.paidBy(e);
    return Object.keys(paid).filter(function (id) { return paid[id] > 0; }).sort(function (a, b) { return paid[b] - paid[a]; });
  }
  // "Pooja" or "Pooja +1".
  function paidText(trip, e, me) {
    var list = payers(e);
    return (list[0] === me ? "you" : esc(friendName(trip, list[0]))) + (list.length > 1 ? " +" + (list.length - 1) : "");
  }

  function expenseRows(trip, list, me) {
    return '<ul class="rows">' + list.slice().reverse().map(function (e) {
      return '<li><a class="row" href="#/trip/' + trip.id + "/edit/" + e.id + '">' + expenseIcon(e.title, e.category) +
        '<span class="grow"><b>' + esc(e.title) + "</b><small>Paid by " + paidText(trip, e, me) + "</small>" +
        (e.splitMode && e.splitMode !== "equal" ? '<span class="tag even">Custom split</span>' : "") + "</span>" +
        '<b class="money">' + M.rupees(e.amount) + "</b></a></li>";
    }).join("") + "</ul>";
  }

  /* ---------- Add or edit an expense ---------- */
  var MODES = [["equal", "Equally"], ["exact", "Exact ₹"], ["percent", "Percent"], ["shares", "Shares"]];

  // What was typed in an amount field: blank is 0, anything that is not whole rupees is NaN.
  function typed(text) {
    var clean = String(text || "").replace(/[,\s₹]/g, "");
    return clean === "" ? 0 : /^\d+$/.test(clean) ? Number(clean) : NaN;
  }
  // A percentage may have up to two decimals.
  function typedPercent(text) {
    var clean = String(text || "").replace(/[\s%]/g, "");
    return clean === "" ? 0 : /^\d+(\.\d{1,2})?$/.test(clean) ? Number(clean) : NaN;
  }
  // "2026-12-13", in this device's own time.
  function isoDate(ms) {
    var d = new Date(ms);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  // One form, two views: the simple "Add expense", and "Split differently". What was typed stays.
  function expenseScreen(trip, expense) {
    var base = "#/trip/" + trip.id;
    var me = myId(trip);
    var mode = (expense && expense.splitMode) || "equal";
    var view = "simple";
    var saved = (expense && expense.splitInputs) || {};
    var payer = expense ? expense.payer : me || trip.friends[0].id;
    var several = !!expense && payers(expense).length > 1;
    // New expenses start as "Other". An older one keeps the icon it has been showing.
    var category = expense ? expense.category || guess(expense.title) : "other";
    var startDate = expense ? expense.date || isoDate(expense.createdAt) : isoDate(Date.now());
    var title0 = expense ? "Edit expense" : "Add expense";
    // Kept across mode changes: who is included, and what was typed in each mode.
    var included = {}, exact = {}, percent = {}, weight = {}, paid = {};
    trip.friends.forEach(function (f) {
      included[f.id] = expense ? expense.split.indexOf(f.id) >= 0 : true;
      exact[f.id] = mode === "exact" && included[f.id] ? String(saved[f.id] !== undefined ? saved[f.id] : expense.shares[f.id]) : "";
      percent[f.id] = mode === "percent" && saved[f.id] !== undefined ? String(saved[f.id]) : "";
      weight[f.id] = mode === "shares" && saved[f.id] !== undefined ? Number(saved[f.id]) : 1;
      paid[f.id] = several && M.paidBy(expense)[f.id] ? String(M.paidBy(expense)[f.id]) : "";
    });
    function called(f) { return esc(f.name) + (f.id === me ? " (You)" : ""); }

    app.innerHTML =
      '<form id="expense" novalidate>' +
      '<header class="bar expense-head" data-view="simple"><a class="round" href="' + base + '" aria-label="Close">' + icon("close") + "</a>" +
      "<div><p>" + esc(trip.name) + "</p><h1>" + title0 + '</h1></div><span class="round ghost"></span></header>' +
      '<header class="bar expense-head" data-view="split"><button type="button" class="round" id="to-simple" aria-label="Back">' + icon("back") + "</button>" +
      '<div><p id="sub"></p><h1>Split differently</h1></div><span class="round ghost"></span></header>' +

      '<div class="group" data-view="simple">' +
      '<div class="big-amount"><label for="amount">Amount</label><div><span aria-hidden="true">₹</span>' +
      '<input id="amount" inputmode="numeric" autocomplete="off" placeholder="0" size="1" value="' + (expense ? expense.amount : "") + '"></div></div>' +
      '<p class="field-name">Category</p><div class="picks" id="cats">' + CATS.map(function (c) {
        return '<button type="button" class="pick" data-cat="' + c[0] + '">' + icon(c[2]) + c[1] + "</button>";
      }).join("") + "</div>" +
      '<label for="title">What for</label><input id="title" maxlength="60" autocomplete="off" placeholder="Dinner, cab, homestay" value="' + esc(expense ? expense.title : "") + '">' +
      '<section class="card paid-card"><div class="grow"><label for="payer">Paid by</label>' +
      '<select id="payer">' + trip.friends.map(function (f) {
        return '<option value="' + f.id + '"' + (f.id === payer ? " selected" : "") + ">" + called(f) + "</option>";
      }).join("") + '</select><b id="paid-summary"></b></div>' +
      '<button type="button" class="link accent" id="several"></button></section></div>' +

      '<section class="card group" id="paid-many"><div class="card-top"><span>Paid by (multiple)</span><b class="money" id="paid-count"></b></div>' +
      trip.friends.map(function (f) {
        return '<div class="split-row"><label class="grow" for="p-' + f.id + '">' + called(f) + "</label>" +
          '<span class="money-field small"><i aria-hidden="true">₹</i><input class="exact" id="p-' + f.id + '" data-paid="' + f.id + '" inputmode="numeric" autocomplete="off" placeholder="0" value="' + esc(paid[f.id]) + '"></span></div>';
      }).join("") + '<button type="button" class="link accent left" id="one-payer">Only one person paid</button></section>' +

      '<div class="segmented four" id="modes" data-view="split" role="radiogroup" aria-label="How to split">' + MODES.map(function (m) {
        return '<label class="choice"><input type="radio" name="mode" value="' + m[0] + '"' + (m[0] === mode ? " checked" : "") + "><span>" + m[1] + "</span></label>";
      }).join("") + "</div>" +
      '<section class="card group"><div class="card-top"><span id="split-title"></span><b id="split-count"></b></div>' +
      '<ul id="people"></ul><button type="button" class="link accent left" id="differently" data-view="simple"></button></section>' +
      '<div id="warnings" role="status"></div>' +

      '<div class="group" data-view="simple"><label class="date-line" for="date">Date<input id="date" type="date" value="' + startDate + '"></label>' +
      (expense ? '<button type="button" class="pill danger" id="delete">Delete expense</button>' : "") + "</div>" +
      '<p class="error" role="alert"></p>' +
      '<footer class="bottom stacked"><button class="pill" id="save">' + (expense ? "Save changes" : "Save expense") + '</button><p class="hint" id="unlock"></p></footer></form>';

    function everyone() { return trip.friends.map(function (f) { return f.id; }); }
    function ids() { return everyone().filter(function (id) { return included[id]; }); }
    function weightShown(id) { return included[id] ? weight[id] || 1 : 0; }

    function drawCats() {
      $$("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === category)); });
    }

    function drawPeople() {
      var simple = view === "simple";
      $("#people").innerHTML = trip.friends.map(function (f) {
        var id = f.id, name = called(f), money = '<b class="money" data-share-of="' + id + '"></b>';
        // The simple view shows the result of an uneven split; it is changed on the other view.
        if (simple && mode !== "equal") return '<li class="split-row"><span class="grow">' + name + "</span>" + money + "</li>";
        if (mode === "exact" || mode === "percent") {
          var isPercent = mode === "percent";
          return '<li class="split-row"><label class="grow" for="x-' + id + '">' + name + (isPercent ? "<small>" + money + "</small>" : "") + "</label>" +
            (isPercent ? "" : '<span class="money-field small"><i aria-hidden="true">₹</i>') +
            '<input class="exact" id="x-' + id + '" data-' + mode + '="' + id + '" inputmode="' + (isPercent ? "decimal" : "numeric") + '" autocomplete="off" placeholder="0" value="' +
            esc(isPercent ? percent[id] : included[id] ? exact[id] : "") + '">' + (isPercent ? "<span>%</span>" : "</span>") + "</li>";
        }
        if (mode === "shares") {
          return '<li class="split-row"><span class="grow">' + name + "<small>" + money + "</small></span>" +
            '<span class="stepper"><button type="button" class="round" data-step="-1" data-id="' + id + '" aria-label="Fewer shares for ' + name + '">−</button>' +
            '<output data-weight="' + id + '" aria-label="Shares for ' + name + '">' + weightShown(id) + "</output>" +
            '<button type="button" class="round" data-step="1" data-id="' + id + '" aria-label="More shares for ' + name + '">+</button></span></li>';
        }
        return '<li><label class="split-row"><input type="checkbox" name="split" value="' + id + '"' + (included[id] ? " checked" : "") + ">" +
          '<span class="grow">' + name + "</span>" + money + "</label></li>";
      }).join("");
    }

    // Everything needed to show and save the expense as it stands now.
    function current() {
      var amount = M.parseAmount($("#amount").value), list = ids(), inputs = {}, shares = null, status = null;

      var paidNow = {}, paidSum = 0, paidBad = false, main = payer;
      if (several) {
        everyone().forEach(function (id) {
          var v = typed(paid[id]);
          if (isNaN(v)) paidBad = true; else if (v > 0) { paidNow[id] = v; paidSum += v; }
        });
        main = Object.keys(paidNow).sort(function (a, b) { return paidNow[b] - paidNow[a]; })[0] || payer;
      } else if (amount) paidNow[payer] = amount;
      var paidOk = !several || (!paidBad && !!amount && paidSum === amount);

      if (mode === "percent") list = everyone();
      list.forEach(function (id) {
        inputs[id] = mode === "exact" ? typed(exact[id]) : mode === "percent" ? typedPercent(percent[id]) : weightShown(id);
      });
      if (mode === "exact" || mode === "percent") {
        var bad = list.some(function (id) { return isNaN(inputs[id]); });
        list = list.filter(function (id) { return inputs[id] !== 0; });
        var sum = list.reduce(function (t, id) { return t + (inputs[id] || 0); }, 0);
        if (bad) status = { left: NaN, text: mode === "exact" ? "Use whole rupees only" : "Use numbers, for example 25 or 33.34" };
        else if (mode === "percent") {
          var total = Math.round(sum * 100) / 100;
          status = { left: M.percentStatus(inputs, list).left, text: "Percent adds up to " + total + "%, needs 100%" };
        } else if (!amount) status = { left: NaN, text: "Enter the amount first" };
        else status = { left: amount - sum, text: M.rupees(amount - sum) + (sum < amount ? " left to assign" : " too much") + " (" + M.rupees(sum) + " of " + M.rupees(amount) + ")" };
      }
      var splitOk = !(status && status.left !== 0) && list.length > 0;
      if (amount && list.length) shares = M.computeShares(amount, mode, inputs, list, main);
      var kept = {};
      list.forEach(function (id) { kept[id] = inputs[id]; });
      return { amount: amount, ids: list, inputs: kept, shares: shares, status: status, splitOk: splitOk,
        paid: paidNow, paidSum: paidSum, paidBad: paidBad, paidOk: paidOk, payer: main };
    }

    function warning(text) { return '<p class="warn"><i aria-hidden="true">!</i><span>' + esc(text) + "</span></p>"; }
    var TITLES = { equal: "Split equally between", exact: "Split by exact amounts", percent: "Split by percent", shares: "Split by shares" };

    function update() {
      var now = current(), amount = now.amount, n = now.ids.length;
      // The amount box is as wide as what is in it, on every phone.
      $("#amount").style.width = (($("#amount").value.length || 1) + 0.3) + "ch";
      // While an exact split is unfinished, show what has been typed so far.
      var preview = now.shares || (mode === "equal" ? M.split(0, now.ids) : mode === "exact" ? now.inputs : {});
      $$("[data-share-of]").forEach(function (el) {
        var id = el.getAttribute("data-share-of"), out = now.ids.indexOf(id) < 0;
        el.textContent = id in preview ? M.rupees(preview[id]) : !out ? M.rupees(0) : mode === "equal" && view === "simple" ? "Not included" : M.rupees(0);
        el.classList.toggle("off", out);
      });
      $$("[data-weight]").forEach(function (el) { el.textContent = weightShown(el.getAttribute("data-weight")); });

      $("#split-title").textContent = view === "split" ? "Each person’s share" : TITLES[mode];
      $("#split-count").textContent = view === "simple" ? n + " of " + trip.friends.length : "";
      $("#differently").textContent = mode === "equal" ? "Split differently" : "Change split";
      $("#sub").textContent = ($("#title").value.trim() || "New expense") + (amount ? " · " + M.rupees(amount) : "");

      $("#payer").hidden = several;
      $("#paid-summary").hidden = !several;
      $("#paid-summary").textContent = several ? paidText(trip, { paid: now.paid, payer: now.payer, amount: amount }, me) : "";
      $("#several").textContent = several ? "Change" : "Multiple people paid";
      $("#paid-count").textContent = M.rupees(now.paidSum) + " of " + M.rupees(amount || 0);
      $("#paid-count").className = "money" + (now.paidOk ? " match" : "");

      var warnings = [];
      if (!now.paidOk) warnings.push(now.paidBad ? "Who paid: use whole rupees only" : amount ? "Payers add up to " + M.rupees(now.paidSum) + " of " + M.rupees(amount) : "Enter the amount first");
      if (now.status && now.status.left !== 0) warnings.push(now.status.text);
      else if (!n) warnings.push("Choose at least one person to split between.");
      $("#warnings").innerHTML = warnings.filter(function (w, i) { return warnings.indexOf(w) === i; }).map(warning).join("");

      $("#save").disabled = !now.paidOk || !now.splitOk;
      $("#unlock").textContent = !$("#save").disabled ? "" :
        "Save unlocks when " + (!now.splitOk ? "shares" : "payments") + " add up to " + (amount ? M.rupees(amount) : "the amount");
    }

    function show(next) {
      view = next;
      $$("[data-view]").forEach(function (el) { el.hidden = el.getAttribute("data-view") !== view; });
      $("#paid-many").hidden = !(view === "split" && several);
      drawPeople();
      update();
      window.scrollTo(0, 0);
    }

    var form = $("#expense"), filled = "";
    // Tapping into a filled-in word selects it, so typing replaces it.
    $("#title").addEventListener("focus", function (e) { if (filled && e.target.value === filled) e.target.select(); });
    function changed(e) {
      var el = e.target;
      if (el.id === "payer") payer = el.value;
      if (el.name === "mode") { mode = el.value; drawPeople(); }
      if (el.name === "split") included[el.value] = el.checked;
      var id = el.getAttribute("data-exact");
      if (id) { exact[id] = el.value; included[id] = typed(el.value) !== 0; }
      var part = el.getAttribute("data-percent");
      if (part) { percent[part] = el.value; included[part] = typedPercent(el.value) !== 0; }
      var who = el.getAttribute("data-paid");
      if (who) paid[who] = el.value;
      update();
    }
    form.addEventListener("input", changed);
    form.addEventListener("change", changed);
    form.addEventListener("click", function (e) {
      var cat = e.target.closest("[data-cat]");
      if (cat) {
        category = cat.getAttribute("data-cat");
        drawCats();
        // Fill "What for" with the category's name, but never over something typed.
        var box = $("#title"), word = category === "other" ? "" : CATS.filter(function (c) { return c[0] === category; })[0][1];
        if (!box.value.trim() || box.value === filled) { box.value = filled = word; update(); }
        return;
      }
      var button = e.target.closest("[data-step]");
      if (!button) return;
      var id = button.getAttribute("data-id");
      var next = Math.min(20, Math.max(0, weightShown(id) + Number(button.getAttribute("data-step"))));
      included[id] = next > 0;
      if (next) weight[id] = next;
      update();
    });
    $("#several").addEventListener("click", function () {
      if (!several) {
        several = true;
        var full = String(M.parseAmount($("#amount").value) || "");
        if (!paid[payer] && full) { paid[payer] = full; $("#p-" + payer).value = full; }
      }
      show("split");
    });
    $("#one-payer").addEventListener("click", function () { several = false; show("split"); });
    $("#differently").addEventListener("click", function () { show("split"); });
    $("#to-simple").addEventListener("click", function () { show("simple"); });
    drawCats();
    show("simple");
    if (!expense) $("#amount").focus();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var now = current(), title = $("#title").value.trim();
      if ($("#save").disabled) return;
      var problem = !now.amount ? "Enter the amount in whole rupees, for example 450 (up to ₹1,00,00,000)." :
        !title ? "Say what it was for." : !now.shares ? "Check the split." : "";
      if (problem) {
        if (view !== "simple") show("simple");
        $(".error").textContent = problem;
        $(".error").scrollIntoView({ block: "center" });
        return;
      }
      var item = {
        id: expense ? expense.id : null, title: title, amount: now.amount,
        payer: now.payer, paid: now.paid, split: now.ids, splitMode: mode, shares: now.shares,
        splitInputs: mode === "equal" ? null : now.inputs, category: category, date: $("#date").value || startDate
      };
      var isFirst = !expense && !trip.expenses.length && !firsts()[trip.id];
      var partial = false;
      act($("#save"), S.saveExpense(trip.id, item).then(function (result) {
        partial = !!result.partial;
        T.event(expense ? "expense_edited" : "expense_added", { category: item.category, split_type: item.splitMode,
          multi_payer: Object.keys(item.paid).length > 1, amount: item.amount, friends_in_split: item.split.length });
      }), function () {
        if (partial) toast("Saved. Category and date need the database update.");
        go(isFirst ? base + "/first" : base);
      });
    });
    if (expense) $("#delete").addEventListener("click", function () {
      if (!confirm("Delete “" + expense.title + "”?")) return;
      act($("#delete"), S.deleteExpense(trip.id, expense.id).then(function () { T.event("expense_deleted", { amount: expense.amount }); }), function () { go(base); });
    });
  }

  /* ---------- Settle up ---------- */
  // When each friend was last reminded, kept on this device: { "trip:friend": time }.
  var REMINDED = "bb_reminded";
  function reminded() { try { return JSON.parse(read(REMINDED)) || {}; } catch (e) { return {}; } }

  function settleScreen(trip) {
    var base = "#/trip/" + trip.id, me = myId(trip), list = M.transfers(trip);
    var done = trip.payments.slice().reverse(), before = M.directDebts(trip);
    function name(id) { return esc(friendName(trip, id)); }
    function section(title, rows) { return rows ? '<h2 class="label">' + title + '</h2><ul class="rows">' + rows + "</ul>" : ""; }
    var pay = "", get = "", others = "";
    list.forEach(function (t, i) {
      var head = function (who, verb, cls, note) {
        return '<div class="settle-line">' + avatar(trip, who) + '<span class="grow"><b>' + name(who) + "</b><small>" + verb + "</small>" + note + '</span><b class="money ' + cls + '">' + M.rupees(t.amount) + "</b></div>";
      };
      if (t.from === me) {
        pay += '<li class="card">' + head(t.to, "You pay them", "owe", "") +
          '<div class="two"><button type="button" class="pill outline" data-copy="' + i + '">Copy ' + M.rupees(t.amount) + "</button>" +
          '<button type="button" class="pill" data-pay="' + i + '">Mark as paid</button></div></li>';
      } else if (t.to === me) {
        var at = reminded()[trip.id + ":" + t.from];
        var message = "Hi " + friendName(trip, t.from) + ", a friendly reminder: you owe me " + M.rupees(t.amount) + " for " + trip.name +
          ". Details on BillBuddy 👉 " + location.href.split("#")[0] + base;
        get += '<li class="card">' + head(t.from, "Pays you", "due", '<small data-when="' + i + '">' + (at ? "Reminded " + ago(at) : "") + "</small>") +
          '<div class="two"><a class="pill outline" data-remind="' + i + '" target="_blank" rel="noopener" href="' + esc("https://wa.me/?text=" + encodeURIComponent(message)) + '">Remind on WhatsApp</a>' +
          '<button type="button" class="pill outline" data-pay="' + i + '">Mark received</button></div></li>';
      } else {
        others += '<li class="settle-other"><span class="grow">' + name(t.from) + " pays " + name(t.to) + '</span><b class="money">' + M.rupees(t.amount) + "</b>" +
          '<button type="button" class="link" data-pay="' + i + '">Mark paid</button></li>';
      }
    });
    var settled = done.map(function (x) {
      return '<li class="settle-other"><span class="grow">' + (x.from === me ? "You" : name(x.from)) + " paid " + (x.to === me ? "you" : name(x.to)) + " " + M.rupees(x.amount) +
        '</span><span class="tag even">Settled</span><button type="button" class="link" data-undo="' + x.id + '">Undo</button></li>';
    }).join("");

    var top = "";
    if (!trip.expenses.length) top = '<p class="card center">No expenses yet, so there is nothing to settle.</p>';
    else if (!list.length) top = '<section class="card center"><h2>All settled 🎉</h2><p>Nobody owes anything on this trip.</p></section>';
    // Only before any payment, so both numbers describe the same thing.
    else if (!done.length && before > list.length) top = '<p class="strip">Simplified: ' + plural(list.length, "payment") + " instead of " + before + " settle everyone.</p>";

    app.innerHTML =
      '<header class="bar expense-head"><a class="round" href="' + base + '" aria-label="Back">' + icon("back") + "</a>" +
      '<div><p class="split-line"><span>' + esc(trip.name) + "</span><b> · " + M.rupees(M.total(trip)) + ' spent</b></p><h1>Settle up</h1></div></header>' +
      top + section("You pay", pay) + section("You get", get) + section(me ? "Between others" : "Payments", others) + section("Settled", settled) +
      (!me && list.length ? '<p class="hint">Choose who you are in Profile to see your own payments first.</p>' : "");

    on("[data-copy]", "click", function (e) {
      var t = list[Number(e.currentTarget.getAttribute("data-copy"))];
      var fail = function () { prompt("Copy this amount:", t.amount); };
      if (navigator.clipboard) navigator.clipboard.writeText(String(t.amount)).then(function () { toast(M.rupees(t.amount) + " copied."); }, fail); else fail();
    });
    on("[data-remind]", "click", function (e) {
      var i = e.currentTarget.getAttribute("data-remind"), t = list[Number(i)], all = reminded();
      all[trip.id + ":" + t.from] = Date.now();
      write(REMINDED, JSON.stringify(all));
      $('[data-when="' + i + '"]').textContent = "Reminded just now";
      T.event("reminder_sent", { amount: t.amount });
    });
    on("[data-pay]", "click", function (e) {
      var button = e.currentTarget, t = list[Number(button.getAttribute("data-pay"))];
      var question = t.from === me ? "Did you pay " + friendName(trip, t.to) + " " + M.rupees(t.amount) + "?" :
        t.to === me ? "Did " + friendName(trip, t.from) + " pay you " + M.rupees(t.amount) + "?" :
        "Did " + friendName(trip, t.from) + " pay " + friendName(trip, t.to) + " " + M.rupees(t.amount) + "?";
      if (!confirm(question)) return;
      button.disabled = true;
      // The database refuses if someone else changed the trip meanwhile, so nothing is paid twice.
      S.addPayment(trip.id, t, trip.version).then(function () { T.event("payment_marked", { amount: t.amount }); })
        .catch(function (err) { toast(err.message); }).then(render);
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
    var involved = trip.expenses.filter(function (e) { return payers(e).indexOf(id) >= 0 || e.split.indexOf(id) >= 0; });
    app.innerHTML =
      topBar("#/trip/" + trip.id, friendName(trip, id), trip.name) +
      '<section class="hero"><div><span>' + l.tag + "</span><strong>" + l.text + "</strong></div>" + avatar(trip, id) + "</section>" +
      '<div class="grid"><p class="card"><small>Paid</small><b class="money">' + M.rupees(p.paid) + "</b></p>" +
      '<p class="card"><small>Their share</small><b class="money">' + M.rupees(p.share) + "</b></p></div>" +
      "<h2>" + (p.balance < 0 ? "Pay these people" : p.balance > 0 ? "Who pays them" : "Nothing left to pay") + "</h2>" +
      (mine.length ? '<ul class="rows">' + mine.map(function (t) {
        var other = t.from === id ? t.to : t.from;
        return '<li class="row">' + avatar(trip, other) + '<span class="grow"><b>' + esc(friendName(trip, other)) + "</b><small>" +
          (t.from === id ? "To pay" : "Pays") + '</small></span><b class="money">' + M.rupees(t.amount) + "</b></li>";
      }).join("") + '</ul><a class="pill quiet" href="#/trip/' + trip.id + '/settle">Go to settle up</a>' : "") +
      (involved.length ? "<h2>Their expenses</h2>" + expenseRows(trip, involved) : "");
  }

  /* ---------- Friends ---------- */
  function friendsScreen(trip) {
    var used = {};   // friend id: why they cannot be removed
    trip.payments.forEach(function (p) { used[p.from] = used[p.to] = "Part of a payment"; });
    trip.expenses.forEach(function (e) {
      used[e.payer] = "Paid for an expense";
      payers(e).forEach(function (id) { used[id] = "Paid for an expense"; });
      e.split.forEach(function (id) { used[id] = "Has a share in an expense"; });
      Object.keys(e.shares || {}).forEach(function (id) { if (e.shares[id] > 0) used[id] = "Has a share in an expense"; });
    });
    app.innerHTML =
      topBar("#/trip/" + trip.id, "Trip settings", trip.name) + "<h2>Friends</h2>" +
      '<form id="add-friend" class="inline"><input id="friend" autocapitalize="words" maxlength="24" autocomplete="off" aria-label="Friend’s name" placeholder="Friend’s name"><button class="pill slate">Add</button></form>' +
      '<p class="error" role="alert"></p>' +
      '<ul class="rows">' + trip.friends.map(function (f) {
        return '<li class="row"><label class="photo-pick">' + avatar(trip, f.id) + '<span class="camera">' + icon("camera") + "</span>" +
          '<input type="file" accept="image/*" data-photo="' + f.id + '" aria-label="Add a photo of ' + esc(f.name) + '"></label>' +
          '<span class="grow"><b>' + esc(f.name) + "</b>" + (used[f.id] ? "<small>" + used[f.id] + ", so can’t be removed</small>" : "") +
          (photoOf(f.id) ? '<button type="button" class="link" data-unphoto="' + f.id + '">Remove photo</button>' : "") + "</span>" +
          (used[f.id] ? "" : '<button type="button" class="round" data-remove="' + f.id + '" aria-label="Remove ' + esc(f.name) + '">' + icon("close") + "</button>") + "</li>";
      }).join("") + "</ul>" +
      '<p class="hint">Tap a circle to add a photo. Photos stay on this device.</p>' +
      '<p class="hint">New friends are not added to earlier expenses. Edit an expense to include them.</p>' +
      '<div id="activity"></div><div id="leave"></div>';
    showActivity(trip);
    showLeave(trip);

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

  /* ---------- Delete or leave a trip ---------- */
  // A small "are you sure" box. Cancel is the default; Escape and tapping outside also cancel.
  var closeAsk = null;
  function ask(title, text, action) {
    return new Promise(function (answer) {
      var from = document.activeElement, veil = document.createElement("div");
      veil.className = "veil";
      veil.innerHTML = '<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-text">' +
        '<h2 id="ask-title">' + esc(title) + '</h2><p id="ask-text">' + esc(text) + "</p>" +
        '<button type="button" class="pill" id="ask-no">Cancel</button>' +
        '<button type="button" class="pill outline leave" id="ask-yes">' + esc(action) + "</button></div>";
      var no = veil.querySelector("#ask-no"), yes = veil.querySelector("#ask-yes");
      function keys(e) {
        if (e.key === "Escape") { e.preventDefault(); done(false); }
        if (e.key === "Tab") { e.preventDefault(); (document.activeElement === no ? yes : no).focus(); }
      }
      function done(result) {
        closeAsk = null;
        document.removeEventListener("keydown", keys);
        document.body.removeChild(veil);
        app.inert = false;
        if (!result && from && document.contains(from)) from.focus();
        answer(result);
      }
      closeAsk = function () { done(false); };
      no.addEventListener("click", function () { done(false); });
      yes.addEventListener("click", function () { done(true); });
      veil.addEventListener("click", function (e) { if (e.target === veil) done(false); });
      document.addEventListener("keydown", keys);
      document.body.appendChild(veil);
      app.inert = true;
      no.focus();
    });
  }

  // Everything this device remembers about a trip it no longer lists.
  function forgetTrip(id) {
    S.unremember(id);
    var all = choices();
    delete all[id];
    write(ME, JSON.stringify(all));
  }

  function showLeave(trip) {
    var box = $("#leave");
    S.canDelete(trip.id).catch(function (e) {
      // Before the database update: the first friend counts as the creator.
      return e.code === "PGRST202" && trip.friends.length > 0 && myId(trip) === trip.friends[0].id;
    }).then(function (creator) {
      if (!document.contains(box)) return;
      box.innerHTML = '<button type="button" class="pill outline leave" id="leave-trip">' + (creator ? "Delete trip" : "Leave trip") + "</button>";
      $("#leave-trip").addEventListener("click", function () {
        var button = $("#leave-trip");
        if (!creator) {
          ask("Leave " + trip.name + "?", "It will be removed from your Home. Others can still see it, and you can rejoin with the link.", "Leave trip").then(function (yes) {
            if (!yes) return;
            forgetTrip(trip.id);
            T.event("trip_left", {});
            go("#/");
            toast("You left the trip.");
          });
          return;
        }
        ask("Delete " + trip.name + "?", "This removes all expenses and balances for everyone in the trip. This can't be undone.", "Delete trip").then(function (yes) {
          if (!yes) return;
          button.disabled = true;
          S.deleteTrip(trip.id).then(function () {
            forgetTrip(trip.id);
            T.event("trip_deleted", {});
            go("#/");
            toast("Trip deleted");
          }, function (e) {
            button.disabled = false;
            toast(e.code === "PGRST202" ? "Deleting needs the database update first." : e.message);
          });
        });
      });
    });
  }

  /* ---------- Activity ---------- */
  function when(ms) {
    var d = new Date(ms), time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
    return d.toDateString() === new Date().toDateString() ? time : day(ms) + ", " + time;
  }
  // "Kabir added Beach shack dinner · ₹4,800"
  function sentence(trip, a) {
    var who = !a.actor ? "Someone" : a.actor === myId(trip) ? "You" : friendName(trip, a.actor);
    var what = esc(a.title || ""), money = a.amount ? " · " + M.rupees(a.amount) : "";
    var changed = a.oldAmount && a.oldAmount !== a.amount ? " · " + M.rupees(a.oldAmount) + " → " + M.rupees(a.amount) : money;
    var says = {
      trip_created: "created the trip", trip_opened: "opened the trip",
      expense_added: "added " + what + money, expense_edited: "edited " + what + changed, expense_deleted: "deleted " + what + money,
      payment_marked: "marked paid: " + what + money, payment_undone: "undid a payment: " + what + money,
      friend_added: "added " + what + " to the trip", friend_removed: "removed " + what,
      budget_set: "set the budget" + changed, budget_removed: "removed the budget"
    }[a.action];
    return says ? esc(who) + " " + says : "";
  }
  function showActivity(trip) {
    var box = $("#activity");
    S.activity(trip.id).then(function (list) {
      if (!document.contains(box)) return;
      box.innerHTML = "<h2>Activity</h2>" + (list.length ? '<ul class="rows">' + list.map(function (a) {
        var line = sentence(trip, a);
        return line ? '<li class="row"><span class="grow">' + line + "<small>" + when(a.at) + "</small></span></li>" : "";
      }).join("") + "</ul>" : '<p class="hint">Nothing yet.</p>');
    }, function () { /* offline, or the database has not had the update yet */ });
  }

  function notFoundScreen() {
    app.innerHTML =
      '<header class="title"><div><p class="brand"><img src="assets/logo.svg" alt="" width="36" height="36">BillBuddy</p></div></header>' +
      '<section class="card center"><span class="badge-icon big warm">' + icon("lost") + "</span><h2>Trip not found</h2>" +
      "<p>Check that you have the whole link. A trip link ends in a long code.</p>" +
      '<a class="pill" href="#/new">Create a new trip</a><a class="pill quiet" href="#/">Go to Home</a></section>';
  }

  function offlineScreen(code) {
    var known = S.seen().filter(function (t) { return t.id === code; })[0];
    app.innerHTML =
      '<header class="title"><div><p class="brand"><img src="assets/logo.svg" alt="" width="36" height="36"><a href="#/">BillBuddy</a></p></div></header>' +
      '<section class="card center"><span class="badge-icon big warm">' + icon("lost") + "</span><h2>No internet, try again</h2>" +
      "<p>Looks like you’re offline. Check your connection to see the latest " + esc(known ? known.name : "trip") + " expenses.</p>" +
      '<button type="button" class="pill" data-retry>Try again</button></section>';
    on("[data-retry]", "click", function () { shown = ""; render(); });
  }

  /* ---------- Intro: three slides for a new visitor ---------- */
  var SLIDES = [
    ["intro-1-receipts", "A pile of trip receipts with question marks", "Trips are fun. Splitting bills isn’t.", "BillBuddy keeps track of who paid what, so you don’t have to."],
    ["intro-2-split", "An expense split equally between three friends in 10 seconds", "Add any expense in 10 seconds.", "Equal or custom splits, multiple payers, all in whole rupees."],
    ["intro-3-link", "One trip link connecting four friends", "One link. Everyone’s in.", "Share the trip on WhatsApp, friends add their own bills, and you settle up at the end."]
  ];
  var slide = 0, gliding = null, started = false;
  // Marks the first screen of a new person's visit: flow "new" (opened the app) or "invite" (opened a link).
  function start(flow) {
    if (started || onboarded()) return;
    started = true;
    T.event("onboarding_started", { flow: flow });
  }
  function completed(flow) { T.event("onboarding_completed", { flow: flow }); }
  function logo(size) { return '<img class="logo" src="assets/logo.svg" alt="" width="' + size + '" height="' + size + '">'; }

  // The slide named in the address (#/intro/2), as 0, 1 or 2.
  function slideAsked() { return Math.min(3, Math.max(1, Number(route()[1]) || 1)) - 1; }

  function markSlide(next) {
    slide = next;
    $$(".dots i").forEach(function (d, i) { d.className = i === next ? "on" : ""; });
    $(".dots").setAttribute("aria-label", "Screen " + (next + 1) + " of 3");
    $("#next-slide").textContent = next === 2 ? "Get started" : "Next";
    $("#intro-demo").hidden = next !== 2;
    $$(".slide-page").forEach(function (page, i) { page.setAttribute("aria-hidden", String(i !== next)); });
    T.event("intro_viewed", { slide: next + 1 });
  }
  function glideTo(next) {
    var strip = $(".slides"), from = slide;
    gliding = next;
    strip.scrollTo({ left: next * strip.clientWidth, behavior: "smooth" });
    // Some phones skip or cut short a smooth scroll: make sure it arrives, and listen to swipes again.
    setTimeout(function () {
      if (gliding !== next) return;
      gliding = null;
      var position = strip.scrollLeft / strip.clientWidth;
      // Somewhere else entirely means the person swiped on: leave them there and catch up.
      if (position < Math.min(from, next) - 0.5 || position > Math.max(from, next) + 0.5) strip.dispatchEvent(new Event("scroll"));
      else if (Math.abs(position - next) > 0.01) strip.scrollTo({ left: next * strip.clientWidth, behavior: "instant" });
    }, 600);
  }

  function introScreen() {
    var wanted = slideAsked();
    // Already on the intro (the phone's Back button): just slide across.
    if ($(".slides")) { if (wanted !== slide) { glideTo(wanted); markSlide(wanted); } return; }
    start("new");
    app.innerHTML = '<div class="intro"><button type="button" class="link skip" id="skip">Skip</button>' +
      '<div class="slides">' + SLIDES.map(function (x) {
        return '<section class="slide-page"><img src="assets/intro/' + x[0] + '.svg" alt="' + x[1] + '" width="300" height="260">' +
          "<h1>" + x[2] + "</h1><p>" + x[3] + "</p></section>";
      }).join("") + "</div>" +
      '<p class="dots" role="img"><i></i><i></i><i></i></p>' +
      '<div class="intro-actions"><button type="button" class="pill" id="next-slide"></button>' +
      '<a class="pill outline" id="intro-demo" href="#/demo">See a demo trip</a></div></div>';
    var strip = $(".slides");
    strip.scrollLeft = wanted * strip.clientWidth;
    markSlide(wanted);
    // Each new slide gets its own address, so Back returns to the one before.
    function address(next, forward) {
      history[forward ? "pushState" : "replaceState"](null, "", "#/intro/" + (next + 1));
      tracked = location.hash;
    }
    var settle;
    strip.addEventListener("scroll", function () {
      clearTimeout(settle);
      settle = setTimeout(function () {
        var at = Math.round(strip.scrollLeft / strip.clientWidth);
        if (gliding !== null) { if (at === gliding) gliding = null; return; }
        if (at !== slide && SLIDES[at]) { address(at, at > slide); markSlide(at); }
      }, 80);
    });
    // A finger, mouse or trackpad on the slides takes over from any automatic glide.
    ["touchstart", "pointerdown", "wheel"].forEach(function (name) {
      strip.addEventListener(name, function () { gliding = null; }, { passive: true });
    });
    $("#next-slide").addEventListener("click", function () {
      if (slide === 2) return go("#/name");
      var next = slide + 1;
      address(next, true);
      glideTo(next);
      markSlide(next);
    });
    $("#skip").addEventListener("click", function () {
      T.event("intro_skipped", { slide: slide + 1 });
      go("#/name");
    });
  }

  // Who pays whom, in words: "Riya owes you ₹600".
  function oweLines(trip, me) {
    var list = M.transfers(trip);
    if (!list.length) return "<li>Everyone is settled.</li>";
    return list.map(function (t) {
      var from = t.from === me ? "You owe" : esc(friendName(trip, t.from)) + " owes";
      var to = t.to === me ? "you" : esc(friendName(trip, t.to));
      return '<li><span class="grow">' + from + " " + to + '</span><b class="money">' + M.rupees(t.amount) + "</b></li>";
    }).join("");
  }

  /* ---------- After the first expense in a trip ---------- */
  function firstScreen(trip) {
    var base = "#/trip/" + trip.id, me = myId(trip), e = trip.expenses[trip.expenses.length - 1];
    var link = location.href.split("#")[0] + base;
    var whatsApp = "https://wa.me/?text=" + encodeURIComponent("Join our " + trip.name + " on BillBuddy to see who owes whom 👉 " + link);
    var all = firsts();
    all[trip.id] = 1;
    write(FIRSTS, JSON.stringify(all));
    app.innerHTML =
      '<header class="title"><a class="round peach" href="' + base + '" aria-label="Back to the trip">' + icon("back") + "</a>" +
      '<div class="grow"><p class="brand">' + logo(36) + "BillBuddy</p><h1>" + esc(trip.name) + "</h1></div></header>" +
      '<p class="added" role="status">' + icon("check") + "<span>First expense added: " + esc(e.title) + ", " + M.rupees(e.amount) + "</span></p>" +
      '<section class="hero"><div><span>Total spent</span><strong>' + M.rupees(M.total(trip)) + '</strong></div><span class="chip">' +
      (payers(e).length > 1 ? payers(e).length + " people" : e.payer === me ? "You" : esc(friendName(trip, e.payer))) + " paid</span></section>" +
      '<section class="card"><h2>Who owes whom</h2><ul class="owes">' + oweLines(trip, me) + "</ul></section>" +
      '<section class="card stack-card"><h2>Bring your friends in</h2><p>They can see balances and add their own expenses from the link. No app or sign-up needed.</p>' +
      '<a class="pill" id="wa" target="_blank" rel="noopener" href="' + esc(whatsApp) + '">Share on WhatsApp</a>' +
      '<button type="button" class="pill outline" id="copy-link">Copy trip link</button>' +
      '<p class="hint">Anyone with the link can see and change this trip.</p></section>' +
      '<a class="pill quiet" href="' + base + '">Go to the trip</a>';
    $("#wa").addEventListener("click", function () { T.event("link_shared", { method: "whatsapp" }); });
    $("#copy-link").addEventListener("click", function () { copyLink(link); });
  }

  /* ---------- Opening a shared link: "Which one are you?" ---------- */
  var notNow = {}, invited = {}, hintFor = "";

  function inviteHead(trip) {
    return logo(72) + "<p>" + esc(trip.friends.length ? trip.friends[0].name : "A friend") + " invited you to</p>" +
      "<h1>" + esc(trip.name) + "</h1><small>" + plural(trip.friends.length, "friend") + " · " + M.rupees(M.total(trip)) + " spent so far</small>";
  }

  // A new person first sees who invited them. Nothing is remembered until they join.
  function inviteScreen(trip) {
    start("invite");
    T.event("invite_viewed", { friends: trip.friends.length });
    app.innerHTML = '<div id="join" class="invite"><div class="onb hello">' + inviteHead(trip) +
      '<p class="lead">BillBuddy splits trip expenses so everyone knows who owes whom.</p></div>' +
      '<div class="onb-actions"><button type="button" class="pill" id="invite-go">Continue</button></div></div>';
    $("#invite-go").addEventListener("click", function () { invited[trip.id] = true; window.scrollTo(0, 0); joinScreen(trip); });
  }

  function joinScreen(trip) {
    var newcomer = !onboarded();
    if (newcomer && !invited[trip.id]) return inviteScreen(trip);
    var people = M.summary(trip), chosen = idByName(trip, profile().name);
    function owes(b) { return b < 0 ? "owes " + M.rupees(b) : b > 0 ? "gets back " + M.rupees(b) : "settled"; }
    app.innerHTML =
      (newcomer ? '<button type="button" class="round" id="to-invite" aria-label="Back">' + icon("back") + "</button>" : '<div class="onb hello">' + inviteHead(trip) + "</div>") +
      '<form id="join" novalidate><fieldset><legend>Which one are you?</legend><ul class="rows">' + trip.friends.map(function (f) {
        return '<li><label class="row who-row"><input type="radio" name="who" value="' + f.id + '"' + (f.id === chosen ? " checked" : "") + ">" +
          '<span class="grow">' + esc(f.name) + "</span><small>" + owes(people[f.id].balance) + "</small></label></li>";
      }).join("") + '<li><label class="row who-row"><input type="radio" name="who" value="new"><span class="grow">I’m not on the list</span></label></li></ul></fieldset>' +
      '<input id="who-name" autocapitalize="words" maxlength="24" autocomplete="off" aria-label="Your name" placeholder="Your name" hidden>' +
      '<p class="error" role="alert"></p>' +
      '<div class="onb-actions"><button class="pill" id="join-go"></button>' +
      '<p class="hint centred">No sign-up needed. You can switch later in Profile.</p>' +
      '<button type="button" class="link" id="join-later">Not now</button></div></form>';

    function label() {
      var name = chosen === "new" ? $("#who-name").value.trim() : chosen ? friendName(trip, chosen) : "";
      $("#join-go").textContent = name ? "Join as " + name : "Join trip";
      $("#join-go").disabled = !name;
    }
    // Joining (or "Not now") ends a new person's first visit.
    function welcomeDone(fresh) {
      S.remember(fresh);
      if (!newcomer) return;
      setOnboarded();
      hintFor = fresh.id;
      completed("invite");
    }
    if ($("#to-invite")) $("#to-invite").addEventListener("click", function () { invited[trip.id] = false; inviteScreen(trip); });
    function finish(fresh, id, added) {
      saveMine(fresh.id, id);
      welcomeDone(fresh);
      T.event("joined_via_link", { friends: fresh.friends.length, added_self: !!added });
      var p = profile();
      if (!p.name || newcomer) { p.name = friendName(fresh, id); saveProfile(p); }
      window.scrollTo(0, 0);
      draw(fresh);
    }
    on('input[name="who"]', "change", function (e) {
      chosen = e.target.value;
      $("#who-name").hidden = chosen !== "new";
      if (chosen === "new") $("#who-name").focus();
      label();
    });
    $("#who-name").addEventListener("input", label);
    $("#join-later").addEventListener("click", function () { notNow[trip.id] = true; welcomeDone(trip); draw(trip); });
    $("#join").addEventListener("submit", function (e) {
      e.preventDefault();
      if (chosen !== "new") { if (chosen) finish(trip, chosen); return; }
      var name = $("#who-name").value.trim();
      var problem = nameProblem(name, trip.friends);
      if (problem) { $(".error").textContent = problem; return; }
      var here = location.hash;
      act($("#join-go"), S.addFriend(trip.id, name).then(function () { return S.get(trip.id); }).then(function (fresh) {
        trip = fresh;
      }), function () { if (location.hash === here) finish(trip, idByName(trip, name), true); });
    });
    label();
  }

  /* ---------- Demo trip: made up here on the page. Never sent to the online database. ---------- */
  function demoTrip() {
    var me = profile().name || "You", day1 = Date.now() - 3 * 86400000;
    var friends = [{ id: "d1", name: me }, { id: "d2", name: "Riya" }, { id: "d3", name: "Arjun" }, { id: "d4", name: "Meera" }];
    var all = ["d1", "d2", "d3", "d4"];
    var expenses = [["Homestay", 4800, "d1", 0, "stay"], ["Cab from airport", 1200, "d2", 0, "travel"], ["Beach shack dinner", 2600, "d3", 1, "food"],
      ["Scooter rent", 1500, "d4", 2, "travel"], ["Chai and snacks", 400, "d1", 2, "food"]].map(function (x, i) {
      return { id: "x" + i, title: x[0], amount: x[1], payer: x[2], split: all, splitMode: "equal", category: x[4], createdAt: day1 + x[3] * 86400000 };
    });
    return { id: "demo", name: "Goa Roadtrip (Demo)", budget: null, friends: friends, expenses: expenses, payments: [] };
  }

  function demoScreen() {
    var trip = demoTrip(), me = "d1";
    write(DEMO, "1");
    app.innerHTML =
      '<header class="title"><a class="round peach" href="#/" aria-label="Back">' + icon("back") + "</a>" +
      '<div class="grow"><p>Sample trip</p><h1>' + esc(trip.name) + '</h1></div><span class="tag down">Demo</span></header>' +
      '<a class="strip demo-banner" href="' + (profile().name && onboarded() ? "#/new" : "#/name") + '">This is a demo · <b>Start your own trip</b></a>' +
      '<p class="hint">This is made-up data to look around. Nothing here is saved online.</p>' +
      ledger(trip, M.summary(trip), M.total(trip), me, true) +
      '<section class="card"><h2>Who owes whom</h2><ul class="owes">' + oweLines(trip, me) + "</ul></section>" +
      '<h2>Expenses</h2><ul class="rows">' + trip.expenses.map(function (e) {
        return '<li class="row">' + expenseIcon(e.title, e.category) + '<span class="grow"><b>' + esc(e.title) + "</b><small>Paid by " +
          paidText(trip, e, me) + '</small></span><b class="money">' + M.rupees(e.amount) + "</b></li>";
      }).join("") + "</ul>" +
      '<button type="button" class="pill danger" id="delete-demo">Delete demo</button>';
    $("#delete-demo").addEventListener("click", function () { drop(DEMO); go("#/"); });
  }

  /* ---------- Trips from this device ---------- */
  // Loads the 10 most recent trips at once (plus the one asked for). A failure does not stop the rest.
  function loadSeen(wanted, limit) {
    var codes = S.seen().map(function (t) { return t.id; }).slice(0, limit || 10);
    if (wanted && codes.indexOf(wanted) < 0) codes.push(wanted);
    return Promise.all(codes.map(function (code) {
      return S.get(code).then(function (trip) {
        if (trip) return { trip: trip };
        forgetTrip(code);
        return { gone: true };
      }, function (e) { return { offline: e.offline }; });
    })).then(function (results) {
      var trips = results.filter(function (r) { return r.trip; }).map(function (r) { return r.trip; });
      var gone = results.filter(function (r) { return r.gone; }).length;
      return { trips: trips, failed: results.length - trips.length - gone, offline: !trips.length && results.some(function (r) { return r.offline; }) };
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
  function heading(title) { return '<header class="title"><div><p class="brand"><img src="assets/logo.svg" alt="" width="36" height="36">BillBuddy</p><h1>' + title + "</h1></div></header>"; }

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
    app.innerHTML = title + SKELETON + tabBar("insights");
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
    app.innerHTML = '<header class="title"><div><p class="brand"><img src="assets/logo.svg" alt="" width="36" height="36">BillBuddy</p><h1>Profile</h1></div>' + themeButton() + "</header>" +
      '<section class="card me-card"><span class="avatar c0 large" id="initials" aria-hidden="true">' + esc(initials(p.name)) + "</span>" +
      '<div class="grow"><label for="my-name">Change my name</label><input id="my-name" autocapitalize="words" maxlength="24" autocomplete="off" placeholder="For example, Asha" value="' + esc(p.name) + '"></div></section>' +
      '<p class="hint" id="found" role="status"></p>' +
      '<ul class="tiles" id="summary"></ul>' +
      '<div id="who-each"></div>' +
      "<h2>Notifications</h2><ul class=\"rows\">" +
      toggle("alerts", "New expense alerts", "A message when a friend adds an expense to the trip you have open.", p.alerts) +
      "</ul>" +
      "<h2>Privacy</h2>" +
      '<section class="card privacy"><p><b>What we store</b>Trips, friends’ names, expenses and payments, and which device made each change, so friends can see the trip’s activity.</p>' +
      '<p><b>What we don’t store</b>No email, phone number or bank details.</p>' +
      '<p><b>Usage</b>How the app is used is measured anonymously, to improve it. No names or trip names are sent.</p>' +
      '<p>Anyone with a trip link can see and change that trip.</p></section>' +
      '<ul class="rows">' + toggle("usage", "Share anonymous usage data", "Turn off to send nothing about how you use BillBuddy.", T.allowed()) + "</ul>" +
      '<p class="hint">Your name and settings are saved on this device only.</p>' + tabBar("profile");

    // Where the name was found, and what that adds up to.
    function showMine() {
      var name = profile().name;
      $("#initials").textContent = initials(name);
      if (!loaded) return;
      var found = loaded.trips.filter(myId);
      $("#found").textContent = loaded.offline ? "Connect to the internet to check your trips." :
        found.length ? "✓ Found you in: " + found.map(function (t) { return t.name; }).join(", ") :
        !name ? "Add your name to see what you paid and what you owe." :
        "No trip has a friend called “" + name + "” yet. Choose yourself below, or type the name as it appears in the trip.";
      var paid = 0, owe = 0, get = 0;
      found.forEach(function (t) {
        var x = M.summary(t)[myId(t)];
        paid += x.paid;
        if (x.balance < 0) owe -= x.balance; else get += x.balance;
      });
      $("#summary").innerHTML = found.length ? tile("Trips", found.length, "") + tile("You paid", M.rupees(paid), "") +
        tile("You get back", M.rupees(get), "", "up") + tile("You owe", M.rupees(owe), "", "down") : "";
    }

    // Change which friend you are, trip by trip.
    function showEach() {
      var chosen = choices();
      $("#who-each").innerHTML = !loaded.trips.length ? "" : '<h2>You in each trip</h2><ul class="rows">' + loaded.trips.map(function (t) {
        var saved = t.friends.some(function (f) { return f.id === chosen[t.id]; }) ? chosen[t.id] : "";
        var byName = idByName(t, profile().name);
        return '<li class="chart-card"><label for="me-' + t.id + '">' + esc(t.name) + '</label><select id="me-' + t.id + '" data-me="' + t.id + '">' +
          '<option value="">' + (byName ? "By your name: " + esc(friendName(t, byName)) : "Not chosen") + "</option>" +
          t.friends.map(function (f) { return '<option value="' + f.id + '"' + (f.id === saved ? " selected" : "") + ">" + esc(f.name) + "</option>"; }).join("") +
          "</select></li>";
      }).join("") + "</ul>";
      on("[data-me]", "change", function (e) {
        saveMine(e.target.getAttribute("data-me"), e.target.value);
        showMine();
      });
    }

    $("#my-name").addEventListener("input", function (e) {
      var fresh = profile();
      fresh.name = e.target.value.trim();
      saveProfile(fresh);
      showMine();
      if (loaded) showEach();
    });
    on("[data-setting]", "change", function (e) {
      if (e.target.getAttribute("data-setting") === "usage") return T.setAllowed(e.target.checked);
      var fresh = profile();
      fresh[e.target.getAttribute("data-setting")] = e.target.checked;
      saveProfile(fresh);
    });
    return loadSeen().then(function (got) {
      if (mine !== turn) return;
      loaded = got;
      showMine();
      showEach();
    });
  }

  /* ---------- Which screen ---------- */
  var turn = 0;     // only the latest request may draw
  var shown = "";   // the address now on screen
  var data = "";    // the trip as last drawn
  var tracked = null;  // the address last counted as "viewed"

  function route() { return location.hash.replace(/^#\/?/, "").split("/"); }

  /* ---------- Input boxes: the same behaviour everywhere ---------- */
  var TEXT_FIELD = 'input:not([type="radio"]):not([type="checkbox"]):not([type="file"])';
  var lastField = null;
  // The keyboard's Enter key says "next" where another box follows, otherwise "done".
  // When an error message appears, the box it is about gets an amber edge until it is typed in.
  new MutationObserver(function () {
    $$(TEXT_FIELD).forEach(function (el) {
      if (!el.getAttribute("enterkeyhint")) el.setAttribute("enterkeyhint", /^(amount|trip-name)$/.test(el.id) ? "next" : "done");
    });
    var message = $(".error");
    if (!message || !message.textContent) return;
    var boxes = $$(TEXT_FIELD).filter(function (el) { return el.type !== "date" && el.getClientRects().length; });
    var wrong = boxes.filter(function (el) { return !el.value.trim() && el.id !== "budget"; })[0] || (boxes.indexOf(lastField) >= 0 ? lastField : boxes[0]);
    if (wrong) wrong.setAttribute("aria-invalid", "true");
  }).observe(app, { subtree: true, childList: true, characterData: true });
  app.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });
  // Keep the box being typed in, and the Save button, above the keyboard.
  app.addEventListener("focusin", function (e) {
    if (!e.target.matches(TEXT_FIELD)) return;
    lastField = e.target;
    var box = e.target;
    setTimeout(function () { if (document.activeElement === box) box.scrollIntoView({ block: "nearest" }); }, 300);
  });
  if (window.visualViewport) {
    var keyboard = function () {
      var hidden = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop);
      document.documentElement.style.setProperty("--keyboard", hidden + "px");
    };
    window.visualViewport.addEventListener("resize", keyboard);
    window.visualViewport.addEventListener("scroll", keyboard);
  }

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
    if (page === "first" && trip.expenses.length) return firstScreen(trip);
    if (page === "settle") return settleScreen(trip);
    if (page === "friends") return friendsScreen(trip);
    if (page === "person" && trip.friends.some(function (f) { return f.id === id; })) return personScreen(trip, id);
    return tripScreen(trip);
  }

  function render() {
    var parts = route();
    // A new visitor sees the intro. A trip link someone sent goes to that trip's invitation instead.
    var isNew = !onboarded();
    if (parts[0] === "welcome") { location.replace("#/intro"); return Promise.resolve(); }
    if (isNew && (!parts[0] || parts[0] === "insights" || parts[0] === "profile")) { location.replace("#/intro"); return Promise.resolve(); }
    if (parts[0] === "intro" && !isNew) { location.replace("#/"); return Promise.resolve(); }
    if (parts[0] === "intro" && $(".slides")) { tracked = location.hash; introScreen(); return Promise.resolve(); }
    if (parts[0] === "share") { location.replace("#/trip/" + parts[1]); return Promise.resolve(); }
    if (parts[0] === "insights") { track("insights"); return insightsScreen(parts[1]); }
    if (parts[0] === "profile") { track("profile"); return profileScreen(); }
    var latest = ++turn, here = location.hash;
    if (parts[0] !== "trip") {
      shown = here;
      var screen = { intro: "intro", name: "name", "new": "create", demo: "demo" }[parts[0]] || "home";
      var firstTime = location.hash !== tracked;
      track(screen);
      if (screen === "home" && firstTime) T.event("home_viewed", { trips_count: S.seen().length });
      if (screen === "demo" && firstTime) T.event("demo_opened", {});
      if (parts[0] === "intro") introScreen();
      else if (parts[0] === "name") nameScreen();
      else if (parts[0] === "new") createScreen();
      else if (parts[0] === "demo") demoScreen();
      else homeScreen();
      return Promise.resolve();
    }
    if (shown !== here) app.innerHTML = SKELETON;
    return S.get(parts[1]).then(function (trip) {
      if (latest !== turn) return;
      shown = here;
      if (!trip) { track("not_found"); return notFoundScreen(); }
      var firstOpen = !S.seen().some(function (t) { return t.id === trip.id; });
      var chosen = choices()[trip.id] !== undefined, newcomer = !onboarded();
      // A new person's trip is added to Home only when they join.
      if (!newcomer || chosen) S.remember(trip);
      if (S.logOpen(trip.id)) T.event("trip_opened", { first_open_on_device: firstOpen, friends: trip.friends.length });
      var ask = (!parts[2] || newcomer) && !chosen && !notNow[trip.id];
      var page = ask ? "join" : !parts[2] ? "trip_home" : { add: "add_expense", edit: "edit_expense", first: "first_expense" }[parts[2]] || parts[2];
      track(/^[a-z_]+$/.test(page) ? page : "trip_home");
      if (ask) joinScreen(trip); else draw(trip);
    }, function (e) {
      if (latest !== turn) return;
      track(e.offline ? "offline" : "not_found");
      if (e.offline) offlineScreen(parts[1]); else notFoundScreen();
      shown = "";
    });
  }
  // Counts a screen once each time the address changes.
  function track(screen) {
    if (location.hash === tracked) return;
    tracked = location.hash;
    T.event("screen_viewed", { screen: screen });
    if (screen === "settle") T.event("settle_viewed", {});
    var step = { intro: 1, name: 2, create: 3, first_expense: 4 }[screen];
    if (step && (!onboarded() || step === 4)) T.event("onboarding_viewed", { step: step });
  }

  // Show friends' changes: check again now and then on screens where nothing is being typed.
  function refresh() {
    var parts = route(), mine = turn, here = location.hash;
    var reading = !parts[2] || parts[2] === "settle" || parts[2] === "person";
    if (parts[0] !== "trip" || !reading || shown !== here || document.hidden || $("#join")) return;
    S.get(parts[1]).then(function (trip) {
      if (mine !== turn || !trip || $("#join") || location.hash !== here || JSON.stringify(trip) === data) return;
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

  window.addEventListener("hashchange", function () { if (closeAsk) closeAsk(); window.scrollTo(0, 0); render(); });
  // Devices used before this welcome existed never see it, or the question about old trips.
  if (!onboarded()) {
    if (read(OLD_ONBOARDED) === "1") setOnboarded();
    else if (S.seen().length) {
      S.seen().forEach(function (t) { if (choices()[t.id] === undefined) saveMine(t.id, ""); });
      setOnboarded();
    }
  }
  render();
})();
