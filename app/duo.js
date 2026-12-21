// Higher or Lower + Guess the Year (added 20 Dec 2026). One game a day, switching each day: duo.json says which.
//  - Higher or Lower ("g": "hl"): a chain of films (or songs, artists...). You see the first one's number and say whether
//    the next one's is higher or lower. A wrong answer doesn't end it: everyone plays the whole chain (changed 21 Dec 2026). Score = right answers out of the lot.
//  - Guess the Year ("g": "gy"): five moments. Drag the slider to the year. Exact = 100 points, minus 20 a year out.
// Page: duo.html (website and app). The Games page shows today's card in .fa-dy-slot. A day with nothing in duo.json hides it.
// One go a day; progress, result and the shared daily streak stay on the phone (localStorage).
// Play counts go to /api/plays as "hilo" or "year"; the reminder is one reminder ("duo") for whichever game is on.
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
  ["/app/connections.css", "/app/duo.css"].forEach(function (h) {
    if (!document.querySelector('link[href="' + h + '"]')) { var css = document.createElement("link"); css.rel = "stylesheet"; css.href = h; document.head.appendChild(css); }
  });
  var PAGE = document.getElementById("fa-dy-page");
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nbo(off) { return new Date(Date.now() + 108e5 + (off || 0) * 864e5); }
  function dkey(d) { return d.toISOString().slice(0, 10); }
  var today = dkey(nbo()), yday = dkey(nbo(-1));
  var KEY = "fa-dy-" + today, SKEY = "fa-dy-streak";
  var TITLES = { hl: '<span class="l">Higher</span> <b>or Lower</b>', gy: '<span class="l">Guess</span> <b>the Year</b>' };
  var NAMES = { hl: "Higher or Lower", gy: "Guess the Year" };
  var PLAY = { hl: "hilo", gy: "year" };
  var day = null, st = null;

  function streak() { var s = store.get(SKEY, { last: "", n: 0 }); return s.last === today || s.last === yday ? s.n : 0; }
  function save() { store.set(KEY, st); }

  // Remind me (one reminder for whichever game is on, see app.js)
  var R = document.documentElement;
  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
  function remindBtn(cls) {
    if (!(R.classList.contains("app") && window.faRemind && window.faRemind.ok && window.faRemind.games && window.faRemind.games.duo)) return "";
    var h = window.faRemind.is("duo");
    return '<button type="button" class="fx-btn ' + cls + '" data-dy-remind aria-pressed="' + !!h + '">' + BELL + (h ? "Reminder · " + window.faRemind.label(h) : "Remind me") + "</button>";
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-dy-remind]"); if (!a) return;
    e.preventDefault(); a.disabled = true;
    window.faRemind.pick("duo").then(function (h) { a.disabled = false; a.setAttribute("aria-pressed", !!h); a.innerHTML = BELL + (h ? "Reminder · " + window.faRemind.label(h) : "Remind me"); });
  });
  document.addEventListener("fa-remind-ready", function () { if (day) window.faDySlot(); var s = document.querySelector(".fa-dy-rem"); if (s) s.innerHTML = remindBtn("l"); });

  // The card on the Games page
  window.faDySlot = function () {
    var slot = document.querySelector(".fa-dy-slot");
    if (!slot || !day) return;
    var r = store.get(KEY, null), line, btn, done = r && r.done;
    if (day.g === "hl") line = done ? "You got " + r.right + " out of " + (day.items.length - 1) + ". Guess the Year is on tomorrow." : "Did it make more or less? " + (day.items.length - 1) + " calls to make.";
    else line = done ? "You scored " + r.pts + " out of " + day.items.length * 100 + ". Higher or Lower is on tomorrow." : "Five moments. Drag the slider to the year they happened.";
    btn = done ? "See your result" : r && r.started ? "Carry on" : "Play now";
    slot.innerHTML = '<div class="fa-cxc fx"><a href="/duo.html" class="fa-cxc-in"><span class="tx"><span class="k">Today · ' + esc(day.label || NAMES[day.g]) + '</span><span class="t">' + TITLES[day.g] + '</span><span class="s">' + line +
      '</span></span><span class="fa-dy-ic ' + day.g + '" aria-hidden="true"><i></i><i></i></span></a><div class="fx-btns"><a class="fx-btn d" href="/duo.html">' + btn + "</a>" + remindBtn("l") + "</div></div>";
  };

  fetch("/app/duo.json").then(function (x) { return x.json(); }).then(function (d) {
    day = d && d.days && d.days[today];
    if (!(day && (day.g === "hl" || day.g === "gy") && day.items && day.items.length > 1)) day = null;
    if (day) { unfinish(store.get(KEY, null)); window.faDySlot(); }
    if (PAGE) open();
  }).catch(function () { if (PAGE) PAGE.innerHTML = '<p class="fa-dy-note">Couldn\'t load today\'s game. Check your connection and try again.</p>'; });

  // Anyone cut off by a wrong answer before the 21 Dec 2026 change gets to carry on with the rest of the chain.
  function unfinish(r) {
    if (r && r.done && r.g === "hl" && day.g === "hl" && r.picks.length < day.items.length - 1) { r.done = false; r.i = r.picks.length; store.set(KEY, r); }
  }

  function open() {
    if (!day) { PAGE.innerHTML = head("", "<span class=\"l\">Back</span> <b>tomorrow</b>", "Today's game isn't ready yet. Try the other games in the meantime.") + '<a class="fa-dy-go" href="/games.html">All games</a>'; return; }
    st = store.get(KEY, null) || { g: day.g, i: 0, right: 0, pts: 0, picks: [], started: false, done: false };
    if (st.g !== day.g) st = { g: day.g, i: 0, right: 0, pts: 0, picks: [], started: false, done: false };
    draw();
  }
  function head(k, t, p) {
    return '<div class="fa-dy-head">' + (k ? '<span class="k">' + k + "</span>" : "") + '<h1 class="fa-dy-cap">' + t + "</h1>" + (p ? "<p>" + p + "</p>" : "") + "</div>";
  }
  function stat(a, b) { return '<div class="fa-dy-row"><span>' + a + "</span><b>" + b + "</b></div>"; }

  function draw() {
    if (!st.started) return intro();
    if (st.done) return result();
    return day.g === "hl" ? drawHL() : drawGY();
  }

  function intro() {
    var hl = day.g === "hl";
    PAGE.innerHTML = head("Today · " + esc(day.label || NAMES[day.g]), TITLES[day.g],
      hl ? "Here's a " + esc(day.unit || "number") + ". Is the next one higher or lower? Get as many right as you can."
         : "Five moments from music, film, fashion and sport. Drag the slider to the year each one happened.") +
      '<div class="fa-dy-rules">' + (hl
        ? "<div><b>" + (day.items.length - 1) + "</b>calls to make, one after another</div><div><b>1</b>point for each one you get right. A wrong answer doesn't end your game</div><div><b>1</b>go a day. Guess the Year is on tomorrow</div>"
        : "<div><b>100</b>points for the exact year</div><div><b>−20</b>for every year you're out</div><div><b>1</b>go a day. Higher or Lower is on tomorrow</div>") +
      "</div>" + stat("Daily streak", streak() ? streak() + (streak() === 1 ? " day" : " days") : "Start one today") +
      '<button type="button" class="fa-dy-go" data-a="start">Play</button><div class="fa-dy-rem">' + remindBtn("l") + "</div>";
  }

  // ---- Higher or Lower
  function card(it, shown, cls) {
    return '<div class="fa-dy-card"><span class="k">' + esc(it.y || "") + '</span><h2 class="fa-dy-cap"><b>' + esc(it.t) + "</b></h2>" +
      (shown ? '<div class="fa-dy-num ' + (cls || "") + '">' + esc(it.show) + "</div>" : "") + "</div>";
  }
  function drawHL() {
    var a = day.items[st.i], b = day.items[st.i + 1], last = st.picks[st.i];
    var h = '<div class="fa-dy-top"><span>' + esc(day.unit ? day.unit.charAt(0).toUpperCase() + day.unit.slice(1) : "") + " · " + (st.i + 1) + " of " + (day.items.length - 1) + "</span><b>" + st.right + " right</b></div>" + card(a, true) + '<div class="fa-dy-vs">VS</div>';
    if (last == null) {
      h += '<div class="fa-dy-card"><span class="k">' + esc(b.y || "") + '</span><h2 class="fa-dy-cap"><b>' + esc(b.t) + '</b></h2><p class="q">' + esc(day.ask || "made more or less?") +
        '</p><div class="fa-dy-two"><button type="button" class="fa-dy-go" data-a="hi">Higher</button><button type="button" class="fa-dy-go l" data-a="lo">Lower</button></div></div>';
    } else {
      var up = b.v > a.v, ok = last === (up ? "hi" : "lo");
      h += '<div class="fa-dy-card"><span class="k">' + esc(b.y || "") + '</span><h2 class="fa-dy-cap"><b>' + esc(b.t) + '</b></h2><div class="fa-dy-num ' + (ok ? "y" : "n") + '">' + esc(b.show) + "</div>" +
        '<p class="fa-dy-res"><b>' + (ok ? "Correct." : "Not quite.") + "</b> " + esc(b.t) + " made " + (up ? "more" : "less") + " than " + esc(a.t) + ".</p>" +
        '<button type="button" class="fa-dy-go" data-a="next">' + (st.i + 2 < day.items.length ? "Next" : "See your result") + "</button></div>";
    }
    PAGE.innerHTML = h;
  }

  // ---- Guess the Year
  var LO = 2000, HI = +today.slice(0, 4);
  function drawGY() {
    var m = day.items[st.i], g = st.picks[st.i], start = st.guess || 2015;
    var h = '<div class="fa-dy-top"><span>Moment ' + (st.i + 1) + " of " + day.items.length + "</span><b>" + st.pts + " pts</b></div>" +
      '<div class="fa-dy-card"><span class="k">' + esc(m.k || "") + '</span><h2 class="fa-dy-cap"><b>' + esc(m.t) + "</b></h2>";
    if (g == null) {
      h += '<div class="fa-dy-yr" id="fa-dy-yr">' + start + '</div><input type="range" class="fa-dy-sl" id="fa-dy-sl" min="' + (day.lo || LO) + '" max="' + (day.hi || HI) + '" value="' + start + '" aria-label="Pick a year">' +
        '<div class="fa-dy-ends"><span>' + (day.lo || LO) + "</span><span>" + (day.hi || HI) + '</span></div><div class="fa-dy-nudge"><button type="button" data-a="m1" aria-label="One year earlier">−1</button><button type="button" data-a="p1" aria-label="One year later">+1</button></div>' +
        '<button type="button" class="fa-dy-go" data-a="lock">Lock it in</button></div>';
    } else {
      var off = Math.abs(g - m.y), p = Math.max(0, 100 - off * 20);
      h += '<div class="fa-dy-yr ' + (off === 0 ? "y" : "") + '">' + g + '</div><p class="fa-dy-res"><b>' + (off === 0 ? "Spot on." : "It was " + m.y + ".") + "</b> " + (off ? "You were " + off + " year" + (off > 1 ? "s" : "") + " out. " : "") + "+" + p + " points.</p>" +
        (m.x ? '<p class="fa-dy-x">' + esc(m.x) + "</p>" : "") +
        '<button type="button" class="fa-dy-go" data-a="next">' + (st.i + 1 < day.items.length ? "Next moment" : "See your result") + "</button></div>";
    }
    PAGE.innerHTML = h;
  }

  // ---- result
  function result() {
    var hl = day.g === "hl", max = hl ? day.items.length - 1 : day.items.length * 100, n = streak();
    var big = hl ? st.right : st.pts;
    var line = hl ? (st.right === max ? "Clean sweep. You called every one." : "right out of " + max + ".") : "points out of " + max + ".";
    var h = head("Today · " + esc(day.label || NAMES[day.g]), TITLES[day.g], "") +
      '<div class="fa-dy-card fa-dy-done"><div class="big">' + big + "</div><p>" + line + "</p></div>" +
      stat("Daily streak", n + (n === 1 ? " day" : " days")) + stat("Tomorrow", hl ? "Guess the Year" : "Higher or Lower");
    if (hl) h += '<p class="fa-dy-sofar">The full chain</p><div class="fa-dy-list">' + day.items.map(function (it) { return '<div><span>' + esc(it.t) + " <i>" + esc(it.y || "") + "</i></span><b>" + esc(it.show) + "</b></div>"; }).join("") + "</div>";
    else h += '<p class="fa-dy-sofar">Your answers</p><div class="fa-dy-list">' + day.items.map(function (m, i) { var g = st.picks[i]; return '<div><span>' + esc(m.t) + "</span><b>" + m.y + (g != null && g !== m.y ? ' <i>you said ' + g + "</i>" : "") + "</b></div>"; }).join("") + "</div>";
    h += '<button type="button" class="fa-dy-go" data-a="share">Challenge a friend</button><a class="fa-dy-go l" href="/games.html">More games</a><div class="fa-dy-rem">' + remindBtn("l") + "</div>" +
      (day.src ? '<p class="fa-dy-note">' + esc(day.src) + "</p>" : "");
    PAGE.innerHTML = h;
  }

  function finish() {
    st.done = true; save();
    var s = store.get(SKEY, { last: "", n: 0 });
    if (s.last !== today) store.set(SKEY, { last: today, n: s.last === yday ? s.n + 1 : 1 });
    faPlay(PLAY[day.g], "done", day.g === "hl" ? st.right : st.pts);
    if (window.faRemind && window.faRemind.played) window.faRemind.played("duo");
    if (day) window.faDySlot();
  }

  function share() {
    var url = location.origin + "/duo.html";
    var text = day.g === "hl" ? "Flavor Higher or Lower: I got " + st.right + " out of " + (day.items.length - 1) + " today. Can you beat that?" : "Flavor Guess the Year: I scored " + st.pts + " out of " + day.items.length * 100 + " today. Can you beat that?";
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(text + "\n" + url).then(function () { var b = PAGE.querySelector('[data-a="share"]'); if (b) b.textContent = "Copied"; }); } catch (e) {}
  }

  if (PAGE) {
    PAGE.addEventListener("input", function (e) {
      if (e.target.id === "fa-dy-sl") { st.guess = +e.target.value; document.getElementById("fa-dy-yr").textContent = st.guess; }
    });
    PAGE.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b || !st) return;
      var x = b.getAttribute("data-a");
      if (x === "start") { st.started = true; save(); faPlay(PLAY[day.g], "start"); if (window.faRemind && window.faRemind.played) window.faRemind.played("duo", "started"); }
      else if (x === "hi" || x === "lo") {
        var a = day.items[st.i], nx = day.items[st.i + 1];
        st.picks[st.i] = x; if (x === (nx.v > a.v ? "hi" : "lo")) st.right++; save();
      } else if (x === "m1" || x === "p1") {
        var sl = document.getElementById("fa-dy-sl"), v = Math.max(+sl.min, Math.min(+sl.max, +sl.value + (x === "p1" ? 1 : -1)));
        sl.value = v; st.guess = v; document.getElementById("fa-dy-yr").textContent = v; return;
      } else if (x === "lock") {
        var m = day.items[st.i], g = st.guess || 2015;
        st.picks[st.i] = g; st.pts += Math.max(0, 100 - Math.abs(g - m.y) * 20); save();
      } else if (x === "next") {
        if (day.g === "hl") {
          if (st.i + 2 < day.items.length) { st.i++; save(); } else finish();
        } else {
          if (st.i + 1 < day.items.length) { st.i++; st.guess = 2015; save(); } else finish();
        }
      } else if (x === "share") { share(); return; }
      draw();
      if (x === "start" || x === "next") window.scrollTo(0, 0);
    });
  }
})();
