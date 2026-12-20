// Song preview and cover for Flavor FM (added 20 Dec 2026).
//   GET /api/song?t=<title>&a=<artist>  -> {ok, s: preview link, a: cover (100px), u: Apple Music link}
// Phones used to ask Apple themselves, but Apple stops answering one internet address after a few dozen questions,
// and many phones in Kenya share one address on mobile data. So the site asks Apple once per song and keeps the
// answer in the D1 database (binding DB, table "songs") for 7 days. Everyone then gets it from here.
const H = { "content-type": "application/json; charset=utf-8" };
const out = (o, status = 200, cache = "public, max-age=86400") =>
  new Response(JSON.stringify(o), { status, headers: { ...H, "cache-control": cache } });
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const WEEK = 7 * 864e5;

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const t = String(url.searchParams.get("t") || "").slice(0, 120).trim();
  const a = String(url.searchParams.get("a") || "").slice(0, 160).trim();
  if (!t) return out({ ok: false, error: "no-title" }, 400, "no-store");
  const k = norm(t) + "|" + norm(a);
  const db = env.DB;
  try {
    if (db) {
      await db.prepare("CREATE TABLE IF NOT EXISTS songs (k TEXT PRIMARY KEY, s TEXT, a TEXT, u TEXT, at INTEGER NOT NULL)").run();
      const row = await db.prepare("SELECT s, a, u, at FROM songs WHERE k = ?").bind(k).first();
      if (row && row.s && Date.now() - row.at < WEEK) return out({ ok: true, s: row.s, a: row.a, u: row.u });
    }
    const term = t + " " + a.split(/ ft\. | feat\. |, | & /)[0];
    const r = await fetch("https://itunes.apple.com/search?country=ke&entity=song&limit=8&term=" + encodeURIComponent(term), {
      headers: { "user-agent": "flavor.africa (flavorafricagroup.org)" },
    });
    if (!r.ok) return out({ ok: false, error: "apple-" + r.status, body: (await r.text()).slice(0, 200) }, 200, "no-store");
    const d = await r.json();
    const want = norm(t);
    const hit = (d.results || []).filter((x) => {
      const m = norm(x.trackName);
      return x.previewUrl && (m.indexOf(want) === 0 || want.indexOf(m) === 0);
    })[0];
    if (!hit) return out({ ok: false, error: "not-found" }, 404, "public, max-age=3600");
    const res = { s: hit.previewUrl, a: hit.artworkUrl100 || "", u: hit.trackViewUrl || "" };
    if (db) await db.prepare("INSERT OR REPLACE INTO songs (k, s, a, u, at) VALUES (?, ?, ?, ?, ?)").bind(k, res.s, res.a, res.u, Date.now()).run();
    return out({ ok: true, ...res });
  } catch (e) {
    return out({ ok: false, error: "failed", why: String(e && e.message || e).slice(0, 200) }, 200, "no-store");
  }
}
