// Ngoma shoe hunt (25 Dec 2026): asks the server if a pair is hiding on this page and, if so, tucks it in.
// Where they hide and the words are only on the server (functions/api/shoes.js).
(function () {
  if (Date.now() > Date.parse("2027-02-14T00:00:00+03:00")) return;
  var K = "fa-shoes", IG = "https://www.instagram.com/beautifulpeoplelive_/", T = (location.search.match(/[?&]shoes=([\w-]+)/) || [])[1] || "";
  function got() { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }
  // the same random phone code as the games' play count, no name; none for phones that said "No thanks" to cookies
  function code() {
    try {
      if (localStorage.getItem("fa-cookies") === "no") return "";
      var id = ""; try { id = JSON.parse(localStorage.getItem("fa-id") || '""'); } catch (e) {}
      if (!/^[a-z0-9]{24}$/.test(id)) {
        var a = new Uint8Array(24), abc = "abcdefghijklmnopqrstuvwxyz0123456789"; id = "";
        crypto.getRandomValues(a); for (var i = 0; i < 24; i++) id += abc[a[i] % 36];
        localStorage.setItem("fa-id", JSON.stringify(id));
      }
      return id;
    } catch (e) { return ""; }
  }
  function ev(n, l) { try { gtag("event", n, { event_label: l }); } catch (e) {} }
  var css = ".shoe{display:block;width:88px;height:44px;margin:0 0 6px var(--in,18px);padding:0;border:0;background:center top/contain no-repeat;cursor:pointer;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 2px 2px rgba(0,0,0,.28))}" +
    ".shoe:focus-visible{outline:3px solid #3CB69A;outline-offset:2px}" +
    "@font-face{font-family:NgB;src:url(/fonts/bowlby-one.woff2) format('woff2');font-display:block}" +
    ".sho{position:fixed;inset:0;z-index:2147483000;background:#0c0a0e;color:#fff;font-family:var(--body);overflow:hidden;opacity:0;transition:opacity .25s}.sho.on{opacity:1}" +
    ".sho .bg,.sho .dk{position:absolute;inset:0}.sho .bg{background:url(/img/ngoma-curtain.jpg) center top/cover}" +
    ".sho .dk{background:radial-gradient(circle 27vw at var(--x) var(--y),transparent 0,transparent 92%,rgba(4,2,6,.9) 100%);transition:opacity .5s .75s}.sho.lit .dk{opacity:0}" +
    ".sho canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}" +
    ".sho .in{position:absolute;left:0;right:0;bottom:0;padding:0 24px calc(env(safe-area-inset-bottom,0px) + 22px);text-align:center;opacity:0;transform:translateY(10px);transition:opacity .35s .95s,transform .35s .95s}.sho.lit .in{opacity:1;transform:none}" +
    ".sho h2{all:unset;display:block;font:400 min(19px,4.6vw)/1.15 NgB,var(--body)!important;text-transform:uppercase;color:#fff!important}.sho p{margin:8px 0 0;font-size:16px;line-height:1.35;color:#fff;font-weight:600}" +
    ".sho .w{font:400 52px/1.05 NgB,var(--body);text-transform:uppercase;color:#4FE0BF;margin-top:2px}" +
    ".sho a,.sho button{display:flex;align-items:center;justify-content:center;width:100%;max-width:420px;min-height:50px;margin:14px auto 0;border-radius:25px;border:0;background:#41BEA2;color:#06231B;font:700 16px var(--body);text-decoration:none;cursor:pointer;box-sizing:border-box}" +
    ".sho .o{background:none;color:#fff;border:1.5px solid rgba(255,255,255,.45);margin-top:9px}.sho a:focus-visible,.sho button:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
    "@media (min-width:640px){.sho .bg,.sho .dk,.sho .in{left:50%;right:auto;width:min(100vw,56vh);transform:translateX(-50%)}.sho.lit .in{transform:translateX(-50%)}.sho .in{box-sizing:border-box}.sho .dk{background:radial-gradient(circle 15vh at var(--x) var(--y),transparent 0,transparent 92%,rgba(4,2,6,.9) 100%)}}";

  function confetti(c) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight, k = c.getContext("2d"), t0 = 0, P = [];
    c.width = W * r; c.height = H * r;
    var C = ["#FF4D6D", "#FFC93C", "#6AF0D0", "#FF5FC4", "#fff", "#41BEA2", "#B06BFF"];
    for (var i = 0; i < 170; i++) { var L = i % 2; P.push({ x: L ? -5 : W + 5, y: H * (.5 + Math.random() * .08), vx: (L ? 1 : -1) * (60 + Math.random() * W * .9), vy: -(H * .42 + Math.random() * H * .6), w: 6 + Math.random() * 6, h: 9 + Math.random() * 8, a: Math.random() * 6, va: (Math.random() - .5) * 6, f: 3 + Math.random() * 6, q: Math.random() * 6, d: Math.random() * .35, c: C[i % 7] }); }
    (function step(now) {
      if (!t0) t0 = now; var t = (now - t0) / 1000; k.setTransform(r, 0, 0, r, 0, 0); k.clearRect(0, 0, W, H);
      P.forEach(function (p) { var z = t - p.d; if (z < 0) return; var m = (1 - Math.exp(-1.5 * z)) / 1.5, x = p.x + p.vx * m + Math.sin(z * 2.4 + p.q) * 12 * Math.min(1, z), y = p.y + p.vy * m * 1.1 + 125 * Math.max(0, z - m); if (y > H + 20) return; k.save(); k.translate(x, y); k.rotate(p.a + p.va * z); k.scale(1, Math.cos(p.f * z + p.q)); k.fillStyle = p.c; k.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); k.restore(); });
      if (t < 9 && c.isConnected) requestAnimationFrame(step); else k.clearRect(0, 0, W, H);
    })(performance.now());
  }

  function found(id, d, from) {
    var g = got(); g[id] = d.word; try { localStorage.setItem(K, JSON.stringify(g)); } catch (e) {}
    var ks = Object.keys(g), n = ks.length, o = document.createElement("div");
    o.className = "sho"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "You found the " + d.name);
    o.innerHTML = '<div class="bg"></div><div class="dk"></div><canvas></canvas><div class="in"><h2></h2><p class="y">Your word is</p><div class="w"></div><p class="s"></p><a target="_blank" rel="noopener"></a><button type="button" class="o">Close</button></div>';
    o.style.setProperty("--x", d.x + "%"); o.style.setProperty("--y", "50%");
    o.querySelector("h2").textContent = "You found the " + d.name; o.querySelector(".w").textContent = d.word;
    var s = o.querySelector(".s"), a = o.querySelector("a"), b = o.querySelector("button");
    a.href = IG;
    var next = (d.hints || []).filter(function (h) { return !g[h.id]; })[0];
    if (n >= 3) { s.textContent = "You have all three: " + ks.map(function (k) { return g[k]; }).join(", ") + ". Put them in order and answer on our Stories."; a.textContent = "Send us the sentence"; }
    else { s.textContent = (n === 1 ? "Keep it. You need two more. " : "Keep it. You need one more. ") + (next ? "Hint: " + next.hint : ""); a.hidden = true; a.style.display = "none"; b.textContent = "Keep looking"; b.className = ""; }
    document.body.appendChild(o); var ov = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    // the torch sits on the tapped pair: work out where the photo's shoes land on this screen (photo is 1080x1920, shoes at y 1130)
    var bg = o.querySelector(".bg").getBoundingClientRect(), z = Math.max(bg.width / 1080, bg.height / 1920);
    o.style.setProperty("--x", (d.x / 100 * 1080 * z - (1080 * z - bg.width) / 2) + "px"); o.style.setProperty("--y", 960 * z + "px");
    var close = function () { document.documentElement.style.overflow = ov; removeEventListener("keydown", key); o.remove(); from.focus({ preventScroll: true }); }, key = function (e) { if (e.key === "Escape") close(); };
    b.onclick = close; addEventListener("keydown", key); a.onclick = function () { ev("shoes_to_instagram", String(n)); };
    var pic = new Image(), go = function () { if (o.className !== "sho") return; o.classList.add("on"); setTimeout(function () { o.classList.add("lit"); setTimeout(function () { confetti(o.querySelector("canvas")); }, 800); (n >= 3 ? a : b).focus({ preventScroll: true }); }, 60); };
    pic.onload = pic.onerror = go; pic.src = "/img/ngoma-curtain.jpg"; setTimeout(go, 2500);
    ev("shoes_found", d.name);
  }

  function put(s) {
    var e = document.createElement("span"); e.className = "shoe"; e.tabIndex = 0; e.setAttribute("role", "button"); e.setAttribute("aria-label", "A pair of shoes");
    e.style.backgroundImage = "url(/img/" + s.img + ")";
    var busy = false, tap = function (x) {
      x.preventDefault(); x.stopPropagation(); if (busy) return; busy = true;
      fetch("/api/shoes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: s.id, t: T, k: code(), had: Object.keys(got()) }) }).then(function (r) { return r.json(); })
        .then(function (d) { busy = false; if (d.ok && d.word) found(s.id, d, e); else e.remove(); }).catch(function () { busy = false; });
    };
    e.addEventListener("click", tap); e.addEventListener("keydown", function (x) { if (x.key === "Enter" || x.key === " ") tap(x); });
    // first of its spots that is actually on screen; the app draws its own screens a little later, so look again
    var place = function () {
      if (e.isConnected && e.offsetParent) return;
      [s.spot].concat((s.spot2 || "footer").split("|")).some(function (q) { var at = document.querySelector(q); if (!at || !at.offsetParent) return false; at.insertAdjacentElement("afterend", e); return true; });
    };
    place(); [500, 1200, 2500, 5000].forEach(function (ms) { setTimeout(place, ms); });
  }
  function start() {
    fetch("/api/shoes?p=" + encodeURIComponent(location.pathname) + (T ? "&t=" + T : ""), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d.list || !d.list.length) return; var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); d.list.forEach(put);
    }).catch(function () {});
  }
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
