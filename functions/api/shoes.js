// Ngoma shoe hunt (25 Dec 2026). Pairs of shoes hide on the site for one evening; tapping a pair gives a word.
//   GET  /api/shoes?p=/page        -> what is hiding on that page right now (usually nothing)
//   POST /api/shoes {id, t}        -> the word, only while that pair is out
// This repo is public, so nothing here says where the shoes are or what the words are. All of that is in the
// D1 table "shoes" (id, page, img, spot, spot2, name, word, x, open_at, close_at, tries, hint). No table or no row = no shoes.
//   GET  /api/shoes?count (header x-admin-key: <ADMIN_KEY>) -> how many phones found one, two or all pairs (app/inbox.html)
// Finds are kept in the table "shoe_finds": one row per phone per pair, a hashed random code, no name. Phones that said
// "No thanks" to cookies send no code and aren't counted; neither are taps made with the test code.
// tries is a private test code: adding ?shoes=CODE to a page shows its pair before the time.
const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
const live = (r, t, now) => (now >= r.open_at && now < r.close_at) || (!!t && !!r.tries && t === r.tries);

async function hash(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function isAdmin(key, env) {
  const want = String(env.ADMIN_KEY || "").trim();
  key = String(key || "");
  if (want.length < 16 || key.length !== want.length) return false;
  let d = 0;
  for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ key.charCodeAt(i);
  return d === 0;
}
// counting must never get in the way of the word, so every error is swallowed
async function count(db, k, ids, now) {
  try {
    if (!/^[a-z0-9]{24}$/.test(k)) return;
    const phone = await hash(k);
    await db.prepare("CREATE TABLE IF NOT EXISTS shoe_finds (phone TEXT NOT NULL, id TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (phone, id))").run();
    for (const id of ids) await db.prepare("INSERT INTO shoe_finds (phone, id, at) VALUES (?, ?, ?) ON CONFLICT (phone, id) DO NOTHING").bind(phone, id, now).run();
  } catch (e) {}
}

export async function onRequest({ request, env, waitUntil }) {
  if (!env.DB) return out({ ok: true, list: [] });
  const now = new Date().toISOString();
  try {
    if (request.method === "GET") {
      const u = new URL(request.url), t = u.searchParams.get("t") || "";
      if (u.searchParams.has("count")) {
        if (!isAdmin(request.headers.get("x-admin-key"), env)) return out({ ok: false, error: "locked" }, 403);
        const c = { players: 0, one: 0, two: 0, all: 0 };
        let pairs = [];
        try {
          const r = (await env.DB.prepare("SELECT n, COUNT(*) AS c FROM (SELECT COUNT(*) AS n FROM shoe_finds GROUP BY phone) GROUP BY n").all()).results || [];
          r.forEach((x) => { c.players += x.c; c[x.n >= 3 ? "all" : x.n === 2 ? "two" : "one"] += x.c; });
          pairs = (await env.DB.prepare("SELECT s.name AS name, COUNT(f.phone) AS n FROM shoes s LEFT JOIN shoe_finds f ON f.id = s.id GROUP BY s.id ORDER BY s.x").all()).results || [];
        } catch (e) {} // nobody counted yet
        return out({ ok: true, ...c, pairs });
      }
      const page = (u.searchParams.get("p") || "").replace(/\.html$/, "").slice(0, 120);
      const rows = (await env.DB.prepare("SELECT * FROM shoes WHERE page = ?").bind(page).all()).results || [];
      return out({ ok: true, list: rows.filter((r) => live(r, t, now)).map((r) => ({ id: r.id, img: r.img, spot: r.spot, spot2: r.spot2 })) });
    }
    if (request.method !== "POST") return out({ ok: false }, 405);
    let b = {};
    try { b = (await request.json()) || {}; } catch (e) {}
    const r = await env.DB.prepare("SELECT * FROM shoes WHERE id = ?").bind(String(b.id || "")).first();
    if (!r || !live(r, String(b.t || ""), now)) return out({ ok: false, error: "gone" }, 404);
    // hints for the other pairs, so people can keep going without Instagram
    const all = (await env.DB.prepare("SELECT * FROM shoes ORDER BY open_at, x").all()).results || [];
    const hints = all.filter((o) => o.id !== r.id && o.hint && live(o, String(b.t || ""), now)).map((o) => ({ id: o.id, hint: o.hint }));
    if (!b.t) {
      // this pair, plus any the phone found before the counter was added
      const had = Array.isArray(b.had) ? b.had : [];
      const p = count(env.DB, String(b.k || ""), all.map((o) => o.id).filter((id) => id === r.id || had.includes(id)), now);
      if (waitUntil) waitUntil(p); else await p;
    }
    return out({ ok: true, name: r.name, word: r.word, x: r.x, hints });
  } catch (e) {
    return out({ ok: true, list: [] }); // no table yet
  }
}
