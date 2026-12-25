// Ngoma shoe hunt (25 Dec 2026). Pairs of shoes hide on the site for one evening; tapping a pair gives a word.
//   GET  /api/shoes?p=/page        -> what is hiding on that page right now (usually nothing)
//   POST /api/shoes {id, t}        -> the word, only while that pair is out
// This repo is public, so nothing here says where the shoes are or what the words are. All of that is in the
// D1 table "shoes" (id, page, img, spot, spot2, name, word, x, open_at, close_at, tries, hint). No table or no row = no shoes.
// tries is a private test code: adding ?shoes=CODE to a page shows its pair before the time.
const H = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
const live = (r, t, now) => (now >= r.open_at && now < r.close_at) || (!!t && !!r.tries && t === r.tries);

export async function onRequest({ request, env }) {
  if (!env.DB) return out({ ok: true, list: [] });
  const now = new Date().toISOString();
  try {
    if (request.method === "GET") {
      const u = new URL(request.url), t = u.searchParams.get("t") || "";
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
    return out({ ok: true, name: r.name, word: r.word, x: r.x, hints });
  } catch (e) {
    return out({ ok: true, list: [] }); // no table yet
  }
}
