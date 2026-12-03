// Flavor Fill-In (added 3 Dec 2026 as "Finish the Title", renamed the same night): one artist a day, a 60-second clock (was 45 on day one), fill in the missing word in their song titles.
// Fridays are Feature Friday: you name who's featured on the song instead. Passing costs 3 seconds.
// It has its own page, finish.html (website and app); the Games page shows its card (.fa-ft-slot).
// Songs live in /app/finish.json, one artist per Nairobi date. A day with no artist hides the card.
// One go a day: progress, result and streak are kept on the phone (localStorage). If you leave mid-game, that game ends.
// The play count and score go to /api/plays (no name), which also gives back today's record (GET /api/plays?top=finish).
// Challenge a friend: the shared link carries your score (?vs=9-20261203); your friend sees it before and after they play.
(function () {
  function faPlay(game, ev, score) {
    try {
      if (localStorage.getItem("fa-cookies") === "no") return;
      var id = ""; try { id = JSON.parse(localStorage.getItem("fa-id") || '""'); } catch (e) {}
      if (!/^[a-z0-9]{24}$/.test(id)) {
        var a = new Uint8Array(24), abc = "abcdefghijklmnopqrstuvwxyz0123456789"; id = "";
        (window.crypto || window.msCrypto).getRandomValues(a);
        for (var k = 0; k < 24; k++) id += abc[a[k] % 36];
        localStorage.setItem("fa-id", JSON.stringify(id));
      }
      fetch("/api/plays", { method: "POST", keepalive: true, headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: id, game: game, ev: ev, score: score == null ? null : score, app: document.documentElement.classList.contains("app") ? 1 : 0 }) }).catch(function () {});
    } catch (e) {}
  }
  ["/app/connections.css", "/app/finish.css"].forEach(function (h) {
    if (!document.querySelector('link[href="' + h + '"]')) { var css = document.createElement("link"); css.rel = "stylesheet"; css.href = h; document.head.appendChild(css); }
  });
  var PAGE = document.getElementById("fa-ft-page");
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nbo(off) { return new Date(Date.now() + 108e5 + (off || 0) * 864e5); }
  function dkey(d) { return d.toISOString().slice(0, 10); }
  var today = dkey(nbo()), yday = dkey(nbo(-1)), stamp = today.replace(/-/g, "");
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var niceDate = nbo().getUTCDate() + " " + MON[nbo().getUTCMonth()], dayName = DAYS[nbo().getUTCDay()];
  var KEY = "fa-ft-" + today;
  var TITLE = '<span class="l">Flavor</span> <b>Fill-In</b>';
  var day = null, SECS = 60, PEN = 3, st = null, box = null, rec = null, vs = null;
  var tick = null, lastT = 0, hold = 0, inp = null;

  // a friend's challenge link: ?vs=<named>-<yyyymmdd>, only counts on the same day
  (function () {
    var m = /[?&]vs=(\d{1,3})-(\d{8})/.exec(location.search);
    if (m && m[2] === stamp) vs = +m[1];
  })();

  function streak() { var s = store.get("fa-ft-streak", { last: "", n: 0 }); return s.last === today || s.last === yday ? s.n : 0; }
  function named() { return st ? st.named.length : 0; }
  function score() { return named() + Math.max(0, Math.round((st.left || 0) / 1000)) / 100; }

  // Remind me: the app's reminder (see app.js), only if you haven't played that day
  var R = document.documentElement;
  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
  function remindBtn(cls) {
    if (!(R.classList.contains("app") && window.faRemind && window.faRemind.ok && window.faRemind.games && window.faRemind.games.finish)) return "";
    var h = window.faRemind.is("finish");
    return '<button type="button" class="fx-btn ' + cls + '" data-ft-remind aria-pressed="' + !!h + '">' + BELL + (h ? "Reminder · " + window.faRemind.label(h) : "Remind me") + "</button>";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-ft-remind]"); if (!a) return;
    e.preventDefault(); a.disabled = true;
    window.faRemind.pick("finish").then(function (h) { a.disabled = false; a.setAttribute("aria-pressed", !!h); a.innerHTML = BELL + (h ? "Reminder · " + window.faRemind.label(h) : "Remind me"); });
  });
  document.addEventListener("fa-remind-ready", function () { if (day) window.faFtSlot(); var s = document.querySelector(".fa-ft-rem"); if (s) s.innerHTML = remindBtn("l"); });

  // the artist's name in the house style: light words, then the last word bold
  function nameHTML(n) {
    var w = String(n).split(" "), last = w.pop();
    return (w.length ? '<span class="l">' + esc(w.join(" ")) + "</span> " : "") + "<b>" + esc(last) + "</b>";
  }

  // The card on the Games page
  window.faFtSlot = function () {
    var slot = document.querySelector(".fa-ft-slot");
    if (!slot || !day) return;
    var r = store.get(KEY, null), line, btn;
    if (r && r.phase === "done") { line = "You named " + r.named.length + ". A new artist lands at midnight."; btn = "See your result"; }
    else if (day.mode === "feat") { line = "Feature Friday: name who's on each song. 60 seconds on the clock."; btn = "Play now"; }
    else { line = "Fill in the missing word in their song titles. 60 seconds on the clock."; btn = "Play now"; }
    slot.innerHTML = '<div class="fa-cxc fx"><a href="/finish.html" class="fa-cxc-in"><span class="tx"><span class="k">Today · ' + esc(day.artist) + '</span><span class="t">' + TITLE + '</span><span class="s">' + line + '</span></span><span class="fa-ft-ic" aria-hidden="true"><i></i><i></i><i class="on"></i></span></a><div class="fx-btns"><a class="fx-btn d" href="/finish.html">' + btn + "</a>" + remindBtn("l") + "</div></div>";
  };

  fetch("/app/finish.json").then(function (x) { return x.json(); }).then(function (d) {
    SECS = (d && d.secs) || 60; PEN = (d && d.pass) || 3;
    day = d && d.days && d.days[today];
    if (!(day && day.items && day.items.length)) day = null;
    if (day) window.faFtSlot();
    if (PAGE) open();
  }).catch(function () { if (PAGE) PAGE.innerHTML = '<p class="fa-ft-note">Couldn\'t load today\'s artist. Check your connection and try again.</p>'; });

  function getRecord() {
    fetch("/api/plays?top=finish", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok && j.top != null) { rec = j.top; if (st && st.phase !== "play") draw(); }
    }).catch(function () {});
  }

  // ---- matching: forgiving on spelling, case, accents and punctuation ----
  function norm(s) {
    s = String(s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {}
    return s.replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var p = [], c, i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i];
      for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[b.length];
  }
  function matches(it, typed) {
    var t = norm(typed); if (!t) return false;
    var c = [it.a].concat(it.alt || []); if (it.f) c.push(it.f);
    for (var k = 0; k < c.length; k++) {
      var x = norm(c[k]); if (!x) continue;
      if (t === x) return true;
      if (x.length >= 5 && t.length >= x.length - 1 && lev(t, x) <= (x.length >= 9 ? 2 : 1)) return true;
    }
    return false;
  }
  function full(it) {   // the whole title, for the results list
    if (day.mode === "feat") return { t: it.t, a: "ft. " + (it.f || it.a) };
    if (!it.p && !it.q) return { t: it.a.charAt(0) + "____", a: it.a };
    return { t: lead(it) + "____" + (it.q || ""), a: it.a };
  }
  function lead(it) { return it.p ? it.p + (/\($/.test(it.p) ? "" : " ") : ""; }
  function whole(it) { return day.mode === "feat" ? it.t : lead(it) + it.a + (it.q || ""); }

  // ---- screens ----
  function open() {
    box = PAGE;
    if (!day) { box.innerHTML = '<div class="fa-cx-head"><h1>' + TITLE + '</h1></div><p class="fa-ft-note">No artist today. A new one lands every day, so check back tomorrow.</p>'; return; }
    // ?replay clears today's go on this phone, for the team to test (3 Dec 2026)
    if (/[?&]replay\b/.test(location.search)) { try { localStorage.removeItem(KEY); history.replaceState(null, "", location.pathname); } catch (e) {} }
    st = store.get(KEY, null);
    if (st && st.phase === "play") { st.missed.push(st.i); st.left = 0; end(true); }   // left mid-game: that go is over
    if (!st) st = { phase: "intro", i: 0, named: [], missed: [], left: SECS * 1000 };
    box.addEventListener("click", click);
    getRecord();
    draw();
  }
  function save() { store.set(KEY, st); }

  function draw() {
    stop();
    if (st.phase === "done") return drawEnd();
    if (st.phase === "play") return drawPlay();
    var feat = day.mode === "feat";
    var hero = '<div class="fa-ft-hero"' + (day.img ? ' style="background-image:url(' + esc(day.img) + ')"' : "") + '><span class="k">' + esc(dayName) + " " + niceDate + " · " + (feat ? "Feature Friday" : "today's artist") + '</span><h2>' + nameHTML(day.artist) + "</h2>" + (day.credit ? '<span class="cr">Photo: ' + esc(day.credit) + "</span>" : "") + "</div>";
    var rules = '<div class="fa-ft-rules"><div><b>' + SECS + "</b><span>seconds on your clock. It stops for a moment each time you get one, then the next title comes up.</span></div>" +
      "<div><b>−" + PEN + "</b><span>seconds if you pass. Sometimes it's worth it.</span></div>" +
      (feat ? "<div><b>ft.</b><span>It's Feature Friday, so you name who's on the song, not a missing word.</span></div>" : "<div><b>Aa</b><span>Spelling doesn't have to be perfect. Close enough counts.</span></div>") + "</div>";
    var meta = "";
    if (vs != null) meta += '<div class="fa-ft-row"><span>Your friend named</span><b>' + vs + "</b></div>";
    if (rec != null) meta += '<div class="fa-ft-row"><span>Today\'s record</span><b>' + Math.floor(rec) + " named</b></div>";
    box.innerHTML = '<div class="fa-cx-head"><h1>' + TITLE + "</h1><p>One artist a day. Big hits first, deeper cuts the longer you last.</p>" + '<div class="fa-ft-rem">' + remindBtn("l") + "</div></div>" + hero + rules + meta +
      '<button type="button" class="fa-ft-go" data-a="start">Start the clock</button><p class="fa-ft-note">One go a day. If you leave mid-game, that go ends.</p>';
  }

  function blankHTML(it) {
    if (day.mode === "feat") return '<h2 class="fa-ft-t">' + esc(it.t) + '</h2><div class="fa-ft-ft"><span class="l">ft.</span> <span class="fa-ft-b" style="min-width:' + Math.max(5, Math.min(11, it.a.length)) + 'ch"></span></div>';
    var w = Math.max(3, Math.min(10, it.a.length));
    if (!it.p && !it.q) return '<h2 class="fa-ft-t">' + esc(it.a.charAt(0)) + '<span class="fa-ft-b" style="min-width:' + (w - 1) + 'ch"></span></h2>';
    return '<h2 class="fa-ft-t">' + (it.p ? esc(it.p) + (/\($/.test(it.p) ? "" : " ") : "") + '<span class="fa-ft-b" style="min-width:' + w + 'ch"></span>' + esc(it.q || "") + "</h2>";
  }
  function solvedHTML(it, ok) {
    var cls = ok ? "y" : "n";
    if (day.mode === "feat") return '<h2 class="fa-ft-t">' + esc(it.t) + '</h2><div class="fa-ft-ft"><span class="l">ft.</span> <b class="' + cls + '">' + esc(it.f || it.a) + "</b></div>";
    return '<h2 class="fa-ft-t">' + (it.p ? esc(it.p) + (/\($/.test(it.p) ? "" : " ") : "") + '<b class="' + cls + '">' + esc(it.a) + "</b>" + esc(it.q || "") + "</h2>";
  }

  function drawPlay() {
    var feat = day.mode === "feat";
    box.innerHTML = '<div class="fa-ft-play"><div class="fa-ft-top"><span>' + esc(day.artist) + ' · <b class="fa-ft-n">' + named() + "</b> named</span></div>" +
      '<div class="fa-ft-clock" aria-live="off"><b>' + (st.left / 1000).toFixed(1) + "</b><span>seconds left on your clock</span></div>" +
      '<div class="fa-ft-q" aria-live="polite"></div>' +
      '<div class="fa-ft-in"><label><span>' + (feat ? "Featured artist" : "Missing word") + '</span><input type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="next"></label><button type="button" data-a="pass">Pass −' + PEN + "s</button></div>" +
      '<div class="fa-ft-sofar"><span>Named so far</span><div class="fa-ft-chips"></div></div></div>';
    inp = box.querySelector("input");
    inp.addEventListener("input", function () { if (!hold && matches(day.items[st.i], inp.value)) right(); });
    inp.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (hold) return;
      if (matches(day.items[st.i], inp.value)) right(); else { inp.classList.remove("no"); void inp.offsetWidth; inp.classList.add("no"); }
    });
    showItem(); chips();
    inp.focus();
    go();
  }
  function showItem() { var q = box.querySelector(".fa-ft-q"); if (q) q.innerHTML = '<span class="k">Song ' + (st.i + 1) + "</span>" + blankHTML(day.items[st.i]) + '<span class="h">' + esc(day.items[st.i].h || "") + "</span>"; }
  function chips() {
    var c = box.querySelector(".fa-ft-chips"); if (!c) return;
    c.innerHTML = st.named.slice().reverse().map(function (k) { var it = day.items[k]; return "<span>" + esc(whole(it)) + "</span>"; }).join("");
    var n = box.querySelector(".fa-ft-n"); if (n) n.textContent = named();
  }

  // the clock: runs while a title is on screen, holds for a beat after each answer
  function go() {
    stop(); lastT = performance.now();
    tick = setInterval(function () {
      var now = performance.now(), dt = now - lastT; lastT = now;
      if (hold) return;
      st.left -= dt;
      var b = box.querySelector(".fa-ft-clock b"), c = box.querySelector(".fa-ft-clock");
      if (b) b.textContent = Math.max(0, st.left / 1000).toFixed(1);
      if (c) c.classList.toggle("low", st.left <= 10000);
      if (st.left <= 0) { st.left = 0; st.missed.push(st.i); end(false); }
    }, 100);
  }
  function stop() { if (tick) clearInterval(tick); tick = null; }

  function right() {
    var it = day.items[st.i];
    st.named.push(st.i); save();
    hold = 1;
    var q = box.querySelector(".fa-ft-q"); if (q) q.innerHTML = '<span class="k">Got it</span>' + solvedHTML(it, true) + '<span class="h">' + esc(it.h || "") + "</span>";
    chips();
    setTimeout(next, 650);
  }
  function pass() {
    if (hold || st.phase !== "play") return;
    var it = day.items[st.i];
    st.missed.push(st.i); st.left -= PEN * 1000; save();
    if (st.left <= 0) { st.left = 0; return end(false); }
    hold = 1;
    var q = box.querySelector(".fa-ft-q"); if (q) q.innerHTML = '<span class="k">Passed</span>' + solvedHTML(it, false) + '<span class="h">' + esc(it.h || "") + "</span>";
    var b = box.querySelector(".fa-ft-clock b"); if (b) b.textContent = (st.left / 1000).toFixed(1);
    setTimeout(next, 650);
  }
  function next() {
    hold = 0;
    if (st.phase !== "play") return;
    st.i++; save();
    if (st.i >= day.items.length) return end(false);
    if (inp) { inp.value = ""; inp.classList.remove("no"); inp.focus(); }
    showItem();
  }

  function end(quiet) {
    stop(); hold = 0;
    st.phase = "done"; save();
    var s = store.get("fa-ft-streak", { last: "", n: 0 });
    if (s.last !== today) { s.n = s.last === yday ? s.n + 1 : 1; s.last = today; store.set("fa-ft-streak", s); }
    faPlay("finish", "done", score());
    if (window.faRemind && window.faRemind.played) window.faRemind.played("finish");
    if (inp) inp.blur();
    if (!quiet) { draw(); getRecord(); window.faFtSlot(); }
  }

  function drawEnd() {
    var n = named(), all = n === day.items.length, msg = [];
    if (all) msg.push("You got every one, with " + (st.left / 1000).toFixed(1) + " seconds to spare.");
    if (vs != null) msg.push(n > vs ? "You beat your friend's " + vs + "." : n === vs ? "Level with your friend on " + vs + "." : "Your friend named " + vs + ", so they take this one.");
    if (rec != null) { var r = Math.floor(rec); msg.push(score() >= rec ? "That's today's record so far." : "Today's record is " + r + (r - n > 0 ? ", so you were " + (r - n) + " off it." : ".")); }
    var miss = st.missed.map(function (k) { var f = full(day.items[k]); return '<div class="fa-ft-row"><span>' + esc(f.t) + "</span><b>" + esc(f.a) + "</b></div>"; }).join("");
    var sk = streak();
    box.innerHTML = '<div class="fa-cx-head"><h1>' + TITLE + "</h1><p>" + esc(day.artist) + " · " + esc(dayName) + " " + niceDate + "</p></div>" +
      '<div class="fa-ft-end"><h2><b>' + n + '</b> <span class="l">named</span></h2>' + (msg.length ? "<p>" + esc(msg.join(" ")) + "</p>" : "") + "</div>" +
      (miss ? '<div class="fa-ft-miss"><span class="k">The ones that got away</span>' + miss + "</div>" : "") +
      '<div class="fa-ft-card"><div><span>Streak</span><b>' + (sk || 1) + (sk === 1 || !sk ? " day" : " days") + '</b></div><div class="r"><span>Tomorrow</span><b>New artist at midnight</b></div></div>' +
      '<button type="button" class="fa-ft-go" data-a="vs">Challenge a friend</button><button type="button" class="fa-ft-go l" data-a="share">Share my score</button>' +
      '<p class="fa-ft-note">Your friend plays the same songs. Whoever names more wins.</p><div class="fa-ft-rem">' + remindBtn("l") + "</div>";
  }

  function send(text, url, btn) {
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text + "\n" + url).then(function () { var b = box.querySelector('[data-a="' + btn + '"]'); if (b) b.textContent = "Copied"; }); } catch (e) {}
  }
  function click(e) {
    var a = e.target.closest("[data-a]"); if (!a) return;
    var x = a.getAttribute("data-a"), base = location.origin + "/finish.html";
    if (x === "start" && st.phase === "intro") {
      st.phase = "play"; st.i = 0; st.left = SECS * 1000; save();
      faPlay("finish", "start");
      if (window.faRemind && window.faRemind.played) window.faRemind.played("finish", "started");
      draw();
    } else if (x === "pass") pass();
    else if (x === "share") send("Flavor Fill-In · " + day.artist + " · " + niceDate + "\nI named " + named() + (streak() > 1 ? " · " + streak() + "-day streak" : ""), base, "share");
    else if (x === "vs") send("I named " + named() + " " + day.artist + " " + (day.mode === "feat" ? "features" : "songs") + " on Flavor Fill-In. Your turn.", base + "?vs=" + named() + "-" + stamp, "vs");
  }
})();
